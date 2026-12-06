// DOM heads-up display: resource figures, the discovery log, scan cards and mission screens.
import { MISSION } from './config.js';

function el(id) { return document.getElementById(id); }

export function updateHud(state) {
  const ship = state.ship;
  el('fuel-value').textContent = Math.round(ship.fuel) + ' / ' + MISSION.maxFuel;
  el('fuel-bar').style.width = ship.fuel + '%';
  el('fuel-bar').style.background = ship.fuel < 28 ? '#f87171' : '#22d3ee';
  el('hull-value').textContent = Math.round(ship.hull) + ' / ' + MISSION.maxHull;
  el('hull-bar').style.width = ship.hull + '%';
  el('hull-bar').style.background = ship.hull < 35 ? '#f87171' : '#4ade80';
  el('science-value').textContent = String(ship.science);
  el('alloys-value').textContent = String(ship.alloys);
  el('sol-value').textContent = 'Sol ' + Math.min(MISSION.sols, Math.floor(state.elapsed / MISSION.secondsPerSol) + 1) + ' / ' + MISSION.sols;
  el('systems-value').textContent = state.charted + ' / ' + state.galaxy.systems.length + ' charted';
  const list = el('log-list');
  list.innerHTML = '';
  for (const entry of state.log.slice(0, 6)) {
    const item = document.createElement('li');
    item.innerHTML = '<strong>Sol ' + entry.sol + '</strong> ' + entry.text;
    list.appendChild(item);
  }
  if (state.log.length === 0) {
    const item = document.createElement('li');
    item.textContent = 'No discoveries yet. Fly to a planet and hold inside its orbit ring to scan.';
    list.appendChild(item);
  }
}

export function updateScanCard(state) {
  const card = el('scan-card');
  const planet = state.scanTarget;
  if (!planet) { card.style.display = 'none'; return; }
  card.style.display = 'block';
  el('scan-name').textContent = 'Scanning ' + planet.name;
  el('scan-type').textContent = planet.type.kind + ' world · ' + planet.system + ' system';
  el('scan-bar').style.width = Math.round(planet.scanProgress * 100) + '%';
  const yields = ['+' + planet.science + ' science'];
  if (planet.fuel) yields.push('+' + planet.fuel + ' fuel');
  if (planet.alloys) yields.push('+' + planet.alloys + ' alloys');
  el('scan-yield').textContent = 'Survey yield: ' + yields.join(' · ') + (planet.hazard ? ' · radiation risk' : '');
}

export function updateDepotPrompt(state, near) {
  const prompt = el('depot-prompt');
  if (!near) { prompt.style.display = 'none'; return; }
  prompt.style.display = 'block';
  prompt.textContent = near.depot.name + ' in range — press F to refuel (1 science per fuel) and repair with alloys.';
}

export function showTitle() {
  el('title-screen').style.display = 'flex';
  el('debrief-screen').style.display = 'none';
}
export function hideTitle() { el('title-screen').style.display = 'none'; }

export function showDebrief(state) {
  const ship = state.ship;
  const scanned = state.galaxy.systems.reduce((n, s) => n + s.planets.filter((p) => p.scanned).length, 0);
  const totalPlanets = state.galaxy.systems.reduce((n, s) => n + s.planets.length, 0);
  const sites = state.galaxy.sites.filter((s) => s.found).length;
  el('debrief-stats').innerHTML =
    '<div><span>Science</span><strong>' + ship.science + '</strong></div>' +
    '<div><span>Systems charted</span><strong>' + state.charted + ' / ' + state.galaxy.systems.length + '</strong></div>' +
    '<div><span>Planets scanned</span><strong>' + scanned + ' / ' + totalPlanets + '</strong></div>' +
    '<div><span>Sites salvaged</span><strong>' + sites + ' / ' + state.galaxy.sites.length + '</strong></div>' +
    '<div><span>Hull remaining</span><strong>' + Math.round(ship.hull) + '</strong></div>' +
    '<div><span>Fuel remaining</span><strong>' + Math.round(ship.fuel) + '</strong></div>';
  const verdict = state.charted === state.galaxy.systems.length
    ? 'Every system on the chart is surveyed. The Meridian returns with a complete atlas.'
    : 'The survey window closes. The chart goes home with ' + state.charted + ' systems fully surveyed.';
  el('debrief-verdict').textContent = verdict;
  el('debrief-screen').style.display = 'flex';
  el('title-screen').style.display = 'none';
}
export function hideDebrief() { el('debrief-screen').style.display = 'none'; }
