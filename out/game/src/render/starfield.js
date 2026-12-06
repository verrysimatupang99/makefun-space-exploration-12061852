import { COLORS } from '../config.js';
import { hashString, mulberry32, TAU } from '../utils.js';

export function drawStarfield(ctx, state, realm, width, height, camera) {
  const seed = hashString(realm?.id ?? 'void');
  const random = mulberry32(seed);
  const base = ctx.createLinearGradient(0, 0, width, height);
  base.addColorStop(0, '#02070b');
  base.addColorStop(0.42, '#071721');
  base.addColorStop(1, '#030b10');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, width, height);

  drawNebula(ctx, width * 0.78 - camera.x * 0.018, height * 0.18 - camera.y * 0.014, 430, realm?.color ?? COLORS.copper, 0.11);
  drawNebula(ctx, width * 0.16 - camera.x * 0.012, height * 0.82 - camera.y * 0.017, 390, COLORS.tealDim, 0.1);
  drawNebula(ctx, width * 0.48 - camera.x * 0.009, height * 0.5 - camera.y * 0.011, 520, realm?.accent ?? COLORS.blue, 0.045);

  for (let layer = 0; layer < 3; layer++) {
    const count = [120, 90, 55][layer];
    const depth = [0.015, 0.032, 0.06][layer];
    const sizeBase = [0.7, 1.1, 1.7][layer];
    for (let i = 0; i < count; i++) {
      const rx = random();
      const ry = random();
      const twinkle = 0.55 + 0.45 * Math.sin(state.time * (0.5 + random() * 1.5) + i);
      const x = ((rx * width * 1.35 - camera.x * depth) % (width + 80) + width + 80) % (width + 80) - 40;
      const y = ((ry * height * 1.35 - camera.y * depth) % (height + 80) + height + 80) % (height + 80) - 40;
      const r = sizeBase * (0.4 + random() * 0.9);
      ctx.globalAlpha = (0.23 + layer * 0.18) * twinkle;
      ctx.fillStyle = random() > 0.86 ? '#f2c783' : random() > 0.7 ? '#9edbd2' : '#e8edf0';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
      if (layer === 2 && i % 12 === 0) {
        ctx.globalAlpha *= 0.32;
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(x - r * 4, y);
        ctx.lineTo(x + r * 4, y);
        ctx.moveTo(x, y - r * 4);
        ctx.lineTo(x, y + r * 4);
        ctx.stroke();
      }
    }
  }
  ctx.globalAlpha = 1;
}

function drawNebula(ctx, x, y, radius, color, alpha) {
  ctx.save();
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(0.42, color);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.ellipse(x, y, radius * 1.35, radius * 0.52, -0.35, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = alpha * 0.55;
  ctx.filter = 'blur(18px)';
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.ellipse(x - radius * 0.2, y + radius * 0.08, radius * 0.9, radius * 0.38, 0.25, 0, TAU);
  ctx.fill();
  ctx.filter = 'none';
  ctx.restore();
}

export function drawSilkDust(ctx, state, width, height, camera, tint = '#d9a441') {
  ctx.save();
  ctx.strokeStyle = tint;
  ctx.lineWidth = 0.7;
  for (let i = 0; i < 34; i++) {
    const y = ((i * 67 + state.time * 4 - camera.y * 0.03) % (height + 90) + height + 90) % (height + 90) - 45;
    const x = ((i * 173 - camera.x * 0.025) % (width + 140) + width + 140) % (width + 140) - 70;
    ctx.globalAlpha = 0.04 + (i % 5) * 0.012;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + 45, y - 20, x + 90, y + 20, x + 170, y - 5);
    ctx.stroke();
  }
  ctx.restore();
}
