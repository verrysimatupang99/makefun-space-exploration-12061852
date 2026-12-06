import { CAMPAIGN } from '../config.js';
import { addEvent, addLog } from '../state.js';
import { clamp, angleTo, wrapAngle, dist } from '../utils.js';
import { nearestSite, sitePosition, sitesInRealm } from '../world/universe.js';
import { upgradeEffect } from '../data/upgrades.js';
import { completeScan, scanDurationFor } from './scanning.js';
import { beginSurface } from './surface.js';
import { checkHomecoming } from './navigation.js';
import { evaluateProgress } from './progression.js';

export function landableSite(site) {
  return ['terrestrial', 'ice', 'rock', 'ocean'].includes(site.body) && site.kind !== 'belt';
}

export function dockableSite(site) {
  return site.kind === 'haven' || site.body === 'station' || site.id === 'saray';
}

export function updateClockAndNeeds(state, dt) {
  const before = state.day;
  state.day += dt * 0.018;
  if (Math.floor(state.day * 2) !== Math.floor(before * 2)) {
    if (state.resources.stores > 0) state.resources.stores = Math.max(0, state.resources.stores - 0.08);
    else state.resources.hull = Math.max(0, state.resources.hull - 0.45);
  }
  state.stats.lowestHull = Math.min(state.stats.lowestHull, state.resources.hull);
  if (state.day >= CAMPAIGN.days && !state.outcome) {
    state.outcome = { type: 'defeat', title: 'Veilfall Closed the Roads', day: state.day, scanned: state.scanned.size, seals: state.seals.size };
    state.mode = 'outcome';
    addLog(state, `Day ${state.day.toFixed(1)} · Veilfall closed before the atlas reached Saray-of-Lamps.`, 'defeat');
  }
  if (state.resources.hull <= 0 && !state.outcome) {
    state.outcome = { type: 'defeat', title: 'The Barque Came Apart in Silence', day: state.day, scanned: state.scanned.size, seals: state.seals.size };
    state.mode = 'outcome';
  }
}

export function updateFlight(state, input, dt, worldMouse) {
  updateClockAndNeeds(state, dt);
  const ship = state.ship;
  const turnPower = 2.55 * upgradeEffect(state, 'turn');
  const thrustPower = 62 * upgradeEffect(state, 'thrust');

  if (input.mouse.clicked && worldMouse) {
    ship.waypoint = { x: worldMouse.x, y: worldMouse.y };
    addEvent(state, 'route', 'Course pinned', 0);
  }

  let manualTurn = 0;
  if (input.down('a', 'arrowleft')) manualTurn -= 1;
  if (input.down('d', 'arrowright')) manualTurn += 1;

  let autopilot = false;
  if (ship.waypoint && manualTurn === 0 && !input.down('w', 'arrowup')) {
    const desired = angleTo(ship.x, ship.y, ship.waypoint.x, ship.waypoint.y);
    const delta = wrapAngle(desired - ship.angle);
    ship.angle += clamp(delta, -turnPower * 0.72 * dt, turnPower * 0.72 * dt);
    autopilot = Math.abs(delta) < 0.55 && dist(ship.x, ship.y, ship.waypoint.x, ship.waypoint.y) > 58;
    if (dist(ship.x, ship.y, ship.waypoint.x, ship.waypoint.y) <= 58) {
      ship.waypoint = null;
      addEvent(state, 'route', 'Waypoint reached', 0);
    }
  } else {
    ship.angle += manualTurn * turnPower * dt;
  }

  ship.thrusting = (input.down('w', 'arrowup') || autopilot) && state.resources.fuel > 0;
  ship.braking = input.down('s', 'arrowdown');
  if (ship.thrusting) {
    ship.vx += Math.cos(ship.angle) * thrustPower * dt;
    ship.vy += Math.sin(ship.angle) * thrustPower * dt;
    state.resources.fuel = Math.max(0, state.resources.fuel - dt * 0.22);
    if (Math.random() < dt * 26) {
      state.particles.push({ kind: 'engine', x: ship.x - Math.cos(ship.angle) * 14, y: ship.y - Math.sin(ship.angle) * 14, vx: -Math.cos(ship.angle) * (45 + Math.random() * 50) + (Math.random() - 0.5) * 22, vy: -Math.sin(ship.angle) * (45 + Math.random() * 50) + (Math.random() - 0.5) * 22, ttl: 0.75, t: 0, color: '#f0a24e' });
    }
  }
  if (ship.braking) {
    ship.vx *= Math.pow(0.12, dt);
    ship.vy *= Math.pow(0.12, dt);
  }
  ship.vx *= Math.pow(0.985, dt);
  ship.vy *= Math.pow(0.985, dt);
  const speed = Math.hypot(ship.vx, ship.vy);
  const maxSpeed = 245;
  if (speed > maxSpeed) {
    ship.vx = ship.vx / speed * maxSpeed;
    ship.vy = ship.vy / speed * maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;

  const near = nearestSite(state.universe, state.realmId, ship.x, ship.y, state.day, upgradeEffect(state, 'scanRange'));
  const scanRange = upgradeEffect(state, 'scanRange');
  ship.scanTarget = near && near.distance < scanRange ? near.site : null;

  for (const site of sitesInRealm(state.universe, state.realmId)) {
    const p = sitePosition(site, state.day);
    const d = dist(ship.x, ship.y, p.x, p.y);
    if (site.kind === 'belt' && d < site.size + 82 && d > site.size * 0.35) {
      const damage = (site.danger / 100) * dt * 2.2 * upgradeEffect(state, 'impactResist');
      state.resources.hull = Math.max(0, state.resources.hull - damage);
      ship.impact = Math.max(ship.impact, 0.35);
      if (Math.random() < dt * 8) state.particles.push({ kind: 'impact', x: ship.x + (Math.random() - 0.5) * 28, y: ship.y + (Math.random() - 0.5) * 28, vx: (Math.random() - 0.5) * 100, vy: (Math.random() - 0.5) * 100, ttl: 0.7, t: 0, color: '#e9ad59' });
    }
    if (d < site.size + 12 && site.kind !== 'belt') {
      const push = angleTo(p.x, p.y, ship.x, ship.y);
      ship.x = p.x + Math.cos(push) * (site.size + 12);
      ship.y = p.y + Math.sin(push) * (site.size + 12);
      ship.vx *= -0.28;
      ship.vy *= -0.28;
      state.resources.hull = Math.max(0, state.resources.hull - 4 * upgradeEffect(state, 'impactResist'));
      ship.impact = 0.9;
    }
  }
  ship.impact = Math.max(0, ship.impact - dt * 2.8);

  const scanHeld = input.down('space') || input.mouse.right || Boolean(state.capture?.scanning);
  if (scanHeld && ship.scanTarget && !state.scanned.has(ship.scanTarget.id)) {
    const site = ship.scanTarget;
    const before = site.scanProgress || 0;
    if (state.capture?.scanning) site.scanProgress = Math.max(before, 0.72);
    else site.scanProgress = clamp(before + dt / scanDurationFor(site) * upgradeEffect(state, 'scanRate'), 0, 1);
    ship.scanBeam = Math.min(1, ship.scanBeam + dt * 5);
    if (Math.random() < dt * 18) {
      const p = sitePosition(site, state.day);
      state.particles.push({ kind: 'scan-mote', x: p.x + (Math.random() - 0.5) * site.size * 2, y: p.y + (Math.random() - 0.5) * site.size * 2, vx: (Math.random() - 0.5) * 20, vy: (Math.random() - 0.5) * 20, ttl: 0.9, t: 0, color: '#65e0ca' });
    }
    if (site.scanProgress >= 1) completeScan(state, site);
  } else {
    ship.scanBeam = Math.max(0, ship.scanBeam - dt * 2.5);
  }

  if (input.hit('e') && near && near.distance < 78 && dockableSite(near.site)) {
    ship.docked = !ship.docked;
    if (ship.docked) {
      state.overlay = 'harbor';
      addLog(state, `Day ${state.day.toFixed(1)} · Docked at ${near.site.name}; fuel hoses and ledger clerks came aboard.`, 'harbor');
      if (!checkHomecoming(state) && near.site.id === 'saray') {
        const missing = Math.max(0, CAMPAIGN.targetWonders - state.scanned.size);
        if (missing > 0) addEvent(state, 'harbor', `${missing} wonders still missing`, 0);
      }
    } else {
      state.overlay = null;
      addEvent(state, 'harbor', 'Undocked', 0);
    }
  }

  if (input.hit('l') && near && near.distance < 92 && landableSite(near.site) && state.resources.fuel >= 3) {
    beginSurface(state, near.site);
  }

  evaluateProgress(state, { type: 'flight-tick' });
}
