// entities.js — builds a vault's live pieces from its parameter table.
// Bumpers, rings, gems and walls are placed by the seeded stream, so
// vault N always looks the same; the Warden (boss vaults) owns the
// moving mirror walls, fake rings and dead zones of its two phases.

import { makeRng, rngRange, rngInt } from './rng.js';
import { vaultByIndex, WARDEN_PHASES } from './data-vaults.js';

export const ARENA = { x0: 150, y0: 96, x1: 1130, y1: 648 };

export function buildVault(index, mods) {
  const spec = vaultByIndex(index);
  const rng = makeRng(0x9e3779b9 ^ (index + 1) * 2654435761);
  const bumpers = [];
  for (let i = 0; i < spec.bumpers; i++) {
    bumpers.push({
      x: rngRange(rng, ARENA.x0 + 70, ARENA.x1 - 70),
      y: rngRange(rng, ARENA.y0 + 70, ARENA.y1 - 170),
      r: rngInt(rng, 15, 22), flash: 0,
    });
  }
  const rings = spec.rings.map((r) => ({
    x: rngRange(rng, ARENA.x0 + 90, ARENA.x1 - 90),
    y: rngRange(rng, ARENA.y0 + 90, ARENA.y1 - 200),
    r: r.r, mult: r.mult, hit: false, flash: 0, fake: false,
  }));
  const gems = [];
  for (let i = 0; i < spec.gems; i++) {
    gems.push({
      x: rngRange(rng, ARENA.x0 + 60, ARENA.x1 - 60),
      y: rngRange(rng, ARENA.y0 + 60, ARENA.y1 - 220),
      r: 13, taken: false, spin: rngRange(rng, 0, Math.PI * 2),
    });
  }
  const vault = {
    index, spec, arena: ARENA, bumpers, rings, gems,
    walls: [], deadZones: [], catcherX: 640,
    warden: null, cleared: false,
  };
  if (spec.boss) vault.warden = makeWarden(spec, rng);
  return vault;
}

export function makeWarden(spec, rng) {
  return {
    name: spec.bossName, phase: 0, hp: 3, maxHp: 3,
    phaseTimer: 0, wallAngle: rngRange(rng, 0, Math.PI),
    wallLen: 210, cx: 640, cy: 360,
    roarAt: 0,
  };
}

// Advance the Warden: its mirror wall sweeps, phase 2 doubles the walls
// and seeds fake rings + dead zones into the vault.
export function stepWarden(vault, dt, rng) {
  const w = vault.warden;
  if (!w) return;
  const phase = WARDEN_PHASES[w.phase];
  w.phaseTimer += dt;
  w.wallAngle += dt * 0.55 * phase.speed;
  // The mirror wall breathes: its length pulses with the phase timer,
  // so the safe gaps open and close on a readable rhythm.
  const pulseLen = w.wallLen * (1 + 0.12 * Math.sin(w.phaseTimer * 1.7));
  const walls = [];
  for (let i = 0; i < phase.wallCount; i++) {
    const a = w.wallAngle + (i * Math.PI) / Math.max(1, phase.wallCount);
    const half = pulseLen / 2;
    walls.push({
      ax: w.cx - Math.cos(a) * half, ay: w.cy - Math.sin(a) * half,
      bx: w.cx + Math.cos(a) * half, by: w.cy + Math.sin(a) * half,
    });
  }
  vault.walls = walls;
  // Phase 2 extras appear once, the moment phase 2 begins.
  if (w.phase === 1 && vault.rings.filter((r) => r.fake).length === 0) {
    for (let i = 0; i < phase.fakeRings; i++) {
      vault.rings.push({
        x: rngRange(rng, ARENA.x0 + 90, ARENA.x1 - 90),
        y: rngRange(rng, ARENA.y0 + 90, ARENA.y1 - 200),
        r: 26, mult: 8, hit: false, flash: 0, fake: true,
      });
    }
    for (let i = 0; i < phase.deadZones; i++) {
      vault.deadZones.push({
        x: rngRange(rng, ARENA.x0 + 120, ARENA.x1 - 120),
        y: rngRange(rng, ARENA.y0 + 120, ARENA.y1 - 240),
        r: 52,
      });
    }
  }
}

export function wardenTakeHit(vault) {
  const w = vault.warden;
  if (!w) return false;
  w.hp -= 1;
  if (w.hp <= 0) {
    if (w.phase === 0) {
      w.phase = 1; w.hp = 3; w.maxHp = 3; w.phaseTimer = 0;
      return 'phase2';
    }
    return 'dead';
  }
  return 'hit';
}
