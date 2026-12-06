import { CAMPAIGN } from './config.js';
import { createUniverse } from './world/universe.js';
import { CONTRACTS } from './data/contracts.js';
import { FEATS, SEALS } from './data/commendations.js';

export function createGameState() {
  const universe = createUniverse();
  const state = {
    mode: 'title',
    previousMode: 'flight',
    overlay: null,
    time: 0,
    day: 1,
    outcome: null,
    universe,
    realmId: 'naranj',
    visitedRealms: new Set(['naranj']),
    ship: {
      x: -360,
      y: 120,
      vx: 0,
      vy: 0,
      angle: -0.15,
      radius: 12,
      thrusting: false,
      braking: false,
      waypoint: null,
      scanTarget: null,
      scanLock: null,
      scanBeam: 0,
      impact: 0,
      collisionCooldown: 0,
      docked: false
    },
    rover: {
      active: false,
      siteId: null,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      integrity: 100,
      drill: 0,
      drillTarget: null,
      cargo: 0,
      maxCargo: 3,
      extractionPulse: 0,
      returnReady: false
    },
    resources: {
      fuel: CAMPAIGN.startFuel,
      maxFuel: CAMPAIGN.maxFuel,
      hull: CAMPAIGN.startHull,
      maxHull: CAMPAIGN.maxHull,
      stores: CAMPAIGN.startStores,
      maxStores: CAMPAIGN.maxStores,
      brass: CAMPAIGN.startBrass,
      data: CAMPAIGN.startData
    },
    refits: [],
    scanned: new Set(),
    samples: new Map(),
    log: [],
    events: [],
    particles: [],
    floatingText: [],
    feats: new Set(),
    seals: new Set(),
    contractState: new Map(CONTRACTS.map((contract) => [contract.id, { stage: 0, progress: 0, sealed: false }])),
    stats: {
      scans: 0,
      samples: 0,
      jumps: 0,
      lifetimeBrass: 0,
      lifetimeData: 0,
      lowestHull: CAMPAIGN.startHull,
      bestRoverExit: 0,
      routeProof: ['naranj'],
      deepestDanger: 0,
      carefulScanStreak: 0
    },
    camera: { x: 0, y: 0, zoom: 0.78, shake: 0, targetZoom: 0.78 },
    ui: { message: '', messageTimer: 0, scanHint: 0, selectedPanel: 'contracts' },
    capture: null
  };

  addLog(state, 'Harbor lanterns counted the crew aboard at Saray-of-Lamps. 160 brass, full tanks, sixty days before veilfall.', 'harbor');
  addLog(state, 'Guild masters opened eighteen contracts; the astrolabe is blank except for home.', 'contract');
  return state;
}

export function addLog(state, text, type = 'note') {
  state.log.unshift({ day: state.day, text, type, id: `${state.day.toFixed(2)}-${state.log.length}-${type}` });
  if (state.log.length > 34) state.log.length = 34;
}

export function addEvent(state, kind, text, amount = 0) {
  state.events.unshift({ kind, text, amount, t: state.time, ttl: 4.8 });
  if (state.events.length > 9) state.events.length = 9;
}

export function spendResources(state, cost) {
  for (const [key, value] of Object.entries(cost)) {
    if ((state.resources[key] ?? 0) < value) return false;
  }
  for (const [key, value] of Object.entries(cost)) state.resources[key] -= value;
  return true;
}

export function gainResources(state, reward) {
  for (const [key, value] of Object.entries(reward)) {
    if (key === 'fuel' || key === 'hull' || key === 'stores') {
      const maxKey = `max${key[0].toUpperCase()}${key.slice(1)}`;
      state.resources[key] = Math.min(state.resources[maxKey], state.resources[key] + value);
    } else {
      state.resources[key] = (state.resources[key] ?? 0) + value;
    }
    if (key === 'brass') state.stats.lifetimeBrass += Math.max(0, value);
    if (key === 'data') state.stats.lifetimeData += Math.max(0, value);
  }
}

export function daysRemaining(state) {
  return Math.max(0, CAMPAIGN.days - state.day);
}

export function atlasReady(state) {
  return state.scanned.size >= CAMPAIGN.targetWonders;
}

export function isHome(state) {
  return state.realmId === 'naranj' && state.ship.docked;
}

export function totalSeals() {
  return SEALS.length;
}

export function totalFeats() {
  return FEATS.length;
}
