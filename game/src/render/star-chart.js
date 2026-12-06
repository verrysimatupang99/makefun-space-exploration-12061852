import { COLORS, TYPE, CAMPAIGN } from '../config.js';
import { drawText, roundRect, clamp } from '../utils.js';
import { panel, sectionTitle, smallCaps, meter, line, buttonFrame } from './canvas-tools.js';
import { chartLayout, routeBetween, canJump, homeReadyText } from '../sim/navigation.js';
import { REALM_LINKS } from '../data/realms.js';
import { contractCompletionCount, contractStageCount } from '../sim/progression.js';
import { drawStarfield } from './starfield.js';

export function renderStarChart(ctx, state, width, height) {
  const realm = state.universe.realms.get(state.realmId);
  drawStarfield(ctx, state, realm, width, height, { x: 0, y: 0 });
  ctx.save();
  ctx.fillStyle = 'rgba(2,7,10,0.7)';
  ctx.fillRect(0, 0, width, height);

  panel(ctx, 42, 62, 786, 604, { accent: COLORS.brass, alpha: 0.88 });
  drawText(ctx, 'The Emberglass Astrolabe', 72, 112, { size: 35, color: COLORS.ink, font: TYPE.display, weight: 900 });
  drawText(ctx, '6 realms · 30 wonders · 18 contracts/36 stages · 12 refits · 24 feats · 140 medallions', 74, 138, { size: 13, color: COLORS.brassBright, weight: 800 });
  drawText(ctx, 'Click a linked seal to spend fuel and days. Red routes are expensive; deeper realms hold richer scans and harsher surfaces.', 74, 160, { size: 11, color: COLORS.inkDim, weight: 600 });

  const cx = 424;
  const cy = 420;
  drawAstrolabeRings(ctx, cx, cy, state.time);
  drawRouteNetwork(ctx, state, cx, cy);
  drawRealmNodes(ctx, state, cx, cy);

  panel(ctx, 846, 62, 392, 604, { accent: COLORS.teal, alpha: 0.88 });
  sectionTitle(ctx, 'Expedition position', 874, 94, COLORS.teal);
  statLine(ctx, 'Wonders charted', `${state.scanned.size}/30`, 874, 126, COLORS.brassBright);
  statLine(ctx, 'Contract seals', `${contractCompletionCount(state)}/18`, 874, 158, COLORS.brassBright);
  statLine(ctx, 'Medallions', `${state.seals.size}/140`, 874, 190, COLORS.teal);
  statLine(ctx, 'Feats', `${state.feats.size}/24`, 874, 222, COLORS.teal);
  statLine(ctx, 'Campaign clock', `Day ${state.day.toFixed(1)} / ${CAMPAIGN.days}`, 874, 254, state.day > 48 ? COLORS.danger : COLORS.ink);
  meter(ctx, 874, 270, 310, 8, state.scanned.size / CAMPAIGN.targetWonders, COLORS.brassBright, { label: 'required atlas progress' });

  sectionTitle(ctx, 'Campaign rule', 874, 318, COLORS.brass);
  drawWrapped(ctx, homeReadyText(state), 874, 340, 312, 13, COLORS.ink);
  drawWrapped(ctx, 'Fuel buys distance. Days buy certainty. Every scan changes the next route: contracts ask for specific biomes, while deeper relics pay enough data to skip backward and finish stronger.', 874, 382, 312, 11, COLORS.inkDim);

  sectionTitle(ctx, 'Nearest unresolved contacts', 874, 476, COLORS.teal);
  const unresolved = state.universe.sites.filter((site) => !state.scanned.has(site.id)).slice(0, 6);
  unresolved.forEach((site, i) => {
    const y = 501 + i * 22;
    ctx.fillStyle = site.kind === 'anomaly' ? COLORS.brassBright : COLORS.teal;
    ctx.beginPath();
    ctx.arc(882, y - 4, 3, 0, Math.PI * 2);
    ctx.fill();
    drawText(ctx, site.name, 894, y, { size: 11, color: COLORS.ink, weight: 750 });
    drawText(ctx, site.realmName, 1176, y, { size: 9, color: COLORS.inkDim, weight: 700, align: 'right' });
  });

  buttonFrame(ctx, 1104, 618, 96, 30, 'Close', false, COLORS.brass);
  drawText(ctx, 'TAB / ESC close', 1152, 658, { size: 9, color: COLORS.inkDim, align: 'center', weight: 700 });
  ctx.restore();
}

function drawAstrolabeRings(ctx, cx, cy, time) {
  ctx.save();
  ctx.strokeStyle = 'rgba(217,164,65,0.12)';
  for (let r = 72; r <= 280; r += 52) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(101,224,202,0.13)';
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * Math.PI * 2 + time * 0.015;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 64, cy + Math.sin(a) * 64);
    ctx.lineTo(cx + Math.cos(a) * 284, cy + Math.sin(a) * 284);
    ctx.stroke();
  }
  ctx.restore();
}

function chartPoint(cx, cy, id) {
  const p = chartLayout()[id];
  return { x: cx + p.x * 0.92, y: cy + p.y * 0.82 };
}

function drawRouteNetwork(ctx, state, cx, cy) {
  for (const link of REALM_LINKS) {
    const a = chartPoint(cx, cy, link.from);
    const b = chartPoint(cx, cy, link.to);
    const active = link.from === state.realmId || link.to === state.realmId;
    const expensive = link.fuel >= 18;
    const color = active ? (expensive ? 'rgba(228,82,82,0.72)' : 'rgba(217,164,65,0.7)') : 'rgba(117,147,150,0.18)';
    line(ctx, a.x, a.y, b.x, b.y, color, active ? 2.3 : 1.1, active ? [9, 7] : [3, 9]);
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    if (active) {
      roundRect(ctx, mx - 43, my - 12, 86, 23, 6);
      ctx.fillStyle = 'rgba(5,22,28,0.88)';
      ctx.fill();
      ctx.strokeStyle = expensive ? 'rgba(228,82,82,0.8)' : 'rgba(217,164,65,0.7)';
      ctx.stroke();
      drawText(ctx, `${link.fuel}F · ${link.days.toFixed(1)}D`, mx, my + 4, { size: 10, color: expensive ? COLORS.danger : COLORS.brassBright, weight: 900, align: 'center' });
    }
  }
}

function drawRealmNodes(ctx, state, cx, cy) {
  for (const realm of state.universe.realms.values()) {
    const p = chartPoint(cx, cy, realm.id);
    const current = realm.id === state.realmId;
    const visited = state.visitedRealms.has(realm.id);
    const route = routeBetween(state.realmId, realm.id);
    const check = route ? canJump(state, realm.id) : { ok: false };
    const scannedHere = state.universe.sites.filter((site) => site.realm === realm.id && state.scanned.has(site.id)).length;
    ctx.save();
    if (current) {
      ctx.shadowColor = realm.color;
      ctx.shadowBlur = 20;
    }
    ctx.fillStyle = current ? `${realm.color}dd` : visited ? '#12343a' : '#0b2028';
    ctx.strokeStyle = current ? '#fff0ba' : route ? (check.ok ? COLORS.brassBright : COLORS.danger) : 'rgba(120,145,145,0.55)';
    ctx.lineWidth = current ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 28);
    ctx.lineTo(p.x + 28, p.y);
    ctx.lineTo(p.x, p.y + 28);
    ctx.lineTo(p.x - 28, p.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = current ? '#061015' : realm.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, current ? 9 : 6, 0, Math.PI * 2);
    ctx.fill();
    drawText(ctx, realm.name, p.x, p.y + 48, { size: 12, color: current ? COLORS.brassBright : COLORS.ink, weight: 900, align: 'center' });
    drawText(ctx, `${scannedHere}/5 charted · danger ${realm.danger}`, p.x, p.y + 64, { size: 9, color: COLORS.inkDim, weight: 700, align: 'center' });
    if (current) {
      ctx.strokeStyle = '#fff0ba';
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 40 + Math.sin(state.time * 3) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }
}

function statLine(ctx, label, value, x, y, color) {
  smallCaps(ctx, label, x, y, COLORS.inkDim);
  drawText(ctx, value, x + 310, y, { size: 17, color, weight: 900, align: 'right' });
}

function drawWrapped(ctx, text, x, y, width, size, color) {
  const words = text.split(' ');
  const lines = [];
  let lineText = '';
  ctx.save();
  ctx.font = `700 ${size}px Inter, ui-sans-serif, system-ui, sans-serif`;
  for (const word of words) {
    const test = lineText ? `${lineText} ${word}` : word;
    if (ctx.measureText(test).width > width && lineText) {
      lines.push(lineText);
      lineText = word;
    } else lineText = test;
  }
  if (lineText) lines.push(lineText);
  ctx.restore();
  lines.slice(0, 5).forEach((line, i) => drawText(ctx, line, x, y + i * (size + 5), { size, color, weight: 650 }));
}
