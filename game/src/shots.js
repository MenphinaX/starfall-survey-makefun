// Screenshot scenes (?shot=cover|scan|map|debrief): each stages a real moment of play
// by running the game's own scan and salvage logic, so the frame is honest gameplay.
import { WORLD } from './config.js';
import { allPlanets } from './world.js';
import { completeScan, addLog, stepSites } from './scan.js';

function scanFirst(state, count, startSol) {
  let done = 0;
  for (const planet of allPlanets(state.galaxy)) {
    if (done >= count) break;
    if (!planet.scanned) {
      state.elapsed = 22 * (startSol + done) + 6;
      completeScan(state, planet);
      done += 1;
    }
  }
}

function isolatedTarget(state, preferRinged) {
  const planets = allPlanets(state.galaxy);
  let best = null;
  let bestScore = -1;
  for (const planet of planets) {
    if (planet.scanned) continue;
    let nearest = Infinity;
    for (const other of planets) {
      if (other === planet) continue;
      nearest = Math.min(nearest, Math.hypot(other.x - planet.x, other.y - planet.y));
    }
    const bonus = preferRinged ? (planet.type.kind === 'Gas Giant' ? 700 : planet.ringed ? 180 : 0) : 0;
    const nearEdge = planet.x < 780 || planet.x > WORLD.width - 980 || planet.y < 440 || planet.y > WORLD.height - 440;
    const score = nearest + bonus + planet.radius * 4 - (nearEdge ? 3000 : 0);
    if (score > bestScore) { bestScore = score; best = planet; }
  }
  return best;
}

function placeNear(state, planet, progress) {
  state.ship.x = planet.x - planet.radius - 78;
  state.ship.y = planet.y + planet.radius + 54;
  state.ship.vx = 0;
  state.ship.vy = 0;
  state.ship.angle = -0.65;
  state.ship.thrusting = true;
  for (let i = 0; i < 14; i += 1) {
    state.ship.particles.push({ x: state.ship.x - 18 - i * 5, y: state.ship.y + 6 + (i % 3), vx: -60, vy: 4, life: 0.4 });
  }
  planet.scanProgress = progress;
  state.scanTarget = planet;
}

export function stageShot(name, state) {
  if (name === 'cover') {
    scanFirst(state, 4, 2);
    state.elapsed = 22 * 7 + 8;
    state.ship.fuel = 71;
    state.ship.hull = 88;
    placeNear(state, isolatedTarget(state, true), 0.55);
    state.screen = 'play';
    return;
  }
  if (name === 'scan') {
    scanFirst(state, 7, 3);
    state.elapsed = 22 * 12 + 5;
    state.ship.fuel = 58;
    state.ship.hull = 79;
    placeNear(state, isolatedTarget(state, false), 0.82);
    state.screen = 'play';
    return;
  }
  if (name === 'map') {
    let sol = 1;
    for (const system of state.galaxy.systems.slice(0, 3)) {
      for (const planet of system.planets) {
        if (!planet.scanned) { state.elapsed = 22 * sol + 4; completeScan(state, planet); sol += 1; }
      }
    }
    scanFirst(state, 3, sol);
    state.elapsed = 22 * 19 + 3;
    state.ship.x = 2600;
    state.ship.y = 1800;
    state.ship.fuel = 64;
    state.chartOpen = true;
    state.screen = 'play';
    return;
  }
  if (name === 'debrief') {
    let sol = 1;
    for (const system of state.galaxy.systems.slice(0, 5)) {
      for (const planet of system.planets) {
        if (!planet.scanned) { state.elapsed = 22 * sol + 4; completeScan(state, planet); sol += 1; }
      }
    }
    scanFirst(state, 6, sol);
    for (const site of state.galaxy.sites.slice(0, 3)) {
      state.ship.x = site.x;
      state.ship.y = site.y;
      state.elapsed = 22 * (sol + 2) + 3;
      stepSites(state);
      sol += 2;
    }
    state.ship.fuel = 37;
    state.elapsed = 22 * 40 - 10;
    addLog(state, 'Survey window closed. Course set for home.');
    state.screen = 'debrief';
    return;
  }
  state.screen = 'title';
}
