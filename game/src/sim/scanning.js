import { addEvent, addLog, gainResources } from '../state.js';
import { hashString, mulberry32, choose, formatDay } from '../utils.js';
import { evaluateProgress } from './progression.js';

const DISCOVERY_PHRASES = {
  haven: ['harbor bells answered in three-part harmony', 'a customs lamp lit itself for the crew'],
  world: ['a continent-scale migration shadow crossed the terminator', 'the horizon flashed once with buried lens-light'],
  belt: ['the stones arranged themselves into a temporary arrow', 'a hidden shepherd mass bent every pebble stream'],
  moon: ['old footways appeared under the dust as the scan passed', 'the far side echoed back a map fragment'],
  anomaly: ['the object repeated the ship’s beacon one second before transmission', 'a forbidden coordinate appeared between the instrument lines'],
  relic: ['emberglass veins brightened in the shape of a hand', 'the ruin unfolded one petal of memory into the receiver'],
  station: ['a dead docking bell rang once and showed a warm deck on infrared'],
  signal: ['the transmission arrived from inside silence rather than space'],
  swarm: ['the flock wrote a brief geometric psalm across the scan glass'],
  gate: ['the threshold counted every witnessed wonder and waited'],
  resource: ['assay needles found a seam bright enough to fund another jump']
};

export function scanDurationFor(site) {
  return 1.6 + site.scan * 0.75;
}

export function scanRewardFor(site, state) {
  const crownBonus = state.refits.includes('lens-crown') ? 1.18 : 1;
  return {
    brass: Math.round(site.yield.brass * (0.75 + site.danger / 160) * crownBonus),
    data: Math.round(site.yield.data * crownBonus),
    fuel: site.kind === 'belt' ? 4 : 0
  };
}

export function completeScan(state, site) {
  if (state.scanned.has(site.id)) return null;
  state.scanned.add(site.id);
  site.discovered = true;
  site.scanProgress = 1;
  state.stats.scans = state.scanned.size;
  state.stats.deepestDanger = Math.max(state.stats.deepestDanger, site.danger);
  if (state.resources.hull >= 70) state.stats.carefulScanStreak += 1;
  else state.stats.carefulScanStreak = 0;

  const reward = scanRewardFor(site, state);
  gainResources(state, reward);
  const random = mulberry32(hashString(site.id) + 19);
  const phrase = choose(random, DISCOVERY_PHRASES[site.body] || DISCOVERY_PHRASES[site.kind] || DISCOVERY_PHRASES.world);
  const yieldText = reward.brass || reward.data ? `+${reward.brass} brass, +${reward.data} data.` : '';
  addLog(state, `${formatDay(state.day)} · ${site.name} charted — ${phrase}. ${yieldText}`, 'discovery');
  addEvent(state, 'scan', `${site.name} charted`, reward.data);
  state.floatingText.push({ x: state.ship.x, y: state.ship.y - 38, text: `CHARTED · ${site.name}`, color: '#f0c56a', t: 0, ttl: 2.8 });
  evaluateProgress(state, { type: 'scan', site });
  return reward;
}

export function scanProgressRatio(site) {
  return Math.min(1, site.scanProgress || 0);
}
