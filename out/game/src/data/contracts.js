// Guild contracts: each has two visible stages, so the journal and outcome can
// prove progression rather than merely claim it. Objectives are evaluated by
// sim/progression.js from scan, sample, refit and route events.

export const CONTRACTS = [
  {
    id: 'brass-lens', guild: 'Lenswrights', name: 'Brass Lens Concord', reward: { brass: 96, data: 35 },
    brief: 'Prove the refurbished lens can hold focus beyond the home shoals.',
    stages: [
      { kind: 'scan', count: 3, tag: 'any', label: 'Scan 3 wonders in any realm' },
      { kind: 'scan', count: 2, tag: 'anomaly', label: 'Scan 2 anomalies or relics' }
    ]
  },
  {
    id: 'crocus-cargo', guild: 'Saffron Keepers', name: 'Crocus Cargo Manifest', reward: { brass: 82, data: 40 },
    brief: 'Carry living pollen measures back before the monsoon clock runs down.',
    stages: [
      { kind: 'scanSite', count: 1, tag: 'kesar', label: 'Chart Kesar Verdant' },
      { kind: 'sampleTag', count: 2, tag: 'saffron jungle', label: 'Seal 2 saffron jungle vials' }
    ]
  },
  {
    id: 'blue-hull', guild: 'Hullwrights', name: 'Blue Hull Plating Trial', reward: { brass: 118, data: 22 },
    brief: 'Azurite hail makes or breaks a plating recipe.',
    stages: [
      { kind: 'scanSite', count: 1, tag: 'nilgari', label: 'Chart Nilgari Loop' },
      { kind: 'surviveDanger', count: 34, tag: 'storm', label: 'Return alive from a danger 34+ site' }
    ]
  },
  {
    id: 'oyster-debt', guild: 'Pearl Accountants', name: 'Oyster Debt Ledger', reward: { brass: 134, data: 30 },
    brief: 'Crater pearls are legal tender only when their moon is independently charted.',
    stages: [
      { kind: 'scanSite', count: 1, tag: 'bead-moon', label: 'Chart the Bead-Moon of Marw' },
      { kind: 'sampleTag', count: 2, tag: 'oyster badlands', label: 'Seal 2 crater-pearl vials' }
    ]
  },
  {
    id: 'reef-psalm', guild: 'Garden Scribes', name: 'Reef Psalm Transcription', reward: { brass: 88, data: 88 },
    brief: 'Transcribe the coral frequencies without feeding them your own beacon.',
    stages: [
      { kind: 'scanTag', count: 2, tag: 'coral', label: 'Scan 2 coral-linked wonders' },
      { kind: 'scanSite', count: 1, tag: 'coral-crown', label: 'Chart the Crown of Gulshan' }
    ]
  },
  {
    id: 'orchard-vow', guild: 'Seed Keepers', name: 'Orchard Vow', reward: { brass: 102, data: 54 },
    brief: 'Taste no fruit. Return with proof that the orchard still chooses to ripen.',
    stages: [
      { kind: 'scanSite', count: 1, tag: 'qizil', label: 'Chart Qizil Orchard' },
      { kind: 'sampleTag', count: 2, tag: 'red fruit tundra', label: 'Seal 2 orchard frost vials' }
    ]
  },
  {
    id: 'feather-forecast', guild: 'Storm Readers', name: 'Feather Forecast', reward: { brass: 126, data: 70 },
    brief: 'The migration of lightning can be predicted if the stream is measured closely.',
    stages: [
      { kind: 'scanSite', count: 1, tag: 'featherfall', label: 'Chart Featherfall Stream' },
      { kind: 'surviveDanger', count: 44, tag: 'storm', label: 'Return alive from danger 44+' }
    ]
  },
  {
    id: 'bell-debt', guild: 'Waystation Heirs', name: 'Bell Debt Inquiry', reward: { brass: 152, data: 66 },
    brief: 'Docking bells are ringing in a dead station. The heirs want a cause, not a ghost story.',
    stages: [
      { kind: 'scanSite', count: 1, tag: 'thunder-caravanserai', label: 'Chart Thunder Caravanserai' },
      { kind: 'scanTag', count: 2, tag: 'station', label: 'Scan 2 abandoned stations' }
    ]
  },
  {
    id: 'grass-echo', guild: 'Echo Measurers', name: 'White Grass Echo', reward: { brass: 116, data: 92 },
    brief: 'Measure how moon grass moves when no wind exists.',
    stages: [
      { kind: 'scanSite', count: 1, tag: 'sadhara', label: 'Chart Sadhara Pale' },
      { kind: 'sampleTag', count: 2, tag: 'moon grass', label: 'Seal 2 moon-grass vials' }
    ]
  },
  {
    id: 'mirror-choice', guild: 'Vale of Actuaries', name: 'Mirror of Unchosen Roads', reward: { brass: 124, data: 118 },
    brief: 'A mirror that shows failed routes is either a curse or the best teacher in the expanse.',
    stages: [
      { kind: 'scanSite', count: 1, tag: 'bone-mirror', label: 'Chart Bone Mirror' },
      { kind: 'jump', count: 5, tag: 'realm', label: 'Make 5 realm-to-realm jumps' }
    ]
  },
  {
    id: 'silent-herd', guild: 'Shepherdless Company', name: 'Silent Herd Count', reward: { brass: 142, data: 84 },
    brief: 'Count stones that behave like animals without insulting them with a net.',
    stages: [
      { kind: 'scanSite', count: 1, tag: 'silent-herd', label: 'Chart the Silent Herd' },
      { kind: 'scanTag', count: 3, tag: 'belt', label: 'Scan 3 belts or streams' }
    ]
  },
  {
    id: 'hospice-key', guild: 'Waystation Heirs', name: 'White Hospice Key', reward: { brass: 166, data: 92 },
    brief: 'Recover the guest ledger from a hospice frozen mid-welcome.',
    stages: [
      { kind: 'scanSite', count: 1, tag: 'white-caravanserai', label: 'Chart White Caravanserai' },
      { kind: 'sampleTag', count: 1, tag: 'abandoned hospice', label: 'Seal 1 hospice ice vial' }
    ]
  },
  {
    id: 'pearl-undertow', guild: 'Tide Cartographers', name: 'Pearl Undertow Survey', reward: { brass: 152, data: 122 },
    brief: 'Map the stitch-lines of a silk tide before they stitch your ship into the pattern.',
    stages: [
      { kind: 'scanSite', count: 1, tag: 'atlas-pearl', label: 'Chart Atlas Pearl' },
      { kind: 'sampleTag', count: 2, tag: 'silk tide', label: 'Seal 2 silk-tide vials' }
    ]
  },
  {
    id: 'gilt-law', guild: 'Salvage Judges', name: 'Gilt Law Precedent', reward: { brass: 210, data: 58 },
    brief: 'Treasure fragments become legal salvage only after a complete peril assessment.',
    stages: [
      { kind: 'scanSite', count: 1, tag: 'golden-isle', label: 'Chart Golden Isle Flotilla' },
      { kind: 'collectBrass', count: 500, tag: 'career', label: 'Earn 500 lifetime brass' }
    ]
  },
  {
    id: 'qibla-proof', guild: 'Horizon Geometers', name: 'Veiled Qibla Proof', reward: { brass: 148, data: 148 },
    brief: 'Everything on the moon points elsewhere. Find out whether elsewhere points back.',
    stages: [
      { kind: 'scanSite', count: 1, tag: 'veiled-qibla', label: 'Chart Veiled Qibla' },
      { kind: 'scanSite', count: 1, tag: 'silk-moth-gate', label: 'Chart Silk Moth Gate' }
    ]
  },
  {
    id: 'moth-passage', guild: 'Gate Wardens', name: 'Moth Passage Petition', reward: { brass: 190, data: 150 },
    brief: 'The gate opens for witnesses, not tourists. Bring it enough witnessed wonder.',
    stages: [
      { kind: 'scan', count: 18, tag: 'any', label: 'Scan 18 total wonders' },
      { kind: 'scanSite', count: 1, tag: 'silk-moth-gate', label: 'Chart Silk Moth Gate' }
    ]
  },
  {
    id: 'first-fire', guild: 'Astrolabe College', name: 'First Fire Hypothesis', reward: { brass: 240, data: 220 },
    brief: 'Prove whether emberglass was lit by hands, accident, or something that dislikes categories.',
    stages: [
      { kind: 'scanTag', count: 4, tag: 'relic', label: 'Scan 4 relic-class wonders' },
      { kind: 'scanSite', count: 1, tag: 'emberglass-heart', label: 'Chart the Emberglass Heart' }
    ]
  },
  {
    id: 'home-before-veil', guild: 'Saray Harbor', name: 'Home Before Veilfall', reward: { brass: 200, data: 120 },
    brief: 'The final clause in every charter: return with the atlas while the harbor lamps still burn.',
    stages: [
      { kind: 'scan', count: 24, tag: 'any', label: 'Scan 24 total wonders' },
      { kind: 'returnHome', count: 1, tag: 'saray', label: 'Return to Saray-of-Lamps' }
    ]
  }
];
