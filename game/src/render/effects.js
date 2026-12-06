import { COLORS, TYPE } from '../config.js';
import { clamp, drawText } from '../utils.js';

export function updateEffects(state, dt) {
  for (const p of state.particles) {
    p.t += dt;
    p.x += (p.vx ?? 0) * dt;
    p.y += (p.vy ?? 0) * dt;
    p.vy = (p.vy ?? 0) + (p.kind === 'drill-chip' ? 180 * dt : 0);
  }
  state.particles = state.particles.filter((p) => p.t < p.ttl);
  for (const e of state.events) e.ttl -= dt;
  state.events = state.events.filter((e) => e.ttl > 0);
  for (const f of state.floatingText) {
    f.t += dt;
    f.y -= dt * 18;
  }
  state.floatingText = state.floatingText.filter((f) => f.t < f.ttl);
  if (state.ui.messageTimer > 0) state.ui.messageTimer -= dt;
}

export function drawWorldParticles(ctx, state, transform) {
  ctx.save();
  for (const p of state.particles) {
    const ratio = clamp(1 - p.t / p.ttl, 0, 1);
    const [x, y] = transform(p.x, p.y);
    ctx.globalAlpha = ratio * 0.9;
    if (p.kind === 'engine') {
      ctx.fillStyle = p.color ?? '#f0a24e';
      ctx.beginPath();
      ctx.arc(x, y, 1.8 + ratio * 2.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'scan-mote') {
      ctx.strokeStyle = p.color ?? COLORS.teal;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, 2 + (1 - ratio) * 9, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = p.color ?? COLORS.brass;
      ctx.fillRect(x - 1.8, y - 1.8, 3.6, 3.6);
    }
  }
  for (const f of state.floatingText) {
    const ratio = clamp(1 - f.t / f.ttl, 0, 1);
    const [x, y] = transform(f.x, f.y);
    drawText(ctx, f.text, x, y, { size: 13, color: f.color ?? COLORS.brassBright, weight: 900, align: 'center', alpha: ratio, spacing: 1.2 });
  }
  ctx.restore();
}

export function drawEventStack(ctx, state, x, y) {
  ctx.save();
  let offset = 0;
  for (const event of state.events.slice(0, 5)) {
    const alpha = clamp(Math.min(event.ttl, 1), 0, 1);
    const color = event.kind === 'danger' ? COLORS.danger : event.kind === 'scan' ? COLORS.teal : event.kind === 'contract' ? COLORS.brassBright : COLORS.ink;
    drawText(ctx, event.text, x, y + offset, { size: 12, color, weight: 800, align: 'center', alpha, spacing: 0.5 });
    offset += 18;
  }
  ctx.restore();
}

export function drawMessageToast(ctx, state, width, height) {
  if (!state.ui.message || state.ui.messageTimer <= 0) return;
  const alpha = clamp(state.ui.messageTimer, 0, 1);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `800 13px ${TYPE.ui}`;
  const w = ctx.measureText(state.ui.message).width + 42;
  ctx.fillStyle = 'rgba(5,22,28,0.92)';
  ctx.strokeStyle = COLORS.danger;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(width / 2 - w / 2, height - 104, w, 34, 8);
  ctx.fill();
  ctx.stroke();
  drawText(ctx, state.ui.message, width / 2, height - 82, { size: 13, color: COLORS.ink, weight: 800, align: 'center' });
  ctx.restore();
}
