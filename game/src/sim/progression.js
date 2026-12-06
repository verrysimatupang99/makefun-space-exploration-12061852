import { CONTRACTS } from '../data/contracts.js';
import { FEATS } from '../data/commendations.js';
import { CAMPAIGN } from '../config.js';
import { addEvent, addLog, gainResources, atlasReady } from '../state.js';
import { siteMatches } from '../world/universe.js';
import { upgradeEffect } from '../data/upgrades.js';

function sealName(id) {
  return id.replaceAll('-', ' ').replace(/\b\w/g, (m) => m.toUpperCase());
}

export function awardSeal(state, id, reason = '') {
  if (state.seals.has(id)) return false;
  state.seals.add(id);
  addEvent(state, 'seal', `Seal ${state.seals.size}/140 · ${sealName(id)}`, 0);
  if (reason) addLog(state, `Day ${state.day.toFixed(1)} · Medallion struck: ${reason}.`, 'seal');
  return true;
}

export function awardFeat(state, featId) {
  if (state.feats.has(featId)) return;
  const feat = FEATS.find((item) => item.id === featId);
  if (!feat) return;
  state.feats.add(featId);
  addLog(state, `Day ${state.day.toFixed(1)} · Feat earned — ${feat.name}: ${feat.desc}`, 'feat');
  addEvent(state, 'feat', `FEAT · ${feat.name}`, 0);
  awardSeal(state, `feat-${featId}`, feat.name);
}

function objectiveHit(objective, action) {
  if (!action) return false;
  const site = action.site;
  switch (objective.kind) {
    case 'scan': return action.type === 'scan' && (!objective.tag || objective.tag === 'any' || siteMatches(site, objective.tag));
    case 'scanTag': return action.type === 'scan' && siteMatches(site, objective.tag);
    case 'scanSite': return action.type === 'scan' && site.id === objective.tag;
    case 'sampleTag': return action.type === 'sample' && siteMatches(site, objective.tag);
    case 'surviveDanger': return action.type === 'survive' && (action.danger ?? 0) >= objective.count;
    case 'jump': return action.type === 'jump';
    case 'returnHome': return action.type === 'returnHome';
    default: return false;
  }
}

function passiveProgress(state, objective) {
  if (objective.kind === 'collectBrass') return state.stats.lifetimeBrass;
  if (objective.kind === 'surviveDanger') return state.stats.deepestDanger >= objective.count ? objective.count : 0;
  return 0;
}

export function evaluateContracts(state, action = null) {
  for (const contract of CONTRACTS) {
    const progress = state.contractState.get(contract.id);
    if (!progress || progress.sealed) continue;
    const objective = contract.stages[progress.stage];
    if (!objective) continue;

    if (objectiveHit(objective, action)) {
      if (objective.kind === 'surviveDanger') progress.progress = objective.count;
      else progress.progress += 1;
    }
    progress.progress = Math.max(progress.progress, passiveProgress(state, objective));

    if (progress.progress >= objective.count) {
      progress.progress = 0;
      progress.stage += 1;
      if (progress.stage >= contract.stages.length) {
        progress.sealed = true;
        const multiplier = upgradeEffect(state, 'contractBrass');
        const reward = {
          brass: Math.round(contract.reward.brass * multiplier),
          data: Math.round(contract.reward.data * multiplier)
        };
        gainResources(state, reward);
        addLog(state, `Day ${state.day.toFixed(1)} · Contract sealed — ${contract.name}. ${contract.guild} paid +${reward.brass} brass and +${reward.data} data.`, 'contract');
        addEvent(state, 'contract', `CONTRACT SEALED · ${contract.name}`, reward.brass);
        awardSeal(state, `contract-${contract.id}`, contract.name);
      } else {
        const next = contract.stages[progress.stage];
        addLog(state, `Day ${state.day.toFixed(1)} · ${contract.name} advanced: ${next.label}.`, 'contract');
        addEvent(state, 'contract', `${contract.guild} stage advanced`, 0);
      }
    }
  }
}

export function evaluateMilestoneSeals(state) {
  const s = state.stats;
  const checks = [
    ['voyage-jump-1', s.jumps >= 1], ['voyage-jump-3', s.jumps >= 3], ['voyage-jump-6', s.jumps >= 6], ['voyage-jump-9', s.jumps >= 9],
    ['voyage-scan-5', s.scans >= 5], ['voyage-scan-10', s.scans >= 10], ['voyage-scan-15', s.scans >= 15], ['voyage-scan-20', s.scans >= 20], ['voyage-scan-25', s.scans >= 25],
    ['voyage-sample-3', s.samples >= 3], ['voyage-sample-6', s.samples >= 6], ['voyage-sample-12', s.samples >= 12], ['voyage-sample-18', s.samples >= 18],
    ['voyage-brass-200', s.lifetimeBrass >= 200], ['voyage-brass-500', s.lifetimeBrass >= 500], ['voyage-data-200', s.lifetimeData >= 200], ['voyage-data-500', s.lifetimeData >= 500],
    ['voyage-day-20', state.day >= 20], ['voyage-day-40', state.day >= 40], ['voyage-home-ready', atlasReady(state)]
  ];
  for (const [id, passed] of checks) if (passed) awardSeal(state, id);
}

export function evaluateFeats(state) {
  const s = state.stats;
  if (s.scans >= 1) awardFeat(state, 'first-light');
  if (state.visitedRealms.size >= 6) awardFeat(state, 'six-realms');
  if (s.scans >= 15) awardFeat(state, 'half-atlas');
  if (s.scans >= 30) awardFeat(state, 'whole-atlas');
  if (s.samples >= 1) awardFeat(state, 'first-vial');
  if (s.samples >= 10) awardFeat(state, 'ten-vials');
  if ([...state.scanned].filter((id) => state.universe.siteMap.get(id)?.kind === 'anomaly' && state.universe.siteMap.get(id)?.body === 'relic').length >= 4) awardFeat(state, 'relic-reader');
  if (s.deepestDanger >= 45) awardFeat(state, 'stormwitness');
  if (s.longestJumpFuel >= 20) awardFeat(state, 'deep-jumper');
  if (state.visitedRealms.has('abresham')) awardFeat(state, 'silk-threshold');
  if (state.scanned.has('emberglass-heart')) awardFeat(state, 'heart-witness');
  if (state.realmId === 'naranj' && state.ship.docked && state.resources.fuel <= 12 && s.jumps > 0) awardFeat(state, 'low-fuel-return');
  if (state.resources.hull < 20) awardFeat(state, 'hull-scarred');
  if ([...state.contractState.values()].filter((c) => c.sealed).length >= 6) awardFeat(state, 'contract-hand');
  if ([...state.contractState.values()].filter((c) => c.sealed).length >= 12) awardFeat(state, 'guild-favorite');
  if ([...state.contractState.values()].filter((c) => c.sealed).length >= 18) awardFeat(state, 'ledger-complete');
  if (state.refits.length >= 4) awardFeat(state, 'shipwright');
  if (state.refits.length >= 12) awardFeat(state, 'full-refit');
  if (state.resources.brass >= 700) awardFeat(state, 'brass-baron');
  if (state.resources.data >= 700) awardFeat(state, 'data-mystic');
  if (state.day <= 30 && s.scans >= 12) awardFeat(state, 'fast-scholar');
  if (s.carefulScanStreak >= 8) awardFeat(state, 'careful-pilot');
  if (s.bestRoverExit >= 85) awardFeat(state, 'surface-dancer');
  if (state.outcome?.type === 'victory') awardFeat(state, 'homecoming');
}

export function evaluateProgress(state, action = null) {
  if (state.capture?.label?.startsWith('memorial-')) return;
  if (action?.type === 'scan' && action.site) awardSeal(state, `chart-${action.site.id}`);
  if (action?.type === 'sample' && action.site) awardSeal(state, `sample-${action.site.id}`);
  if (action?.type === 'jump') awardSeal(state, `realm-${action.realm}`);
  evaluateContracts(state, action);
  evaluateMilestoneSeals(state);
  evaluateFeats(state);
}

export function contractCompletionCount(state) {
  return [...state.contractState.values()].filter((contract) => contract.sealed).length;
}

export function contractStageCount() {
  return CONTRACTS.reduce((sum, contract) => sum + contract.stages.length, 0);
}

export function campaignResultText(state) {
  const scanned = state.scanned.size;
  if (state.outcome?.type === 'victory') return `The atlas came home with ${scanned} witnessed wonders before veilfall.`;
  if (state.day >= CAMPAIGN.days) return 'Veilfall closed over the roads before the atlas reached home.';
  return 'The expedition ended with its questions still burning.';
}
