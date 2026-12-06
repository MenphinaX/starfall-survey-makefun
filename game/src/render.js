// Canvas rendering: parallax starfield, glowing stars, ringed planets, the ship and the chart.
import { VIEW, WORLD, SCAN } from './config.js';
import { allPlanets } from './world.js';

export function cameraFor(ship) {
  return {
    x: Math.min(WORLD.width - VIEW.width, Math.max(0, ship.x - VIEW.width / 2)),
    y: Math.min(WORLD.height - VIEW.height, Math.max(0, ship.y - VIEW.height / 2)),
  };
}

function drawNebulae(ctx, galaxy, cam) {
  for (const nebula of galaxy.nebulae) {
    const x = nebula.x - cam.x * 0.55;
    const y = nebula.y - cam.y * 0.55;
    if (x < -nebula.radius || y < -nebula.radius || x > VIEW.width + nebula.radius || y > VIEW.height + nebula.radius) continue;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, nebula.radius);
    grad.addColorStop(0, nebula.color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x - nebula.radius, y - nebula.radius, nebula.radius * 2, nebula.radius * 2);
  }
}

function drawStars(ctx, galaxy, cam, time) {
  for (const star of galaxy.stars) {
    const x = star.x - cam.x * 0.85;
    const y = star.y - cam.y * 0.85;
    if (x < -4 || y < -4 || x > VIEW.width + 4 || y > VIEW.height + 4) continue;
    const alpha = 0.45 + 0.4 * Math.sin(time * 1.7 + star.tw);
    ctx.globalAlpha = Math.max(0.15, alpha);
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(x, y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawPlanet(ctx, planet, cam, time) {
  const x = planet.x - cam.x;
  const y = planet.y - cam.y;
  if (x < -90 || y < -90 || x > VIEW.width + 90 || y > VIEW.height + 90) return;
  ctx.strokeStyle = 'rgba(148,163,184,0.18)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x, y, planet.radius + SCAN.orbitPad, 0, Math.PI * 2);
  ctx.stroke();
  if (planet.ringed) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.32);
    ctx.strokeStyle = 'rgba(226,232,240,0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 0, planet.radius * 1.75, planet.radius * 0.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  const grad = ctx.createRadialGradient(x - planet.radius * 0.35, y - planet.radius * 0.35, planet.radius * 0.15, x, y, planet.radius * 1.15);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.25, planet.type.color);
  grad.addColorStop(1, planet.type.deep);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, planet.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, planet.radius, 0, Math.PI * 2);
  ctx.clip();
  const shade = ctx.createLinearGradient(x - planet.radius, y, x + planet.radius, y);
  shade.addColorStop(0.45, 'rgba(2,6,23,0)');
  shade.addColorStop(1, 'rgba(2,6,23,0.55)');
  ctx.fillStyle = shade;
  ctx.fillRect(x - planet.radius, y - planet.radius, planet.radius * 2, planet.radius * 2);
  ctx.restore();
  ctx.fillStyle = planet.scanned ? '#a7f3d0' : '#f8fafc';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(planet.scanned ? planet.name + ' ✓' : planet.name, x, y - planet.radius - 10);
  if (!planet.scanned && planet.scanProgress > 0) {
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, y, planet.radius + 10, -Math.PI / 2, -Math.PI / 2 + planet.scanProgress * Math.PI * 2);
    ctx.stroke();
    const pulse = (time * 1.4) % 1;
    ctx.strokeStyle = 'rgba(34,211,238,' + (0.5 * (1 - pulse)) + ')';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, planet.radius + 10 + pulse * 26, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawSystem(ctx, system, cam, time) {
  const x = system.star.x - cam.x;
  const y = system.star.y - cam.y;
  if (x > -120 && y > -120 && x < VIEW.width + 120 && y < VIEW.height + 120) {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, system.star.radius * 4.2);
    glow.addColorStop(0, system.star.hue);
    glow.addColorStop(0.25, 'rgba(253,224,171,0.35)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - system.star.radius * 4.2, y - system.star.radius * 4.2, system.star.radius * 8.4, system.star.radius * 8.4);
    ctx.fillStyle = '#fff7ed';
    ctx.beginPath();
    ctx.arc(x, y, system.star.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = system.charted ? '#a7f3d0' : '#e2e8f0';
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(system.charted ? system.name + ' — charted' : system.name, x, y - system.star.radius - 14);
  }
  ctx.strokeStyle = 'rgba(148,163,184,0.13)';
  ctx.lineWidth = 1;
  for (const planet of system.planets) {
    ctx.beginPath();
    ctx.arc(x, y, Math.hypot(planet.x - system.star.x, planet.y - system.star.y), 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const planet of system.planets) drawPlanet(ctx, planet, cam, time);
}

function drawSite(ctx, site, cam, time) {
  if (site.found) return;
  const x = site.x - cam.x;
  const y = site.y - cam.y;
  if (x < -40 || y < -40 || x > VIEW.width + 40 || y > VIEW.height + 40) return;
  const bob = Math.sin(time * 2 + site.x) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(-7, -7, 14, 14);
  ctx.fillStyle = '#713f12';
  ctx.fillRect(-3, -3, 6, 6);
  ctx.restore();
  ctx.fillStyle = '#fde68a';
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(site.kind.kind, x, y - 18);
}

function drawDepot(ctx, depot, cam) {
  const x = depot.x - cam.x;
  const y = depot.y - cam.y;
  if (x < -70 || y < -70 || x > VIEW.width + 70 || y > VIEW.height + 70) return;
  ctx.strokeStyle = 'rgba(45,212,191,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, depot.radius + 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#134e4a';
  ctx.strokeStyle = '#2dd4bf';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, depot.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ccfbf1';
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('⛽', x, y + 6);
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText(depot.name, x, y - depot.radius - 12);
}

function drawShip(ctx, ship, cam) {
  for (const p of ship.particles) {
    ctx.globalAlpha = Math.max(0, p.life * 1.6);
    ctx.fillStyle = '#67e8f9';
    ctx.beginPath();
    ctx.arc(p.x - cam.x, p.y - cam.y, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const x = ship.x - cam.x;
  const y = ship.y - cam.y;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ship.angle);
  if (ship.thrusting) {
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(-14, -5);
    ctx.lineTo(-30 - Math.random() * 8, 0);
    ctx.lineTo(-14, 5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#e2e8f0';
  ctx.strokeStyle = '#0ea5e9';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(-10, -11);
  ctx.lineTo(-16, 0);
  ctx.lineTo(-10, 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.arc(5, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#bae6fd';
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('KSV Meridian', x, y - 24);
}

function drawGuideArrow(ctx, state, cam) {
  const ship = state.ship;
  let target = null;
  let label = '';
  if (ship.fuel < 28) {
    let best = Infinity;
    for (const depot of state.galaxy.depots) {
      const d = Math.hypot(depot.x - ship.x, depot.y - ship.y);
      if (d < best) { best = d; target = depot; label = 'Depot: ' + depot.name; }
    }
  } else {
    let best = Infinity;
    for (const planet of allPlanets(state.galaxy)) {
      if (planet.scanned) continue;
      const d = Math.hypot(planet.x - ship.x, planet.y - ship.y);
      if (d < best) { best = d; target = planet; label = 'Nearest unscanned: ' + planet.name; }
    }
  }
  if (!target) return;
  const x = target.x - cam.x;
  const y = target.y - cam.y;
  if (x > 30 && x < VIEW.width - 30 && y > 30 && y < VIEW.height - 30) return;
  const angle = Math.atan2(y - VIEW.height / 2, x - VIEW.width / 2);
  const ax = VIEW.width / 2 + Math.cos(angle) * (VIEW.width / 2 - 70);
  const ay = VIEW.height / 2 + Math.sin(angle) * (VIEW.height / 2 - 60);
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(angle);
  ctx.fillStyle = ship.fuel < 28 ? '#f87171' : '#22d3ee';
  ctx.beginPath();
  ctx.moveTo(14, 0); ctx.lineTo(-8, -8); ctx.lineTo(-8, 8); ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#e0f2fe';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, ax, ay - 18);
}

export function drawScene(ctx, state, time) {
  ctx.fillStyle = '#030712';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const cam = cameraFor(state.ship);
  state.camera = cam;
  drawNebulae(ctx, state.galaxy, cam);
  drawStars(ctx, state.galaxy, cam, time);
  for (const system of state.galaxy.systems) drawSystem(ctx, system, cam, time);
  for (const site of state.galaxy.sites) drawSite(ctx, site, cam, time);
  for (const depot of state.galaxy.depots) drawDepot(ctx, depot, cam);
  drawShip(ctx, state.ship, cam);
  drawGuideArrow(ctx, state, cam);
}

export function drawChart(ctx, state) {
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const chartWidth = VIEW.width - 430;
  const scale = Math.min(chartWidth / WORLD.width, (VIEW.height - 230) / WORLD.height);
  const ox = 24 + (chartWidth - WORLD.width * scale) / 2;
  const oy = 128;
  ctx.strokeStyle = 'rgba(56,189,248,0.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(ox, oy, WORLD.width * scale, WORLD.height * scale);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 25px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Star Chart — ' + state.charted + ' of ' + state.galaxy.systems.length + ' systems charted', ox + (WORLD.width * scale) / 2, 112);
  for (const system of state.galaxy.systems) {
    const x = ox + system.star.x * scale;
    const y = oy + system.star.y * scale;
    ctx.fillStyle = system.charted ? '#4ade80' : '#facc15';
    ctx.beginPath();
    ctx.arc(x, y, system.charted ? 7 : 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillText(system.name, x, y - 12);
    for (const planet of system.planets) {
      ctx.fillStyle = planet.scanned ? '#a7f3d0' : '#64748b';
      ctx.beginPath();
      ctx.arc(ox + planet.x * scale, oy + planet.y * scale, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (const depot of state.galaxy.depots) {
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(ox + depot.x * scale - 5, oy + depot.y * scale - 5, 10, 10);
  }
  const shipX = ox + state.ship.x * scale;
  const shipY = oy + state.ship.y * scale;
  ctx.strokeStyle = 'rgba(34,211,238,0.35)';
  ctx.beginPath();
  ctx.arc(shipX, shipY, state.ship.fuel * 9 * scale, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#22d3ee';
  ctx.beginPath();
  ctx.arc(shipX, shipY, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#bae6fd';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText('KSV Meridian', shipX, shipY - 12);
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText('Cyan ring: remaining fuel range · green: charted · gold: uncharted', ox + (WORLD.width * scale) / 2, oy + WORLD.height * scale + 30);
}
