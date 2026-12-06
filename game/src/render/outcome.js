import { COLORS, TYPE, CAMPAIGN } from '../config.js';
import { drawText, formatNumber, TAU } from '../utils.js';
import { panel, sectionTitle, meter, buttonFrame, smallCaps } from './canvas-tools.js';
import { drawStarfield } from './starfield.js';
import { drawBarque } from './ship-art.js';
import { contractCompletionCount } from '../sim/progression.js';
import { REALM_LINKS } from '../data/realms.js';

export function renderOutcome(ctx, state, width, height) {
  drawStarfield(ctx, state, state.universe.realms.get(state.realmId), width, height, { x: 0, y: 0 });
  ctx.fillStyle = 'rgba(2,7,10,0.52)';
  ctx.fillRect(0, 0, width, height);

  const victory = state.outcome?.type === 'victory';
  panel(ctx, 166, 82, 948, 548, { accent: victory ? COLORS.brassBright : COLORS.danger, alpha: 0.9 });
  smallCaps(ctx, victory ? 'expedition complete' : 'expedition failed', 640, 124, victory ? COLORS.brassBright : COLORS.danger, 'center');
  drawText(ctx, victory ? 'The Emberglass Atlas Comes Home' : (state.outcome?.title ?? 'The Road Went Dark'), 640, 171, { size: 34, color: COLORS.ink, font: TYPE.display, weight: 900, align: 'center' });
  drawText(ctx, `${state.scanned.size} wonders charted in ${state.day.toFixed(1)} days`, 640, 202, { size: 15, color: victory ? COLORS.brassBright : COLORS.inkDim, weight: 900, align: 'center' });
  drawText(ctx, victory
    ? 'Saray-of-Lamps raises every harbor lantern as the astrolabe is read aloud: contracts, vials, medallions and route choices become a single navigable memory.'
    : 'The road network remains unfinished. The astrolabe keeps what was witnessed, but the harbor never receives its closing page.',
    640, 229, { size: 11, color: COLORS.inkDim, weight: 650, align: 'center' });

  const stats = [
    ['WONDERS', `${state.scanned.size}/30`, COLORS.teal],
    ['CONTRACTS', `${contractCompletionCount(state)}/18`, COLORS.brassBright],
    ['FEATS', `${state.feats.size}/24`, COLORS.teal],
    ['SEALS', `${state.seals.size}/140`, COLORS.blue],
    ['BRASS', formatNumber(state.resources.brass), COLORS.brassBright],
    ['DATA', formatNumber(state.resources.data), COLORS.blue]
  ];
  stats.forEach(([label, value, color], i) => {
    const x = 216 + i * 142;
    panel(ctx, x, 264, 124, 62, { accent: color, alpha: 0.52 });
    smallCaps(ctx, label, x + 62, 284, color, 'center');
    drawText(ctx, value, x + 62, 311, { size: 19, color: COLORS.ink, weight: 900, align: 'center' });
  });

  drawText(ctx, '6 REALMS · 30 WONDERS · 18 CONTRACTS · 36 STAGES · 12 REFITS · 24 FEATS · 140 MEDALLIONS', 640, 352, { size: 10, color: COLORS.brassBright, weight: 900, align: 'center', spacing: 1.2 });
  drawRouteProof(ctx, state, 226, 382, 828, 94);
  drawOutcomeRoster(ctx, state, 226, 496, 828, 74);
  drawBarque(ctx, 1068, 153, -0.38, 0.82, { thrusting: victory, scanBeam: victory });

  buttonFrame(ctx, 478, 588, 150, 32, 'New expedition', false, COLORS.teal);
  buttonFrame(ctx, 652, 588, 150, 32, 'Title screen', false, COLORS.brass);
}

function drawRouteProof(ctx, state, x, y, w, h) {
  panel(ctx, x, y, w, h, { accent: COLORS.teal, alpha: 0.45 });
  sectionTitle(ctx, 'Route proof', x + 18, y + 24, COLORS.teal);
  const stops = state.stats.routeProof.slice(-10);
  if (!stops.length) return;
  const spacing = (w - 120) / Math.max(1, stops.length - 1);
  ctx.save();
  ctx.strokeStyle = 'rgba(217,164,65,0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  stops.forEach((realmId, i) => {
    const px = x + 58 + i * spacing;
    const py = y + 58 + Math.sin(i * 1.7) * 10;
    if (i) {
      const prevX = x + 58 + (i - 1) * spacing;
      const prevY = y + 58 + Math.sin((i - 1) * 1.7) * 10;
      ctx.moveTo(prevX, prevY);
      ctx.lineTo(px, py);
    }
  });
  ctx.stroke();
  stops.forEach((realmId, i) => {
    const realm = state.universe.realms.get(realmId);
    const px = x + 58 + i * spacing;
    const py = y + 58 + Math.sin(i * 1.7) * 10;
    ctx.fillStyle = realm?.color ?? COLORS.teal;
    ctx.beginPath();
    ctx.arc(px, py, i === stops.length - 1 ? 6 : 4.5, 0, TAU);
    ctx.fill();
    drawText(ctx, (realm?.name ?? realmId).split(' ')[0].toUpperCase(), px, py + 20, { size: 8, color: COLORS.inkDim, weight: 800, align: 'center', spacing: 0.8 });
  });
  ctx.restore();
}

function drawOutcomeRoster(ctx, state, x, y, w, h) {
  panel(ctx, x, y, w, h, { accent: COLORS.brass, alpha: 0.42 });
  sectionTitle(ctx, 'Latest commendations', x + 18, y + 23, COLORS.brass);
  const feats = [...state.feats].slice(-6).map((id) => id.replaceAll('-', ' '));
  const text = feats.length ? feats.join(' · ') : 'No feats yet — the next expedition needs a braver first scan.';
  drawText(ctx, text, x + 18, y + 48, { size: 11, color: COLORS.ink, weight: 760 });
}

export function outcomeClick(state, x, y) {
  if (x >= 478 && x <= 628 && y >= 588 && y <= 620) return 'new';
  if (x >= 652 && x <= 802 && y >= 588 && y <= 620) return 'title';
  return null;
}
