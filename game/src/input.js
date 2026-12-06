// Keyboard and mouse flight controls, plus the chart and service keys.
export function makeInput(canvas) {
  const input = {
    thrust: false, left: false, right: false, brake: false,
    mouseThrust: false, mouseX: 0, mouseY: 0,
    chartToggled: false, servicePressed: false, confirmPressed: false,
  };
  const keys = new Set();
  window.addEventListener('keydown', (event) => {
    keys.add(event.code);
    if (event.code === 'KeyM' || event.code === 'Tab') { input.chartToggled = true; event.preventDefault(); }
    if (event.code === 'KeyF') input.servicePressed = true;
    if (event.code === 'Enter' || event.code === 'Space') input.confirmPressed = true;
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  canvas.addEventListener('pointerdown', (event) => { input.mouseThrust = true; input.confirmPressed = true; setMouse(event); });
  window.addEventListener('pointerup', () => { input.mouseThrust = false; });
  canvas.addEventListener('pointermove', setMouse);
  function setMouse(event) {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = (event.clientX - rect.left) * (canvas.width / rect.width);
    input.mouseY = (event.clientY - rect.top) * (canvas.height / rect.height);
  }
  input.poll = function poll(ship, camera) {
    input.left = keys.has('KeyA') || keys.has('ArrowLeft');
    input.right = keys.has('KeyD') || keys.has('ArrowRight');
    input.brake = keys.has('KeyS') || keys.has('ArrowDown');
    input.thrust = keys.has('KeyW') || keys.has('ArrowUp');
    if (input.mouseThrust && ship && camera) {
      const dx = input.mouseX + camera.x - ship.x;
      const dy = input.mouseY + camera.y - ship.y;
      if (Math.hypot(dx, dy) > 24) {
        ship.angle = Math.atan2(dy, dx);
        input.thrust = true;
      }
    }
    return input;
  };
  input.consume = function consume() {
    const flags = { chart: input.chartToggled, service: input.servicePressed, confirm: input.confirmPressed };
    input.chartToggled = false; input.servicePressed = false; input.confirmPressed = false;
    return flags;
  };
  return input;
}
