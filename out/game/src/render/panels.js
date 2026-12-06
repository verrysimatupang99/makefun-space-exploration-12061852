import { COLORS, TYPE } from '../config.js';
import { drawText, clamp, formatNumber } from '../utils.js';
import { panel, sectionTitle, smallCaps, meter, buttonFrame, bodyCopy } from './canvas-tools.js';
import { CONTRACTS } from '../data/contracts.js';
import { UPGRADES } from '../data/upgrades.js';
import { FEATS, SEALS } from '../data/commendations.js';
import { buyRefit, buyService, sellDataForBrass, serviceCost } from '../sim/economy.js';

export function renderOverlay(ctx, state, width, height) {
  if (!state.overlay) return;
  ctx.save();
  ctx.fillStyle = 'rgba(1,5,7,0.56)';
  ctx.fillRect(0, 0, width, height);
  if (state.overlay === 'contracts') renderContractsPanel(ctx, state, width, height);
  else if (state.overlay === 'journal') renderJournalPanel(ctx, state, width, height);
  else if (state.overlay === 'refit' || state.overlay === 'harbor') renderRefitPanel(ctx, state, width, height);
  ctx.restore();
}

function overlayFrame(ctx, title, subtitle, width, height, accent = COLORS.brass) {
  panel(ctx, 82, 62, width - 164, height - 116, { accent, alpha: 0.94 });
  drawText(ctx, title, 116, 113, { size: 32, color: COLORS.ink, font: TYPE.display, weight: 900 });
  drawText(ctx, subtitle, 118, 137, { size: 12, color: COLORS.inkDim, weight: 700 });
  buttonFrame(ctx, width - 190, 86, 92, 30, 'Close', false, accent);
}

export function renderContractsPanel(ctx, state, width, height) {
  overlayFrame(ctx, 'Guild Contract Ledger', 'Eighteen two-stage commissions; each stage is tracked from real scans, samples, jumps and survival.', width, height, COLORS.brass);
  const sealed = [...state.contractState.values()].filter((c) => c.sealed).length;
  drawText(ctx, `${sealed}/18 sealed · rewards increase with the Guild Abacus refit`, 116, 166, { size: 12, color: COLORS.brassBright, weight: 900 });
  const startX = 116;
  const startY = 188;
  const cardW = 512;
  const cardH = 58;
  CONTRACTS.forEach((contract, index) => {
    const col = Math.floor(index / 9);
    const row = index % 9;
    const x = startX + col * (cardW + 28);
    const y = startY + row * (cardH + 8);
    const progress = state.contractState.get(contract.id);
    const objective = contract.stages[Math.min(progress.stage, contract.stages.length - 1)];
    const done = progress.sealed;
    panel(ctx, x, y, cardW, cardH, { accent: done ? COLORS.brassBright : COLORS.teal, alpha: done ? 0.68 : 0.56, active: !done && progress.stage > 0 });
    ctx.fillStyle = done ? COLORS.brassBright : COLORS.teal;
    ctx.beginPath();
    ctx.arc(x + 18, y + 18, 4, 0, Math.PI * 2);
    ctx.fill();
    drawText(ctx, contract.name, x + 32, y + 21, { size: 13, color: done ? COLORS.brassBright : COLORS.ink, weight: 900 });
    drawText(ctx, `${contract.guild} · stage ${Math.min(progress.stage + 1, 2)}/2`, x + cardW - 16, y + 20, { size: 9, color: COLORS.inkDim, weight: 800, align: 'right' });
    drawText(ctx, done ? `SEALED · paid ${contract.reward.brass} brass / ${contract.reward.data} data` : objective.label, x + 32, y + 41, { size: 10, color: done ? COLORS.inkDim : COLORS.teal, weight: 760 });
    meter(ctx, x + cardW - 118, y + 39, 96, 5, done ? 1 : progress.progress / Math.max(1, objective.count), done ? COLORS.brassBright : COLORS.teal);
  });
}

export function renderRefitPanel(ctx, state, width, height) {
  overlayFrame(ctx, 'Saray Refit Drydock', 'Services and twelve functional refits. Docked ships spend brass; every installation changes a real system.', width, height, COLORS.copper);
  const docked = state.ship.docked || state.realmId === 'naranj';
  drawText(ctx, docked ? `brass available: ${formatNumber(state.resources.brass)}` : 'not docked: return to Saray-of-Lamps or a station to buy', 116, 166, { size: 12, color: docked ? COLORS.brassBright : COLORS.danger, weight: 900 });

  panel(ctx, 116, 188, 278, 410, { accent: COLORS.teal, alpha: 0.58 });
  sectionTitle(ctx, 'Harbor services', 134, 216, COLORS.teal);
  serviceRow(ctx, state, 'fuel', 'Bunker 12 fuel', 134, 248);
  serviceRow(ctx, state, 'hull', 'Repair 14 hull', 134, 310);
  serviceRow(ctx, state, 'stores', 'Pack 4 stores', 134, 372);
  panel(ctx, 134, 426, 226, 72, { accent: COLORS.brass, alpha: 0.45 });
  drawText(ctx, 'Broker data', 150, 451, { size: 14, color: COLORS.ink, weight: 900 });
  drawText(ctx, '40 data → 52 brass', 150, 471, { size: 10, color: COLORS.brassBright, weight: 800 });
  buttonFrame(ctx, 286, 448, 54, 28, 'sell', state.resources.data >= 40, COLORS.brass);
  drawText(ctx, 'Hotkeys: 1 fuel · 2 hull · 3 stores · 4 sell data', 134, 532, { size: 10, color: COLORS.inkDim, weight: 700 });
  drawText(ctx, 'The drydock is fully usable with the mouse.', 134, 552, { size: 10, color: COLORS.inkDim, weight: 700 });

  const gridX = 424;
  const gridY = 188;
  UPGRADES.forEach((upgrade, index) => {
    const col = index % 3;
    const row = Math.floor(index / 3);
    const x = gridX + col * 246;
    const y = gridY + row * 102;
    const owned = state.refits.includes(upgrade.id);
    const affordable = state.resources.brass >= upgrade.cost && docked;
    panel(ctx, x, y, 228, 92, { accent: owned ? COLORS.brassBright : COLORS.copper, alpha: owned ? 0.66 : 0.54, active: affordable && !owned });
    smallCaps(ctx, upgrade.slot, x + 14, y + 20, owned ? COLORS.brassBright : COLORS.copper);
    drawText(ctx, upgrade.name, x + 14, y + 40, { size: 13, color: COLORS.ink, weight: 900 });
    bodyCopy(ctx, upgrade.desc, x + 14, y + 57, 164, { size: 9, color: COLORS.inkDim, lineHeight: 11, maxLines: 2 });
    drawText(ctx, owned ? 'INSTALLED' : `${upgrade.cost} brass`, x + 210, y + 78, { size: 10, color: owned ? COLORS.brassBright : affordable ? COLORS.teal : COLORS.danger, weight: 900, align: 'right' });
  });
}

function serviceRow(ctx, state, service, label, x, y) {
  const cost = serviceCost(state, service);
  panel(ctx, x, y, 226, 52, { accent: COLORS.teal, alpha: 0.42 });
  drawText(ctx, label, x + 14, y + 21, { size: 13, color: COLORS.ink, weight: 900 });
  drawText(ctx, `${cost} brass per use`, x + 14, y + 39, { size: 9, color: COLORS.inkDim, weight: 800 });
  buttonFrame(ctx, x + 162, y + 12, 48, 28, 'buy', state.resources.brass >= cost, COLORS.teal);
}

export function renderJournalPanel(ctx, state, width, height) {
  overlayFrame(ctx, 'Expedition Journal & Medallion Wall', 'Feats, medallions and the found-log are persistent evidence of what the expedition actually did.', width, height, COLORS.teal);
  panel(ctx, 116, 166, 344, 430, { accent: COLORS.brass, alpha: 0.56 });
  sectionTitle(ctx, '24 feats', 134, 194, COLORS.brass);
  FEATS.slice(0, 12).forEach((feat, i) => {
    const owned = state.feats.has(feat.id);
    const y = 220 + i * 29;
    ctx.fillStyle = owned ? COLORS.brassBright : 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.arc(142, y - 4, 4, 0, Math.PI * 2);
    ctx.fill();
    drawText(ctx, feat.name, 154, y, { size: 11, color: owned ? COLORS.ink : COLORS.inkDim, weight: 850 });
    drawText(ctx, feat.desc, 154, y + 12, { size: 8, color: COLORS.inkDim, weight: 650 });
  });

  panel(ctx, 486, 166, 358, 430, { accent: COLORS.teal, alpha: 0.56 });
  sectionTitle(ctx, '140 medallions', 504, 194, COLORS.teal);
  drawText(ctx, `${state.seals.size}/140 struck`, 504, 221, { size: 22, color: COLORS.ink, font: TYPE.display, weight: 900 });
  meter(ctx, 504, 232, 306, 8, state.seals.size / 140, COLORS.teal);
  for (let i = 0; i < 140; i++) {
    const col = i % 14;
    const row = Math.floor(i / 14);
    const x = 506 + col * 22;
    const y = 260 + row * 28;
    const seal = SEALS[i];
    const owned = state.seals.has(seal.id);
    ctx.fillStyle = owned ? (seal.kind === 'contract' ? COLORS.brassBright : seal.kind === 'sample' ? COLORS.teal : COLORS.blue) : 'rgba(255,255,255,0.07)';
    ctx.strokeStyle = owned ? 'rgba(255,240,186,0.5)' : 'rgba(255,255,255,0.06)';
    ctx.beginPath();
    ctx.arc(x, y, owned ? 6 : 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  drawText(ctx, '30 chart · 30 vial · 6 realm · 18 contract · 12 refit · 24 feat · 20 voyage', 504, 560, { size: 9, color: COLORS.inkDim, weight: 750 });

  panel(ctx, 870, 166, 326, 430, { accent: COLORS.brass, alpha: 0.56 });
  sectionTitle(ctx, 'Latest found-log', 888, 194, COLORS.brass);
  state.log.slice(0, 9).forEach((entry, i) => {
    const y = 222 + i * 40;
    const color = entry.type === 'discovery' ? COLORS.teal : entry.type === 'contract' ? COLORS.brassBright : entry.type === 'danger' ? COLORS.danger : COLORS.inkDim;
    drawText(ctx, `D${entry.day.toFixed(1)}`, 888, y, { size: 9, color, weight: 900 });
    bodyCopy(ctx, entry.text.replace(/^Day\s+\d+(\.\d+)?\s·\s*/, ''), 928, y, 244, { size: 9, color: COLORS.inkDim, lineHeight: 11, maxLines: 2 });
  });
}

export function handleOverlayClick(state, x, y) {
  if (!state.overlay) return false;
  const width = 1280;
  if (x >= width - 190 && x <= width - 98 && y >= 86 && y <= 116) {
    state.overlay = null;
    return true;
  }
  if (state.overlay === 'refit' || state.overlay === 'harbor') return handleRefitClick(state, x, y);
  return true;
}

function handleRefitClick(state, x, y) {
  if (!state.ship.docked && state.realmId !== 'naranj') return true;
  if (x >= 296 && x <= 344) {
    if (y >= 200 && y <= 228) return buyService(state, 'fuel');
    if (y >= 262 && y <= 290) return buyService(state, 'hull');
    if (y >= 324 && y <= 352) return buyService(state, 'stores');
  }
  if (x >= 286 && x <= 340 && y >= 448 && y <= 476) return sellDataForBrass(state);
  const gridX = 424;
  const gridY = 188;
  for (let index = 0; index < UPGRADES.length; index++) {
    const col = index % 3;
    const row = Math.floor(index / 3);
    const gx = gridX + col * 246;
    const gy = gridY + row * 102;
    if (x >= gx && x <= gx + 228 && y >= gy && y <= gy + 92) return buyRefit(state, UPGRADES[index].id);
  }
  return true;
}

export function handleOverlayHotkey(state, key) {
  if (!(state.overlay === 'refit' || state.overlay === 'harbor')) return false;
  if (key === '1') return buyService(state, 'fuel');
  if (key === '2') return buyService(state, 'hull');
  if (key === '3') return buyService(state, 'stores');
  if (key === '4') return sellDataForBrass(state);
  return false;
}
