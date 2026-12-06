import { REALM_LINKS } from '../data/realms.js';
import { addEvent, addLog, atlasReady } from '../state.js';
import { linkedRealms, realmById, routeBetween } from '../world/universe.js';
import { evaluateProgress } from './progression.js';

export { routeBetween };

export function canJump(state, realmId) {
  if (state.rover.active) return { ok: false, reason: 'recover the rover before jumping' };
  const route = routeBetween(state.realmId, realmId);
  if (!route) return { ok: false, reason: 'no plotted current' };
  if (state.resources.fuel < route.fuel) return { ok: false, reason: `${route.fuel} fuel required`, route };
  if (state.resources.stores < Math.ceil(route.days)) return { ok: false, reason: 'not enough stores', route };
  return { ok: true, route };
}

export function jumpToRealm(state, realmId) {
  const check = canJump(state, realmId);
  if (!check.ok) {
    state.ui.message = check.reason;
    state.ui.messageTimer = 2.4;
    return false;
  }
  const realm = realmById(state.universe, realmId);
  state.resources.fuel -= check.route.fuel;
  state.resources.stores = Math.max(0, state.resources.stores - Math.ceil(check.route.days));
  state.day += check.route.days;
  state.realmId = realmId;
  state.visitedRealms.add(realmId);
  state.stats.jumps += 1;
  state.stats.longestJumpFuel = Math.max(state.stats.longestJumpFuel || 0, check.route.fuel);
  state.stats.routeProof.push(realmId);
  state.ship.x = 420 * (realm.position.x < 0 ? 1 : -1);
  state.ship.y = 260 * (realm.position.y < 0 ? 1 : -1);
  state.ship.vx = 0;
  state.ship.vy = 0;
  state.ship.waypoint = null;
  state.ship.docked = false;
  state.mode = 'flight';
  state.overlay = null;
  addLog(state, `Day ${state.day.toFixed(1)} · Crossed to ${realm.name}: ${realm.epithet}. ${check.route.fuel} fuel, ${check.route.days.toFixed(1)} days.`, 'route');
  addEvent(state, 'route', `JUMP · ${realm.name}`, check.route.fuel);
  evaluateProgress(state, { type: 'jump', realm: realmId, fuel: check.route.fuel });
  return true;
}

export function chartLayout() {
  return {
    naranj: { x: 0, y: 0 },
    lapis: { x: -250, y: -125 },
    gulshan: { x: 246, y: -128 },
    simurgh: { x: -205, y: 154 },
    qamar: { x: 212, y: 158 },
    abresham: { x: 0, y: -265 }
  };
}

export function chartHitRealm(mx, my, cx = 424, cy = 420, scale = 1) {
  const layout = chartLayout();
  for (const [id, p] of Object.entries(layout)) {
    const x = cx + p.x * 0.92 * scale;
    const y = cy + p.y * 0.82 * scale;
    if (Math.hypot(mx - x, my - y) < 42) return id;
  }
  return null;
}

export function routeTableFor(state) {
  return linkedRealms(state.realmId).map((link) => ({ ...link, destination: realmById(state.universe, link.realm) }));
}

export function routeCount() {
  return REALM_LINKS.length;
}

export function homeReadyText(state) {
  const missing = Math.max(0, 22 - state.scanned.size);
  if (missing === 0) return 'Atlas ready: return to Saray-of-Lamps.';
  return `${missing} more wonders required before the harbor will close the atlas.`;
}

export function checkHomecoming(state) {
  if (!state.ship.docked || state.realmId !== 'naranj') return false;
  if (!atlasReady(state)) return false;
  state.outcome = {
    type: 'victory',
    title: 'The Emberglass Atlas Comes Home',
    day: state.day,
    scanned: state.scanned.size,
    seals: state.seals.size,
    contracts: [...state.contractState.values()].filter((c) => c.sealed).length
  };
  state.mode = 'outcome';
  addLog(state, `Day ${state.day.toFixed(1)} · The harbor chorus read the whole atlas aloud; every lamp on Saray answered.`, 'victory');
  evaluateProgress(state, { type: 'returnHome' });
  return true;
}
