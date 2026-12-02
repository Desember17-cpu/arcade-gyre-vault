// physics.js — orb ricochet physics for GYRE VAULT.
// One job: move the orb, bounce it, thread rings, catch it, kill it — honestly.
// The orb slows a little on every bounce; a stopped orb is a lost life. That
// slowdown IS the game: chains pay more the longer they live, and the catch
// is the only way to bank them.
import { W, H, FLOOR_Y, WALL_L, WALL_R, WALL_T } from './state.js';
import { BOUNCE_POINTS, RING_POINTS, MULT_CAP } from './data-vaults.js';

export function launchOrb(run, angle, speed) {
  const px = run.pad.x, py = FLOOR_Y - 14;
  run.orb = { x: px, y: py, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, r: 13, speed, trail: [] };
  run.launches++;
  run.bounce = 0; run.chain = 0; run.mult = 1; run.dying = false;
  run.trail = [];
}

export function orbSpeed(run) {
  if (!run.orb) return 0;
  return Math.hypot(run.orb.vx, run.orb.vy);
}

function addScore(run, pts, label) {
  run.score += Math.round(pts);
  run.floaters.push({ x: run.orb ? run.orb.x : 640, y: run.orb ? run.orb.y - 24 : 300, text: '+' + Math.round(pts).toLocaleString('en-US'), t: 0, label });
}

// One physics step. Returns an event string for sound/screen shake, or ''.
export function stepPhysics(run, dt) {
  const orb = run.orb;
  if (!orb) return '';
  const slowKeep = run.modulesOwned.includes('extra-bounce') ? 0.985 : run.tier.orbSlow;
  const minSpeed = run.modulesOwned.includes('eternity-engine') ? 90 : 34;
  let event = '';

  orb.x += orb.vx * dt;
  orb.y += orb.vy * dt;
  orb.trail.push({ x: orb.x, y: orb.y });
  if (orb.trail.length > 90) orb.trail.shift();
  run.trail = orb.trail;

  // Walls: left, right, ceiling. Each bounce feeds the chain.
  if (orb.x - orb.r < WALL_L) { orb.x = WALL_L + orb.r; orb.vx = Math.abs(orb.vx); event = bounce(run, slowKeep); }
  else if (orb.x + orb.r > WALL_R) { orb.x = WALL_R - orb.r; orb.vx = -Math.abs(orb.vx); event = bounce(run, slowKeep); }
  if (orb.y - orb.r < WALL_T) { orb.y = WALL_T + orb.r; orb.vy = Math.abs(orb.vy); event = bounce(run, slowKeep); }

  // Boss shield: the Warden's mirror turns the orb back and eats one chain step.
  if (run.boss) {
    const b = run.boss;
    if (Math.abs(orb.x - b.x) < 46 && orb.y > b.shieldTop && orb.y < b.shieldBottom && orb.vy < 0) {
      orb.vy = Math.abs(orb.vy) * 0.9;
      run.bossHp -= run.modulesOwned.includes('mirror-breaker') ? 2 : 1;
      run.bossHits++;
      run.shake = 6;
      event = 'warden';
      if (run.bossHp <= 0) return 'boss-phase';
    }
  }

  // Rings: thread the centre and the ring pays. Narrow rings pay x8.
  for (const ring of run.rings) {
    if (ring.hit || ring.fake) continue;
    const d = Math.hypot(orb.x - ring.x, orb.y - ring.y);
    if (d < ring.r * 0.55) {
      ring.hit = true; ring.flash = 1;
      const count = run.modulesOwned.includes('double-ring') ? 2 : 1;
      run.ringsHit += count;
      const pts = RING_POINTS * ring.mult * run.mult * count;
      addScore(run, pts, 'RING x' + ring.mult);
      spawnBurst(run, ring.x, ring.y, '#ffe066', 14);
      event = 'ring';
    }
  }
  // Ladder rings on the right flank pay the same way, smaller.
  for (const ring of run.ladder || []) {
    if (ring.hit) continue;
    const d = Math.hypot(orb.x - ring.x, orb.y - ring.y);
    if (d < ring.r * 0.55) {
      ring.hit = true;
      const pts = Math.round(RING_POINTS * 0.5 * ring.mult * run.mult);
      addScore(run, pts, 'LADDER x' + ring.mult);
      event = 'ring';
    }
  }

  // Mirror shards: touch one and the orb shatters — unless the shield module holds.
  for (const s of run.shards) {
    const d = Math.hypot(orb.x - s.x, orb.y - s.y);
    if (d < orb.r + s.r) {
      if (run.shieldUp) { run.shieldUp = false; spawnBurst(run, s.x, s.y, '#8fd8ff', 18); event = 'shield'; break; }
      run.shardsHit++;
      return 'shard';
    }
  }

  // Dead zones (boss phases): slow air that drains the orb's speed.
  for (const z of run.deadZones) {
    if (orb.x > z.x && orb.x < z.x + z.w && orb.y > z.y && orb.y < z.y + z.h) {
      orb.vx *= 0.985; orb.vy *= 0.985;
    }
  }

  // The slow death: speed under the floor means the orb is dying.
  const sp = Math.hypot(orb.vx, orb.vy);
  if (sp < 70) run.dying = true;
  if (sp < minSpeed) {
    orb.vx *= 0.2; orb.vy *= 0.2;
    return 'stalled';
  }

  // Catch zone: the pad at the floor. Magnet pulls the orb in close.
  const magnet = run.modulesOwned.includes('catch-magnet') ? 90 : 0;
  if (orb.vy > 0 && orb.y + orb.r >= FLOOR_Y && Math.abs(orb.x - run.pad.x) < run.pad.w / 2 + magnet) {
    run.catches++;
    addScore(run, 250 * run.mult, 'CATCH');
    spawnBurst(run, orb.x, FLOOR_Y, '#7fe0c3', 10);
    run.orb = null;
    run.chain = 0; run.mult = 1; run.dying = false;
    return 'catch';
  }
  // Fell past the pad: the orb is lost.
  if (orb.y - orb.r > H) {
    run.orb = null;
    return 'lost';
  }
  return event;
}

function bounce(run, slowKeep) {
  const orb = run.orb;
  orb.vx *= slowKeep; orb.vy *= slowKeep;
  run.bounce++; run.chain++;
  if (run.chain > run.maxChain) run.maxChain = run.chain;
  run.mult = Math.min(1 + run.chain * 0.25, MULT_CAP);
  const pts = Math.round(BOUNCE_POINTS * run.mult * (run.modulesOwned.includes('gold-orb') ? 2 : 1));
  addScore(run, pts, 'BOUNCE ' + run.bounce);
  spawnBurst(run, orb.x, orb.y, '#ffffff', 4);
  return 'bounce';
}

export function spawnBurst(run, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = run.rng() * Math.PI * 2;
    const sp = 40 + run.rng() * 160;
    run.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, life: 0.5 + run.rng() * 0.5, color, r: 2 + run.rng() * 3 });
  }
  if (run.particles.length > 300) run.particles.splice(0, run.particles.length - 300);
}

export function stepParticles(run, dt) {
  for (const p of run.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.t += dt; p.vy += 30 * dt; }
  run.particles = run.particles.filter((p) => p.t < p.life);
  for (const f of run.floaters) f.t += dt;
  run.floaters = run.floaters.filter((f) => f.t < 1.1);
  for (const r of run.rings) if (r.flash > 0) r.flash = Math.max(0, r.flash - dt * 2);
}
