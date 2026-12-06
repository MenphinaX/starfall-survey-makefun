// Starfall Survey: every tuning number for the survey run in one place.
export const VIEW = { width: 1280, height: 720 };
export const WORLD = { width: 5200, height: 3600, systems: 12, depots: 2, sites: 7 };
export const SHIP = {
  thrust: 260,          // px per second squared while the engine burns
  turnRate: 3.4,        // radians per second
  brakeDrag: 1.9,       // velocity kept per second while braking
  driftDrag: 0.12,      // gentle velocity loss while drifting
  maxSpeed: 340,
  fuelPerSecond: 2.6,   // fuel burned at full thrust
  radius: 14,
};
export const MISSION = {
  sols: 40,             // the survey window
  secondsPerSol: 22,
  startFuel: 100,
  maxFuel: 100,
  startHull: 100,
  maxHull: 100,
};
export const SCAN = { seconds: 3.2, orbitPad: 46 };
export const DEPOT = { fuelPrice: 1, repairPerAlloy: 9 };
export const PLANET_TYPES = [
  { kind: 'Verdant', color: '#4ade80', deep: '#166534', science: [18, 30], fuel: [0, 6], alloys: [0, 2], hazard: 0.08, note: 'Photosynthetic mats carpet the lowlands.' },
  { kind: 'Ocean', color: '#38bdf8', deep: '#075985', science: [16, 28], fuel: [4, 12], alloys: [0, 1], hazard: 0.05, note: 'A single world-spanning sea, warm and bright.' },
  { kind: 'Desert', color: '#fbbf24', deep: '#92400e', science: [10, 20], fuel: [0, 3], alloys: [1, 4], hazard: 0.12, note: 'Dune seas hide glassed impact basins.' },
  { kind: 'Ice', color: '#a5f3fc', deep: '#155e75', science: [12, 22], fuel: [8, 18], alloys: [0, 2], hazard: 0.06, note: 'Cryovolcanoes vent clean water ice.' },
  { kind: 'Volcanic', color: '#f87171', deep: '#7f1d1d', science: [20, 34], fuel: [0, 2], alloys: [2, 6], hazard: 0.3, note: 'Lava plains redraw the coast every season.' },
  { kind: 'Barren', color: '#d6d3d1', deep: '#57534e', science: [6, 14], fuel: [0, 2], alloys: [1, 5], hazard: 0.04, note: 'Ancient craters, untouched for eons.' },
  { kind: 'Gas Giant', color: '#c084fc', deep: '#581c87', science: [22, 36], fuel: [6, 14], alloys: [0, 0], hazard: 0.18, note: 'Bands of ammonia storm circle a bright core.' },
  { kind: 'Crystal', color: '#f0abfc', deep: '#86198f', science: [26, 42], fuel: [0, 4], alloys: [3, 7], hazard: 0.22, note: 'Silicate spires ring like bells in the wind.' },
];
export const SITE_KINDS = [
  { kind: 'Derelict Hulk', science: [14, 24], alloys: [3, 6], fuel: [0, 8], note: 'A silent hull, its log buoy still blinking.' },
  { kind: 'Signal Anomaly', science: [20, 34], alloys: [0, 1], fuel: [0, 0], note: 'A repeating pulse with no known source.' },
  { kind: 'Comet Cache', science: [8, 16], alloys: [0, 2], fuel: [10, 20], note: 'A comet nucleus rich in volatiles.' },
  { kind: 'Rogue Observatory', science: [24, 38], alloys: [1, 3], fuel: [0, 4], note: 'An abandoned telescope still tracks the dark.' },
];
