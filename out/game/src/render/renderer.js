import { renderSpaceScene, flightContext } from './space-scene.js';
import { renderSurfaceScene } from './surface-scene.js';
import { renderStarChart } from './star-chart.js';
import { renderTitle } from './title-screen.js';
import { renderOutcome } from './outcome.js';
import { renderOverlay } from './panels.js';
import { drawFlightHud } from './hud.js';
import { drawEventStack, drawMessageToast } from './effects.js';

export function renderGame(ctx, state, width, height) {
  ctx.clearRect(0, 0, width, height);
  if (state.mode === 'title') {
    renderTitle(ctx, state, width, height);
  } else if (state.mode === 'surface') {
    renderSurfaceScene(ctx, state, width, height);
  } else if (state.mode === 'chart') {
    renderStarChart(ctx, state, width, height);
  } else if (state.mode === 'outcome') {
    renderOutcome(ctx, state, width, height);
  } else {
    renderSpaceScene(ctx, state, width, height);
    drawFlightHud(ctx, state, width, height, flightContext(state));
  }

  if (state.mode !== 'title' && state.mode !== 'outcome') {
    renderOverlay(ctx, state, width, height);
    drawEventStack(ctx, state, width / 2, 86);
    drawMessageToast(ctx, state, width, height);
  }
}
