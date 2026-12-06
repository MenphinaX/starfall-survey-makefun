// Scanning planets and salvaging sites: discoveries feed the ship's log and resources.
import { SCAN, MISSION } from './config.js';
import { allPlanets } from './world.js';

export function planetInScanRange(ship, galaxy) {
  let best = null;
  for (const planet of allPlanets(galaxy)) {
    if (planet.scanned) continue;
    const d = Math.hypot(planet.x - ship.x, planet.y - ship.y);
    if (d < planet.radius + SCAN.orbitPad && (best === null || d < best.distance)) best = { planet, distance: d };
  }
  return best;
}

export function completeScan(state, planet) {
  planet.scanned = true;
  planet.scanProgress = 1;
  const ship = state.ship;
  ship.science += planet.science;
  ship.fuel = Math.min(100, ship.fuel + planet.fuel);
  ship.alloys += planet.alloys;
  let hazardText = '';
  if (planet.hazard) {
    const damage = 6 + Math.floor(planet.science / 4);
    ship.hull = Math.max(1, ship.hull - damage);
    hazardText = ' Radiation belts cost ' + damage + ' hull.';
  }
  const gains = ['+' + planet.science + ' science'];
  if (planet.fuel) gains.push('+' + planet.fuel + ' fuel');
  if (planet.alloys) gains.push('+' + planet.alloys + ' alloys');
  addLog(state, 'Scanned ' + planet.name + ' (' + planet.type.kind + '): ' + gains.join(', ') + '. ' + planet.type.note + hazardText);
  const system = state.galaxy.systems.find((s) => s.name === planet.system);
  if (system && system.planets.every((p) => p.scanned) && !system.charted) {
    system.charted = true;
    state.charted += 1;
    ship.science += 25;
    addLog(state, 'System charted: ' + system.name + '. Survey bonus +25 science.');
  }
  return planet;
}

export function stepScan(state, dt) {
  const found = planetInScanRange(state.ship, state.galaxy);
  state.scanTarget = found ? found.planet : null;
  if (!found) return null;
  const planet = found.planet;
  planet.scanProgress += dt / SCAN.seconds;
  if (planet.scanProgress >= 1) return completeScan(state, planet);
  return null;
}

export function stepSites(state) {
  for (const site of state.galaxy.sites) {
    if (site.found) continue;
    const d = Math.hypot(site.x - state.ship.x, site.y - state.ship.y);
    if (d < site.radius + 30) {
      site.found = true;
      state.ship.science += site.science;
      state.ship.fuel = Math.min(100, state.ship.fuel + site.fuel);
      state.ship.alloys += site.alloys;
      const gains = ['+' + site.science + ' science'];
      if (site.fuel) gains.push('+' + site.fuel + ' fuel');
      if (site.alloys) gains.push('+' + site.alloys + ' alloys');
      addLog(state, 'Salvaged ' + site.kind.kind + ': ' + gains.join(', ') + '. ' + site.kind.note);
      return site;
    }
  }
  return null;
}

export function addLog(state, text) {
  state.log.unshift({ sol: Math.min(MISSION.sols, Math.floor(state.elapsed / MISSION.secondsPerSol) + 1), text });
  if (state.log.length > 40) state.log.pop();
}
