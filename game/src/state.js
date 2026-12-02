// state.js — the single game state of GYRE VAULT.
// One job: create, reset and grade a run. All screens read this one object.
import { VAULTS, TIERS } from './data-vaults.js';
import { MODULES } from './data-modules.js';
import { mulberry32, pickDistinct } from './rng.js';

export const W = 1280;
export const H = 720;
export const FLOOR_Y = 648;      // top edge of the catch zone
export const WALL_L = 96;        // left vault wall
export const WALL_R = 1184;      // right vault wall
export const WALL_T = 118;       // ceiling under the HUD

export function createRun(seed, tierIndex) {
  const tier = TIERS[tierIndex ?? 1];
  const rng = mulberry32(seed);
  return {
    seed, rng, tier,
    screen: 'title',        // title | playing | draft | over
    tierIndex: tierIndex ?? 1,
    score: 0, lives: tier.lives, credits: 3,
    vaultIndex: 0, wave: 1, endless: false,
    bounce: 0, chain: 0, maxChain: 0, mult: 1,
    ringsHit: 0, ringsTotal: 0, catches: 0, launches: 0,
    orbsLost: 0, shardsHit: 0, bossHits: 0, bossDown: 0,
    vaultsCleared: 0, modulesOwned: [],
    draftChoices: [],
    orb: null, pad: { x: W / 2, w: 150, y: FLOOR_Y + 34 },
    rings: [], shards: [], walls: [], deadZones: [],
    boss: null, bossPhase: 0, bossHp: 0,
    trail: [], particles: [], floaters: [],
    time: 0, demoTimer: 0, aimAngle: -Math.PI / 2, aimX: W / 2, aimY: 300,
    slowmo: false, shieldUp: false, dying: false,
    message: '', messageT: 0, grade: null,
    muted: false, shake: 0,
  };
}

// Fresh vault layout: rings, shards, moving walls, dead zones, from the seeded stream.
export function setupVault(run) {
  const v = VAULTS[Math.min(run.vaultIndex, VAULTS.length - 1)];
  const rng = run.rng;
  run.rings = [];
  run.shards = [];
  run.walls = [];
  run.deadZones = [];
  run.ringsHit = 0;
  const ladderX = 1090;
  for (let i = 0; i < v.rings; i++) {
    const narrow = i % 3 === 2;
    run.rings.push({
      x: 220 + rng() * 760, y: 190 + rng() * 330,
      r: narrow ? 26 : 40 + rng() * 14,
      mult: narrow ? 8 : (i % 2 === 0 ? 2 : 4),
      hit: false, fake: false, flash: 0,
      drift: (rng() - 0.5) * 30, phase: rng() * 6.28,
    });
  }
  // The ring ladder on the right flank: a readable column of multipliers.
  run.ladder = [2, 2, 4, 4, 8].map((m, i) => ({ x: ladderX, y: 200 + i * 78, r: 30, mult: m, lit: i < 2 }));
  for (let i = 0; i < Math.round(v.shards * run.tier.shardScale); i++) {
    run.shards.push({ x: 180 + rng() * 880, y: 170 + rng() * 380, r: 12 + rng() * 8, spin: rng() * 6.28, sp: 0.4 + rng() * 0.9 });
  }
  run.ringsTotal = v.target;
  run.boss = null; run.bossPhase = 0; run.bossHp = 0;
  run.orb = null; run.bounce = 0; run.chain = 0; run.mult = 1; run.dying = false;
  run.pad.w = 150 * (run.modulesOwned.includes('wide-pad') ? 1.6 : 1);
  run.pad.x = W / 2;
  return v;
}

// Roll a 3-module draft from modules not yet owned.
export function rollDraft(run) {
  const pool = MODULES.filter((m) => !run.modulesOwned.includes(m.id));
  run.draftChoices = pickDistinct(run.rng, pool, 3);
  return run.draftChoices;
}

// Grade the finished run: score bands, tuned so S needs a boss down + long chains.
export function gradeRun(run) {
  const s = run.score;
  let grade = 'C';
  if (s >= 250000 && run.bossDown >= 1 && run.maxChain >= 12) grade = 'S';
  else if (s >= 150000 && run.maxChain >= 10) grade = 'A';
  else if (s >= 80000) grade = 'B';
  run.grade = grade;
  return grade;
}

// One-line cause of death, shown on the end screen so every loss reads clearly.
export function deathReason(run) {
  if (run.orbsLost > 0 && run.shardsHit >= run.orbsLost) return 'ORB SHATTERED ON A MIRROR SHARD';
  if (run.dying) return 'ORB DIED UNCAUGHT — IT STOPPED MID-AIR';
  return 'ORB LOST — IT FELL PAST THE CATCH PAD';
}
