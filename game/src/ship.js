// The survey ship KSV Meridian: drift physics, fuel burn and depot services.
import { SHIP, MISSION, DEPOT, WORLD } from './config.js';

export function makeShip(x, y) {
  return {
    x, y, vx: 0, vy: 0, angle: -Math.PI / 2,
    fuel: MISSION.startFuel, hull: MISSION.startHull,
    science: 0, alloys: 0, thrusting: false, particles: [],
  };
}

export function stepShip(ship, input, dt) {
  if (input.left) ship.angle -= SHIP.turnRate * dt;
  if (input.right) ship.angle += SHIP.turnRate * dt;
  ship.thrusting = false;
  if (input.thrust && ship.fuel > 0) {
    ship.vx += Math.cos(ship.angle) * SHIP.thrust * dt;
    ship.vy += Math.sin(ship.angle) * SHIP.thrust * dt;
    ship.fuel = Math.max(0, ship.fuel - SHIP.fuelPerSecond * dt);
    ship.thrusting = true;
    ship.particles.push({
      x: ship.x - Math.cos(ship.angle) * 16, y: ship.y - Math.sin(ship.angle) * 16,
      vx: -Math.cos(ship.angle) * 90 + (Math.random() - 0.5) * 30,
      vy: -Math.sin(ship.angle) * 90 + (Math.random() - 0.5) * 30,
      life: 0.5,
    });
  }
  const drag = input.brake ? SHIP.brakeDrag : SHIP.driftDrag;
  const keep = Math.max(0, 1 - drag * dt);
  ship.vx *= keep; ship.vy *= keep;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) { ship.vx *= SHIP.maxSpeed / speed; ship.vy *= SHIP.maxSpeed / speed; }
  ship.x = Math.min(WORLD.width - 20, Math.max(20, ship.x + ship.vx * dt));
  ship.y = Math.min(WORLD.height - 20, Math.max(20, ship.y + ship.vy * dt));
  for (const p of ship.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }
  ship.particles = ship.particles.filter((p) => p.life > 0);
}

export function nearestDepot(ship, depots) {
  let best = null;
  for (const depot of depots) {
    const d = Math.hypot(depot.x - ship.x, depot.y - ship.y);
    if (d < depot.radius + 90 && (best === null || d < best.distance)) best = { depot, distance: d };
  }
  return best;
}

export function serviceAtDepot(ship, depot) {
  const fuelWanted = Math.floor(MISSION.maxFuel - ship.fuel);
  const fuelBought = Math.min(fuelWanted, Math.floor(ship.science / DEPOT.fuelPrice));
  ship.science -= fuelBought * DEPOT.fuelPrice;
  ship.fuel += fuelBought;
  const hullWanted = MISSION.maxHull - ship.hull;
  const alloysUsed = Math.min(ship.alloys, Math.ceil(hullWanted / DEPOT.repairPerAlloy));
  ship.alloys -= alloysUsed;
  ship.hull = Math.min(MISSION.maxHull, ship.hull + alloysUsed * DEPOT.repairPerAlloy);
  return { fuelBought, alloysUsed, depotName: depot.name };
}
