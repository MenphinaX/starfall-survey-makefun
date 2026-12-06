// Builds the chart: star systems with planets, salvage sites and refuel depots.
import { WORLD, PLANET_TYPES, SITE_KINDS } from './config.js';
import { makeRng, range, intRange, pick, systemName, planetName } from './random.js';

function scatter(rng, placed, margin) {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    const x = range(rng, margin, WORLD.width - margin);
    const y = range(rng, margin, WORLD.height - margin);
    if (placed.every((p) => Math.hypot(p.x - x, p.y - y) > margin * 1.7)) return { x, y };
  }
  return { x: range(rng, margin, WORLD.width - margin), y: range(rng, margin, WORLD.height - margin) };
}

export function buildGalaxy(seed) {
  const rng = makeRng(seed);
  const taken = new Set();
  const placed = [];
  const systems = [];
  for (let s = 0; s < WORLD.systems; s += 1) {
    const centre = scatter(rng, placed, 340);
    placed.push(centre);
    const name = systemName(rng, taken);
    const star = {
      x: centre.x, y: centre.y,
      radius: range(rng, 16, 30),
      hue: pick(rng, ['#fde68a', '#fca5a5', '#bfdbfe', '#fef3c7', '#fecaca']),
    };
    const planets = [];
    const count = intRange(rng, 2, 4);
    for (let i = 0; i < count; i += 1) {
      const type = pick(rng, PLANET_TYPES);
      const orbit = 105 + i * range(rng, 84, 112);
      const angle = range(rng, 0, Math.PI * 2);
      planets.push({
        id: s + '-' + i,
        name: planetName(name, i),
        system: name,
        type,
        x: centre.x + Math.cos(angle) * orbit,
        y: centre.y + Math.sin(angle) * orbit,
        radius: type.kind === 'Gas Giant' ? range(rng, 30, 40) : range(rng, 13, 24),
        ringed: type.kind === 'Gas Giant' || rng() < 0.18,
        scanned: false,
        scanProgress: 0,
        science: intRange(rng, type.science[0], type.science[1]),
        fuel: intRange(rng, type.fuel[0], type.fuel[1]),
        alloys: intRange(rng, type.alloys[0], type.alloys[1]),
        hazard: rng() < type.hazard,
      });
    }
    systems.push({ name, star, planets, charted: false });
  }
  const sites = [];
  for (let i = 0; i < WORLD.sites; i += 1) {
    const spot = scatter(rng, placed, 220);
    placed.push(spot);
    const kind = pick(rng, SITE_KINDS);
    sites.push({
      id: 'site-' + i, kind, x: spot.x, y: spot.y, radius: 12, found: false,
      science: intRange(rng, kind.science[0], kind.science[1]),
      fuel: intRange(rng, kind.fuel[0], kind.fuel[1]),
      alloys: intRange(rng, kind.alloys[0], kind.alloys[1]),
    });
  }
  const depots = [];
  for (let i = 0; i < WORLD.depots; i += 1) {
    const spot = scatter(rng, placed, 300);
    placed.push(spot);
    depots.push({ id: 'depot-' + i, name: i === 0 ? 'Lantern Depot' : 'Farpost Depot', x: spot.x, y: spot.y, radius: 22 });
  }
  const stars = [];
  for (let i = 0; i < 900; i += 1) {
    stars.push({ x: range(rng, 0, WORLD.width), y: range(rng, 0, WORLD.height), r: range(rng, 0.6, 2.1), tw: range(rng, 0, 6.28) });
  }
  const nebulae = [];
  for (let i = 0; i < 9; i += 1) {
    nebulae.push({
      x: range(rng, 0, WORLD.width), y: range(rng, 0, WORLD.height),
      radius: range(rng, 260, 520),
      color: pick(rng, ['rgba(99,102,241,0.16)', 'rgba(14,165,233,0.13)', 'rgba(217,70,239,0.10)', 'rgba(45,212,191,0.10)']),
    });
  }
  return { systems, sites, depots, stars, nebulae };
}

export function allPlanets(galaxy) {
  const out = [];
  for (const system of galaxy.systems) for (const planet of system.planets) out.push(planet);
  return out;
}
