// input.js — keyboard + mouse input for GYRE VAULT.
// Mouse aims the launcher and steers the catcher; keyboard mirrors
// everything (arrows aim/move, SPACE launch, M mute, R instant restart).
// Input answers in the same frame it arrives: the game polls this object.

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.mouseX = 640;
    this.mouseY = 360;
    this.mouseDown = false;
    this.clicked = false; // consumed by the game loop each frame
    this.keys = new Set();
    this.pressed = new Set(); // edge-triggered keys, consumed each frame
    this.slowMo = false;

    const toLocal = (e) => {
      const rect = canvas.getBoundingClientRect();
      const sx = canvas.width / rect.width;
      const sy = canvas.height / rect.height;
      return { x: (e.clientX - rect.left) * sx, y: (e.clientY - rect.top) * sy };
    };

    canvas.addEventListener('mousemove', (e) => {
      const p = toLocal(e);
      this.mouseX = p.x; this.mouseY = p.y;
    });
    canvas.addEventListener('mousedown', (e) => {
      const p = toLocal(e);
      this.mouseX = p.x; this.mouseY = p.y;
      this.mouseDown = true; this.clicked = true;
    });
    // Touch plays the same as a mouse click: tap to launch / pick.
    canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const t = e.touches[0];
      const p = toLocal(t);
      this.mouseX = p.x; this.mouseY = p.y;
      this.mouseDown = true; this.clicked = true;
    }, { passive: false });
    window.addEventListener('mouseup', () => { this.mouseDown = false; });
    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.key.length === 1 ? e.key.toLowerCase() : e.key);
      this.keys.add(e.key.length === 1 ? e.key.toLowerCase() : e.key);
      this.slowMo = this.keys.has('Shift');
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
      this.slowMo = this.keys.has('Shift');
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  // Aim angle in radians from the launcher, mouse-first, arrows nudge it.
  aimAngle(baseAngle) {
    let angle = baseAngle;
    const dx = this.mouseX - 640;
    const dy = 300 - this.mouseY; // launcher sits near y=640; aim upward
    if (Math.hypot(dx, dy) > 24) angle = Math.atan2(dy, dx);
    if (this.keys.has('ArrowLeft')) angle += 0.045;
    if (this.keys.has('ArrowRight')) angle -= 0.045;
    return Math.max(0.12, Math.min(Math.PI - 0.12, angle));
  }

  catcherTarget(currentX) {
    let x = currentX;
    if (this.keys.has('ArrowLeft')) x -= 11;
    if (this.keys.has('ArrowRight')) x += 11;
    // Mouse steers the catcher directly when it is low on the screen.
    if (this.mouseY > 520) x = this.mouseX;
    return Math.max(170, Math.min(1110, x));
  }

  launchRequested() {
    return this.clicked || this.pressed.has(' ') || this.pressed.has('Enter');
  }

  consumeClick() { this.clicked = false; }

  wasPressed(key) { return this.pressed.has(key); }

  endFrame() { this.pressed.clear(); this.clicked = false; }
}
