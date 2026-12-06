import { hashString, mulberry32, clamp } from '../utils.js';
import { addEvent, addLog, gainResources } from '../state.js';
import { upgradeEffect } from '../data/upgrades.js';
import { evaluateProgress } from './progression.js';

export function surfaceTerrainHeight(site, x) {
  const seed = hashString(site.id);
  const a = Math.sin(x * 0.009 + (seed % 31)) * 34;
  const b = Math.sin(x * 0.021 + (seed % 67)) * 14;
  const c = Math.sin(x * 0.047 + (seed % 13)) * 5;
  return 548 + a + b + c;
}

export function surfaceSpots(site) {
  const random = mulberry32(hashString(site.id) ^ 0x93a41f);
  const xs = [-760, -430, 245, 540, 860];
  return xs.map((x, index) => ({
    id: `${site.id}-seam-${index}`,
    x: x + (random() - 0.5) * 100,
    richness: 0.65 + random() * 0.7,
    extracted: false
  }));
}

export function beginSurface(state, site) {
  state.mode = 'surface';
  state.overlay = null;
  state.rover.active = true;
  state.rover.siteId = site.id;
  state.rover.x = -40;
  state.rover.y = surfaceTerrainHeight(site, -40) - 20;
  state.rover.vx = 0;
  state.rover.vy = 0;
  state.rover.integrity = 100;
  state.rover.drill = 0;
  state.rover.drillTarget = null;
  state.rover.cargo = 0;
  state.rover.returnReady = false;
  state.rover.spots = surfaceSpots(site);
  state.resources.fuel = Math.max(0, state.resources.fuel - 3);
  state.day += 0.1;
  addLog(state, `Day ${state.day.toFixed(1)} · Skiff down on ${site.name}; rover tracks bit into ${site.biome}.`, 'surface');
  addEvent(state, 'surface', `LANDED · ${site.name}`, 0);
}

function nearestSpot(rover) {
  let best = null;
  let bestD = Infinity;
  for (const spot of rover.spots ?? []) {
    if (spot.extracted) continue;
    const d = Math.abs(spot.x - rover.x);
    if (d < bestD) {
      bestD = d;
      best = spot;
    }
  }
  return best && bestD < 74 ? { spot: best, distance: bestD } : null;
}

export function completeSample(state, site, spot) {
  spot.extracted = true;
  state.rover.cargo = Math.min(state.rover.maxCargo, state.rover.cargo + 1);
  state.rover.extractionPulse = 1;
  site.sampled = (site.sampled || 0) + 1;
  state.samples.set(site.id, site.sampled);
  state.stats.samples += 1;
  const reward = {
    brass: Math.round(14 + site.danger * 0.45 + spot.richness * 11),
    data: Math.round(20 + site.scan * 8 + spot.richness * 16)
  };
  gainResources(state, reward);
  addLog(state, `Day ${state.day.toFixed(1)} · ${site.biome} vial sealed on ${site.name}. +${reward.brass} brass, +${reward.data} data.`, 'sample');
  addEvent(state, 'sample', `SAMPLE SEALED · ${site.name}`, reward.data);
  evaluateProgress(state, { type: 'sample', site, reward });
}

export function finishSurface(state, reason = 'returned') {
  const site = state.universe.siteMap.get(state.rover.siteId);
  state.stats.bestRoverExit = Math.max(state.stats.bestRoverExit, state.rover.integrity);
  state.day += reason === 'rescue' ? 0.9 : 0.35;
  state.resources.stores = Math.max(0, state.resources.stores - 1);
  if (reason === 'rescue') {
    state.resources.hull = Math.max(1, state.resources.hull - 12);
    addLog(state, `Day ${state.day.toFixed(1)} · Emergency winch dragged the broken rover home over ${site?.name ?? 'the surface'}.`, 'danger');
  } else {
    addLog(state, `Day ${state.day.toFixed(1)} · Rover winched aboard from ${site?.name ?? 'the surface'} with ${state.rover.cargo} vial cargo.`, 'surface');
    evaluateProgress(state, { type: 'survive', site, danger: site?.danger ?? 0 });
  }
  state.rover.active = false;
  state.rover.siteId = null;
  state.mode = 'flight';
  state.ship.x += 18;
  state.ship.y -= 30;
}

export function updateSurface(state, input, dt) {
  const rover = state.rover;
  const site = state.universe.siteMap.get(rover.siteId);
  if (!site) {
    state.mode = 'flight';
    return;
  }

  const traction = upgradeEffect(state, 'sampleRate') > 1 || state.refits.includes('wide-track') ? 1.18 : 1;
  if (input.down('a', 'arrowleft')) rover.vx -= 150 * traction * dt;
  if (input.down('d', 'arrowright')) rover.vx += 150 * traction * dt;
  rover.vx *= Math.pow(0.72, dt);
  rover.vx = clamp(rover.vx, -145 * traction, 145 * traction);
  if ((input.hit('w', 'arrowup') || input.hit('space')) && Math.abs(rover.y - (surfaceTerrainHeight(site, rover.x) - 20)) < 6) {
    rover.vy = -175;
  }
  rover.vy += 320 * dt;
  rover.x += rover.vx * dt;
  rover.y += rover.vy * dt;
  rover.x = clamp(rover.x, -980, 1040);
  const ground = surfaceTerrainHeight(site, rover.x) - 20;
  if (rover.y > ground) {
    rover.y = ground;
    rover.vy = Math.min(0, rover.vy * -0.12);
  }

  const hazardRate = (site.danger / 100) * upgradeEffect(state, 'hazardResist');
  const stormPhase = Math.sin(state.time * 0.53 + rover.x * 0.004 + hashString(site.id) % 9);
  if (stormPhase > 0.45) {
    rover.integrity -= (1.1 + site.danger * 0.022) * hazardRate * dt;
    if (Math.random() < dt * 7) {
      state.particles.push({ kind: 'surface-spark', x: rover.x + (Math.random() - 0.5) * 60, y: rover.y - 22, vx: (Math.random() - 0.5) * 60, vy: -40 - Math.random() * 80, ttl: 0.8, t: 0, color: '#e9ad59' });
    }
  }

  const target = nearestSpot(rover);
  const drilling = target && (input.down('e', 'space') || Boolean(state.capture?.drilling)) && rover.cargo < rover.maxCargo;
  if (drilling) {
    if (rover.drillTarget !== target.spot.id) {
      rover.drillTarget = target.spot.id;
      rover.drill = 0;
    }
    if (state.capture?.drilling) rover.drill = Math.max(rover.drill, 0.72);
    else rover.drill += dt * 0.42 * upgradeEffect(state, 'sampleRate') * target.spot.richness;
    if (Math.random() < dt * 18) {
      state.particles.push({ kind: 'drill-chip', x: rover.x + 16, y: rover.y - 8, vx: (Math.random() - 0.5) * 120, vy: -50 - Math.random() * 110, ttl: 0.65, t: 0, color: '#f0c56a' });
    }
    if (rover.drill >= 1) {
      rover.drill = 0;
      completeSample(state, site, target.spot);
    }
  } else {
    rover.drill = Math.max(0, rover.drill - dt * 0.35);
    rover.drillTarget = null;
  }

  rover.extractionPulse = Math.max(0, rover.extractionPulse - dt * 1.8);
  rover.returnReady = Math.abs(rover.x) < 90 && rover.cargo > 0;
  if ((input.hit('x') && rover.returnReady) || (input.hit('x') && rover.cargo === rover.maxCargo)) finishSurface(state);
  if (rover.integrity <= 0) finishSurface(state, 'rescue');
}
