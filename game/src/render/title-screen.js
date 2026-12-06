import { COLORS, TYPE, CAMPAIGN } from '../config.js';
import { drawText, TAU } from '../utils.js';
import { panel, buttonFrame, smallCaps, sectionTitle } from './canvas-tools.js';
import { drawStarfield, drawSilkDust } from './starfield.js';
import { drawBarque } from './ship-art.js';
import { drawCentralStar } from './planet-art.js';

export function renderTitle(ctx, state, width, height) {
  const realm = state.universe.realms.get('naranj');
  drawStarfield(ctx, state, realm, width, height, { x: state.time * 10, y: 0 });
  drawSilkDust(ctx, state, width, height, { x: state.time * 18, y: 0 }, '#d9a441');
  drawCentralStar(ctx, width * 0.75, height * 0.28, realm, state.time);

  ctx.save();
  const arc = ctx.createRadialGradient(width * 0.72, height * 0.55, 40, width * 0.72, height * 0.55, 330);
  arc.addColorStop(0, 'rgba(217,164,65,0.22)');
  arc.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = arc;
  ctx.fillRect(0, 0, width, height);
  drawBarque(ctx, width * 0.69 + Math.sin(state.time * 0.7) * 8, height * 0.48 + Math.cos(state.time * 0.9) * 6, -0.2, 2.2, { thrusting: true });

  smallCaps(ctx, 'a complete keyboard-and-mouse expedition', 86, 92, COLORS.teal);
  drawText(ctx, 'EMBERGLASS', 82, 160, { size: 64, color: COLORS.ink, font: TYPE.display, weight: 900, spacing: 2.2 });
  drawText(ctx, 'ASTROLABE', 86, 210, { size: 30, color: COLORS.brassBright, font: TYPE.display, weight: 900, spacing: 8 });
  drawText(ctx, 'Chart a burning silk-road of worlds. Land rover vials out of hostile biomes,', 88, 248, { size: 13, color: COLORS.inkDim, weight: 650 });
  drawText(ctx, 'seal guild contracts, refit the barque, and bring the atlas home before veilfall.', 88, 271, { size: 13, color: COLORS.inkDim, weight: 650 });

  panel(ctx, 86, 292, 420, 136, { accent: COLORS.brass, alpha: 0.72 });
  sectionTitle(ctx, 'Campaign contents', 108, 322, COLORS.brass);
  const lines = [
    ['6 star-realms', '30 chartable wonders'],
    ['18 contracts', '36 tracked stages'],
    ['12 working refits', '24 feats · 140 medallions'],
    [`${CAMPAIGN.days}-day clock`, 'fuel, stores, hull, brass, data']
  ];
  lines.forEach(([a, b], i) => {
    drawText(ctx, a, 110, 350 + i * 20, { size: 11, color: COLORS.teal, weight: 900 });
    drawText(ctx, b, 238, 350 + i * 20, { size: 11, color: COLORS.ink, weight: 760 });
  });

  panel(ctx, 86, 452, 420, 102, { accent: COLORS.teal, alpha: 0.65 });
  sectionTitle(ctx, 'Core loop', 108, 480, COLORS.teal);
  drawText(ctx, 'FLY → SCAN → LAND → SAMPLE → LOG → REFIT → RETURN', 108, 508, { size: 12, color: COLORS.ink, weight: 900 });
  drawText(ctx, 'Every scan alters contract choices; every route spends fuel and time.', 108, 531, { size: 10, color: COLORS.inkDim, weight: 700 });

  buttonFrame(ctx, 88, 586, 174, 42, 'Begin expedition', true, COLORS.brass);
  buttonFrame(ctx, 278, 586, 142, 42, 'How to play', false, COLORS.teal);
  drawText(ctx, 'ENTER begins · H help · original procedural art and WebAudio, no network assets', 88, 656, { size: 10, color: COLORS.inkDim, weight: 700 });

  drawHelpCard(ctx, state, width, height);
  ctx.restore();
}

function drawHelpCard(ctx, state, width, height) {
  if (!state.ui.help) return;
  panel(ctx, width - 500, 438, 414, 204, { accent: COLORS.teal, alpha: 0.9 });
  sectionTitle(ctx, 'Piloting', width - 468, 468, COLORS.teal);
  const rows = [
    ['W / A / D / S', 'thrust, turn, brake with visible drift'],
    ['Click space', 'pin a course; the barque auto-burns toward it'],
    ['SPACE / right mouse', 'hold a scan beam on nearby wonders'],
    ['E · L · TAB · R · C · J', 'dock, land, chart, refit, contracts, journal'],
    ['Surface', 'A/D drive, W hop, E drill, X winch home']
  ];
  rows.forEach(([key, text], i) => {
    drawText(ctx, key, width - 468, 496 + i * 25, { size: 10, color: COLORS.brassBright, weight: 900 });
    drawText(ctx, text, width - 318, 496 + i * 25, { size: 10, color: COLORS.inkDim, weight: 700 });
  });
}

export function titleClick(state, x, y) {
  if (x >= 88 && x <= 262 && y >= 586 && y <= 628) return 'start';
  if (x >= 278 && x <= 420 && y >= 586 && y <= 628) return 'help';
  return null;
}
