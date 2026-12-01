// physics.js — the orb: launch, ricochet, rings, catch, death.
// One step is pure: it takes the orb, the vault, the mod set and the
// seeded stream, moves the orb, and returns the events that happened
// (bounce / ring / gem / caught / stalled / lost) for scoring + sound.

export const ORB_R = 11;
export const MIN_SPEED = 26; // below this the orb is spent — catch it or lose it
export const LAUNCH_SPEED = 560;

export function makeOrb(x, y) {
  return {
    x, y, vx: 0, vy: 0, speed: 0, alive: false, launched: false,
    trail: [], stallTimer: 0, ghostUsed: false,
  };
}

export function launchOrb(orb, angle, speed) {
  orb.vx = Math.cos(angle) * speed;
  orb.vy = -Math.sin(angle) * speed;
  orb.speed = speed;
  orb.launched = true;
  orb.alive = true;
  orb.trail.length = 0;
  orb.stallTimer = 0;
}

function bounceOff(orb, nx, ny, strength) {
  const dot = orb.vx * nx + orb.vy * ny;
  orb.vx -= 2 * dot * nx;
  orb.vy -= 2 * dot * ny;
  const sp = Math.hypot(orb.vx, orb.vy) * strength;
  const cur = Math.hypot(orb.vx, orb.vy) || 1;
  orb.vx = (orb.vx / cur) * sp;
  orb.vy = (orb.vy / cur) * sp;
  orb.speed = sp;
}

// Distance from point to segment, used for the moving mirror walls.
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy || 1;
  let t = ((px - ax) * dx + (py - ay) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + t * dx, cy = ay + t * dy;
  return { d: Math.hypot(px - cx, py - cy), nx: (px - cx) || 0, ny: (py - cy) || 0 };
}

export function stepOrb(orb, dt, vault, mods, rng) {
  const events = [];
  if (!orb.alive) return events;

  let timeScale = mods['time-dilate'] ? 0.85 : 1;
  const step = dt * timeScale;

  orb.x += orb.vx * step;
  orb.y += orb.vy * step;
  orb.trail.push({ x: orb.x, y: orb.y });
  if (orb.trail.length > 26) orb.trail.shift();

  const ARENA = vault.arena; // {x0,y0,x1,y1}
  const decay = vault.spec.decay * (mods['heavy-orb'] ? 1.12 : 1) * (mods['score-doubler'] ? 0.90 : 1);

  // Arena walls: bounce, lose a little speed, count the ricochet.
  // A whisper of seeded jitter (±1.5%) on real bounces keeps chains
  // from going perfectly periodic — the same seed still replays the
  // same flight, and the stream is only drawn on a bounce.
  if (orb.x - ORB_R < ARENA.x0) {
    orb.x = ARENA.x0 + ORB_R;
    bounceOff(orb, 1, 0, decay * (1 + (rng() - 0.5) * 0.03));
    events.push({ type: 'bounce', x: orb.x, y: orb.y });
  } else if (orb.x + ORB_R > ARENA.x1) {
    orb.x = ARENA.x1 - ORB_R;
    bounceOff(orb, -1, 0, decay * (1 + (rng() - 0.5) * 0.03));
    events.push({ type: 'bounce', x: orb.x, y: orb.y });
  }
  if (orb.y - ORB_R < ARENA.y0) {
    orb.y = ARENA.y0 + ORB_R;
    bounceOff(orb, 0, 1, decay * (1 + (rng() - 0.5) * 0.03));
    events.push({ type: 'bounce', x: orb.x, y: orb.y });
  }

  // Moving mirror walls (Warden): reflect the orb like a wall.
  for (const wall of vault.walls) {
    const hit = segDist(orb.x, orb.y, wall.ax, wall.ay, wall.bx, wall.by);
    if (hit.d < ORB_R + 5) {
      const len = Math.hypot(hit.nx, hit.ny) || 1;
      bounceOff(orb, hit.nx / len, hit.ny / len, decay);
      orb.x += (hit.nx / len) * (ORB_R + 6 - hit.d);
      orb.y += (hit.ny / len) * (ORB_R + 6 - hit.d);
      events.push({ type: 'bounce', x: orb.x, y: orb.y, mirror: true });
    }
  }

  // Bumpers: round pegs that kick the orb and pay.
  for (const b of vault.bumpers) {
    const dx = orb.x - b.x, dy = orb.y - b.y;
    const d = Math.hypot(dx, dy);
    if (d < ORB_R + b.r && d > 0.01) {
      const nx = dx / d, ny = dy / d;
      const kick = mods['bumper-boost'] ? 1.25 : 1.02;
      bounceOff(orb, nx, ny, Math.min(1.05, decay * kick));
      orb.x = b.x + nx * (ORB_R + b.r + 1);
      orb.y = b.y + ny * (ORB_R + b.r + 1);
      b.flash = 1;
      events.push({ type: 'bumper', x: b.x, y: b.y, pay: mods['bumper-boost'] ? 3 : 1 });
    }
  }

  // Rings: threading the centre multiplies the score. Fake rings (Warden
  // phase 2) look identical but reset the multiplier instead.
  for (const ring of vault.rings) {
    if (ring.hit) continue;
    const d = Math.hypot(orb.x - ring.x, orb.y - ring.y);
    if (d < ring.r) {
      ring.hit = true;
      ring.flash = 1;
      if (ring.fake) events.push({ type: 'fake-ring', x: ring.x, y: ring.y });
      else events.push({ type: 'ring', x: ring.x, y: ring.y, mult: ring.mult });
    }
  }

  // Gems: the vault's objective — clear them all to open the draft.
  for (const gem of vault.gems) {
    if (gem.taken) continue;
    if (Math.hypot(orb.x - gem.x, orb.y - gem.y) < ORB_R + gem.r) {
      gem.taken = true;
      events.push({ type: 'gem', x: gem.x, y: gem.y });
    }
  }

  // Dead zones (Warden phase 2): a slow orb inside one is eaten.
  for (const zone of vault.deadZones) {
    if (Math.hypot(orb.x - zone.x, orb.y - zone.y) < zone.r) {
      if (mods['ghost-pass'] && !orb.ghostUsed) {
        orb.ghostUsed = true;
        events.push({ type: 'ghost', x: zone.x, y: zone.y });
      } else {
        orb.speed = Math.min(orb.speed, 40);
        events.push({ type: 'deadzone', x: zone.x, y: zone.y });
      }
    }
  }

  // The orb tires: every bounce already decayed it; below MIN_SPEED it
  // is spent. The catcher can still save it while it crawls.
  orb.speed = Math.hypot(orb.vx, orb.vy);
  if (orb.speed < MIN_SPEED) {
    orb.stallTimer += dt;
    if (orb.stallTimer > 0.9) {
      orb.alive = false;
      events.push({ type: 'stalled', x: orb.x, y: orb.y });
      return events;
    }
  } else {
    orb.stallTimer = 0;
  }

  // Bottom: the catcher line. Caught = bank the chain, launch again.
  // Missed = the orb falls out of the vault, a life is lost.
  if (orb.y + ORB_R >= ARENA.y1 - 2) {
    const catchW = (mods['wide-catcher'] ? 150 : 96) / 2;
    const magnet = mods['magnet-catch'] ? 90 : 0;
    if (Math.abs(orb.x - vault.catcherX) < catchW + magnet && orb.vy > 0) {
      orb.alive = false;
      events.push({ type: 'caught', x: orb.x, y: orb.y });
    } else if (orb.y - ORB_R > ARENA.y1 + 30) {
      orb.alive = false;
      events.push({ type: 'lost', x: orb.x, y: orb.y });
    }
  }
  return events;
}
