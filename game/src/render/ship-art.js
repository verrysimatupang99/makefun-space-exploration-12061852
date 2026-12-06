import { COLORS } from '../config.js';
import { polygon, TAU } from '../utils.js';

export function drawBarque(ctx, x, y, angle, scale = 1, options = {}) {
  const { thrusting = false, scanBeam = false, impact = 0, ghost = false } = options;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.globalAlpha *= ghost ? 0.55 : 1;

  if (thrusting) {
    const flame = 16 + Math.sin(performance.now() * 0.018) * 4;
    const grad = ctx.createLinearGradient(-16, 0, -44 - flame, 0);
    grad.addColorStop(0, 'rgba(255,234,165,0.95)');
    grad.addColorStop(0.35, 'rgba(239,127,69,0.7)');
    grad.addColorStop(1, 'rgba(101,224,202,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-14, -5);
    ctx.bezierCurveTo(-32 - flame, -11, -40 - flame, 0, -32 - flame, 11);
    ctx.lineTo(-14, 5);
    ctx.closePath();
    ctx.fill();
  }

  ctx.shadowColor = impact > 0 ? COLORS.danger : 'rgba(240,197,106,0.5)';
  ctx.shadowBlur = impact > 0 ? 18 : 8;

  // Crescent silk sail, deliberately unlike a rocket: a navigation barque whose
  // curved vanes read instantly against both planets and dark space.
  const sailGradient = ctx.createLinearGradient(-12, -22, 18, 18);
  sailGradient.addColorStop(0, '#f5d88d');
  sailGradient.addColorStop(0.48, '#c77842');
  sailGradient.addColorStop(1, '#633a2c');
  ctx.fillStyle = sailGradient;
  ctx.strokeStyle = '#f0c56a';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-3, -23);
  ctx.bezierCurveTo(18, -18, 24, -3, 9, 14);
  ctx.bezierCurveTo(2, 8, -1, -3, -3, -23);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0b252b';
  ctx.strokeStyle = '#74d9c6';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-18, -7);
  ctx.lineTo(12, -8);
  ctx.lineTo(24, 0);
  ctx.lineTo(12, 8);
  ctx.lineTo(-18, 7);
  ctx.quadraticCurveTo(-24, 0, -18, -7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#e2a94f';
  polygon(ctx, [[-7, -6], [7, -5], [13, 0], [7, 5], [-7, 6], [-11, 0]]);
  ctx.fill();
  ctx.fillStyle = '#8be6d6';
  ctx.beginPath();
  ctx.ellipse(3, 0, 4.8, 3.2, 0, 0, TAU);
  ctx.fill();

  ctx.strokeStyle = '#f0c56a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-13, -5);
  ctx.lineTo(-4, -21);
  ctx.moveTo(-9, 6);
  ctx.lineTo(7, 13);
  ctx.stroke();

  ctx.fillStyle = '#f6e6be';
  ctx.beginPath();
  ctx.arc(-17, 0, 2.4, 0, TAU);
  ctx.fill();

  if (scanBeam) {
    ctx.strokeStyle = 'rgba(101,224,202,0.85)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 18 + Math.sin(performance.now() * 0.014) * 2, 0, TAU);
    ctx.stroke();
  }

  if (impact > 0) {
    ctx.globalAlpha = Math.min(0.8, impact);
    ctx.strokeStyle = '#ffdddd';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-21, -11);
    ctx.lineTo(25, 11);
    ctx.moveTo(-18, 11);
    ctx.lineTo(20, -12);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawVelocityVector(ctx, x, y, vx, vy, zoom = 1) {
  const speed = Math.hypot(vx, vy);
  if (speed < 12) return;
  const len = Math.min(90, speed * 0.42) * zoom;
  const a = Math.atan2(vy, vx);
  ctx.save();
  ctx.strokeStyle = 'rgba(101,224,202,0.55)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(101,224,202,0.75)';
  ctx.beginPath();
  ctx.moveTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
  ctx.lineTo(x + Math.cos(a + 2.6) * 7 + Math.cos(a) * len, y + Math.sin(a + 2.6) * 7 + Math.sin(a) * len);
  ctx.lineTo(x + Math.cos(a - 2.6) * 7 + Math.cos(a) * len, y + Math.sin(a - 2.6) * 7 + Math.sin(a) * len);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
