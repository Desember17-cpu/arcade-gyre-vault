// render.js — the frame composer of GYRE VAULT.
// One job: draw one frame for the current screen, in layers, in order:
// backdrop → dead zones → walls → rings → ladder → shards → Warden →
// trail → orb → pad → particles → floaters → HUD → rails → message → bar.
// Nothing is drawn twice, nothing overlaps the HUD bands.
import { W, H, WALL_L, WALL_R, WALL_T, FLOOR_Y } from './state.js';
import { VAULTS } from './data-vaults.js';
import { drawRing, drawShard, drawPad, roundRect } from './entities.js';
import { drawTrail, drawParticles, drawFloaters, drawOrb, drawVaultBackdrop } from './particles.js';
import { drawWarden } from './warden.js';
import { drawHUD, drawModuleRail, drawControlBar, drawMessage } from './hud.js';
import { drawTitle, drawDraft, drawEnd } from './screens.js';

export function drawFrame(ctx, run) {
  ctx.clearRect(0, 0, W, H);
  if (run.screen === 'title') { drawTitle(ctx, run); return; }
  if (run.screen === 'draft') { drawPlayingWorld(ctx, run); drawDraft(ctx, run); return; }
  if (run.screen === 'over') { drawEnd(ctx, run); return; }
  drawPlayingWorld(ctx, run);
  drawHUD(ctx, run);
  drawModuleRail(ctx, run);
  drawControlBar(ctx, run);
  drawMessage(ctx, run);
}

function drawPlayingWorld(ctx, run) {
  const vault = VAULTS[Math.min(run.vaultIndex, VAULTS.length - 1)];
  drawVaultBackdrop(ctx, run, vault);
  // Posed-shot glow fields: broad soft light that makes a climax frame dense.
  if (run.extraGlows) {
    ctx.save();
    for (const g of run.extraGlows) {
      const grad = ctx.createRadialGradient(g.x, g.y, 8, g.x, g.y, g.r);
      grad.addColorStop(0, 'rgba(' + g.color + ',' + g.a + ')');
      grad.addColorStop(1, 'rgba(' + g.color + ',0)');
      ctx.fillStyle = grad;
      ctx.fillRect(g.x - g.r, g.y - g.r, g.r * 2, g.r * 2);
    }
    ctx.restore();
  }
  // Dead zones: hatched purple pits that drain orb speed.
  for (const z of run.deadZones) {
    ctx.save();
    ctx.fillStyle = 'rgba(155,123,255,0.16)';
    ctx.fillRect(z.x, z.y, z.w, z.h);
    ctx.strokeStyle = '#9b7bff'; ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(z.x, z.y, z.w, z.h);
    ctx.setLineDash([]);
    ctx.fillStyle = '#c9a8ff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('DEAD ZONE', z.x + z.w / 2, z.y + z.h / 2);
    ctx.restore();
  }
  // Moving boss walls.
  for (const w of run.walls) {
    ctx.save();
    ctx.fillStyle = '#3a2a55';
    ctx.strokeStyle = '#ff9df5'; ctx.lineWidth = 3;
    ctx.fillRect(w.x, w.y, w.w, w.h);
    ctx.strokeRect(w.x, w.y, w.w, w.h);
    ctx.fillStyle = '#ff9df5';
    ctx.beginPath(); ctx.arc(w.x + w.w / 2, w.y + w.h / 2, 6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Rings, then the multiplier ladder on the right flank.
  const sense = run.modulesOwned.includes('ring-sense');
  for (const ring of run.rings) drawRing(ctx, ring, sense);
  drawLadder(ctx, run);
  for (const s of run.shards) drawShard(ctx, s, run.time);
  drawWarden(ctx, run);
  drawTrail(ctx, run);
  drawOrb(ctx, run);
  drawPad(ctx, run);
  drawParticles(ctx, run);
  drawFloaters(ctx, run);
  // Aim guide: shown only while the orb waits on the pad.
  if (!run.orb && run.screen === 'playing') drawAim(ctx, run);
  // Dying warning: the orb is about to stop — big, unmissable, in its own
  // opaque band above the shield (the message banner owns y 590–624 now).
  if (run.orb && run.dying) {
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'bold 26px system-ui, sans-serif';
    const dw = ctx.measureText('ORB DYING — CATCH IT NOW').width + 48;
    ctx.fillStyle = 'rgba(14,6,22,0.88)';
    roundRect(ctx, W / 2 - dw / 2, 233, dw, 34, 8); ctx.fill();
    ctx.strokeStyle = '#ff5c7a'; ctx.lineWidth = 2;
    roundRect(ctx, W / 2 - dw / 2, 233, dw, 34, 8); ctx.stroke();
    ctx.fillStyle = run.time % 0.5 < 0.25 ? '#ff5c7a' : '#ffffff';
    ctx.fillText('ORB DYING — CATCH IT NOW', W / 2, 250);
    ctx.restore();
  }
}

// The multiplier ladder: five rings stacked on the right flank, each lit
// once threaded. It is the scoreboard of the vault, readable at a glance.
function drawLadder(ctx, run) {
  const ladder = run.ladder || [];
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // Opaque pill behind the label so no shard ever strikes through the text.
  ctx.fillStyle = 'rgba(14,6,22,0.9)';
  roundRect(ctx, 1090 - 62, 156, 124, 22, 8); ctx.fill();
  ctx.fillStyle = '#c9a8ff';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText('RING LADDER', 1090, 168);
  for (const ring of ladder) {
    ctx.lineWidth = 4;
    ctx.strokeStyle = ring.hit ? '#ffe066' : 'rgba(255,214,102,0.45)';
    ctx.shadowColor = '#ffd700'; ctx.shadowBlur = ring.hit ? 16 : 4;
    ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = ring.hit ? '#ffe066' : '#c9a8ff';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('x' + ring.mult, ring.x, ring.y);
  }
  ctx.restore();
}

// Aim guide: dashed line from the pad toward the mouse, with an angle arc.
function drawAim(ctx, run) {
  const px = run.pad.x, py = FLOOR_Y - 14;
  const ang = run.aimAngle;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath(); ctx.moveTo(px, py);
  ctx.lineTo(px + Math.cos(ang) * 260, py + Math.sin(ang) * 260); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(px + Math.cos(ang) * 270, py + Math.sin(ang) * 270, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillText('AIM WITH MOUSE — CLICK TO LAUNCH', px, FLOOR_Y - 60);
  ctx.restore();
}
