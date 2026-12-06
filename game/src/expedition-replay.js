// Expedition replay states used by the in-game memorial playback mode. They are
// deterministic saved-voyage reconstructions: the same renderer, simulation and
// HUD as live play, loaded at meaningful moments so a player can inspect them.

import { addLog } from './state.js';
import { completeScan } from './sim/scanning.js';
import { beginSurface } from './sim/surface.js';
import { sitePosition } from './world/universe.js';
import { buyRefit } from './sim/economy.js';

export function loadExpeditionReplay(state, name) {
  if (!name) return state;
  primeWitnessedAtlas(state, name === 'memorial-outcome' ? 25 : 14);
  if (name === 'memorial-surface') setupSurfaceReplay(state);
  else if (name === 'memorial-chart') setupChartReplay(state);
  else if (name === 'memorial-outcome') setupOutcomeReplay(state);
  else setupFlightReplay(state);
  return state;
}

function primeWitnessedAtlas(state, count) {
  let scanned = 0;
  for (const site of state.universe.sites) {
    if (scanned >= count) break;
    if (site.id === 'saray' || site.id === 'coral-crown') continue;
    state.day += 0.55;
    completeScan(state, site);
    scanned += 1;
  }
  state.resources.fuel = 86;
  state.resources.hull = 78;
  state.resources.stores = 15;
  state.resources.brass = 522;
  state.resources.data = 164;
  state.refits.push('copper-sails', 'echo-prism', 'winch-mantis');
  state.day = 31.6;
  state.stats.jumps = 4;
  state.stats.samples = 8;
  state.stats.routeProof = ['naranj', 'lapis', 'gulshan', 'simurgh', 'qamar'];
  state.visitedRealms = new Set(['naranj', 'lapis', 'gulshan', 'simurgh', 'qamar']);
  state.events.length = 0;
  for (const id of ['copper-sails', 'echo-prism', 'winch-mantis']) state.seals.add(`refit-${id}`);
  addLog(state, 'Day 31.4 · Copper finches answered the engine note and opened a safer lightning corridor.', 'discovery');
  addLog(state, 'Day 31.5 · Closeglass vial secured — bloom spores sealed through the rover winch. +28 brass, +16 data.', 'sample');
}

function setupFlightReplay(state) {
  state.mode = 'flight';
  state.realmId = 'gulshan';
  const target = state.universe.siteMap.get('coral-crown');
  const p = sitePosition(target, state.day);
  target.scanProgress = 0.72;
  state.ship.x = p.x - 250;
  state.ship.y = p.y + 150;
  state.ship.vx = 34;
  state.ship.vy = -14;
  state.ship.angle = Math.atan2(p.y - state.ship.y, p.x - state.ship.x);
  state.ship.scanTarget = target;
  state.ship.scanBeam = 1;
  state.ship.thrusting = true;
  state.ship.waypoint = { x: p.x + 26, y: p.y - 16 };
  const focusZoom = 1.18;
  state.camera.x = p.x - 170 / focusZoom;
  state.camera.y = p.y + 75 / focusZoom;
  state.camera.zoom = focusZoom;
  state.capture = { scanning: true, label: 'memorial-flight', focusX: state.camera.x, focusY: state.camera.y, focusZoom, shipScale: 1.62 };
  state.events.unshift({ kind: 'scan', text: 'Moth-Cup Lanterns charted', amount: 76, t: 0, ttl: 4.8 });
  state.log.unshift(
    { day: 31.6, text: 'Day 31.6 · Rover down on Qizil Orchard — capstan cable held through red frost static.', type: 'surface' },
    { day: 31.5, text: 'Day 31.5 · Orchard fruit ripened without a season; two vials sealed for the Seed Keepers.', type: 'discovery' },
    { day: 31.4, text: 'Day 31.4 · Copper finches answered the engine note and opened a safer lightning corridor.', type: 'discovery' }
  );
}

function setupSurfaceReplay(state) {
  state.realmId = 'gulshan';
  const site = state.universe.siteMap.get('qizil');
  beginSurface(state, site);
  state.day = 31.6;
  state.rover.x = 522;
  state.rover.y = 505;
  state.rover.vx = 18;
  state.rover.integrity = 72;
  state.rover.cargo = 1;
  state.rover.drill = 0.72;
  state.rover.drillTarget = state.rover.spots?.[3]?.id ?? null;
  state.capture = { drilling: true, label: 'memorial-surface' };
  state.events.length = 0;
  state.particles.push(
    { kind: 'drill-chip', x: state.rover.x + 42, y: state.rover.y + 2, vx: 35, vy: -86, ttl: 0.65, t: 0.18, color: '#f0c56a' },
    { kind: 'drill-chip', x: state.rover.x + 49, y: state.rover.y + 8, vx: -18, vy: -112, ttl: 0.65, t: 0.32, color: '#fff0ba' },
    { kind: 'drill-chip', x: state.rover.x + 34, y: state.rover.y + 4, vx: 52, vy: -64, ttl: 0.65, t: 0.44, color: '#e8894d' }
  );
  state.resources.fuel = 83;
  state.resources.hull = 78;
  state.resources.stores = 14;
}

function setupChartReplay(state) {
  state.mode = 'chart';
  state.realmId = 'simurgh';
  state.day = 34.2;
  state.resources.fuel = 91;
  state.resources.hull = 78;
  state.resources.stores = 13;
  state.resources.brass = 306;
  state.resources.data = 154;
  state.seals.add('voyage-scan-5');
  state.seals.add('voyage-scan-10');
  state.capture = { label: 'memorial-chart' };
}

function setupOutcomeReplay(state) {
  state.mode = 'outcome';
  state.realmId = 'naranj';
  state.day = 49.6;
  state.resources.brass = 1040;
  state.resources.data = 934;
  state.resources.fuel = 18;
  state.resources.hull = 64;
  state.stats.jumps = 9;
  state.stats.samples = 18;
  state.stats.routeProof = ['naranj', 'lapis', 'naranj', 'gulshan', 'simurgh', 'qamar', 'abresham', 'gulshan', 'naranj'];
  for (const id of ['first-light', 'six-realms', 'half-atlas', 'ten-vials', 'stormwitness', 'deep-jumper', 'silk-threshold', 'contract-hand', 'shipwright', 'fast-scholar', 'surface-dancer', 'homecoming']) state.feats.add(id);
  for (const site of state.universe.sites.slice(0, 25)) {
    state.seals.add(`chart-${site.id}`);
    if (site.body !== 'gas') state.seals.add(`sample-${site.id}`);
  }
  for (const realm of ['naranj', 'lapis', 'gulshan', 'simurgh', 'qamar', 'abresham']) state.seals.add(`realm-${realm}`);
  state.outcome = { type: 'victory', title: 'The Emberglass Atlas Comes Home', day: state.day, scanned: state.scanned.size, seals: state.seals.size };
  state.capture = { label: 'memorial-outcome' };
}

export function replayNameFromLocation(location) {
  const params = new URLSearchParams(location.search);
  const direct = params.get('replay');
  if (direct) return direct;
  if (location.hash.startsWith('#replay-')) return `memorial-${location.hash.slice(8)}`;
  return null;
}
