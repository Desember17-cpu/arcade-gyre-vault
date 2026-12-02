// particles.js — sparks, trail ribbons and floating score text.
// One job: make every bounce, ring and catch FEEL like something happened,
// without ever covering the HUD or overlapping readable text.
import { WALL_L, WALL_R, WALL_T, FLOOR_Y } from './state.js';

// The ricochet trail: a fading ribbon that shows the orb's whole path.
export function drawTrail(ctx, run) {
  const trail = run.trail || [];
  if (trail.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let pass = 0; pass < 3; pass++) {
    const width = [10, 5, 2][pass];
    const alpha = [0.10, 0.22, 0.85][pass];
    ctx.strokeStyle = pass === 2 ? 'rgba(255,255,255,' + alpha + ')' : 'rgba(255,214,102,' + alpha + ')';
    ctx.lineWidth = width;
    ctx.beginPath();
    for (let i = 0; i < trail.length; i++) {
      const p = trail[i];
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// Spark particles from bounces, rings and catches.
export function drawParticles(ctx, run) {
  ctx.save();
  for (const p of run.particles) {
    const a = Math.max(0, 1 - p.t / p.life);
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r * a + 0.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// Floating score text: rises and fades in empty air, never near the HUD.
export function drawFloaters(ctx, run) {
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const f of run.floaters) {
    const a = Math.max(0, 1 - f.t / 1.1);
    ctx.globalAlpha = a;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillStyle = '#ffe066';
    ctx.fillText(f.text, f.x, f.y - f.t * 46);
  }
  ctx.restore();
}

// The glowing white orb, with locator rings so the eye never loses it.
export function drawOrb(ctx, run) {
  const orb = run.orb;
  if (!orb) return;
  ctx.save();
  const pulse = 1 + 0.12 * Math.sin(run.time * 8);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(orb.x, orb.y, orb.r + 12, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,214,102,0.65)';
  ctx.beginPath(); ctx.arc(orb.x, orb.y, orb.r + 22, run.time * 2, run.time * 2 + Math.PI * 1.2); ctx.stroke();
  const g = ctx.createRadialGradient(orb.x - 4, orb.y - 5, 1, orb.x, orb.y, orb.r * pulse);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.55, run.modulesOwned.includes('gold-orb') ? '#ffe066' : '#f2e9ff');
  g.addColorStop(1, run.modulesOwned.includes('gold-orb') ? '#b8860b' : '#9b7bff');
  ctx.fillStyle = g;
  ctx.shadowColor = '#ffffff'; ctx.shadowBlur = 26;
  ctx.beginPath(); ctx.arc(orb.x, orb.y, orb.r * pulse, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Vault backdrop: dark plum walls, gold trim, gem studs, drifting dust.
export function drawVaultBackdrop(ctx, run, vault) {
  ctx.save();
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#3d2060'); bg.addColorStop(0.55, '#2a1245'); bg.addColorStop(1, '#180b28');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  // Broad violet + gold washes so the vault never reads as empty black.
  const wash1 = ctx.createRadialGradient(400, 300, 40, 400, 300, 460);
  wash1.addColorStop(0, 'rgba(155,123,255,0.24)'); wash1.addColorStop(1, 'rgba(155,123,255,0)');
  ctx.fillStyle = wash1; ctx.fillRect(0, 0, 1280, 720);
  const wash2 = ctx.createRadialGradient(920, 460, 40, 920, 460, 420);
  wash2.addColorStop(0, 'rgba(255,214,102,0.14)'); wash2.addColorStop(1, 'rgba(255,214,102,0)');
  ctx.fillStyle = wash2; ctx.fillRect(0, 0, 1280, 720);
  // Side wall panels: raised plum panels with gold seams.
  ctx.fillStyle = '#33195a';
  ctx.fillRect(0, WALL_T, WALL_L - 8, FLOOR_Y - WALL_T);
  ctx.fillRect(WALL_R + 8, WALL_T, 1280 - WALL_R - 8, FLOOR_Y - WALL_T);
  ctx.fillStyle = 'rgba(255,214,102,0.35)';
  for (let y = WALL_T + 24; y < FLOOR_Y - 20; y += 86) {
    ctx.fillRect(14, y, 62, 3);
    ctx.fillRect(1204, y, 62, 3);
  }
  // Gem studs on the walls.
  for (let i = 0; i < 26; i++) {
    const x = 14 + ((i * 47) % 70);
    const y = 140 + ((i * 97) % 520);
    ctx.fillStyle = i % 3 === 0 ? vault.accent : 'rgba(255,214,102,0.5)';
    ctx.globalAlpha = 0.35 + 0.3 * Math.sin(run.time * 1.5 + i);
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1280 - x, y, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Gold wall trim.
  ctx.fillStyle = vault.accent;
  ctx.fillRect(WALL_L - 6, WALL_T, 6, FLOOR_Y - WALL_T);
  ctx.fillRect(WALL_R, WALL_T, 6, FLOOR_Y - WALL_T);
  ctx.fillRect(WALL_L, WALL_T - 6, WALL_R - WALL_L, 6);
  ctx.fillStyle = 'rgba(255,214,102,0.25)';
  ctx.fillRect(WALL_L - 6, FLOOR_Y, WALL_R - WALL_L + 12, 4);
  // Floor glow under the catch zone.
  const fg = ctx.createLinearGradient(0, FLOOR_Y, 0, 720);
  fg.addColorStop(0, 'rgba(255,214,102,0.20)'); fg.addColorStop(1, 'rgba(255,214,102,0)');
  ctx.fillStyle = fg; ctx.fillRect(WALL_L, FLOOR_Y, WALL_R - WALL_L, 72);
  ctx.restore();
}
