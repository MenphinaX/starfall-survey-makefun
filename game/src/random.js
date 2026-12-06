// Seeded randomness and invented names: the same seed always charts the same galaxy.
export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function range(rng, low, high) { return low + rng() * (high - low); }
export function intRange(rng, low, high) { return Math.floor(range(rng, low, high + 1)); }
export function pick(rng, list) { return list[Math.floor(rng() * list.length)]; }

const SYLLABLES = ['ka', 'vor', 'sel', 'mi', 'ta', 'ren', 'os', 'ul', 'ae', 'nyx', 'or', 'is', 'vel', 'dra', 'qu', 'en', 'hal', 'io', 'mar', 'tu', 'ze', 'ph', 'an', 'ek', 'sol', 'una', 'ri', 'ath', 'cor', 'lys'];
const SUFFIXES = ['Prime', 'Minor', 'Reach', 'Deep', 'Verge', 'Hollow', 'Crown', 'Drift', 'Gate', 'Fall'];
export function systemName(rng, taken) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const parts = intRange(rng, 2, 3);
    let name = '';
    for (let i = 0; i < parts; i += 1) name += pick(rng, SYLLABLES);
    name = name[0].toUpperCase() + name.slice(1);
    if (rng() < 0.45) name += ' ' + pick(rng, SUFFIXES);
    if (!taken.has(name)) { taken.add(name); return name; }
  }
  const fallback = 'System ' + (taken.size + 1);
  taken.add(fallback);
  return fallback;
}
export function planetName(system, index) {
  const letters = ['b', 'c', 'd', 'e', 'f'];
  return system + ' ' + letters[index % letters.length];
}
