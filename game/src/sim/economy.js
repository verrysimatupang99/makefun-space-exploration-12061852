import { UPGRADES, upgradeEffect } from '../data/upgrades.js';
import { addEvent, addLog, spendResources } from '../state.js';
import { awardSeal, evaluateProgress } from './progression.js';

export function harborDiscount(state) {
  return upgradeEffect(state, 'harborDiscount');
}

export function serviceCost(state, service) {
  const discount = harborDiscount(state);
  if (service === 'fuel') return Math.max(2, Math.ceil(16 * discount));
  if (service === 'hull') return Math.max(2, Math.ceil(22 * discount));
  if (service === 'stores') return Math.max(2, Math.ceil(12 * discount));
  return 1;
}

export function buyService(state, service) {
  const r = state.resources;
  if (service === 'fuel' && r.fuel < r.maxFuel && spendResources(state, { brass: serviceCost(state, 'fuel') })) {
    r.fuel = Math.min(r.maxFuel, r.fuel + 12);
    addEvent(state, 'harbor', '+12 fuel bunkered', 12);
    return true;
  }
  if (service === 'hull' && r.hull < r.maxHull && spendResources(state, { brass: serviceCost(state, 'hull') })) {
    r.hull = Math.min(r.maxHull, r.hull + 14);
    addEvent(state, 'harbor', '+14 hull hammered true', 14);
    return true;
  }
  if (service === 'stores' && r.stores < r.maxStores && spendResources(state, { brass: serviceCost(state, 'stores') })) {
    r.stores = Math.min(r.maxStores, r.stores + 4);
    addEvent(state, 'harbor', '+4 stores packed', 4);
    return true;
  }
  return false;
}

export function buyRefit(state, id) {
  if (state.refits.includes(id)) return false;
  const refit = UPGRADES.find((item) => item.id === id);
  if (!refit || state.resources.brass < refit.cost) return false;
  state.resources.brass -= refit.cost;
  state.refits.push(id);
  if (id === 'spar-tanks') state.resources.maxFuel += 42;
  if (id === 'azurite-plate') {
    state.resources.maxHull += 28;
    state.resources.hull += 28;
  }
  if (id === 'larder') state.resources.maxStores += 8;
  addLog(state, `Day ${state.day.toFixed(1)} · Refit installed — ${refit.name}. ${refit.desc}`, 'refit');
  addEvent(state, 'refit', `REFIT · ${refit.name}`, refit.cost);
  awardSeal(state, `refit-${id}`, refit.name);
  evaluateProgress(state, { type: 'refit' });
  return true;
}

export function sellDataForBrass(state) {
  if (state.resources.data < 40) return false;
  state.resources.data -= 40;
  state.resources.brass += 52;
  state.stats.lifetimeBrass += 52;
  addEvent(state, 'harbor', '40 data brokered into 52 brass', 52);
  return true;
}
