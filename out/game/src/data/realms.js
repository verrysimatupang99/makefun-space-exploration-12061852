// The handmade content of the Emberglass expanse: six realms, five reachable
// wonders in each, and the fiction hooks that make scans resolve differently.

export const REALMS = [
  {
    id: 'naranj',
    name: 'Naranj Threshold',
    epithet: 'saffron haze and harbor light',
    color: '#e5a23f',
    accent: '#5fd0b7',
    danger: 16,
    position: { x: 0, y: 0 },
    lore: 'The home roads begin among amber fog banks where every lighthouse is a prayer wheel of brass.',
    sites: [
      { id: 'saray', name: 'Saray-of-Lamps', kind: 'haven', body: 'terrestrial', biome: 'lantern steppe', orbit: 128, angle: -0.3, size: 34, danger: 5, scan: 1.0, yield: { brass: 28, data: 8 }, text: 'Home anchorage; refit, repair and take guild seals before the long veiling.' },
      { id: 'kesar', name: 'Kesar Verdant', kind: 'world', body: 'terrestrial', biome: 'saffron jungle', orbit: 226, angle: 0.76, size: 40, danger: 14, scan: 1.8, yield: { brass: 24, data: 38 }, text: 'Crocus forests exhale copper pollen that rings like rain on the hull.' },
      { id: 'tincal', name: 'Tincal Shoal', kind: 'belt', body: 'asteroid', biome: 'glass gravel', orbit: 332, angle: 2.2, size: 28, danger: 20, scan: 2.1, yield: { brass: 46, data: 18 }, text: 'Borax-white stones clump around an invisible mass, a shoal with no sea.' },
      { id: 'luna-nilofar', name: 'Nilofar Moon', kind: 'moon', body: 'ice', biome: 'lotus frost', orbit: 442, angle: 4.05, size: 25, danger: 18, scan: 2.4, yield: { brass: 18, data: 42 }, text: 'Frozen black ponds hold flower-shaped bubbles older than the caravan roads.' },
      { id: 'first-flame', name: 'First Flame Reliquary', kind: 'anomaly', body: 'relic', biome: 'emberglass choir', orbit: 552, angle: 5.16, size: 24, danger: 24, scan: 3.0, yield: { brass: 38, data: 70 }, text: 'A broken lens-temple still repeats the first departure song in microwave light.' }
    ]
  },
  {
    id: 'lapis',
    name: 'Lapis Drift',
    epithet: 'blue mineral seas',
    color: '#559ed0',
    accent: '#e5b75d',
    danger: 24,
    position: { x: -520, y: -190 },
    lore: 'Azurite dust turns every shadow blue; routes here are short but hard on hull plating.',
    sites: [
      { id: 'abiwan', name: 'Abiwan Azure', kind: 'world', body: 'ocean', biome: 'mineral sea', orbit: 142, angle: 0.2, size: 43, danger: 20, scan: 2.2, yield: { brass: 34, data: 52 }, text: 'A metal-rich ocean mirrors ships twice: once above, once impossibly below.' },
      { id: 'koh-sang', name: 'Koh-e-Sang', kind: 'world', body: 'terrestrial', biome: 'stone cedar', orbit: 252, angle: 1.62, size: 39, danger: 27, scan: 2.6, yield: { brass: 42, data: 45 }, text: 'Cedar trunks of magnetic basalt lean toward every passing vessel.' },
      { id: 'nilgari', name: 'Nilgari Loop', kind: 'belt', body: 'asteroid', biome: 'azurite hail', orbit: 354, angle: 3.18, size: 29, danger: 31, scan: 2.7, yield: { brass: 58, data: 22 }, text: 'Indigo hailstones carry a rhythmic charge that upsets compasses.' },
      { id: 'bead-moon', name: 'Bead-Moon of Marw', kind: 'moon', body: 'rock', biome: 'oyster badlands', orbit: 470, angle: 4.5, size: 27, danger: 25, scan: 2.9, yield: { brass: 44, data: 48 }, text: 'Every crater is lined with nacre; the old guilds paid debts in crater pearls.' },
      { id: 'sapphire-ear', name: 'Sapphire Ear', kind: 'anomaly', body: 'signal', biome: 'listening void', orbit: 575, angle: 5.62, size: 23, danger: 34, scan: 3.7, yield: { brass: 25, data: 88 }, text: 'A cobalt ear-shaped object hears transmissions before they are spoken.' }
    ]
  },
  {
    id: 'gulshan',
    name: 'Gulshan Shoals',
    epithet: 'rose reefs and living coral',
    color: '#d76d75',
    accent: '#75d6b4',
    danger: 31,
    position: { x: 470, y: -240 },
    lore: 'A reef of broken planets blooms in vacuum, feeding on light and radio noise.',
    sites: [
      { id: 'gulbahar', name: 'Gulbahar Reef', kind: 'world', body: 'terrestrial', biome: 'coral savanna', orbit: 150, angle: 0.58, size: 44, danger: 28, scan: 2.5, yield: { brass: 36, data: 58 }, text: 'Calcium flowers open whenever a shadow crosses them, even in space.' },
      { id: 'qizil', name: 'Qizil Orchard', kind: 'moon', body: 'terrestrial', biome: 'red fruit tundra', orbit: 248, angle: 1.84, size: 30, danger: 30, scan: 2.7, yield: { brass: 39, data: 47 }, text: 'Orchard domes left by seed-keepers still ripen without a sunward season.' },
      { id: 'rosewake', name: 'Rosewake Braids', kind: 'belt', body: 'asteroid', biome: 'rose ice', orbit: 356, angle: 2.94, size: 28, danger: 35, scan: 2.8, yield: { brass: 54, data: 38 }, text: 'Pink comet shards braid and unbraid around a vanished shepherd moon.' },
      { id: 'moth-cup', name: 'Moth-Cup Lanterns', kind: 'anomaly', body: 'swarm', biome: 'photovore flock', orbit: 464, angle: 4.42, size: 26, danger: 32, scan: 3.2, yield: { brass: 31, data: 76 }, text: 'Winged machines drink headlamps and answer with petals of coherent light.' },
      { id: 'coral-crown', name: 'Crown of Gulshan', kind: 'anomaly', body: 'relic', biome: 'reef citadel', orbit: 580, angle: 5.48, size: 34, danger: 39, scan: 4.1, yield: { brass: 72, data: 92 }, text: 'A hollow citadel grown around a dead star seed, still defending its garden.' }
    ]
  },
  {
    id: 'simurgh',
    name: 'Simurgh Hollow',
    epithet: 'storm feathers and bright bones',
    color: '#d8893d',
    accent: '#7bb6d9',
    danger: 39,
    position: { x: -340, y: 330 },
    lore: 'Storm fronts collide in feather-shaped streams; old pilots swear the lightning migrates.',
    sites: [
      { id: 'zardalu', name: 'Zardalu Giant', kind: 'world', body: 'gas', biome: 'amber storm', orbit: 164, angle: 0.1, size: 62, danger: 36, scan: 2.9, yield: { brass: 28, data: 64 }, text: 'Apricot cloud bands hide floating metal forests the size of cities.' },
      { id: 'huma', name: 'Huma Shard', kind: 'moon', body: 'rock', biome: 'fortunate ash', orbit: 268, angle: 1.4, size: 29, danger: 38, scan: 3.1, yield: { brass: 57, data: 45 }, text: 'A moon split lengthwise, lucky to whichever crew first charts the wound.' },
      { id: 'featherfall', name: 'Featherfall Stream', kind: 'belt', body: 'asteroid', biome: 'storm feathers', orbit: 378, angle: 2.82, size: 31, danger: 45, scan: 3.3, yield: { brass: 62, data: 42 }, text: 'Needle crystals migrate against the solar wind in precise silver chevrons.' },
      { id: 'thunder-caravanserai', name: 'Thunder Caravanserai', kind: 'anomaly', body: 'station', biome: 'ruined waystation', orbit: 492, angle: 4.16, size: 34, danger: 42, scan: 3.8, yield: { brass: 82, data: 76 }, text: 'A storm-bitten waystation where docking bells ring without power.' },
      { id: 'egg-of-air', name: 'Egg of Air', kind: 'anomaly', body: 'relic', biome: 'pressure shell', orbit: 604, angle: 5.4, size: 35, danger: 48, scan: 4.6, yield: { brass: 45, data: 122 }, text: 'A translucent shell around nothing at all; instruments insist it is incubating.' }
    ]
  },
  {
    id: 'qamar',
    name: 'Qamar Steppe',
    epithet: 'white grass moons and long silence',
    color: '#cdd7c7',
    accent: '#e1a54f',
    danger: 47,
    position: { x: 390, y: 330 },
    lore: 'A cold plain of moonlets where navigation is by echo, patience and bone-white grass.',
    sites: [
      { id: 'sadhara', name: 'Sadhara Pale', kind: 'world', body: 'ice', biome: 'moon grass', orbit: 152, angle: 0.52, size: 43, danger: 43, scan: 3.2, yield: { brass: 31, data: 78 }, text: 'Bladed ice grass rolls in waves although the atmosphere is nearly gone.' },
      { id: 'bone-mirror', name: 'Bone Mirror', kind: 'moon', body: 'ice', biome: 'mirror tundra', orbit: 246, angle: 1.8, size: 32, danger: 45, scan: 3.4, yield: { brass: 40, data: 72 }, text: 'The surface reflects not the ship but the route it failed to take.' },
      { id: 'silent-herd', name: 'Silent Herd', kind: 'belt', body: 'asteroid', biome: 'shepherd stones', orbit: 352, angle: 3.04, size: 29, danger: 49, scan: 3.6, yield: { brass: 64, data: 56 }, text: 'Thousands of stones move like grazing animals and freeze when scanned.' },
      { id: 'white-caravanserai', name: 'White Caravanserai', kind: 'anomaly', body: 'station', biome: 'abandoned hospice', orbit: 478, angle: 4.5, size: 35, danger: 51, scan: 4.2, yield: { brass: 92, data: 78 }, text: 'Beds, tea glasses and navigation slates wait in vacuum for guests who never came.' },
      { id: 'night-astrolabe', name: 'Night Astrolabe', kind: 'anomaly', body: 'relic', biome: 'dark instrument', orbit: 602, angle: 5.56, size: 38, danger: 55, scan: 5.0, yield: { brass: 54, data: 142 }, text: 'The counter-instrument of the expedition’s own astrolabe, measuring unchosen roads.' }
    ]
  },
  {
    id: 'abresham',
    name: 'Abresham Veil',
    epithet: 'the outer silk storm',
    color: '#9dc7bd',
    accent: '#e2a94f',
    danger: 58,
    position: { x: 0, y: -560 },
    lore: 'Beyond the veil, stars smear into silk threads; reaching it is expensive, leaving it harder.',
    sites: [
      { id: 'atlas-pearl', name: 'Atlas Pearl', kind: 'world', body: 'ocean', biome: 'silk tide', orbit: 168, angle: 0.3, size: 48, danger: 54, scan: 3.8, yield: { brass: 48, data: 106 }, text: 'Tides of translucent filament stitch islands together and pull them apart.' },
      { id: 'golden-isle', name: 'Golden Isle Flotilla', kind: 'belt', body: 'asteroid', biome: 'gilt fragments', orbit: 286, angle: 1.72, size: 34, danger: 59, scan: 4.0, yield: { brass: 118, data: 50 }, text: 'A broken treasure world, its continents reduced to slowly turning bright islands.' },
      { id: 'veiled-qibla', name: 'Veiled Qibla', kind: 'moon', body: 'rock', biome: 'aligned desert', orbit: 402, angle: 3.0, size: 33, danger: 60, scan: 4.4, yield: { brass: 62, data: 112 }, text: 'Every dune, stone and fossil points toward one invisible place beyond the veil.' },
      { id: 'silk-moth-gate', name: 'Silk Moth Gate', kind: 'anomaly', body: 'gate', biome: 'fold threshold', orbit: 520, angle: 4.42, size: 42, danger: 66, scan: 5.1, yield: { brass: 75, data: 152 }, text: 'A living gate that opens only for a hull carrying enough witnessed wonders.' },
      { id: 'emberglass-heart', name: 'Emberglass Heart', kind: 'anomaly', body: 'relic', biome: 'first fire', orbit: 650, angle: 5.55, size: 48, danger: 72, scan: 6.2, yield: { brass: 120, data: 210 }, text: 'The original lens-fire: proof that the road network was lit by hands, not chance.' }
    ]
  }
];

export const REALM_LINKS = [
  ['naranj', 'lapis', 12, 1.1],
  ['naranj', 'gulshan', 13, 1.2],
  ['naranj', 'simurgh', 15, 1.4],
  ['naranj', 'qamar', 16, 1.5],
  ['lapis', 'abresham', 18, 1.7],
  ['gulshan', 'abresham', 18, 1.8],
  ['simurgh', 'qamar', 11, 1.0],
  ['simurgh', 'lapis', 14, 1.2],
  ['qamar', 'gulshan', 15, 1.4],
  ['qamar', 'abresham', 22, 2.2]
].map(([from, to, fuel, days]) => ({ from, to, fuel, days }));

export function flattenSites(realms = REALMS) {
  return realms.flatMap((realm) => realm.sites.map((site) => ({ ...site, realm: realm.id, realmName: realm.name, color: realm.color, accent: realm.accent })));
}

export const SITE_COUNT = flattenSites().length;
