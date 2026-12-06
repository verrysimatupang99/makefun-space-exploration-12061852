import { COLORS } from '../config.js';
import { hashString, mulberry32, TAU, clamp, drawText } from '../utils.js';
import { iconDiamond } from './canvas-tools.js';

function colorMix(hex, amount = 0.2) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, (n >> 16) + Math.round(255 * amount)));
  const g = Math.min(255, Math.max(0, ((n >> 8) & 255) + Math.round(255 * amount)));
  const b = Math.min(255, Math.max(0, (n & 255) + Math.round(255 * amount)));
  return `rgb(${r},${g},${b})`;
}

export function drawCentralStar(ctx, x, y, realm, time) {
  ctx.save();
  const pulse = 1 + Math.sin(time * 1.3) * 0.035;
  const radius = 54 * pulse;
  const glow = ctx.createRadialGradient(x, y, 0, x, y, 185);
  glow.addColorStop(0, 'rgba(255,220,136,0.92)');
  glow.addColorStop(0.18, 'rgba(239,127,69,0.36)');
  glow.addColorStop(0.58, `${realm.color}24`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 185, 0, TAU);
  ctx.fill();

  const core = ctx.createRadialGradient(x - 11, y - 13, 3, x, y, radius);
  core.addColorStop(0, '#fff6cd');
  core.addColorStop(0.48, '#f4b64f');
  core.addColorStop(1, '#bf4f35');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,230,160,0.55)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU + time * 0.05;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (radius + 8), y + Math.sin(a) * (radius + 8));
    ctx.lineTo(x + Math.cos(a) * (radius + 20 + (i % 3) * 5), y + Math.sin(a) * (radius + 20 + (i % 3) * 5));
    ctx.stroke();
  }
  ctx.restore();
}

export function drawOrbitPath(ctx, x, y, site, discovered) {
  ctx.save();
  ctx.strokeStyle = discovered ? 'rgba(240,197,106,0.18)' : 'rgba(130,170,177,0.095)';
  ctx.lineWidth = 1;
  ctx.setLineDash(discovered ? [] : [3, 8]);
  ctx.beginPath();
  ctx.ellipse(x, y, site.orbit, site.orbit * 0.72, 0, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

export function drawSite(ctx, sourceSite, x, y, time, options = {}) {
  const { detailed = true, scanProgress = 0, discovered = false, selected = false, zoom = 1 } = options;
  const site = zoom === 1 ? sourceSite : { ...sourceSite, size: sourceSite.size * zoom };
  ctx.save();
  if (site.kind === 'belt') drawBeltSite(ctx, site, x, y, time, discovered);
  else if (site.kind === 'anomaly') drawAnomalySite(ctx, site, x, y, time, discovered);
  else drawPlanetBody(ctx, site, x, y, time, detailed);

  if (scanProgress > 0 && scanProgress < 1) {
    ctx.strokeStyle = COLORS.teal;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, site.size + 13, -Math.PI / 2, -Math.PI / 2 + scanProgress * TAU);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(101,224,202,0.18)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(x, y, site.size + 13, -Math.PI / 2, -Math.PI / 2 + scanProgress * TAU);
    ctx.stroke();
  }
  if (discovered) {
    ctx.strokeStyle = 'rgba(240,197,106,0.45)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(x, y, site.size + 7 + Math.sin(time * 2) * 1.5, 0, TAU);
    ctx.stroke();
  }
  if (selected) {
    ctx.strokeStyle = COLORS.brassBright;
    ctx.lineWidth = 1.7;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.arc(x, y, site.size + 20, time * 0.7, time * 0.7 + TAU);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

function drawPlanetBody(ctx, site, x, y, time, detailed) {
  const r = site.size;
  const seed = hashString(site.id);
  const random = mulberry32(seed);
  const baseColor = bodyColor(site);
  ctx.save();
  const glow = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.1);
  glow.addColorStop(0, `${baseColor}44`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.1, 0, TAU);
  ctx.fill();

  const sphere = ctx.createRadialGradient(x - r * 0.45, y - r * 0.48, r * 0.08, x, y, r * 1.15);
  sphere.addColorStop(0, colorMix(baseColor, 0.32));
  sphere.addColorStop(0.36, baseColor);
  sphere.addColorStop(0.78, colorMix(baseColor, -0.2));
  sphere.addColorStop(1, '#050b10');
  ctx.fillStyle = sphere;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r - 1, 0, TAU);
  ctx.clip();
  if (site.body === 'gas') {
    for (let i = -5; i <= 5; i++) {
      const yy = y + i * r * 0.18 + Math.sin(time * 0.25 + i) * 1.8;
      ctx.fillStyle = i % 2 ? 'rgba(255,214,142,0.15)' : 'rgba(84,48,42,0.2)';
      ctx.beginPath();
      ctx.ellipse(x, yy, r * 1.1, r * (0.055 + random() * 0.035), Math.sin(i) * 0.05, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(238,126,69,0.35)';
    ctx.beginPath();
    ctx.ellipse(x + r * 0.32, y + r * 0.16, r * 0.28, r * 0.15, -0.2, 0, TAU);
    ctx.fill();
  } else if (site.body === 'ice') {
    ctx.strokeStyle = 'rgba(235,255,247,0.25)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.moveTo(x - r + random() * r * 0.5, y - r + random() * r * 2);
      ctx.bezierCurveTo(x - r * 0.3, y + (random() - 0.5) * r, x + r * 0.2, y + (random() - 0.5) * r, x + r, y - r + random() * r * 2);
      ctx.stroke();
    }
  } else {
    for (let i = 0; i < (detailed ? 18 : 8); i++) {
      const px = x + (random() - 0.5) * r * 1.6;
      const py = y + (random() - 0.5) * r * 1.6;
      const pr = r * (0.06 + random() * 0.16);
      ctx.fillStyle = site.body === 'ocean' ? 'rgba(159,219,205,0.14)' : site.body === 'rock' ? 'rgba(20,16,13,0.18)' : 'rgba(235,201,128,0.11)';
      ctx.beginPath();
      ctx.ellipse(px, py, pr * (1 + random()), pr, random() * Math.PI, 0, TAU);
      ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(0,0,0,0.26)';
  ctx.beginPath();
  ctx.arc(x + r * 0.38, y + r * 0.08, r * 0.92, -Math.PI / 2, Math.PI / 2);
  ctx.arc(x, y, r, Math.PI / 2, -Math.PI / 2, true);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = site.body === 'ice' ? 'rgba(178,246,226,0.42)' : `${site.accent ?? '#75d6b4'}66`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(x, y, r + 1.2, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

function bodyColor(site) {
  switch (site.body) {
    case 'ocean': return '#397f91';
    case 'ice': return '#a9c8c0';
    case 'rock': return '#8f7a63';
    case 'gas': return '#c98248';
    case 'asteroid': return '#796f65';
    default: return site.color ?? '#7b9d87';
  }
}

function drawBeltSite(ctx, site, x, y, time, discovered) {
  const random = mulberry32(hashString(site.id));
  const color = discovered ? '#d9a441' : bodyColor(site);
  ctx.save();
  for (let i = 0; i < 24; i++) {
    const a = random() * TAU + time * 0.04 * (i % 3 + 1);
    const rr = site.size * (0.28 + random() * 1.05);
    const px = x + Math.cos(a) * rr * 1.25;
    const py = y + Math.sin(a) * rr * 0.72;
    const s = 2 + random() * 6;
    ctx.fillStyle = i % 5 === 0 ? 'rgba(240,197,106,0.5)' : `${color}${discovered ? 'cc' : '99'}`;
    ctx.beginPath();
    ctx.moveTo(px, py - s);
    ctx.lineTo(px + s * 0.8, py);
    ctx.lineTo(px + s * 0.25, py + s);
    ctx.lineTo(px - s * 0.75, py + s * 0.35);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = discovered ? 'rgba(240,197,106,0.4)' : 'rgba(150,155,145,0.26)';
  ctx.setLineDash([4, 7]);
  ctx.beginPath();
  ctx.ellipse(x, y, site.size * 1.45, site.size * 0.85, 0, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

function drawCoralCrown(ctx, site, x, y, time, discovered) {
  const r = site.size;
  const accent = discovered ? COLORS.brassBright : '#75d6b4';
  ctx.save();
  const halo = ctx.createRadialGradient(x, y, 0, x, y, r * 2.8);
  halo.addColorStop(0, 'rgba(117,214,180,0.28)');
  halo.addColorStop(0.45, 'rgba(215,109,117,0.13)');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.8, 0, TAU);
  ctx.fill();

  ctx.shadowColor = accent;
  ctx.shadowBlur = 14;
  for (let arm = 0; arm < 9; arm++) {
    const a = arm / 9 * TAU + time * 0.045;
    const bend = (arm % 2 ? 0.42 : -0.36);
    const endX = x + Math.cos(a) * r * 1.12;
    const endY = y + Math.sin(a) * r * 0.86;
    const midX = x + Math.cos(a + bend) * r * 0.62;
    const midY = y + Math.sin(a + bend) * r * 0.5;
    ctx.strokeStyle = arm % 3 === 0 ? 'rgba(240,197,106,0.82)' : 'rgba(117,214,180,0.78)';
    ctx.lineWidth = arm % 3 === 0 ? 2.4 : 1.7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(midX, midY, endX, endY);
    ctx.stroke();
    ctx.fillStyle = arm % 3 === 0 ? '#f0c56a' : '#75d6b4';
    ctx.beginPath();
    ctx.arc(endX, endY, 2.4 + (arm % 2), 0, TAU);
    ctx.fill();
  }

  ctx.shadowBlur = 20;
  const core = ctx.createRadialGradient(x - r * 0.2, y - r * 0.25, 1, x, y, r * 0.48);
  core.addColorStop(0, '#fff4c7');
  core.addColorStop(0.44, '#75d6b4');
  core.addColorStop(1, '#143c43');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.moveTo(x, y - r * 0.5);
  ctx.lineTo(x + r * 0.42, y);
  ctx.lineTo(x, y + r * 0.5);
  ctx.lineTo(x - r * 0.42, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fff0ba';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = discovered ? 'rgba(240,197,106,0.65)' : 'rgba(117,214,180,0.46)';
  ctx.lineWidth = 1.2;
  for (let ring = 0; ring < 2; ring++) {
    ctx.setLineDash([10, 9]);
    ctx.beginPath();
    ctx.ellipse(x, y, r * (0.85 + ring * 0.3), r * (0.55 + ring * 0.18), time * (ring ? -0.11 : 0.14), 0, TAU);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * TAU - time * 0.18;
    const rr = r * (1.15 + (i % 4) * 0.13);
    ctx.fillStyle = i % 3 ? 'rgba(117,214,180,0.6)' : 'rgba(240,197,106,0.72)';
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.66, 1.3 + (i % 2) * 0.7, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawAnomalySite(ctx, site, x, y, time, discovered) {
  if (site.id === 'coral-crown') {
    drawCoralCrown(ctx, site, x, y, time, discovered);
    return;
  }
  const r = site.size;
  const accent = discovered ? COLORS.brassBright : site.accent ?? COLORS.teal;
  ctx.save();
  const pulse = 1 + Math.sin(time * 1.7 + hashString(site.id)) * 0.08;
  ctx.shadowColor = accent;
  ctx.shadowBlur = 18;
  if (site.body === 'gate') {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(x, y, r * (0.5 + i * 0.22) * pulse, r * (1.0 - i * 0.14) * pulse, time * 0.12 + i, 0, TAU);
      ctx.stroke();
    }
    iconDiamond(ctx, x, y, r * 0.22, '#fff0ba');
  } else if (site.body === 'station') {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + time * 0.08;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      ctx.stroke();
      ctx.fillStyle = '#0d2c32';
      ctx.fillRect(x + Math.cos(a) * r - 4, y + Math.sin(a) * r - 3, 8, 6);
    }
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.22, 0, TAU);
    ctx.fill();
  } else if (site.body === 'swarm') {
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * TAU + time * 0.35;
      const rr = r * (0.35 + (i % 4) * 0.18);
      iconDiamond(ctx, x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.7, 3.2, i % 3 ? accent : '#fff0ba');
    }
  } else {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * TAU - Math.PI / 2;
      const rr = r * (i % 2 ? 0.45 : 0.95) * pulse;
      const px = x + Math.cos(a) * rr;
      const py = y + Math.sin(a) * rr;
      if (i) ctx.lineTo(px, py);
      else ctx.moveTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = 'rgba(240,197,106,0.14)';
    ctx.fill();
    iconDiamond(ctx, x, y, r * 0.18 * pulse, accent);
  }
  ctx.shadowBlur = 0;
  ctx.restore();
}

export function drawSiteLabel(ctx, site, x, y, discovered, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const color = discovered ? COLORS.brassBright : COLORS.inkDim;
  drawText(ctx, site.name, x, y + site.size + 24, { size: 12, color, weight: 700, align: 'center' });
  drawText(ctx, discovered ? 'CHARTED' : site.kind.toUpperCase(), x, y + site.size + 39, { size: 8, color: discovered ? COLORS.teal : COLORS.inkDim, weight: 800, align: 'center', spacing: 1.4 });
  ctx.restore();
}
