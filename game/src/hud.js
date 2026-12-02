// hud.js — the heads-up display of GYRE VAULT.
// One job: SCORE on top, LIVES/CREDITS in a corner, VAULT/WAVE number —
// always visible, never overlapping anything else. Every text element owns
// its own band: top bar, left rail, right rail, bottom bar. Nothing floats
// over the playfield except the transient score floaters in particles.js.
import { W, H, WALL_L, WALL_R } from './state.js';
import { VAULTS } from './data-vaults.js';
import { roundRect } from './entities.js';

export function drawHUD(ctx, run) {
  const vault = VAULTS[Math.min(run.vaultIndex, VAULTS.length - 1)];
  ctx.save();
  // Top bar: solid, opaque, so gameplay can never bleed through the text.
  ctx.fillStyle = '#2e1549';
  ctx.fillRect(0, 0, W, 96);
  ctx.fillStyle = 'rgba(255,214,102,0.35)';
  ctx.fillRect(0, 96, W, 2);
  ctx.textBaseline = 'alphabetic';

  // LEFT: lives as pips + credits line below.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('LIVES', 24, 26);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i < run.lives ? '#ff5c7a' : 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.arc(36 + i * 30, 52, 10, 0, Math.PI * 2); ctx.fill();
    if (i < run.lives) { ctx.strokeStyle = '#ffd7de'; ctx.lineWidth = 2; ctx.stroke(); }
  }
  ctx.fillStyle = '#c9a8ff';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('CREDITS ' + run.credits, 24, 84);

  // CENTRE: the score, big and gold.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#c9a8ff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('S C O R E', W / 2, 26);
  ctx.fillStyle = '#ffe066';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText(run.score.toLocaleString('en-US'), W / 2, 68);
  // Chain multiplier chip, directly under the score.
  ctx.fillStyle = '#1a0b2e';
  ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 2;
  roundRect(ctx, W / 2 - 92, 76, 184, 20, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = run.chain >= 10 ? '#ffe066' : '#e8d5ff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('CHAIN x' + run.mult.toFixed(2) + '  ·  BOUNCE ' + run.bounce, W / 2, 90);

  // RIGHT: vault + wave, then the objective line below.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('VAULT', W - 24, 26);
  ctx.fillStyle = vault.accent;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText((run.vaultIndex + 1) + ' / 8  ' + vault.name, W - 24, 54);
  ctx.fillStyle = '#c9a8ff';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('WAVE ' + run.wave + (run.endless ? '  ·  ENDLESS' : ''), W - 24, 84);

  // Objective strip: rings remaining, in its own band under the top bar.
  // Opaque pill, fully inside the gold frame and clear of its top trim.
  ctx.textAlign = 'left';
  ctx.font = 'bold 13px system-ui, sans-serif';
  const need = Math.max(0, run.ringsTotal - run.ringsHit);
  const objText = 'RINGS TO CLEAR VAULT: ' + need + '  ·  RINGS HIT ' + run.ringsHit + '  ·  CATCHES ' + run.catches;
  const ow = ctx.measureText(objText).width;
  ctx.fillStyle = 'rgba(14,6,22,0.85)';
  roundRect(ctx, 16, 126, ow + 20, 24, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,102,0.5)'; ctx.lineWidth = 1;
  roundRect(ctx, 16, 126, ow + 20, 24, 8); ctx.stroke();
  ctx.fillStyle = '#e8d5ff';
  ctx.fillText(objText, 26, 142);
  ctx.restore();
}

// Left rail: owned modules as small chips, top to bottom, never over the field.
export function drawModuleRail(ctx, run) {
  if (run.modulesOwned.length === 0) return;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#c9a8ff';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText('MODULES', 16, 180);
  run.modulesOwned.forEach((id, i) => {
    const y = 194 + i * 30;
    ctx.fillStyle = 'rgba(26,11,46,0.9)';
    ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 1;
    roundRect(ctx, 12, y, 66, 24, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.fillText(id.split('-')[0].toUpperCase(), 18, y + 16);
  });
  ctx.restore();
}

// Bottom control bar: every key named, in one row, clear of the catch zone.
export function drawControlBar(ctx, run) {
  ctx.save();
  ctx.fillStyle = 'rgba(46,21,73,0.95)';
  ctx.fillRect(0, H - 26, W, 26);
  ctx.fillStyle = '#c9a8ff';
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('MOUSE aim  ·  CLICK / SPACE launch  ·  ARROWS move pad  ·  SHIFT slow-mo  ·  M mute  ·  R restart', W / 2, H - 13);
  ctx.restore();
}

// A centre message banner with its own opaque band — used for boss phases.
export function drawMessage(ctx, run) {
  if (run.messageT <= 0 || !run.message) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, run.messageT);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(14,6,22,0.88)';
  const w = ctx.measureText(run.message).width + 48;
  roundRect(ctx, W / 2 - w / 2, 590, w, 34, 8); ctx.fill();
  ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 2;
  roundRect(ctx, W / 2 - w / 2, 590, w, 34, 8); ctx.stroke();
  ctx.fillStyle = '#ffe066';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(run.message, W / 2, 607);
  ctx.restore();
}
