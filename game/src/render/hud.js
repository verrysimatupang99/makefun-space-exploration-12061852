import { COLORS, TYPE, CAMPAIGN, CONTROL_COPY } from '../config.js';
import { drawText, clamp, formatNumber } from '../utils.js';
import { panel, meter, sectionTitle, smallCaps, buttonFrame, bodyCopy, line } from './canvas-tools.js';
import { contractCompletionCount } from '../sim/progression.js';
import { FEATS } from '../data/commendations.js';

function resourceChip(ctx, x, label, value, max, color, w = 82) {
  ctx.save();
  ctx.fillStyle = 'rgba(7,24,31,0.82)';
  ctx.strokeStyle = `${color}77`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, 8, w, 38, 6);
  ctx.fill();
  ctx.stroke();
  smallCaps(ctx, label, x + 8, 19, color);
  drawText(ctx, max ? `${Math.round(value)}/${max}` : formatNumber(value), x + 8, 39, { size: 15, color: COLORS.ink, weight: 800 });
  meter(ctx, x + 8, 42, w - 16, 3, max ? value / max : 1, color);
  ctx.restore();
  return x + w + 6;
}

export function drawTopHud(ctx, state, width) {
  ctx.save();
  const grad = ctx.createLinearGradient(0, 0, 0, 70);
  grad.addColorStop(0, 'rgba(2,8,12,0.94)');
  grad.addColorStop(1, 'rgba(2,8,12,0.58)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, 58);
  line(ctx, 0, 58, width, 58, 'rgba(217,164,65,0.35)', 1);

  drawText(ctx, 'EMBERGLASS', 18, 24, { size: 18, color: COLORS.ink, font: TYPE.display, weight: 900, spacing: 1.5 });
  drawText(ctx, 'ASTROLABE', 18, 41, { size: 10, color: COLORS.brass, weight: 900, spacing: 3.1 });

  let x = 176;
  x = resourceChip(ctx, x, 'fuel', state.resources.fuel, state.resources.maxFuel, COLORS.brass, 86);
  x = resourceChip(ctx, x, 'hull', state.resources.hull, state.resources.maxHull, COLORS.hull, 86);
  x = resourceChip(ctx, x, 'stores', state.resources.stores, state.resources.maxStores, COLORS.teal, 86);
  x = resourceChip(ctx, x, 'brass', state.resources.brass, 0, COLORS.brassBright, 78);
  x = resourceChip(ctx, x, 'data', state.resources.data, 0, COLORS.blue, 78);

  const scanText = `${state.scanned.size}/30 wonders`;
  drawText(ctx, scanText.toUpperCase(), width / 2 + 74, 22, { size: 14, color: COLORS.brassBright, weight: 900, spacing: 1.1 });
  drawText(ctx, `${contractCompletionCount(state)}/18 contracts · ${state.refits.length}/12 refits · ${state.seals.size}/140 seals`, width / 2 + 74, 40, { size: 10, color: COLORS.inkDim, weight: 700 });

  const buttons = ['chart', 'contracts', 'journal', 'refit'];
  let bx = width - 330;
  for (const label of buttons) {
    buttonFrame(ctx, bx, 10, label === 'contracts' ? 86 : 70, 30, label, state.overlay === label || (label === 'chart' && state.mode === 'chart'), label === 'refit' ? COLORS.copper : COLORS.teal);
    bx += label === 'contracts' ? 92 : 76;
  }
  ctx.restore();
}

export function drawCampaignPanel(ctx, state) {
  panel(ctx, 14, 70, 204, 130, { accent: COLORS.brass, alpha: 0.76 });
  sectionTitle(ctx, 'Expedition', 28, 91);
  drawText(ctx, `${state.scanned.size}/30 charted`, 28, 116, { size: 21, color: COLORS.ink, font: TYPE.display, weight: 900 });
  meter(ctx, 28, 126, 174, 7, state.scanned.size / CAMPAIGN.targetWonders, COLORS.brassBright);
  const missing = Math.max(0, CAMPAIGN.targetWonders - state.scanned.size);
  drawText(ctx, missing ? `${missing} more to close the atlas` : 'atlas ready — return home', 28, 144, { size: 10, color: missing ? COLORS.brassBright : COLORS.success, weight: 850 });
  const left = Math.max(0, CAMPAIGN.days - state.day);
  drawText(ctx, `home by day ${CAMPAIGN.days} · ${left.toFixed(1)}d left`, 28, 162, { size: 10, color: left < 10 ? COLORS.danger : COLORS.inkDim, weight: 700 });
  const sealed = contractCompletionCount(state);
  drawText(ctx, `contracts ${sealed}/18 · feats ${state.feats.size}/${FEATS.length}`, 28, 179, { size: 10, color: COLORS.teal, weight: 800 });
  drawText(ctx, `day ${state.day.toFixed(1)}`, 28, 195, { size: 10, color: COLORS.inkDim, weight: 700 });
}

export function drawExpeditionLog(ctx, state, width) {
  const x = width - 306;
  panel(ctx, x, 70, 292, 152, { accent: COLORS.teal, alpha: 0.78 });
  sectionTitle(ctx, 'Expedition log · what was found', x + 14, 91, COLORS.teal);
  const entries = state.log.slice(0, 3);
  let y = 112;
  for (const entry of entries) {
    const color = entry.type === 'discovery' ? COLORS.teal : entry.type === 'danger' || entry.type === 'defeat' ? COLORS.danger : entry.type === 'contract' ? COLORS.brassBright : COLORS.inkDim;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x + 18, y - 4, 3, 0, Math.PI * 2);
    ctx.fill();
    drawText(ctx, `Day ${entry.day.toFixed(1)}`, x + 28, y, { size: 9, color, weight: 900 });
    const text = entry.text.replace(/^Day\s+\d+(\.\d+)?\s·\s*/, '');
    bodyCopy(ctx, text, x + 28, y + 12, 246, { size: 10, color: COLORS.ink, lineHeight: 12, maxLines: 2 });
    y += 42;
  }
}

export function drawContextConsole(ctx, state, width, height, context = {}) {
  const w = 438;
  const x = width / 2 - w / 2;
  const y = height - 112;
  panel(ctx, x, y, w, 70, { accent: context.color ?? COLORS.teal, alpha: 0.84, active: Boolean(context.active) });
  smallCaps(ctx, context.kicker ?? 'astrolabe ready', x + 18, y + 18, context.color ?? COLORS.teal);
  drawText(ctx, context.title ?? 'No contact selected', x + 18, y + 40, { size: 18, color: COLORS.ink, font: TYPE.display, weight: 900 });
  drawText(ctx, context.subtitle ?? 'Click space to plot a course', x + 18, y + 58, { size: 10, color: COLORS.inkDim, weight: 700 });
  if (typeof context.progress === 'number') {
    meter(ctx, x + w - 134, y + 26, 108, 9, context.progress, context.color ?? COLORS.teal);
    drawText(ctx, `${Math.round(context.progress * 100)}%`, x + w - 80, y + 55, { size: 11, color: COLORS.ink, weight: 900, align: 'center' });
  }
}

export function drawControlStrip(ctx, width, height, surface = false) {
  ctx.save();
  const copy = surface ? 'A/D drive rover · W hop · E drill · X return to skiff · TAB chart' : CONTROL_COPY;
  drawText(ctx, copy, width / 2, height - 14, { size: 10, color: 'rgba(243,230,200,0.64)', weight: 700, align: 'center', alpha: 0.88 });
  ctx.restore();
}

export function drawMiniMap(ctx, state, width, height) {
  const x = width - 174;
  const y = height - 128;
  panel(ctx, x, y, 158, 92, { accent: COLORS.brass, alpha: 0.68 });
  smallCaps(ctx, 'drift position', x + 14, y + 18, COLORS.brass);
  const cx = x + 79;
  const cy = y + 56;
  ctx.save();
  ctx.strokeStyle = 'rgba(117,214,180,0.23)';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 58, 24, 0, 0, Math.PI * 2);
  ctx.stroke();
  for (const site of state.universe.sites.filter((s) => s.realm === state.realmId)) {
    const px = cx + site.orbit / 650 * 58 * Math.cos(site.angle);
    const py = cy + site.orbit / 650 * 24 * Math.sin(site.angle);
    ctx.fillStyle = state.scanned.has(site.id) ? COLORS.brassBright : COLORS.teal;
    ctx.globalAlpha = state.scanned.has(site.id) ? 1 : 0.5;
    ctx.beginPath();
    ctx.arc(px, py, site.kind === 'anomaly' ? 2.8 : 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = COLORS.danger;
  const sx = cx + state.ship.x / 650 * 58;
  const sy = cy + state.ship.y / 650 * 24;
  ctx.beginPath();
  ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
  ctx.fill();
  drawText(ctx, state.realmId.toUpperCase(), cx, y + 86, { size: 8, color: COLORS.inkDim, weight: 900, align: 'center', spacing: 1.2 });
  ctx.restore();
}

export function drawCoreLoopRibbon(ctx, width, height) {
  const items = ['FLY', 'SCAN', 'LAND', 'SAMPLE', 'LOG', 'REFIT'];
  const totalW = 512;
  const x0 = width / 2 - totalW / 2;
  const y = height - 156;
  ctx.save();
  panel(ctx, x0 - 18, y - 16, totalW + 36, 40, { accent: COLORS.brass, alpha: 0.72 });
  smallCaps(ctx, 'core loop', x0, y + 5, COLORS.brass);
  let x = x0 + 82;
  items.forEach((item, index) => {
    drawText(ctx, item, x, y + 6, { size: 10, color: index === 1 ? COLORS.teal : COLORS.ink, weight: 900, spacing: 0.9 });
    if (index < items.length - 1) drawText(ctx, '→', x + 55, y + 6, { size: 10, color: COLORS.brass, weight: 900 });
    x += 68;
  });
  ctx.restore();
}

export function drawFlightHud(ctx, state, width, height, context) {
  drawTopHud(ctx, state, width);
  drawCampaignPanel(ctx, state);
  drawExpeditionLog(ctx, state, width);
  drawCoreLoopRibbon(ctx, width, height);
  drawContextConsole(ctx, state, width, height, context);
  drawMiniMap(ctx, state, width, height);
  drawControlStrip(ctx, width, height, false);

  if (state.ui.scanHint > 0) {
    drawText(ctx, 'HOLD SPACE — SCANNING CONTACT', width / 2, 82, { size: 12, color: COLORS.teal, weight: 900, align: 'center', alpha: clamp(state.ui.scanHint, 0, 1), spacing: 1.5 });
  }
}
