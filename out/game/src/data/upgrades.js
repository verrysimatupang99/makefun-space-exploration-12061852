// Twelve distinct refits. Each one changes either the flight model, scan rate,
// rover survival, economy or endgame margin; they are not cosmetic labels.

export const UPGRADES = [
  { id: 'copper-sails', name: 'Copperwind Sails', cost: 110, slot: 'drive', desc: '+18% thrust; wake trails longer in stills and flight.' },
  { id: 'gyro-compass', name: 'Gyroscopic Compass', cost: 85, slot: 'drive', desc: '+24% turn authority and a steadier velocity vector.' },
  { id: 'spar-tanks', name: 'Sparwood Tankage', cost: 125, slot: 'hold', desc: '+42 fuel capacity for deep jumps.' },
  { id: 'larder', name: 'Pickled Larder', cost: 80, slot: 'hold', desc: '+8 stores capacity; long routes cost less anxiety.' },
  { id: 'lens-crown', name: 'Crown of Nine Lenses', cost: 150, slot: 'lens', desc: 'Scan beams resolve 28% faster and reveal richer loot tables.' },
  { id: 'echo-prism', name: 'Echo Prism', cost: 120, slot: 'lens', desc: 'Scan range +90; distant contacts bloom on the HUD.' },
  { id: 'azurite-plate', name: 'Azurite Laminate', cost: 135, slot: 'hull', desc: '+28 hull capacity and less impact damage in belts.' },
  { id: 'sand-filter', name: 'Duneglass Filters', cost: 75, slot: 'hull', desc: 'Surface hazards erode the rover 30% more slowly.' },
  { id: 'winch-mantis', name: 'Mantis Winch', cost: 105, slot: 'rover', desc: 'Samples extract 35% faster; sparks survive screenshots.' },
  { id: 'wide-track', name: 'Wide Prayer Tracks', cost: 90, slot: 'rover', desc: 'Rover climbs sharper regolith without sliding backward.' },
  { id: 'abacus', name: 'Guild Abacus', cost: 140, slot: 'civic', desc: 'Contract rewards pay +15% brass; visible in sealed ledgers.' },
  { id: 'lamp-chorus', name: 'Harbor Lamp Chorus', cost: 100, slot: 'civic', desc: 'Repairs and fuel cost 20% less at Saray-of-Lamps.' }
];

export function upgradeEffect(state, key) {
  const owned = new Set(state.refits);
  switch (key) {
    case 'thrust': return owned.has('copper-sails') ? 1.18 : 1;
    case 'turn': return owned.has('gyro-compass') ? 1.24 : 1;
    case 'scanRate': return owned.has('lens-crown') ? 1.28 : 1;
    case 'scanRange': return owned.has('echo-prism') ? 340 : 250;
    case 'sampleRate': return owned.has('winch-mantis') ? 1.35 : 1;
    case 'hazardResist': return owned.has('sand-filter') ? 0.7 : 1;
    case 'impactResist': return owned.has('azurite-plate') ? 0.72 : 1;
    case 'contractBrass': return owned.has('abacus') ? 1.15 : 1;
    case 'harborDiscount': return owned.has('lamp-chorus') ? 0.8 : 1;
    default: return 1;
  }
}
