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
  const targetZoom = ship.scanBeam > 0.2 ? 0.82 : 0.74;
  state.camera.targetZoom = targetZoom;
  state.camera.zoom = lerp(state.camera.zoom, state.camera.targetZoom, 1 - Math.pow(0.02, dt));
  const lookX = ship.x + ship.vx * 0.42;
  const lookY = ship.y + ship.vy * 0.42;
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
      selected
    });
    const labelAlpha = selected || state.scanned.has(site.id) ? 1 : 0.52;
    drawSiteLabel(ctx, site, x, y, state.scanned.has(site.id), labelAlpha);
    if (selected && !state.scanned.has(site.id)) {
      drawText(ctx, `${Math.round((site.scanProgress || 0) * 100)}% RESONANCE`, x, y - site.size - 22, { size: 9, color: COLORS.teal, weight: 900, align: 'center', spacing: 1.3 });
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
    ctx.restore();
  }

  drawWorldParticles(ctx, state, (wx, wy) => wts(wx, wy));
  const [sx, sy] = wts(state.ship.x, state.ship.y);
  drawVelocityVector(ctx, sx, sy, state.ship.vx * transform.zoom, state.ship.vy * transform.zoom, 1);
  drawBarque(ctx, sx, sy, state.ship.angle, 1.35, {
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
