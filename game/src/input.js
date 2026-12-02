// input.js — keyboard + mouse for GYRE VAULT.
// One job: turn raw events into a small, honest input snapshot each frame.
// Aim with the mouse, move the pad with mouse or arrows, SPACE / CLICK launches,
// SHIFT slows time (with SLOW-MO), M mutes, R restarts instantly, 1/2/3 drafts.
export function createInput(canvas) {
  const input = {
    mouseX: 640, mouseY: 300, mouseDown: false, clicked: false,
    left: false, right: false, shift: false,
    launch: false, restart: false, mute: false,
    draftPick: 0, // 1, 2 or 3 when a draft key is pressed
    keys: {},
  };
  function pos(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (1280 / r.width), y: (e.clientY - r.top) * (720 / r.height) };
  }
  canvas.addEventListener('mousemove', (e) => { const p = pos(e); input.mouseX = p.x; input.mouseY = p.y; });
  canvas.addEventListener('mousedown', (e) => { const p = pos(e); input.mouseX = p.x; input.mouseY = p.y; input.mouseDown = true; input.clicked = true; });
  window.addEventListener('mouseup', () => { input.mouseDown = false; });
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    input.keys[e.code] = true;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = true;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') input.shift = true;
    if (e.code === 'Space' || e.code === 'Enter') { input.launch = true; e.preventDefault(); }
    if (e.code === 'KeyR') input.restart = true;
    if (e.code === 'KeyM') input.mute = true;
    if (e.code === 'Digit1') input.draftPick = 1;
    if (e.code === 'Digit2') input.draftPick = 2;
    if (e.code === 'Digit3') input.draftPick = 3;
  });
  window.addEventListener('keyup', (e) => {
    input.keys[e.code] = false;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = false;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') input.shift = false;
  });
  return input;
}

// Edge-triggered flags are consumed once per frame by the game loop.
export function consumeEdges(input) {
  const edges = {
    launch: input.launch, clicked: input.clicked, restart: input.restart,
    mute: input.mute, draftPick: input.draftPick,
  };
  input.launch = false; input.clicked = false; input.restart = false;
  input.mute = false; input.draftPick = 0;
  return edges;
}
