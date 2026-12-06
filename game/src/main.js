import { VIEW } from './config.js';
import { createGameState } from './state.js';
import { InputController } from './input.js';
import { AstrolabeAudio } from './audio.js';
import { updateEffects } from './render/effects.js';
import { renderGame } from './render/renderer.js';
import { updateFlight } from './sim/flight.js';
import { updateSurface } from './sim/surface.js';
import { updateCamera, makeCameraTransform } from './render/space-scene.js';
import { jumpToRealm, chartHitRealm } from './sim/navigation.js';
import { titleClick } from './render/title-screen.js';
import { outcomeClick } from './render/outcome.js';
import { handleOverlayClick, handleOverlayHotkey } from './render/panels.js';
import { loadExpeditionReplay, replayNameFromLocation } from './expedition-replay.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.w;
canvas.height = VIEW.h;
const ctx = canvas.getContext('2d', { alpha: false });
const fallback = document.getElementById('fallback');
if (fallback) fallback.style.display = 'none';

let state = createGameState();
const replay = replayNameFromLocation(window.location);
if (replay) loadExpeditionReplay(state, replay);

const input = new InputController(canvas);
window.__emberglass = { get state() { return state; } };
const audio = new AstrolabeAudio();
let lastTime = performance.now();
let lastLogId = state.log[0]?.id ?? '';

function startExpedition() {
  state.mode = 'flight';
  state.overlay = null;
  state.capture = null;
  audio.play('jump');
}

function resetExpedition(mode = 'flight') {
  state = createGameState();
  state.mode = mode;
  lastLogId = state.log[0]?.id ?? '';
}

function topButtonAt(x, y, width) {
  if (y < 10 || y > 40) return null;
  const start = width - 330;
  const boxes = [
    ['chart', start, 70],
    ['contracts', start + 76, 86],
    ['journal', start + 168, 70],
    ['refit', start + 244, 70]
  ];
  for (const [name, bx, bw] of boxes) if (x >= bx && x <= bx + bw) return name;
  return null;
}

function activateTopButton(name) {
  if (name === 'chart') {
    state.previousMode = state.mode;
    state.mode = 'chart';
    state.overlay = null;
  } else {
    state.overlay = state.overlay === name ? null : name;
  }
  audio.play('click');
}

function inHudArea(x, y, width, height) {
  if (y < 60) return true;
  if (x < 230 && y < 210) return true;
  if (x > width - 320 && y < 235) return true;
  if (x > width - 190 && y > height - 145) return true;
  if (x > width / 2 - 250 && x < width / 2 + 250 && y > height - 175) return true;
  return false;
}

function handleGlobalKeys() {
  if (input.hit('enter') && state.mode === 'title') startExpedition();
  if (input.hit('h') && state.mode === 'title') state.ui.help = !state.ui.help;

  if (input.hit('escape')) {
    if (state.overlay) state.overlay = null;
    else if (state.mode === 'chart') state.mode = state.previousMode === 'surface' ? 'surface' : 'flight';
  }
  if (state.mode !== 'title' && state.mode !== 'outcome' && input.hit('tab')) {
    if (state.mode === 'chart') state.mode = state.previousMode === 'surface' ? 'surface' : 'flight';
    else {
      state.previousMode = state.mode;
      state.mode = 'chart';
      state.overlay = null;
    }
    audio.play('click');
  }
  if (state.mode !== 'title' && state.mode !== 'chart' && state.mode !== 'outcome') {
    if (input.hit('c')) {
      state.overlay = state.overlay === 'contracts' ? null : 'contracts';
      audio.play('click');
    }
    if (input.hit('j')) {
      state.overlay = state.overlay === 'journal' ? null : 'journal';
      audio.play('click');
    }
    if (input.hit('r')) {
      state.overlay = state.overlay === 'refit' ? null : 'refit';
      audio.play('click');
    }
  }
  for (const key of ['1', '2', '3', '4']) if (input.hit(key)) handleOverlayHotkey(state, key);
}

function handleMouse() {
  if (!input.mouse.clicked) return;
  const { x, y } = input.mouse;
  audio.ensure();

  if (state.mode === 'title') {
    const action = titleClick(state, x, y);
    if (action === 'start') startExpedition();
    if (action === 'help') state.ui.help = !state.ui.help;
    return;
  }
  if (state.mode === 'outcome') {
    const action = outcomeClick(state, x, y);
    if (action === 'new') resetExpedition('flight');
    if (action === 'title') resetExpedition('title');
    return;
  }

  if (state.overlay) {
    handleOverlayClick(state, x, y);
    input.mouse.clicked = false;
    return;
  }

  const top = topButtonAt(x, y, VIEW.w);
  if (top) {
    activateTopButton(top);
    input.mouse.clicked = false;
    return;
  }

  if (state.mode === 'chart') {
    if (x >= 1104 && x <= 1200 && y >= 618 && y <= 648) {
      state.mode = state.previousMode === 'surface' ? 'surface' : 'flight';
      input.mouse.clicked = false;
      return;
    }
    const realm = chartHitRealm(x, y);
    if (realm && realm !== state.realmId) {
      if (jumpToRealm(state, realm)) audio.play('jump');
      else audio.play('impact');
    }
    input.mouse.clicked = false;
  }
}

function monitorAudio() {
  const latest = state.log[0];
  if (latest && latest.id !== lastLogId) {
    if (latest.type === 'discovery') audio.play('discovery');
    else if (latest.type === 'contract' || latest.type === 'seal' || latest.type === 'feat') audio.play('contract');
    else if (latest.type === 'danger' || latest.type === 'defeat') audio.play('impact');
    else if (latest.type === 'sample') audio.play('scan');
    lastLogId = latest.id;
  }
}

function frame(now) {
  const rawDt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
  lastTime = now;
  const dt = rawDt;
  state.time += dt;

  handleGlobalKeys();
  handleMouse();

  if (state.mode === 'flight') {
    const transform = makeCameraTransform(state, VIEW.w, VIEW.h);
    const worldMouse = input.mouse.clicked && !state.overlay && !inHudArea(input.mouse.x, input.mouse.y, VIEW.w, VIEW.h)
      ? transform.screenToWorld(input.mouse.x, input.mouse.y)
      : null;
    updateCamera(state, dt, VIEW.w, VIEW.h);
    if (!state.capture) updateFlight(state, input, dt, worldMouse);
  } else if (state.mode === 'surface') {
    if (!state.overlay && !state.capture) updateSurface(state, input, dt);
  }

  updateEffects(state, dt);
  monitorAudio();
  audio.ambient(state);
  renderGame(ctx, state, VIEW.w, VIEW.h);
  input.endFrame();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
