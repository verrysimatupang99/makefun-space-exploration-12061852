// Twenty-four feats and the honest accounting behind the game's 140 medallions:
// 30 first-chart seals, 30 first-sample seals, 6 realm seals, 18 contract seals,
// 12 refit seals, 24 feat seals and 20 voyage-milestone seals.

import { flattenSites } from './realms.js';
import { CONTRACTS } from './contracts.js';
import { UPGRADES } from './upgrades.js';

export const FEATS = [
  { id: 'first-light', name: 'First Light', desc: 'Chart your first wonder.' },
  { id: 'six-realms', name: 'Six-Realm Witness', desc: 'Enter every realm of the Emberglass expanse.' },
  { id: 'half-atlas', name: 'Half the Burning Atlas', desc: 'Chart 15 wonders.' },
  { id: 'whole-atlas', name: 'Whole Atlas', desc: 'Chart all 30 wonders.' },
  { id: 'first-vial', name: 'Vial in the Dust', desc: 'Seal a rover sample.' },
  { id: 'ten-vials', name: 'Ten Bright Vials', desc: 'Seal 10 rover samples.' },
  { id: 'relic-reader', name: 'Relic Reader', desc: 'Chart 4 relic-class anomalies.' },
  { id: 'stormwitness', name: 'Stormwitness', desc: 'Return alive from a danger 45+ site.' },
  { id: 'deep-jumper', name: 'Deep Jumper', desc: 'Spend 20 or more fuel on one route jump.' },
  { id: 'silk-threshold', name: 'Silk Threshold', desc: 'Enter the Abresham Veil.' },
  { id: 'heart-witness', name: 'Heart Witness', desc: 'Chart the Emberglass Heart.' },
  { id: 'low-fuel-return', name: 'Empty-Spar Return', desc: 'Dock home with 12 or less fuel.' },
  { id: 'hull-scarred', name: 'Scarred but Upright', desc: 'Survive with hull under 20.' },
  { id: 'contract-hand', name: 'Contract Hand', desc: 'Seal 6 guild contracts.' },
  { id: 'guild-favorite', name: 'Guild Favorite', desc: 'Seal 12 guild contracts.' },
  { id: 'ledger-complete', name: 'Ledger Complete', desc: 'Seal all 18 guild contracts.' },
  { id: 'shipwright', name: 'Shipwright Trust', desc: 'Install 4 refits.' },
  { id: 'full-refit', name: 'Twelvefold Refit', desc: 'Install all 12 refits.' },
  { id: 'brass-baron', name: 'Brass Without Borders', desc: 'Hold 700 brass at once.' },
  { id: 'data-mystic', name: 'Data Mystic', desc: 'Hold 700 data at once.' },
  { id: 'fast-scholar', name: 'Thirty-Day Scholar', desc: 'Chart 12 wonders before day 30.' },
  { id: 'careful-pilot', name: 'Careful Pilot', desc: 'Chart 8 wonders without dropping below 70 hull.' },
  { id: 'surface-dancer', name: 'Surface Dancer', desc: 'Finish a rover sortie with rover integrity above 85.' },
  { id: 'homecoming', name: 'Harbor Chorus', desc: 'Complete the expedition by returning to Saray-of-Lamps.' }
];

export function buildSealCatalog() {
  const sites = flattenSites();
  const seals = [];
  for (const site of sites) seals.push({ id: `chart-${site.id}`, kind: 'chart', name: `Chart seal: ${site.name}` });
  for (const site of sites) seals.push({ id: `sample-${site.id}`, kind: 'sample', name: `Vial seal: ${site.name}` });
  for (const realm of ['naranj', 'lapis', 'gulshan', 'simurgh', 'qamar', 'abresham']) seals.push({ id: `realm-${realm}`, kind: 'realm', name: `Realm seal: ${realm}` });
  for (const contract of CONTRACTS) seals.push({ id: `contract-${contract.id}`, kind: 'contract', name: `Contract seal: ${contract.name}` });
  for (const upgrade of UPGRADES) seals.push({ id: `refit-${upgrade.id}`, kind: 'refit', name: `Refit seal: ${upgrade.name}` });
  for (const feat of FEATS) seals.push({ id: `feat-${feat.id}`, kind: 'feat', name: `Feat seal: ${feat.name}` });
  const milestones = [
    ['jump-1', 'First realm jump'], ['jump-3', 'Three realm jumps'], ['jump-6', 'Six realm jumps'], ['jump-9', 'Nine realm jumps'],
    ['scan-5', 'Five charts inked'], ['scan-10', 'Ten charts inked'], ['scan-15', 'Fifteen charts inked'], ['scan-20', 'Twenty charts inked'], ['scan-25', 'Twenty-five charts inked'],
    ['sample-3', 'Three vials'], ['sample-6', 'Six vials'], ['sample-12', 'Twelve vials'], ['sample-18', 'Eighteen vials'],
    ['brass-200', 'Two hundred brass earned'], ['brass-500', 'Five hundred brass earned'], ['data-200', 'Two hundred data earned'], ['data-500', 'Five hundred data earned'],
    ['day-20', 'Twenty days survived'], ['day-40', 'Forty days survived'], ['home-ready', 'Atlas ready for homecoming']
  ];
  for (const [id, name] of milestones) seals.push({ id: `voyage-${id}`, kind: 'voyage', name: `Voyage seal: ${name}` });
  return seals;
}

export const SEALS = buildSealCatalog();
export const SEAL_COUNT = SEALS.length;
