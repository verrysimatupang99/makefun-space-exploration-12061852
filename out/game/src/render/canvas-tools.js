import { COLORS, TYPE } from '../config.js';
import { clamp, roundRect, drawText, wrapText } from '../utils.js';

export function panel(ctx, x, y, w, h, options = {}) {
  const { accent = COLORS.brass, alpha = 0.86, radius = 8, active = false } = options;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 5;
  roundRect(ctx, x, y, w, h, radius);
  ctx.fillStyle = `rgba(5, 22, 28, ${alpha})`;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = active ? accent : `${accent}66`;
  ctx.lineWidth = active ? 1.7 : 1;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 1.5);
  ctx.lineTo(x + w - 10, y + 1.5);
  ctx.stroke();
  ctx.restore();
}

export function meter(ctx, x, y, w, h, ratio, color, options = {}) {
  const { back = 'rgba(255,255,255,0.08)', label = '', value = '', vertical = false } = options;
  ctx.save();
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = back;
  ctx.fill();
  const r = clamp(ratio, 0, 1);
  if (vertical) {
    const fillH = h * r;
    roundRect(ctx, x, y + h - fillH, w, fillH, h / 2);
  } else {
    roundRect(ctx, x, y, Math.max(h, w * r), h, h / 2);
  }
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.11)';
  ctx.lineWidth = 1;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.stroke();
  if (label) drawText(ctx, label, x, y - 4, { size: 9, color: COLORS.inkDim, weight: 700, spacing: 1.4 });
  if (value) drawText(ctx, value, x + w + 7, y + h - 1, { size: 11, color: COLORS.ink, weight: 700 });
  ctx.restore();
}

export function sectionTitle(ctx, text, x, y, color = COLORS.brass) {
  drawText(ctx, text.toUpperCase(), x, y, { size: 10, color, weight: 800, spacing: 1.8 });
  ctx.save();
  ctx.strokeStyle = `${color}55`;
  ctx.beginPath();
  ctx.moveTo(x, y + 7);
  ctx.lineTo(x + 110, y + 7);
  ctx.stroke();
  ctx.restore();
}

export function bodyCopy(ctx, text, x, y, width, options = {}) {
  const { size = 13, color = COLORS.inkDim, lineHeight = 17, maxLines = 4 } = options;
  const font = `${options.weight ?? 500} ${size}px ${TYPE.ui}`;
  const lines = wrapText(ctx, text, width, font).slice(0, maxLines);
  lines.forEach((line, i) => drawText(ctx, line, x, y + i * lineHeight, { size, color, weight: options.weight ?? 500 }));
  return lines.length * lineHeight;
}

export function smallCaps(ctx, text, x, y, color = COLORS.inkDim, align = 'left') {
  drawText(ctx, text.toUpperCase(), x, y, { size: 9, color, weight: 800, align, spacing: 1.6 });
}

export function iconDiamond(ctx, x, y, r, color, fill = true) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r, y);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r, y);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = color;
    ctx.fill();
  } else {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

export function glowCircle(ctx, x, y, radius, color, alpha = 0.25) {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.colorStops = null;
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function line(ctx, x1, y1, x2, y2, color, width = 1, dash = null) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

export function buttonFrame(ctx, x, y, w, h, label, active = false, accent = COLORS.brass) {
  ctx.save();
  roundRect(ctx, x, y, w, h, 6);
  ctx.fillStyle = active ? `${accent}33` : 'rgba(255,255,255,0.035)';
  ctx.fill();
  ctx.strokeStyle = active ? accent : `${accent}66`;
  ctx.lineWidth = active ? 1.5 : 1;
  ctx.stroke();
  drawText(ctx, label.toUpperCase(), x + w / 2, y + h / 2 + 4, { size: 10, color: active ? COLORS.ink : accent, weight: 800, align: 'center', spacing: 1.1 });
  ctx.restore();
}
