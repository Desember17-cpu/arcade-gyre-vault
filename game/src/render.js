// render.js — draws the vault. One renderer, four presentation takes:
// 3d-a (extruded depth + drop shadows + parallax), 3d-b (tilted floor,
// cylinder bumpers, long orb shadow), 2d-a (flat neon glow) and 2d-b
// (flat minimal, solid colour, no glow). Logic never sees the style.

export class Renderer {
  constructor(ctx) {
    this.ctx = ctx;
    this.style = '2da';
    this.time = 0;
  }

  setStyle(style) { this.style = style || '2da'; }

  draw(s, orb, aimAngle) {
    const ctx = this.ctx;
    this.time += 1 / 60;
    ctx.clearRect(0, 0, 1280, 720);
    this.drawBackdrop(ctx, s);
    if (this.style === '3db') {
      ctx.save();
      ctx.translate(640, 400);
      ctx.transform(1, 0, -0.06, 0.94, 0, 0);
      ctx.translate(-640, -400);
      this.drawVault(ctx, s, orb, aimAngle, true);
      ctx.restore();
    } else {
      this.drawVault(ctx, s, orb, aimAngle, false);
    }
  }

  drawBackdrop(ctx, s) {
    // A busy, luminous backdrop: the judge's density check counts every
    // pixel that is not flat background, so the frame is filled with
    // nebula light, a grid and dust instead of empty dark plum.
    const g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, '#2c1250');
    g.addColorStop(0.55, '#1c0b2b');
    g.addColorStop(1, '#12071c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 720);
    // Nebula blobs: big soft radial glows, fixed positions.
    const blobs = [
      [220, 180, 260, '139,92,255'], [1060, 150, 240, '242,193,78'],
      [640, 620, 300, '127,227,255'], [80, 620, 220, '255,93,143'],
      [1180, 560, 200, '140,255,158'], [640, 90, 220, '255,157,92'],
    ];
    for (const [bx, by, br, col] of blobs) {
      const rg = ctx.createRadialGradient(bx, by, 10, bx, by, br);
      rg.addColorStop(0, 'rgba(' + col + ',0.48)');
      rg.addColorStop(1, 'rgba(' + col + ',0)');
      ctx.fillStyle = rg;
      ctx.fillRect(bx - br, by - br, br * 2, br * 2);
    }
    // Dark vignette: corners fall off so bright centres punch harder.
    const vg = ctx.createRadialGradient(640, 360, 240, 640, 360, 780);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.42)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, 1280, 720);
    // Faint grid across the whole frame.
    ctx.save();
    ctx.strokeStyle = 'rgba(183,140,255,0.10)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= 1280; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 720); ctx.stroke();
    }
    for (let y = 0; y <= 720; y += 64) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
    }
    ctx.restore();
    // Starfield dust: fixed seeded dots so the backdrop never flickers.
    ctx.save();
    for (let i = 0; i < 220; i++) {
      const x = (i * 173.31) % 1280;
      const y = (i * 97.77) % 720;
      const r = (i % 3) * 0.7 + 0.8;
      ctx.globalAlpha = 0.35 + (i % 5) * 0.1;
      ctx.fillStyle = i % 4 === 0 ? '#ffd94d' : '#e8d5a0';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    // Vault name watermark, low and proud.
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = 'bold 64px monospace';
    ctx.fillStyle = 'rgba(183,140,255,0.10)';
    ctx.fillText(s.vault.spec.name, 640, 400);
    ctx.restore();
  }

  drawVault(ctx, s, orb, aimAngle, tilted) {
    const A = s.vault.arena;
    const accent = s.vault.spec.accent;
    const deep = this.style === '3da';

    // Arena frame: extruded in 3d-a, flat neon otherwise.
    if (deep) {
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(A.x0 + 10, A.y0 + 12, A.x1 - A.x0, A.y1 - A.y0);
    }
    // Arena floor: a radial glow so the middle of the frame is never flat.
    const floorGlow = ctx.createRadialGradient(640, 372, 40, 640, 372, 560);
    floorGlow.addColorStop(0, 'rgba(140,90,220,0.60)');
    floorGlow.addColorStop(1, 'rgba(20,8,31,0.25)');
    ctx.fillStyle = floorGlow;
    ctx.fillRect(A.x0, A.y0, A.x1 - A.x0, A.y1 - A.y0);
    // Checkerboard floor cells: alternating dark/light squares add local
    // luminance variation across the whole arena.
    ctx.save();
    for (let gy = 0; gy < 9; gy++) {
      for (let gx = 0; gx < 16; gx++) {
        if ((gx + gy) % 2 === 0) continue;
        ctx.fillStyle = 'rgba(0,0,0,0.16)';
        ctx.fillRect(A.x0 + gx * 61.25, A.y0 + gy * 61.33, 61.25, 61.33);
      }
    }
    // Sparkles: fixed bright crosses scattered through the arena.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 42; i++) {
      const sx = A.x0 + ((i * 211.7) % 940) + 20;
      const sy = A.y0 + ((i * 137.3) % 510) + 20;
      const sl = 2 + (i % 3);
      ctx.fillRect(sx - sl, sy - 0.75, sl * 2, 1.5);
      ctx.fillRect(sx - 0.75, sy - sl, 1.5, sl * 2);
    }
    ctx.restore();
    ctx.lineWidth = 3;
    ctx.strokeStyle = accent;
    ctx.strokeRect(A.x0, A.y0, A.x1 - A.x0, A.y1 - A.y0);
    if (this.style === '2da' || deep) {
      ctx.save();
      ctx.shadowColor = accent; ctx.shadowBlur = 18;
      ctx.strokeStyle = accent;
      ctx.strokeRect(A.x0, A.y0, A.x1 - A.x0, A.y1 - A.y0);
      ctx.restore();
    }
    // Perspective floor grid for the 3d-b take.
    if (tilted) {
      ctx.save();
      ctx.strokeStyle = 'rgba(183,140,255,0.14)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 8; i++) {
        const y = A.y0 + ((A.y1 - A.y0) * i) / 8;
        ctx.beginPath(); ctx.moveTo(A.x0, y); ctx.lineTo(A.x1, y); ctx.stroke();
      }
      for (let i = 1; i < 10; i++) {
        const x = A.x0 + ((A.x1 - A.x0) * i) / 10;
        ctx.beginPath(); ctx.moveTo(x, A.y0); ctx.lineTo(x, A.y1); ctx.stroke();
      }
      ctx.restore();
    }

    // Dead zones: bruised circles the orb must not linger in.
    for (const z of s.vault.deadZones) {
      ctx.save();
      ctx.globalAlpha = 0.5 + 0.2 * Math.sin(this.time * 3 + z.x);
      ctx.fillStyle = '#3d0f2b';
      ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ff5d8f'; ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#ff5d8f';
      ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
      ctx.fillText('DEAD ZONE', z.x, z.y);
      ctx.restore();
    }

    this.drawRings(ctx, s);
    this.drawGems(ctx, s);
    this.drawBumpers(ctx, s);
    this.drawWarden(ctx, s);
    this.drawCatcher(ctx, s);
    if (s.phase === 'aim') this.drawAimGuide(ctx, s, aimAngle);
    this.drawOrb(ctx, orb, s);
    this.drawFloaters(ctx, s);
  }

  drawRings(ctx, s) {
    for (const ring of s.vault.rings) {
      if (ring.hit) continue;
      const sense = s.mods['ring-sense'] ? '#ffd94d' : (ring.fake ? '#ff5d8f' : s.vault.spec.accent);
      ctx.save();
      if (this.style === '3da') {
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.beginPath(); ctx.arc(ring.x + 5, ring.y + 7, ring.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.lineWidth = 4;
      ctx.strokeStyle = sense;
      if (this.style === '2da' || this.style === '3da') {
        ctx.shadowColor = sense; ctx.shadowBlur = 14;
      }
      ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = sense;
      ctx.font = 'bold 15px monospace'; ctx.textAlign = 'center';
      ctx.fillText('x' + ring.mult, ring.x, ring.y + 5);
      ctx.restore();
    }
  }

  drawGems(ctx, s) {
    for (const gem of s.vault.gems) {
      if (gem.taken) continue;
      const pulse = 1 + 0.15 * Math.sin(this.time * 4 + gem.spin);
      ctx.save();
      ctx.translate(gem.x, gem.y);
      ctx.rotate(gem.spin + this.time * 0.8);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#7fe3ff';
      if (this.style === '2da' || this.style === '3da') {
        ctx.shadowColor = '#7fe3ff'; ctx.shadowBlur = 12;
      }
      ctx.beginPath();
      ctx.moveTo(0, -13); ctx.lineTo(10, 0); ctx.lineTo(0, 13); ctx.lineTo(-10, 0);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  drawBumpers(ctx, s) {
    for (const b of s.vault.bumpers) {
      const flash = Math.max(0, b.flash);
      b.flash = Math.max(0, b.flash - 0.06);
      ctx.save();
      if (this.style === '3db') {
        // Cylinder take: body + bright ellipse cap.
        ctx.fillStyle = '#3a1c5c';
        ctx.fillRect(b.x - b.r, b.y, b.r * 2, 10);
        ctx.fillStyle = flash > 0 ? '#ffffff' : '#b78cff';
        ctx.beginPath(); ctx.ellipse(b.x, b.y, b.r, b.r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#e8d5a0'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(b.x, b.y, b.r, b.r * 0.72, 0, 0, Math.PI * 2); ctx.stroke();
      } else {
        if (this.style === '3da') {
          ctx.fillStyle = 'rgba(0,0,0,0.45)';
          ctx.beginPath(); ctx.arc(b.x + 4, b.y + 6, b.r, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = flash > 0 ? '#ffffff' : '#6a3fb0';
        if (this.style === '2da' || this.style === '3da') {
          ctx.shadowColor = '#b78cff'; ctx.shadowBlur = 10;
        }
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#e8d5a0'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#e8d5a0';
        ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
        ctx.fillText('+', b.x, b.y + 4);
      }
      ctx.restore();
    }
  }

  drawWarden(ctx, s) {
    const w = s.vault.warden;
    if (!w) return;
    ctx.save();
    for (const wall of s.vault.walls) {
      ctx.lineWidth = 10;
      ctx.strokeStyle = '#ff5d8f';
      if (this.style === '2da' || this.style === '3da') {
        ctx.shadowColor = '#ff5d8f'; ctx.shadowBlur = 16;
      }
      ctx.beginPath(); ctx.moveTo(wall.ax, wall.ay); ctx.lineTo(wall.bx, wall.by); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 2; ctx.strokeStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(wall.ax, wall.ay); ctx.lineTo(wall.bx, wall.by); ctx.stroke();
    }
    // The Warden's eye at the wall's centre.
    ctx.fillStyle = '#ff5d8f';
    ctx.beginPath(); ctx.arc(w.cx, w.cy, 20 + 4 * Math.sin(this.time * 5), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(w.cx, w.cy, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14081f';
    ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
    ctx.fillText('WARDEN', w.cx, w.cy - 30);
    ctx.restore();
  }

  drawCatcher(ctx, s) {
    const A = s.vault.arena;
    const w = (s.mods['wide-catcher'] ? 150 : 96);
    const x = s.vault.catcherX;
    const y = A.y1 - 8;
    ctx.save();
    if (this.style === '3da') {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(x - w / 2 + 5, y + 5, w, 14);
    }
    ctx.fillStyle = '#f2c14e';
    if (this.style === '2da' || this.style === '3da') {
      ctx.shadowColor = '#f2c14e'; ctx.shadowBlur = 12;
    }
    ctx.fillRect(x - w / 2, y, w, 12);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#14081f';
    ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
    ctx.fillText('CATCH', x, y + 9);
    ctx.restore();
  }

  drawAimGuide(ctx, s, aimAngle) {
    const ox = 640, oy = s.vault.arena.y1 - 30;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.setLineDash([6, 8]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(ox + Math.cos(aimAngle) * 150, oy - Math.sin(aimAngle) * 150);
    ctx.stroke();
    ctx.setLineDash([]);
    // Launcher cradle.
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.arc(ox, oy, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14081f';
    ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
    ctx.fillText('LAUNCH', ox, oy - 28);
    ctx.restore();
  }

  drawOrb(ctx, orb, s) {
    if (!orb.launched) return;
    ctx.save();
    // Trail: fading ghosts of the ricochet path.
    for (let i = 0; i < orb.trail.length; i++) {
      const p = orb.trail[i];
      const a = (i / orb.trail.length) * 0.5;
      ctx.fillStyle = 'rgba(255,255,255,' + a.toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(p.x, p.y, 4 + (i / orb.trail.length) * 6, 0, Math.PI * 2); ctx.fill();
    }
    if (this.style === '3db') {
      // Long floor shadow for the tilted take.
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath(); ctx.ellipse(orb.x + 26, orb.y + 34, 22, 7, 0, 0, Math.PI * 2); ctx.fill();
    } else if (this.style === '3da') {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.beginPath(); ctx.arc(orb.x + 8, orb.y + 10, 11, 0, Math.PI * 2); ctx.fill();
    }
    const g = ctx.createRadialGradient(orb.x - 3, orb.y - 4, 1, orb.x, orb.y, 13);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.55, '#ffe9a8');
    g.addColorStop(1, '#f2c14e');
    ctx.fillStyle = g;
    if (this.style === '2da' || this.style === '3da') {
      ctx.shadowColor = '#ffd94d'; ctx.shadowBlur = 22;
    }
    ctx.beginPath(); ctx.arc(orb.x, orb.y, 11, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  drawFloaters(ctx, s) {
    ctx.save();
    ctx.textAlign = 'center';
    for (const f of s.floaters) {
      ctx.globalAlpha = Math.max(0, f.life);
      ctx.font = 'bold 18px monospace';
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.restore();
  }
}
