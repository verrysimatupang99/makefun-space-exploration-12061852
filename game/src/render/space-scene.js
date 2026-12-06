import { COLORS } from '../config.js';
import { drawStarfield, drawSilkDust } from './starfield.js';
import { drawCentralStar, drawOrbitPath, drawSite, drawSiteLabel } from './planet-art.js';
import { drawBarque, drawVelocityVector } from './ship-art.js';
import { drawWorldParticles } from './effects.js';
import { sitePosition, sitesInRealm, nearestSite } from '../world/universe.js';
import { drawText, clamp, lerp } from '../utils.js';
import { line } from './canvas-tools.js';

export function makeCameraTransform(state, width, height) {
  const camera = state.camera;
  const zoom = camera.zoom;
  return {
    zoom,
    worldToScreen(wx, wy) {
      return [width / 2 + (wx - camera.x) * zoom, height / 2 + (wy - camera.y) * zoom];
    },
    screenToWorld(sx, sy) {
      return { x: camera.x + (sx - width / 2) / zoom, y: camera.y + (sy - height / 2) / zoom };
    }
  };
}

export function updateCamera(state, dt, width, height) {
  const ship = state.ship;
  const targetZoom = state.capture?.focusZoom ?? (ship.scanBeam > 0.2 ? 0.82 : 0.74);
  state.camera.targetZoom = targetZoom;
  state.camera.zoom = lerp(state.camera.zoom, state.camera.targetZoom, 1 - Math.pow(0.02, dt));
  const lookX = state.capture?.focusX ?? (ship.x + ship.vx * 0.42);
  const lookY = state.capture?.focusY ?? (ship.y + ship.vy * 0.42);
  state.camera.x = lerp(state.camera.x, lookX, 1 - Math.pow(0.015, dt));
  state.camera.y = lerp(state.camera.y, lookY, 1 - Math.pow(0.015, dt));
  if (ship.impact > 0) {
    state.camera.shake = Math.max(state.camera.shake, ship.impact * 6);
  }
  state.camera.shake = Math.max(0, state.camera.shake - dt * 14);
}

export function renderSpaceScene(ctx, state, width, height) {
  const realm = state.universe.realms.get(state.realmId);
  const camera = state.camera;
  drawStarfield(ctx, state, realm, width, height, camera);
  drawSilkDust(ctx, state, width, height, camera, realm.color);

  const shakeX = (Math.random() - 0.5) * camera.shake;
  const shakeY = (Math.random() - 0.5) * camera.shake;
  const transform = makeCameraTransform(state, width, height);
  const wts = (wx, wy) => {
    const [x, y] = transform.worldToScreen(wx, wy);
    return [x + shakeX, y + shakeY];
  };

  const [cx, cy] = wts(0, 0);
  drawRealmPhenomena(ctx, state, realm, width, height, wts);
  const sites = sitesInRealm(state.universe, state.realmId);
  for (const site of sites) drawOrbitPath(ctx, cx, cy, site, state.scanned.has(site.id));
  drawCentralStar(ctx, cx, cy, realm, state.time);

  const near = nearestSite(state.universe, state.realmId, state.ship.x, state.ship.y, state.day, 340);
  for (const site of sites) {
    const p = sitePosition(site, state.day);
    const [x, y] = wts(p.x, p.y);
    if (x < -160 || x > width + 160 || y < -150 || y > height + 150) continue;
    const selected = state.ship.scanTarget?.id === site.id || near?.site.id === site.id;
    drawSite(ctx, site, x, y, state.time, {
      detailed: true,
      scanProgress: site.scanProgress || 0,
      discovered: state.scanned.has(site.id),
      selected,
      zoom: transform.zoom
    });
    const labelAlpha = selected || state.scanned.has(site.id) ? 1 : 0.52;
    const labelSite = { ...site, size: site.size * transform.zoom };
    drawSiteLabel(ctx, labelSite, x, y, state.scanned.has(site.id), labelAlpha);
    if (selected && !state.scanned.has(site.id)) {
      drawText(ctx, `${Math.round((site.scanProgress || 0) * 100)}% RESONANCE`, x, y - labelSite.size - 24, { size: 9, color: COLORS.teal, weight: 900, align: 'center', spacing: 1.3 });
    }
  }

  if (state.ship.waypoint) {
    const [wx, wy] = wts(state.ship.waypoint.x, state.ship.waypoint.y);
    const [sx, sy] = wts(state.ship.x, state.ship.y);
    line(ctx, sx, sy, wx, wy, 'rgba(217,164,65,0.38)', 1.4, [6, 7]);
    ctx.save();
    ctx.strokeStyle = COLORS.brassBright;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(wx, wy, 10 + Math.sin(state.time * 4) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (state.ship.scanTarget && state.ship.scanBeam > 0) {
    const p = sitePosition(state.ship.scanTarget, state.day);
    const [tx, ty] = wts(p.x, p.y);
    const [sx, sy] = wts(state.ship.x, state.ship.y);
    ctx.save();
    const beamAlpha = clamp(state.ship.scanBeam, 0, 1);
    ctx.globalAlpha = beamAlpha;
    const grad = ctx.createLinearGradient(sx, sy, tx, ty);
    grad.addColorStop(0, 'rgba(101,224,202,0.75)');
    grad.addColorStop(0.5, 'rgba(240,197,106,0.38)');
    grad.addColorStop(1, 'rgba(101,224,202,0.12)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    const mx = (sx + tx) / 2 + Math.sin(state.time * 7) * 16;
    const my = (sy + ty) / 2 + Math.cos(state.time * 5) * 12;
    ctx.quadraticCurveTo(mx, my, tx, ty);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.stroke();
    for (let mote = 0; mote < 9; mote++) {
      const t = (mote + 1) / 10;
      const bx = sx + (tx - sx) * t + Math.sin(state.time * 5 + mote) * 5;
      const by = sy + (ty - sy) * t + Math.cos(state.time * 4 + mote) * 5;
      ctx.fillStyle = mote % 2 ? 'rgba(101,224,202,0.82)' : 'rgba(255,240,186,0.78)';
      ctx.beginPath();
      ctx.arc(bx, by, 1.8 + (mote % 3) * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawWorldParticles(ctx, state, (wx, wy) => wts(wx, wy));
  const [sx, sy] = wts(state.ship.x, state.ship.y);
  drawVelocityVector(ctx, sx, sy, state.ship.vx * transform.zoom, state.ship.vy * transform.zoom, 1);
  drawBarque(ctx, sx, sy, state.ship.angle, state.capture?.shipScale ?? 1.35, {
    thrusting: state.ship.thrusting,
    scanBeam: state.ship.scanBeam > 0.15,
    impact: state.ship.impact
  });

  // Vignette and subtle glass grain: this makes the vector scene read as a lit
  // place rather than a flat diagram while remaining fully procedural canvas art.
  ctx.save();
  const vignette = ctx.createRadialGradient(width / 2, height / 2, height * 0.2, width / 2, height / 2, height * 0.82);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.38)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
  ctx.globalAlpha = 0.06;
  ctx.fillStyle = '#f3e6c8';
  for (let y = 0; y < height; y += 4) ctx.fillRect(0, y, width, 0.5);
  ctx.restore();
}

function drawRealmPhenomena(ctx, state, realm, width, height, wts) {
  ctx.save();
  if (realm.id === 'gulshan') {
    // Living reef-currents: broad rose/teal filaments that make the system read
    // as a place rather than a static orbit diagram.
    for (let band = 0; band < 7; band++) {
      const alpha = 0.072 + band * 0.009;
      ctx.strokeStyle = band % 2 ? `rgba(117,214,180,${alpha})` : `rgba(215,109,117,${alpha})`;
      ctx.lineWidth = 8 + band * 2;
      ctx.beginPath();
      for (let step = 0; step <= 34; step++) {
        const wx = -640 + step * 38;
        const wy = -280 + band * 82 + Math.sin(step * 0.55 + state.time * 0.25 + band) * 34;
        const [sx, sy] = wts(wx, wy);
        if (step === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }
    for (let i = 0; i < 42; i++) {
      const wx = -520 + ((i * 97) % 1040);
      const wy = -330 + ((i * 151) % 650);
      const [sx, sy] = wts(wx, wy);
      const pulse = 0.35 + 0.65 * Math.abs(Math.sin(state.time * 0.7 + i));
      ctx.fillStyle = i % 3 ? `rgba(117,214,180,${0.17 * pulse})` : `rgba(240,197,106,${0.2 * pulse})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.4 + (i % 4), 0, Math.PI * 2);
      ctx.fill();
    }
    // Glassfin seed-fish migrate along the reef bands; at screenshot scale they
    // read as living texture rather than decorative noise.
    for (let i = 0; i < 18; i++) {
      const lane = i % 6;
      const wx = -570 + ((i * 137 + state.time * 9) % 1140);
      const wy = -272 + lane * 82 + Math.sin((wx + 640) * 0.014 + lane) * 34;
      const [sx, sy] = wts(wx, wy);
      if (sx < -20 || sx > width + 20 || sy < -20 || sy > height + 20) continue;
      const dir = Math.sin(i * 2.1) * 0.28;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(dir);
      ctx.fillStyle = i % 2 ? 'rgba(117,214,180,0.32)' : 'rgba(240,197,106,0.28)';
      ctx.beginPath();
      ctx.moveTo(5.5, 0);
      ctx.lineTo(-4.5, -2.8);
      ctx.lineTo(-2, 0);
      ctx.lineTo(-4.5, 2.8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  } else {
    // Other realms get quieter but still distinctive ion lanes.
    ctx.strokeStyle = `${realm.color}22`;
    ctx.lineWidth = 5;
    for (let band = 0; band < 4; band++) {
      ctx.beginPath();
      for (let step = 0; step <= 28; step++) {
        const wx = -620 + step * 46;
        const wy = -260 + band * 145 + Math.sin(step * 0.45 + band * 2 + state.time * 0.12) * 28;
        const [sx, sy] = wts(wx, wy);
        if (step === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function flightContext(state) {
  const target = state.ship.scanTarget;
  if (target) {
    const progress = state.scanned.has(target.id) ? 1 : (target.scanProgress || 0);
    return {
      kicker: state.scanned.has(target.id) ? 'charted wonder' : 'resonance contact',
      title: target.name,
      subtitle: `${target.biome} · danger ${target.danger} · hold SPACE to scan${target.kind === 'haven' ? ' · E dock' : ''}`,
      progress,
      color: state.scanned.has(target.id) ? COLORS.brassBright : COLORS.teal,
      active: progress > 0 && progress < 1
    };
  }
  if (state.ship.waypoint) {
    return { kicker: 'course pinned', title: 'Autopilot burning', subtitle: 'Fuel and time make this route a commitment', progress: null, color: COLORS.brass };
  }
  return { kicker: 'deep-range survey', title: 'Choose a wonder', subtitle: 'Click to plot; every scan feeds contracts, seals and the log', progress: null, color: COLORS.brass };
}
