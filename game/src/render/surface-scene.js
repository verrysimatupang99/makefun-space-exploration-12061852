import { COLORS, TYPE } from '../config.js';
import { drawText, clamp, hashString, mulberry32, TAU } from '../utils.js';
import { panel, meter, sectionTitle, smallCaps, bodyCopy } from './canvas-tools.js';
import { surfaceTerrainHeight } from '../sim/surface.js';
import { drawTopHud, drawExpeditionLog, drawControlStrip } from './hud.js';

function biomePalette(site) {
  if (site.body === 'ice') return { sky1: '#071923', sky2: '#1b4c56', ground: '#b7c8ba', dark: '#49665f', glow: '#a9f0dc' };
  if (site.body === 'ocean') return { sky1: '#061924', sky2: '#275f70', ground: '#4d8a86', dark: '#173f44', glow: '#8ee0d2' };
  if (site.body === 'rock') return { sky1: '#120e0d', sky2: '#4e3028', ground: '#9b7958', dark: '#3e2c25', glow: '#e2a94f' };
  return { sky1: '#0b1115', sky2: '#593b2f', ground: '#a7784e', dark: '#3d2c24', glow: '#f0c56a' };
}

export function renderSurfaceScene(ctx, state, width, height) {
  const rover = state.rover;
  const site = state.universe.siteMap.get(rover.siteId);
  if (!site) return;
  const pal = biomePalette(site);
  const camX = rover.x + rover.vx * 0.28;
  const horizon = 426;

  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, pal.sky1);
  sky.addColorStop(0.56, pal.sky2);
  sky.addColorStop(1, '#071015');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  drawSkyBodies(ctx, state, site, width, height, pal);
  drawAurora(ctx, state, site, width, height, pal);
  drawBackTerrain(ctx, site, camX, width, horizon, pal, 0.24, 92, 0.22);
  drawBackTerrain(ctx, site, camX, width, horizon, pal, 0.48, 58, 0.45);
  drawBiomeLandmarks(ctx, state, site, camX, width, pal);
  drawGround(ctx, site, camX, width, height, pal);
  drawSurfaceDetails(ctx, state, site, camX, width, height, pal);
  drawLander(ctx, -camX + width * 0.48, surfaceTerrainHeight(site, 0) - 12, pal);
  drawSampleSeams(ctx, state, site, camX, width, pal);
  drawDrillCable(ctx, state, site, camX, width, pal);
  drawRoverTracks(ctx, state, site, camX, width, pal);
  drawRover(ctx, rover.x - camX + width * 0.48, rover.y, rover, pal, state.time);
  drawSurfaceWeather(ctx, state, site, width, height, pal);
  drawSurfaceHud(ctx, state, site, width, height);

  const vignette = ctx.createRadialGradient(width / 2, height / 2, 120, width / 2, height / 2, 650);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}

function drawAurora(ctx, state, site, width, height, pal) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let band = 0; band < 4; band++) {
    const alpha = 0.055 + band * 0.018;
    ctx.strokeStyle = band % 2 ? `rgba(117,214,180,${alpha})` : `rgba(240,197,106,${alpha * 0.75})`;
    ctx.lineWidth = 22 + band * 10;
    ctx.beginPath();
    for (let x = -40; x <= width + 40; x += 24) {
      const y = 118 + band * 42 + Math.sin(x * 0.009 + state.time * 0.28 + band * 1.7) * 28 + Math.sin(x * 0.021 + band) * 9;
      if (x === -40) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.globalCompositeOperation = 'source-over';
  // Thin wind-cloud shelves give the upper frame scale instead of empty sky.
  for (let shelf = 0; shelf < 5; shelf++) {
    const y = 150 + shelf * 44;
    const drift = (state.time * (4 + shelf) + shelf * 173) % (width + 320) - 160;
    const grad = ctx.createLinearGradient(drift - 170, y, drift + 170, y);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.5, shelf % 2 ? 'rgba(238,179,129,0.075)' : 'rgba(134,209,199,0.065)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(drift, y, 210, 10 + shelf * 2, 0.02, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawBiomeLandmarks(ctx, state, site, camX, width, pal) {
  const offset = width * 0.48 - camX;
  const random = mulberry32(hashString(site.id) ^ 0x51ed);
  ctx.save();
  if (site.id === 'qizil') {
    // Qizil Orchard: abandoned cultivation domes and rows of frost fruit trees.
    for (let i = 0; i < 5; i++) {
      const wx = -760 + i * 360 + (random() - 0.5) * 80;
      const sx = wx + offset * 0.72;
      if (sx < -160 || sx > width + 160) continue;
      const gy = 438 + Math.sin(wx * 0.01) * 18;
      ctx.strokeStyle = 'rgba(117,214,180,0.18)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(sx, gy, 72 + i % 2 * 18, Math.PI, TAU);
      ctx.stroke();
      for (let rib = -2; rib <= 2; rib++) {
        ctx.beginPath();
        ctx.moveTo(sx, gy - 72);
        ctx.lineTo(sx + rib * 29, gy);
        ctx.stroke();
      }
    }
    for (let i = 0; i < 28; i++) {
      const wx = -980 + random() * 2050;
      const sx = wx + offset * 0.86;
      if (sx < -40 || sx > width + 40) continue;
      const gy = 432 + Math.sin(wx * 0.012) * 22 + random() * 22;
      const h = 28 + random() * 48;
      ctx.strokeStyle = 'rgba(34,22,19,0.7)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(sx, gy);
      ctx.quadraticCurveTo(sx - 6, gy - h * 0.55, sx + 4, gy - h);
      ctx.stroke();
      ctx.fillStyle = 'rgba(215,109,117,0.72)';
      for (let fruit = 0; fruit < 4; fruit++) {
        ctx.beginPath();
        ctx.arc(sx + (random() - 0.5) * 28, gy - h + (random() - 0.5) * 22, 3.2 + random() * 2.4, 0, TAU);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(240,197,106,0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(sx, gy - h + 3, 17 + random() * 9, 0, TAU);
      ctx.stroke();
    }
  } else {
    // Body-specific distant silhouettes for the other biomes.
    for (let i = 0; i < 16; i++) {
      const wx = -900 + random() * 1900;
      const sx = wx + offset * 0.78;
      if (sx < -50 || sx > width + 50) continue;
      const gy = 430 + Math.sin(wx * 0.012) * 26;
      const h = 28 + random() * 72;
      ctx.fillStyle = site.body === 'ice' ? 'rgba(169,240,220,0.14)' : site.body === 'ocean' ? 'rgba(117,214,180,0.13)' : 'rgba(226,169,79,0.12)';
      ctx.beginPath();
      ctx.moveTo(sx - 12, gy);
      ctx.lineTo(sx, gy - h);
      ctx.lineTo(sx + 14, gy);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawDrillCable(ctx, state, site, camX, width, pal) {
  const rover = state.rover;
  if (!rover.drill || rover.drill <= 0) return;
  const offset = width * 0.48 - camX;
  const target = (rover.spots ?? []).find((spot) => spot.id === rover.drillTarget) ?? (rover.spots ?? []).filter((spot) => !spot.extracted).sort((a, b) => Math.abs(a.x - rover.x) - Math.abs(b.x - rover.x))[0];
  if (!target) return;
  const rx = rover.x + offset;
  const ry = rover.y - 12;
  const tx = target.x + offset;
  const ty = surfaceTerrainHeight(site, target.x) - 15;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,240,186,0.82)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(rx + 40, ry);
  ctx.quadraticCurveTo((rx + tx) / 2, Math.min(ry, ty) - 28, tx, ty);
  ctx.stroke();
  ctx.strokeStyle = pal.glow;
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 5]);
  ctx.beginPath();
  ctx.moveTo(rx + 40, ry + 3);
  ctx.quadraticCurveTo((rx + tx) / 2, Math.min(ry, ty) - 24, tx, ty + 3);
  ctx.stroke();
  ctx.setLineDash([]);
  for (let i = 0; i < 12; i++) {
    const t = (i + 1) / 13;
    const px = rx + 40 + (tx - rx - 40) * t + Math.sin(state.time * 18 + i) * 4;
    const py = ry + (ty - ry) * t + Math.cos(state.time * 15 + i) * 4;
    ctx.fillStyle = i % 2 ? '#fff0ba' : pal.glow;
    ctx.globalAlpha = 0.45 + 0.55 * Math.sin(state.time * 9 + i) ** 2;
    ctx.fillRect(px - 1.5, py - 1.5, 3, 3);
  }
  ctx.restore();
}

function drawSkyBodies(ctx, state, site, width, height, pal) {
  ctx.save();
  const seed = hashString(site.id);
  const x = width * (0.72 - (seed % 17) / 100);
  const y = 105 + (seed % 53);
  const r = 34 + (seed % 21);
  const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 3.5);
  glow.addColorStop(0, `${pal.glow}aa`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, r * 3.5, 0, TAU);
  ctx.fill();
  const body = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r);
  body.addColorStop(0, '#fff1c9');
  body.addColorStop(1, site.color ?? '#d8893d');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,235,180,0.28)';
  for (let i = 0; i < 40; i++) {
    const sx = (i * 97 + seed % 200) % width;
    const sy = (i * 53 + seed % 100) % 250;
    ctx.globalAlpha = 0.18 + (i % 4) * 0.06;
    ctx.beginPath();
    ctx.moveTo(sx - 2, sy);
    ctx.lineTo(sx + 2, sy);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBackTerrain(ctx, site, camX, width, horizon, pal, parallax, amplitude, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = pal.dark;
  ctx.beginPath();
  ctx.moveTo(0, horizon + 80);
  for (let sx = -20; sx <= width + 20; sx += 18) {
    const wx = camX * parallax + sx;
    const y = horizon + Math.sin(wx * 0.008 + parallax * 8) * amplitude + Math.sin(wx * 0.021) * amplitude * 0.28;
    ctx.lineTo(sx, y);
  }
  ctx.lineTo(width + 20, 720);
  ctx.lineTo(-20, 720);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawGround(ctx, site, camX, width, height, pal) {
  const offset = width * 0.48 - camX;
  ctx.save();
  const grad = ctx.createLinearGradient(0, 420, 0, height);
  grad.addColorStop(0, pal.ground);
  grad.addColorStop(0.42, pal.dark);
  grad.addColorStop(1, '#090807');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-30, height);
  for (let sx = -30; sx <= width + 30; sx += 10) {
    const wx = camX + sx - width * 0.48;
    ctx.lineTo(sx, surfaceTerrainHeight(site, wx));
  }
  ctx.lineTo(width + 30, height);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,225,160,0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let sx = -20; sx <= width + 20; sx += 10) {
    const wx = camX + sx - width * 0.48;
    const y = surfaceTerrainHeight(site, wx);
    if (sx === -20) ctx.moveTo(sx, y);
    else ctx.lineTo(sx, y);
  }
  ctx.stroke();

  ctx.globalAlpha = 0.23;
  ctx.strokeStyle = '#050707';
  for (let band = 22; band < 120; band += 26) {
    ctx.beginPath();
    for (let sx = -20; sx <= width + 20; sx += 15) {
      const wx = camX + sx - width * 0.48;
      const y = surfaceTerrainHeight(site, wx) + band + Math.sin(wx * 0.03 + band) * 4;
      if (sx === -20) ctx.moveTo(sx, y);
      else ctx.lineTo(sx, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawSurfaceDetails(ctx, state, site, camX, width, height, pal) {
  const random = mulberry32(hashString(site.id) ^ 0x77aa);
  const offset = width * 0.48 - camX;
  ctx.save();
  for (let i = 0; i < 80; i++) {
    const wx = -1000 + random() * 2100;
    const sx = wx + offset;
    if (sx < -30 || sx > width + 30) continue;
    const gy = surfaceTerrainHeight(site, wx);
    const h = 6 + random() * 28;
    const type = random();
    ctx.strokeStyle = type > 0.5 ? `${pal.glow}99` : 'rgba(20,17,12,0.56)';
    ctx.lineWidth = 1 + random() * 1.3;
    ctx.beginPath();
    ctx.moveTo(sx, gy + 1);
    ctx.quadraticCurveTo(sx + (random() - 0.5) * 12, gy - h * 0.65, sx + (random() - 0.5) * 20, gy - h);
    ctx.stroke();
    if (type > 0.82) {
      ctx.fillStyle = pal.glow;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.arc(sx + (random() - 0.5) * 20, gy - h, 2.4, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
  ctx.restore();
}

function drawLander(ctx, x, y, pal) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#0c272e';
  ctx.strokeStyle = '#74d9c6';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-32, -4);
  ctx.lineTo(-18, -42);
  ctx.lineTo(20, -42);
  ctx.lineTo(34, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e2a94f';
  ctx.fillRect(-12, -36, 24, 16);
  ctx.strokeRect(-12, -36, 24, 16);
  ctx.strokeStyle = '#f0c56a';
  ctx.beginPath();
  ctx.moveTo(-24, -4);
  ctx.lineTo(-40, 20);
  ctx.moveTo(24, -4);
  ctx.lineTo(40, 20);
  ctx.moveTo(-12, -4);
  ctx.lineTo(-12, 18);
  ctx.moveTo(12, -4);
  ctx.lineTo(12, 18);
  ctx.stroke();
  ctx.fillStyle = pal.glow;
  ctx.beginPath();
  ctx.arc(0, -46, 4, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawSampleSeams(ctx, state, site, camX, width, pal) {
  const offset = width * 0.48 - camX;
  for (const spot of state.rover.spots ?? []) {
    const sx = spot.x + offset;
    if (sx < -50 || sx > width + 50) continue;
    const gy = surfaceTerrainHeight(site, spot.x);
    ctx.save();
    ctx.globalAlpha = spot.extracted ? 0.28 : 0.92;
    ctx.strokeStyle = spot.extracted ? 'rgba(255,255,255,0.3)' : pal.glow;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx - 18, gy + 4);
    ctx.lineTo(sx - 3, gy - 16);
    ctx.lineTo(sx + 13, gy + 3);
    ctx.stroke();
    if (!spot.extracted) {
      ctx.fillStyle = pal.glow;
      ctx.beginPath();
      ctx.arc(sx - 3, gy - 16, 4 + Math.sin(state.time * 4 + spot.x) * 1.2, 0, TAU);
      ctx.fill();
      drawText(ctx, 'SAMPLE SEAM', sx, gy - 34, { size: 8, color: pal.glow, weight: 900, align: 'center', spacing: 1.3 });
    }
    ctx.restore();
  }
}

function drawRoverTracks(ctx, state, site, camX, width, pal) {
  const rover = state.rover;
  const offset = width * 0.48 - camX;
  ctx.save();
  ctx.strokeStyle = 'rgba(20,13,10,0.42)';
  ctx.lineWidth = 3;
  for (const lane of [-8, 8]) {
    ctx.beginPath();
    for (let step = 0; step < 22; step++) {
      const wx = rover.x - 250 + step * 12;
      const sx = wx + offset;
      const gy = surfaceTerrainHeight(site, wx) + lane * 0.35 + 3;
      if (step === 0) ctx.moveTo(sx, gy);
      else ctx.lineTo(sx, gy);
    }
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(240,197,106,0.13)';
  ctx.lineWidth = 1;
  for (let tick = 0; tick < 18; tick++) {
    const wx = rover.x - 235 + tick * 15;
    const sx = wx + offset;
    const gy = surfaceTerrainHeight(site, wx) + 3;
    ctx.beginPath();
    ctx.moveTo(sx - 5, gy - 3);
    ctx.lineTo(sx + 5, gy + 3);
    ctx.stroke();
  }
  // Contact shadow grounds the rover in the terrain instead of floating over it.
  const rx = rover.x + offset;
  const gy = surfaceTerrainHeight(site, rover.x);
  const shadow = ctx.createRadialGradient(rx, gy + 8, 2, rx, gy + 8, 72);
  shadow.addColorStop(0, 'rgba(0,0,0,0.42)');
  shadow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.ellipse(rx, gy + 8, 74, 13, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawRover(ctx, x, y, rover, pal, time) {
  ctx.save();
  ctx.translate(x, y);
  const tilt = clamp(rover.vx * 0.002, -0.18, 0.18);
  ctx.rotate(tilt);
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#0b252b';
  ctx.strokeStyle = '#78dbc8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(-35, -27, 66, 24, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e2a94f';
  ctx.fillRect(-7, -39, 24, 17);
  ctx.strokeStyle = '#f0c56a';
  ctx.strokeRect(-7, -39, 24, 17);
  ctx.fillStyle = '#9de8da';
  ctx.fillRect(1, -35, 12, 8);
  ctx.strokeStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(28, -21);
  ctx.lineTo(49, -7);
  ctx.lineTo(58, 4);
  ctx.stroke();
  if (rover.drill > 0) {
    ctx.strokeStyle = '#fff0ba';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(55, 2);
    ctx.lineTo(65 + Math.sin(time * 30) * 2, 16);
    ctx.stroke();
    for (let chip = 0; chip < 13; chip++) {
      const phase = (time * 7 + chip * 0.61) % 1;
      ctx.globalAlpha = 1 - phase;
      ctx.fillStyle = chip % 3 ? '#f0c56a' : '#fff0ba';
      ctx.fillRect(57 + chip * 2.4 + phase * 34, 12 - phase * (28 + chip * 3), 2.5, 2.5);
    }
    ctx.globalAlpha = 1;
  }
  for (const wx of [-24, -6, 15, 31]) {
    ctx.fillStyle = '#071014';
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(wx, -2, 9, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(240,197,106,0.55)';
    ctx.beginPath();
    ctx.moveTo(wx - 6, -2);
    ctx.lineTo(wx + 6, -2);
    ctx.moveTo(wx, -8);
    ctx.lineTo(wx, 4);
    ctx.stroke();
  }
  if (rover.extractionPulse > 0) {
    ctx.globalAlpha = rover.extractionPulse;
    ctx.strokeStyle = pal.glow;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -18, 44 * (1 - rover.extractionPulse + 0.3), 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSurfaceWeather(ctx, state, site, width, height, pal) {
  ctx.save();
  const intensity = clamp(site.danger / 80, 0.2, 0.9);
  ctx.strokeStyle = pal.glow;
  ctx.lineWidth = 1;
  for (let i = 0; i < 70 * intensity; i++) {
    const x = (i * 97 + state.time * 90 * (1 + i % 3)) % (width + 80) - 40;
    const y = (i * 61 + state.time * 150) % height;
    ctx.globalAlpha = 0.12 + (i % 5) * 0.025;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 10, y + 32);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSurfaceHud(ctx, state, site, width, height) {
  drawTopHud(ctx, state, width);
  drawExpeditionLog(ctx, state, width);
  const rover = state.rover;

  panel(ctx, 16, 72, 220, 124, { accent: COLORS.copper, alpha: 0.78 });
  sectionTitle(ctx, 'Rover sortie', 30, 93, COLORS.copper);
  drawText(ctx, site.name, 30, 119, { size: 21, color: COLORS.ink, font: TYPE.display, weight: 900 });
  drawText(ctx, `${site.biome} · danger ${site.danger}`, 30, 139, { size: 10, color: COLORS.inkDim, weight: 800 });
  meter(ctx, 30, 154, 176, 8, rover.integrity / 100, rover.integrity < 35 ? COLORS.danger : COLORS.teal, { label: 'integrity' });
  drawText(ctx, `${Math.round(rover.integrity)}% integrity`, 30, 179, { size: 11, color: COLORS.ink, weight: 800 });

  panel(ctx, width / 2 - 210, height - 108, 420, 68, { accent: COLORS.brass, alpha: 0.84, active: rover.drill > 0 });
  smallCaps(ctx, rover.drill > 0 ? 'sample winch extracting' : rover.returnReady ? 'return ready' : 'surface objective', width / 2 - 190, height - 86, rover.drill > 0 ? COLORS.brassBright : COLORS.teal);
  drawText(ctx, rover.drill > 0 ? 'Hold the seam steady' : rover.returnReady ? 'Press X at the skiff' : `${rover.cargo}/${rover.maxCargo} vials secured`, width / 2 - 190, height - 64, { size: 18, color: COLORS.ink, font: TYPE.display, weight: 900 });
  meter(ctx, width / 2 + 60, height - 83, 118, 9, rover.drill || rover.cargo / rover.maxCargo, COLORS.brassBright);
  drawText(ctx, 'E drill · X return', width / 2 + 118, height - 55, { size: 10, color: COLORS.inkDim, weight: 800, align: 'center' });

  drawControlStrip(ctx, width, height, true);
}
