// main.js — GYRE VAULT entrypoint: loop, screens, demo auto-play.
// One job: own the frame loop and the screen transitions, and hand drawing
// to render.js. Live play: title → playing → draft → playing … → over.
// A posed ?shot= URL renders one frozen frame for screenshots. After 2.5s
// with no input on the title, a demo run starts by itself so the game is
// visibly alive in any clean browser — never stuck on the title.
import { createRun, setupVault, rollDraft, gradeRun, W, H, FLOOR_Y } from './state.js';
import { VAULTS, TIERS } from './data-vaults.js';
import { createInput, consumeEdges } from './input.js';
import { launchOrb, stepPhysics, stepParticles, orbSpeed } from './physics.js';
import { stepEntities } from './entities.js';
import { spawnBoss, advanceBossPhase, stepBoss } from './warden.js';
import { createAudio, sfx, playTone } from './audio.js';
import { drawFrame } from './render.js';
import { poseForUrl } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const SEED = 20261202;
// Read-only live probe for test harnesses (screen, score, lives, bounce).
window.__gyre = { get run() { return run; } };

const { run: posedRun, shot } = poseForUrl();
let run = posedRun || createRun(SEED, 1);
const input = createInput(canvas);
const audio = createAudio();
let last = performance.now();
let demo = false;

function announce(text) { if (statusEl) statusEl.textContent = text; }

// Start a fresh vault: layout, boss if any, shield module armed.
function enterVault(r) {
  const v = setupVault(r);
  if (v.boss) spawnBoss(r, v.boss);
  r.shieldUp = r.modulesOwned.includes('shield-orb');
  const target = v.target - (r.modulesOwned.includes('vault-key') ? 1 : 0);
  r.ringsTotal = Math.max(1, target);
  announce('Vault ' + (r.vaultIndex + 1) + ' of 8: ' + v.name + '. ' + v.blurb);
}

// Aim the orb from the pad toward the mouse, clamped to the upper half.
function updateAim(r) {
  const dx = input.mouseX - r.pad.x;
  const dy = input.mouseY - (FLOOR_Y - 14);
  let ang = Math.atan2(dy, dx);
  if (ang > -0.15) ang = -0.15;
  if (ang < -Math.PI + 0.15) ang = -Math.PI + 0.15;
  r.aimAngle = ang;
  r.aimX = input.mouseX; r.aimY = input.mouseY;
}

// Move the pad: mouse leads, arrow keys nudge.
function updatePad(r, dt) {
  const speed = 900;
  if (input.left) r.pad.x -= speed * dt;
  if (input.right) r.pad.x += speed * dt;
  if (!input.left && !input.right) {
    const target = Math.max(120, Math.min(1160, input.mouseX));
    r.pad.x += (target - r.pad.x) * Math.min(1, dt * 14);
  }
  r.pad.x = Math.max(120, Math.min(1160, r.pad.x));
}

// Lose a life: shard, stall or lost orb. Chain Saver keeps half the chain.
function loseLife(r, reason) {
  r.lives--;
  r.orbsLost++;
  r.orb = null;
  if (r.modulesOwned.includes('chain-saver')) {
    r.chain = Math.floor(r.chain / 2);
    r.mult = Math.min(1 + r.chain * 0.25, 8);
  } else { r.chain = 0; r.mult = 1; }
  r.dying = false;
  sfx(audio, reason === 'shard' ? 'shard' : 'lost');
  if (r.lives <= 0) {
    r.screen = 'over';
    gradeRun(r);
    announce('Game over. Final score ' + r.score.toLocaleString('en-US') + ', grade ' + r.grade + '. Press R to run again.');
  } else {
    r.message = reason === 'shard' ? 'ORB SHATTERED ON A SHARD' : reason === 'stalled' ? 'ORB STOPPED — UNCAUGHT' : 'ORB LOST PAST THE PAD';
    r.messageT = 2;
  }
}

// Vault cleared: draft a module, or roll into endless after vault 8.
function clearVault(r) {
  r.vaultsCleared++;
  r.score += 1000 * (r.vaultIndex + 1);
  if (r.vaultIndex >= VAULTS.length - 1) {
    r.endless = true;
    r.wave++;
    r.vaultIndex = VAULTS.length - 1;
    enterVault(r);
    r.message = 'ETERNITY CLEARED — ENDLESS GYRE BEGINS';
    r.messageT = 3;
    return;
  }
  rollDraft(r);
  r.screen = 'draft';
  sfx(audio, 'draft');
}

// Apply a drafted module, then open the next vault.
function applyDraft(r, index) {
  const mod = r.draftChoices[index];
  if (!mod) return;
  r.modulesOwned.push(mod.id);
  r.vaultIndex++;
  r.wave++;
  r.screen = 'playing';
  enterVault(r);
  r.message = 'MODULE DRAFTED: ' + mod.name;
  r.messageT = 2;
}

// One frame of live play.
function update(r, dt, edges) {
  r.time += dt;
  if (r.messageT > 0) r.messageT -= dt;
  if (r.shake > 0) r.shake = Math.max(0, r.shake - dt * 20);
  if (edges.mute) { audio.muted = !audio.muted; }
  if (edges.restart && r.screen !== 'title') {
    run = createRun(SEED, r.tierIndex);
    run.screen = 'playing';
    enterVault(run);
    return;
  }

  if (r.screen === 'title') {
    // Any real input starts the run; silence starts the demo.
    if (edges.launch || edges.clicked) { demo = false; r.screen = 'playing'; enterVault(r); return; }
    if (edges.draftPick >= 1 && edges.draftPick <= 3) { demo = false; r.tierIndex = edges.draftPick - 1; r.tier = TIERS[r.tierIndex]; r.lives = r.tier.lives; }
    r.demoTimer += dt;
    if (r.demoTimer > 2.5) { demo = true; r.screen = 'playing'; enterVault(r); }
    return;
  }

  if (r.screen === 'draft') {
    if (edges.draftPick >= 1 && edges.draftPick <= 3) { applyDraft(r, edges.draftPick - 1); return; }
    if (edges.clicked) {
      const i = Math.floor((input.mouseX - 110) / 360);
      if (i >= 0 && i < 3 && input.mouseY >= 160 && input.mouseY <= 540) applyDraft(r, i);
      return;
    }
    if (demo) { r.demoTimer += dt; if (r.demoTimer > 1.2) { r.demoTimer = 0; applyDraft(r, 0); } }
    return;
  }

  if (r.screen === 'over') return; // R restarts (handled above)

  // ---- playing ----
  const slow = input.shift && r.modulesOwned.includes('slow-mo');
  const step = slow ? dt * 0.35 : dt;
  updatePad(r, dt);
  if (!r.orb) {
    updateAim(r);
    if (demo) {
      // Demo pilot: launch up the middle with a seeded wobble.
      r.aimAngle = -Math.PI / 2 + (r.rng() - 0.5) * 1.2;
      launchOrb(r, r.aimAngle, VAULTS[Math.min(r.vaultIndex, 7)].speed);
      sfx(audio, 'launch');
    } else if (edges.launch || edges.clicked) {
      launchOrb(r, r.aimAngle, VAULTS[Math.min(r.vaultIndex, 7)].speed);
      sfx(audio, 'launch');
    }
  } else {
    if (demo) {
      // Demo pilot: chase the falling orb with the pad.
      if (r.orb.vy > 0) r.pad.x += Math.max(-1, Math.min(1, (r.orb.x - r.pad.x) / 40)) * 900 * dt;
    }
    const ev = stepPhysics(r, step);
    if (ev) {
      if (ev === 'bounce') playTone(audio, 300 + r.bounce * 12, 0.06, 'triangle', 0.09);
      else if (ev === 'ring') sfx(audio, 'ring');
      else if (ev === 'catch') { sfx(audio, 'catch'); if (r.ringsHit >= r.ringsTotal && !r.boss) clearVault(r); }
      else if (ev === 'warden') sfx(audio, 'warden');
      else if (ev === 'boss-phase') {
        sfx(audio, 'boss-phase');
        const res = advanceBossPhase(r);
        if (res === 'down') clearVault(r);
      }
      else if (ev === 'shard') loseLife(r, 'shard');
      else if (ev === 'stalled') loseLife(r, 'stalled');
      else if (ev === 'lost') loseLife(r, 'lost');
    }
    // Boss vault also clears on rings alone once the Warden is down.
    if (r.screen === 'playing' && r.boss === null && r.vaultsCleared < r.vaultIndex + 1 && r.ringsHit >= r.ringsTotal && VAULTS[Math.min(r.vaultIndex, 7)].boss) clearVault(r);
  }
  stepEntities(r, step);
  stepParticles(r, step);
  if (r.boss) stepBoss(r, step);
  // Pad drift in demo keeps the title-to-play transition visible.
  if (demo && !r.orb) r.pad.x = 640 + Math.sin(r.time * 0.7) * 200;
}

function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
  last = now;
  const edges = consumeEdges(input);
  // Any real key/mouse press ends demo piloting.
  if (edges.launch || edges.clicked || input.left || input.right) demo = false;
  update(run, dt, edges);
  drawFrame(ctx, run);
  requestAnimationFrame(frame);
}

if (shot) {
  // Posed screenshot: one frozen frame, drawn immediately and on every
  // repaint so headless capture always sees the finished scene.
  drawFrame(ctx, posedRun);
  requestAnimationFrame(() => drawFrame(ctx, posedRun));
} else {
  requestAnimationFrame(frame);
}
