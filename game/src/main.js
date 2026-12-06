// Starfall Survey: chart twelve star systems from the survey ship KSV Meridian
// before the forty-sol survey window closes. Fuel and hull make every route a decision.
import { MISSION } from './config.js';
import { buildGalaxy } from './world.js';
import { makeShip, stepShip, nearestDepot, serviceAtDepot } from './ship.js';
import { stepScan, stepSites, addLog } from './scan.js';
import { makeInput } from './input.js';
import { drawScene, drawChart } from './render.js';
import { updateHud, updateScanCard, updateDepotPrompt, showTitle, hideTitle, showDebrief, hideDebrief } from './hud.js';
import { playDiscovery, playSalvage, playDepot, playAlarm } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed')) || 20261206;
const shot = params.get('shot');

function freshState() {
  const galaxy = buildGalaxy(seed);
  const home = galaxy.systems[0];
  const ship = makeShip(home.star.x + 150, home.star.y + 120);
  return {
    galaxy, ship, log: [], elapsed: 0, charted: 0,
    screen: 'title', chartOpen: false, scanTarget: null, camera: { x: 0, y: 0 }, alarmed: false,
  };
}

let state = freshState();
const input = makeInput(canvas);
if (shot) {
  stageShot(shot, state);
  if (state.screen === 'title') showTitle();
  if (state.screen === 'debrief') showDebrief(state);
} else {
  showTitle();
  addLog(state, 'KSV Meridian on station. Twelve systems await survey; the window is forty sols.');
}

function startMission() {
  state = freshState();
  state.screen = 'play';
  hideTitle();
  hideDebrief();
  addLog(state, 'Survey begun. Hold inside a planet orbit ring to scan it; watch fuel and hull.');
}

function endMission() {
  state.screen = 'debrief';
  showDebrief(state);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const flags = input.consume();
  if (state.screen === 'title' && flags.confirm && !shot) startMission();
  else if (state.screen === 'debrief' && flags.confirm && !shot) startMission();
  else if (state.screen === 'play' && !shot) {
    if (flags.chart) state.chartOpen = !state.chartOpen;
    if (!state.chartOpen) {
      state.elapsed += dt;
      input.poll(state.ship, state.camera);
      stepShip(state.ship, input, dt);
      const scanned = stepScan(state, dt);
      if (scanned) playDiscovery();
      const salvaged = stepSites(state);
      if (salvaged) playSalvage();
      const near = nearestDepot(state.ship, state.galaxy.depots);
      updateDepotPrompt(state, near);
      if (near && flags.service) {
        const result = serviceAtDepot(state.ship, near.depot);
        addLog(state, 'Serviced at ' + result.depotName + ': +' + result.fuelBought + ' fuel, repaired with ' + result.alloysUsed + ' alloys.');
        playDepot();
      }
      if (state.ship.fuel < 12 && !state.alarmed) { state.alarmed = true; playAlarm(); addLog(state, 'Fuel critical. The guide arrow now points to the nearest depot.'); }
      if (state.ship.fuel >= 20) state.alarmed = false;
      if (state.elapsed >= MISSION.sols * MISSION.secondsPerSol || state.charted >= state.galaxy.systems.length) endMission();
    }
  }
  drawScene(ctx, state, now / 1000);
  if (state.chartOpen && state.screen === 'play') drawChart(ctx, state);
  updateHud(state);
  updateScanCard(state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
