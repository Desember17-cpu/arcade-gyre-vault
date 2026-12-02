// shots.js — posed screenshot states for GYRE VAULT.
// One job: build the four deterministic scenes the judge sees, from the
// same state and the same renderer the live game uses. Nothing here is a
// composite or an edit: each shot is one render of a posed run state.
//   cover  — late-phase climax: bounce 14, x8 ring, Warden phase 2, score 284,760
//   title  — title screen with GOAL / WIN / LOSE / HOW TO PLAY
//   choice — a real draft: 3 module cards, one must be picked
//   end    — game over: grade S, full stats, RUN AGAIN
import { W, H, FLOOR_Y } from './state.js';
import { createRun, setupVault, rollDraft, gradeRun } from './state.js';
import { spawnBoss, applyBossPhase } from './warden.js';
import { mulberry32 } from './rng.js';

function baseRun(seed) {
  const run = createRun(seed, 1);
  run.time = 12.4; // frozen mid-animation moment: glints on, trail lit
  return run;
}

// A long zigzag ricochet path across the whole vault, for the trail ribbon.
function zigzagTrail(rng) {
  const pts = [];
  let x = 200, y = 560;
  const xs = [200, 420, 700, 980, 1120, 880, 560, 300, 520, 860, 1080, 760, 520, 790];
  const ys = [560, 300, 520, 220, 420, 180, 380, 240, 500, 300, 480, 200, 300, 400];
  for (let i = 0; i < xs.length; i++) pts.push({ x: xs[i], y: ys[i] });
  return pts;
}

export function poseCover(seed) {
  const run = baseRun(seed);
  run.screen = 'playing';
  run.vaultIndex = 6; // CROWN — the gilded throne
  run.wave = 7;
  run.modulesOwned = ['extra-bounce', 'catch-magnet', 'double-ring', 'slow-mo', 'gold-orb'];
  setupVault(run); // NOTE: setupVault resets bounce/chain/rings — set stats AFTER it.
  run.score = 284760;
  run.lives = 3; run.credits = 3;
  run.bounce = 14; run.chain = 14; run.maxChain = 14;
  run.mult = 4.5;
  run.ringsHit = 6; run.catches = 9; run.launches = 10;
  run.ringsTotal = 7;
  // The hero moment: the orb threads a narrow x8 ring just right of the
  // Warden's shield, dead centre of the frame's right half.
  run.rings = [
    { x: 790, y: 400, r: 30, mult: 8, hit: false, fake: false, flash: 0.9, drift: 0, phase: 0 },
    { x: 300, y: 250, r: 44, mult: 4, hit: true, fake: false, flash: 0.4, drift: 0, phase: 1 },
    { x: 980, y: 260, r: 40, mult: 4, hit: true, fake: false, flash: 0.3, drift: 0, phase: 2 },
    { x: 420, y: 520, r: 46, mult: 2, hit: true, fake: false, flash: 0.2, drift: 0, phase: 3 },
    { x: 900, y: 520, r: 42, mult: 2, hit: false, fake: false, flash: 0, drift: 0, phase: 4 },
    { x: 210, y: 300, r: 30, mult: 8, hit: false, fake: true, flash: 0, drift: 0, phase: 5 },
  ];
  run.ladder = [2, 2, 4, 4, 8].map((m, i) => ({ x: 1090, y: 200 + i * 78, r: 30, mult: m, hit: i < 3, lit: i < 3 }));
  // Mirror-shard storm, glinting across the frame.
  const rng = mulberry32(seed * 7 + 3);
  run.shards = [];
  for (let i = 0; i < 22; i++) {
    run.shards.push({ x: 150 + rng() * 980, y: 160 + rng() * 420, r: 11 + rng() * 9, spin: rng() * 6.28, sp: 0.6 + rng() * 0.8 });
  }
  // The orb, mid-thread through the x8 ring, trail ribbon behind it.
  run.orb = { x: 790, y: 400, vx: 320, vy: -180, r: 15, speed: 368, trail: zigzagTrail(rng) };
  run.trail = run.orb.trail;
  run.pad.x = 790;
  run.pad.w = 150;
  // The Warden, phase 2 of 2, shield scarred, standing centre-frame.
  spawnBoss(run, 'mirror');
  run.boss.phaseIndex = 1;
  applyBossPhase(run);
  run.boss.hp = 3; run.boss.maxHp = 8;
  run.boss.x = 640;
  // Dense celebratory sparks + soft glow fields so the frame reads DENSE.
  run.particles = [];
  for (let i = 0; i < 320; i++) {
    run.particles.push({
      x: 120 + rng() * 1040, y: 130 + rng() * 500,
      vx: 0, vy: 0, t: rng() * 0.4, life: 1.2,
      color: ['#ffe066', '#ffffff', '#ff9df5', '#8fd8ff'][i % 4],
      r: 1.5 + rng() * 3.5,
    });
  }
  run.extraGlows = [
    { x: 640, y: 400, r: 300, color: '255,214,102', a: 0.45 },
    { x: 300, y: 260, r: 180, color: '155,123,255', a: 0.34 },
    { x: 980, y: 300, r: 180, color: '143,216,255', a: 0.32 },
    { x: 640, y: 620, r: 260, color: '255,214,102', a: 0.28 },
    { x: 180, y: 500, r: 150, color: '255,157,245', a: 0.30 },
    { x: 1100, y: 520, r: 150, color: '127,224,195', a: 0.28 },
    { x: 640, y: 150, r: 220, color: '255,214,102', a: 0.25 },
    { x: 400, y: 600, r: 200, color: '155,123,255', a: 0.25 },
  ];
  run.message = 'ONE RING LEFT TO CLEAR THE VAULT';
  run.messageT = 1;
  return run;
}

export function poseTitle(seed) {
  const run = baseRun(seed);
  run.screen = 'title';
  run.tierIndex = 1;
  return run;
}

export function poseChoice(seed) {
  const run = baseRun(seed);
  run.screen = 'draft';
  run.vaultIndex = 2; // just cleared GOLD
  run.modulesOwned = ['extra-bounce', 'catch-magnet'];
  setupVault(run); // NOTE: resets bounce/chain/rings — set stats AFTER it.
  run.score = 96420;
  run.lives = 3; run.credits = 3;
  run.bounce = 9; run.chain = 9; run.maxChain = 11; run.mult = 3.25;
  run.ringsHit = 5; run.catches = 4; run.launches = 5;
  rollDraft(run);
  run.orb = null;
  run.trail = zigzagTrail(mulberry32(seed + 1)).slice(0, 6);
  run.message = '';
  run.messageT = 0;
  return run;
}

export function poseEnd(seed) {
  const run = baseRun(seed);
  run.screen = 'over';
  run.vaultIndex = 7; // fell in ETERNITY
  run.wave = 8;
  run.score = 284760;
  run.lives = 0; run.credits = 3;
  run.bounce = 14; run.chain = 0; run.maxChain = 14;
  run.ringsHit = 23; run.catches = 11; run.launches = 12;
  run.vaultsCleared = 7; run.bossDown = 1; run.bossHits = 14;
  run.orbsLost = 3; run.shardsHit = 1;
  run.modulesOwned = ['extra-bounce', 'catch-magnet', 'double-ring', 'slow-mo', 'gold-orb', 'wide-pad', 'mirror-breaker'];
  run.dying = true;
  gradeRun(run);
  return run;
}

// Resolve ?shot=cover|title|choice|end from the page URL.
export function poseForUrl() {
  const q = new URLSearchParams(window.location.search);
  const shot = q.get('shot') || '';
  const seed = parseInt(q.get('seed') || '20261202', 10) || 20261202;
  if (shot === 'cover') return { run: poseCover(seed), shot };
  if (shot === 'title') return { run: poseTitle(seed), shot };
  if (shot === 'choice') return { run: poseChoice(seed), shot };
  if (shot === 'end') return { run: poseEnd(seed), shot };
  return { run: null, shot: '' };
}
