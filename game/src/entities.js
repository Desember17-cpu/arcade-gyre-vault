// entities.js — rings, shards, walls and the catch pad as live entities.
// One job: spawn, drift and draw the small actors of the vault (the Warden
// himself lives in warden.js). Drift is seeded and time-based, never random.
import { WALL_L, WALL_R, WALL_T, FLOOR_Y, W, H } from './state.js';

// Slide rings and shards gently so the vault feels alive but readable.
export function stepEntities(run, dt) {
  const t = run.time;
  for (const ring of run.rings) {
    ring.x += Math.sin(t * 0.6 + ring.phase) * ring.drift * dt;
    ring.y += Math.cos(t * 0.45 + ring.phase) * 8 * dt;
    ring.x = Math.max(WALL_L + 60, Math.min(WALL_R - 60, ring.x));
    ring.y = Math.max(WALL_T + 50, Math.min(FLOOR_Y - 90, ring.y));
  }
  for (const s of run.shards) {
    s.spin += s.sp * dt;
    s.y += Math.sin(t * 0.8 + s.spin) * 6 * dt;
  }
  // Boss moving walls slide across the vault on their own rails.
  for (const w of run.walls) {
    w.x += w.vx * dt;
    if (w.x < WALL_L + 40 || w.x + w.w > WALL_R - 40) w.vx *= -1;
  }
}

// Draw one multiplier ring: gold hoop, value badge, hit flash, fake-ring cracks.
export function drawRing(ctx, ring, sense) {
  const flash = ring.flash || 0;
  ctx.save();
  ctx.translate(ring.x, ring.y);
  ctx.lineWidth = ring.mult >= 8 ? 7 : 5;
  ctx.strokeStyle = ring.fake ? '#ff5c7a' : (flash > 0 ? '#ffffff' : '#ffd700');
  ctx.shadowColor = ring.fake ? '#ff5c7a' : '#ffd700';
  ctx.shadowBlur = 14 + flash * 22;
  ctx.beginPath(); ctx.arc(0, 0, ring.r, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath(); ctx.arc(0, 0, ring.r - 8, 0, Math.PI * 2); ctx.stroke();
  if (ring.fake && sense) {
    ctx.strokeStyle = '#ff5c7a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-ring.r, -ring.r * 0.5); ctx.lineTo(ring.r, ring.r * 0.5); ctx.stroke();
  }
  // Value badge sits BELOW the ring so it never overlaps the hoop.
  ctx.fillStyle = ring.fake ? '#ff5c7a' : '#1a0b2e';
  ctx.strokeStyle = ring.fake ? '#ff5c7a' : '#ffd700';
  ctx.lineWidth = 2;
  roundRect(ctx, -26, ring.r + 6, 52, 22, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = ring.fake ? '#ffffff' : '#ffe066';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('x' + ring.mult, 0, ring.r + 17);
  ctx.restore();
}

// Draw one mirror shard: a glinting diamond hazard.
export function drawShard(ctx, s, t) {
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(s.spin);
  const glint = 0.55 + 0.45 * Math.sin(t * 3 + s.spin * 2);
  ctx.fillStyle = 'rgba(200,230,255,' + (0.5 + glint * 0.4) + ')';
  ctx.strokeStyle = '#ff8ab0';
  ctx.lineWidth = 2;
  ctx.shadowColor = '#ff8ab0'; ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(0, -s.r); ctx.lineTo(s.r * 0.6, 0); ctx.lineTo(0, s.r); ctx.lineTo(-s.r * 0.6, 0);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// Draw the catch pad: gold cradle with a marked catch zone.
export function drawPad(ctx, run) {
  const pad = run.pad;
  ctx.save();
  ctx.fillStyle = 'rgba(255,214,102,0.16)';
  ctx.fillRect(pad.x - pad.w / 2 - 14, FLOOR_Y - 6, pad.w + 28, 10);
  const g = ctx.createLinearGradient(pad.x - pad.w / 2, 0, pad.x + pad.w / 2, 0);
  g.addColorStop(0, '#8a5a1e'); g.addColorStop(0.5, '#ffd700'); g.addColorStop(1, '#8a5a1e');
  ctx.fillStyle = g;
  roundRect(ctx, pad.x - pad.w / 2, FLOOR_Y + 4, pad.w, 16, 8); ctx.fill();
  ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 2;
  roundRect(ctx, pad.x - pad.w / 2, FLOOR_Y + 4, pad.w, 16, 8); ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillText('CATCH ZONE', pad.x, FLOOR_Y + 38);
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
