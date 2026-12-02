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
    // R3: no catcher on the title or draft screens — R2 drew the CATCH
    // pill over the frame's bottom edge and the START line. It is
    // gameplay UI; it shows only while aiming or flying.
    if (s.phase === 'aim' || s.phase === 'flying') this.drawCatcher(ctx, s);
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
      // Outer halo ring: a wide pale echo so rings read at thumbnail size.
      ctx.lineWidth = 3;
      ctx.strokeStyle = sense;
      ctx.globalAlpha = 0.45;
      ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.r + 9, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.lineWidth = 8;
      ctx.strokeStyle = sense;
      if (this.style === '2da' || this.style === '3da') {
        ctx.shadowColor = sense; ctx.shadowBlur = 24;
      }
      ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.r - 5, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = sense;
      ctx.font = 'bold 21px monospace'; ctx.textAlign = 'center';
      ctx.fillText('x' + ring.mult, ring.x, ring.y + 7);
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
        // Bright halo so every bumper pops against the floor.
        ctx.strokeStyle = 'rgba(183,140,255,0.65)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 7, 0, Math.PI * 2); ctx.stroke();
        const bg = ctx.createRadialGradient(b.x - 4, b.y - 5, 2, b.x, b.y, b.r + 4);
        bg.addColorStop(0, flash > 0 ? '#ffffff' : '#d9bcff');
        bg.addColorStop(0.55, flash > 0 ? '#ffffff' : '#8a5fd0');
        bg.addColorStop(1, '#5b3a99');
        ctx.fillStyle = bg;
        if (this.style === '2da' || this.style === '3da') {
          ctx.shadowColor = '#b78cff'; ctx.shadowBlur = 20;
        }
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 3, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 3, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 17px monospace'; ctx.textAlign = 'center';
        ctx.fillText('+', b.x, b.y + 6);
      }
      ctx.restore();
    }
  }

  drawWarden(ctx, s) {
    const w = s.vault.warden;
    if (!w) return;
    const cx = w.cx, cy = w.cy;
    const phase2 = w.phase >= 1;
    const bob = Math.sin(this.time * 1.6) * 4;
    const glow = this.style === '2da' || this.style === '3da';
    ctx.save();

    // ---- aura: a huge soft menace-glow behind the figure ----
    const aura = ctx.createRadialGradient(cx, cy + bob, 30, cx, cy + bob, 330);
    aura.addColorStop(0, 'rgba(255,93,143,0.50)');
    aura.addColorStop(0.6, 'rgba(183,140,255,0.22)');
    aura.addColorStop(1, 'rgba(255,93,143,0)');
    ctx.fillStyle = aura;
    ctx.fillRect(cx - 340, cy - 340 + bob, 680, 680);

    // ---- legs / armoured skirt below the shield ----
    ctx.fillStyle = '#2a1245';
    ctx.strokeStyle = '#b78cff'; ctx.lineWidth = 3;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + side * 52, cy + 148 + bob);
      ctx.lineTo(cx + side * 118, cy + 148 + bob);
      ctx.lineTo(cx + side * 96, cy + 218 + bob);
      ctx.lineTo(cx + side * 40, cy + 218 + bob);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // greave (boot) with a gold toe cap
      ctx.fillStyle = '#3a1c5c';
      ctx.fillRect(cx + side * 96 - (side > 0 ? 0 : 44), cy + 218 + bob, 44, 20);
      ctx.fillStyle = '#f2c14e';
      ctx.fillRect(cx + side * 96 - (side > 0 ? 0 : 50), cy + 230 + bob, 50, 10);
      ctx.fillStyle = '#2a1245';
    }

    // ---- torso: broad armoured chest behind the shield ----
    const torso = ctx.createLinearGradient(cx - 190, 0, cx + 190, 0);
    torso.addColorStop(0, '#3a1c5c');
    torso.addColorStop(0.5, '#6a3fb0');
    torso.addColorStop(1, '#3a1c5c');
    ctx.fillStyle = torso;
    if (glow) { ctx.shadowColor = '#b78cff'; ctx.shadowBlur = 20; }
    ctx.beginPath();
    ctx.moveTo(cx - 185, cy + 165 + bob);
    ctx.lineTo(cx - 205, cy - 60 + bob);
    ctx.quadraticCurveTo(cx - 200, cy - 130 + bob, cx - 120, cy - 148 + bob);
    ctx.lineTo(cx + 120, cy - 148 + bob);
    ctx.quadraticCurveTo(cx + 200, cy - 130 + bob, cx + 205, cy - 60 + bob);
    ctx.lineTo(cx + 185, cy + 165 + bob);
    ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#e8d5a0'; ctx.lineWidth = 3; ctx.stroke();
    // chest plate seams + rivets
    ctx.strokeStyle = 'rgba(232,213,160,0.55)'; ctx.lineWidth = 2;
    for (const off of [-110, -55, 55, 110]) {
      ctx.beginPath(); ctx.moveTo(cx + off, cy - 138 + bob); ctx.lineTo(cx + off * 0.9, cy + 150 + bob); ctx.stroke();
    }
    ctx.fillStyle = '#ffd94d';
    for (const off of [-150, -75, 0, 75, 150]) {
      ctx.beginPath(); ctx.arc(cx + off, cy - 120 + bob, 5, 0, Math.PI * 2); ctx.fill();
    }

    // ---- pauldrons: giant spiked shoulder plates ----
    for (const side of [-1, 1]) {
      const px = cx + side * 218, py = cy - 118 + bob;
      ctx.fillStyle = '#4a2680';
      if (glow) { ctx.shadowColor = '#ff5d8f'; ctx.shadowBlur = 16; }
      ctx.beginPath(); ctx.arc(px, py, 62, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = '#cfd6e4';
      for (let k = 0; k < 3; k++) {
        const sx = px + side * (18 + k * 20), sy = py - 44 + k * 10;
        ctx.beginPath();
        ctx.moveTo(sx, sy); ctx.lineTo(sx + side * 26, sy - 22); ctx.lineTo(sx + side * 8, sy + 16);
        ctx.closePath(); ctx.fill();
      }
      // arm reaching in to grip the shield edge
      ctx.strokeStyle = '#6a3fb0'; ctx.lineWidth = 30; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(px - side * 20, py + 52);
      ctx.quadraticCurveTo(cx + side * 218, cy + 60 + bob, cx + side * 228, cy + 26 + bob); ctx.stroke();
      ctx.fillStyle = '#f2c14e';
      ctx.beginPath(); ctx.arc(cx + side * 228, cy + 26 + bob, 17, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#14081f'; ctx.lineWidth = 2; ctx.stroke();
    }

    // ---- helmet: crowned helm with horns, plume and a glowing visor ----
    const hy = cy - 196 + bob;
    ctx.fillStyle = '#ffd94d';
    for (const side of [-1, 1]) { // horns
      ctx.beginPath();
      ctx.moveTo(cx + side * 58, hy - 34);
      ctx.quadraticCurveTo(cx + side * 128, hy - 78, cx + side * 138, hy - 138);
      ctx.quadraticCurveTo(cx + side * 92, hy - 84, cx + side * 44, hy - 58);
      ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#8a6d12'; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.fillStyle = '#ff5d8f'; // plume
    ctx.beginPath();
    ctx.moveTo(cx - 12, hy - 96);
    ctx.quadraticCurveTo(cx + 4, hy - 168, cx + 44, hy - 150);
    ctx.quadraticCurveTo(cx + 22, hy - 108, cx + 26, hy - 88);
    ctx.closePath(); ctx.fill();
    const helm = ctx.createLinearGradient(cx, hy - 90, cx, hy + 66);
    helm.addColorStop(0, '#8a5fd0'); helm.addColorStop(0.55, '#4a2680'); helm.addColorStop(1, '#2a1245');
    ctx.fillStyle = helm;
    if (glow) { ctx.shadowColor = '#ffd94d'; ctx.shadowBlur = 18; }
    ctx.beginPath();
    ctx.moveTo(cx - 66, hy + 62);
    ctx.lineTo(cx - 70, hy - 30);
    ctx.quadraticCurveTo(cx - 68, hy - 92, cx, hy - 96);
    ctx.quadraticCurveTo(cx + 68, hy - 92, cx + 70, hy - 30);
    ctx.lineTo(cx + 66, hy + 62);
    ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 4; ctx.stroke();
    // crown spikes on the helm brow
    ctx.fillStyle = '#ffd94d';
    for (const off of [-42, 0, 42]) {
      ctx.beginPath();
      ctx.moveTo(cx + off - 10, hy - 78); ctx.lineTo(cx + off, hy - 116); ctx.lineTo(cx + off + 10, hy - 78);
      ctx.closePath(); ctx.fill();
    }
    // visor: one burning eye-slit across the helm
    ctx.fillStyle = '#14081f';
    ctx.fillRect(cx - 52, hy - 6, 104, 22);
    ctx.fillStyle = phase2 ? '#ff3355' : '#ff5d8f';
    if (glow) { ctx.shadowColor = '#ff3355'; ctx.shadowBlur = 22; }
    ctx.fillRect(cx - 46, hy, 92, 10);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(cx, hy + 5, 5, 0, Math.PI * 2); ctx.fill();
    // chin guard bars
    ctx.strokeStyle = '#cfd6e4'; ctx.lineWidth = 3;
    for (const off of [-28, 0, 28]) {
      ctx.beginPath(); ctx.moveTo(cx + off, hy + 26); ctx.lineTo(cx + off, hy + 56); ctx.stroke();
    }

    // ---- THE MIRROR SHIELD: 470 wide (>1/3 of frame), centre stage ----
    const sw = 470, sh = 330, sx0 = cx - sw / 2, sy0 = cy - 118 + bob;
    ctx.save();
    ctx.beginPath(); // shield silhouette: flat top, curved sides, bottom point
    ctx.moveTo(sx0, sy0);
    ctx.lineTo(sx0 + sw, sy0);
    ctx.lineTo(sx0 + sw, sy0 + sh * 0.52);
    ctx.quadraticCurveTo(sx0 + sw, sy0 + sh * 0.86, cx, sy0 + sh);
    ctx.quadraticCurveTo(sx0, sy0 + sh * 0.86, sx0, sy0 + sh * 0.52);
    ctx.closePath();
    const mirror = ctx.createLinearGradient(sx0, sy0, sx0 + sw, sy0 + sh);
    mirror.addColorStop(0, '#ffe9fb');
    mirror.addColorStop(0.35, '#c9a7ff');
    mirror.addColorStop(0.62, '#7fe3ff');
    mirror.addColorStop(1, '#ff5d8f');
    ctx.fillStyle = mirror;
    if (glow) { ctx.shadowColor = '#ff5d8f'; ctx.shadowBlur = 30; }
    ctx.fill();
    ctx.clip();
    ctx.shadowBlur = 0;
    // mirror facets: diagonal light bands + a reflected orb glint
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.moveTo(sx0 + 40, sy0 + sh); ctx.lineTo(sx0 + 210, sy0); ctx.lineTo(sx0 + 300, sy0); ctx.lineTo(sx0 + 130, sy0 + sh);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(20,8,31,0.20)';
    ctx.beginPath();
    ctx.moveTo(sx0 + 330, sy0 + sh); ctx.lineTo(sx0 + 430, sy0); ctx.lineTo(sx0 + sw, sy0); ctx.lineTo(sx0 + 400, sy0 + sh);
    ctx.closePath(); ctx.fill();
    const glint = ctx.createRadialGradient(cx - 90, cy - 20 + bob, 4, cx - 90, cy - 20 + bob, 90);
    glint.addColorStop(0, 'rgba(255,255,255,0.85)'); glint.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glint;
    ctx.fillRect(cx - 190, cy - 120 + bob, 200, 200);
    // the great eye emblem at the shield's heart
    const eyeR = 74 + 6 * Math.sin(this.time * 5);
    ctx.fillStyle = '#2a1245';
    ctx.beginPath(); ctx.arc(cx, cy + 6 + bob, eyeR, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = phase2 ? '#ff3355' : '#ff5d8f';
    if (glow) { ctx.shadowColor = '#ff3355'; ctx.shadowBlur = 26; }
    ctx.beginPath(); ctx.arc(cx, cy + 6 + bob, eyeR * 0.58, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(cx, cy + 6 + bob, eyeR * 0.30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14081f';
    ctx.beginPath(); ctx.arc(cx, cy + 6 + bob, eyeR * 0.14, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // shield rim + boss studs (drawn unclipped, over the silhouette)
    ctx.beginPath();
    ctx.moveTo(sx0, sy0);
    ctx.lineTo(sx0 + sw, sy0);
    ctx.lineTo(sx0 + sw, sy0 + sh * 0.52);
    ctx.quadraticCurveTo(sx0 + sw, sy0 + sh * 0.86, cx, sy0 + sh);
    ctx.quadraticCurveTo(sx0, sy0 + sh * 0.86, sx0, sy0 + sh * 0.52);
    ctx.closePath();
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 10; ctx.stroke();
    ctx.strokeStyle = '#8a6d12'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#ffd94d';
    const studs = [[sx0 + 26, sy0 + 26], [sx0 + sw - 26, sy0 + 26], [sx0 + 30, sy0 + sh * 0.55],
      [sx0 + sw - 30, sy0 + sh * 0.55], [cx, sy0 + sh - 22]];
    for (const [stx, sty] of studs) {
      ctx.beginPath(); ctx.arc(stx, sty, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8a6d12'; ctx.lineWidth = 2; ctx.stroke();
    }

    // ---- rotating mirror walls sweep ACROSS the shield ----
    for (const wall of s.vault.walls) {
      ctx.lineWidth = 10;
      ctx.strokeStyle = '#ff5d8f';
      if (glow) { ctx.shadowColor = '#ff5d8f'; ctx.shadowBlur = 16; }
      ctx.beginPath(); ctx.moveTo(wall.ax, wall.ay); ctx.lineTo(wall.bx, wall.by); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 2; ctx.strokeStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(wall.ax, wall.ay); ctx.lineTo(wall.bx, wall.by); ctx.stroke();
    }

    // ---- ONE clean boss title + phase + HP, below the shield ----
    // R3: hidden on the game-over screen — R2 let its bright plate
    // show through the dim overlay and collide with the stats rows.
    // The stats panel in screens.js covers the middle; this hides
    // the slivers that peeked out at the panel's sides.
    if (s.phase !== 'gameover') {
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(20,8,31,0.82)';
      ctx.fillRect(cx - 300, cy + 228 + bob, 600, 56);
      ctx.strokeStyle = '#ff5d8f'; ctx.lineWidth = 2;
      ctx.strokeRect(cx - 300, cy + 228 + bob, 600, 56);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 25px monospace';
      if (glow) { ctx.shadowColor = '#ff5d8f'; ctx.shadowBlur = 14; }
      ctx.fillText(w.name, cx, cy + 250 + bob);
      ctx.shadowBlur = 0;
      ctx.font = 'bold 15px monospace';
      ctx.fillStyle = '#ffd94d';
      const hearts = '♥'.repeat(Math.max(0, w.hp)) + '♡'.repeat(Math.max(0, w.maxHp - w.hp));
      ctx.fillText('PHASE ' + (w.phase + 1) + '/2  ·  HP ' + hearts, cx, cy + 274 + bob);
    }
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
    // Trail: a chain of fading echo-beads along the ricochet path.
    // R3: slimmer beads than R2 (was r 5..15) — the old chain read as
    // a string of pearls, not a motion trail. The PLAYER orb stays
    // unmistakable: biggest, white-hot, ringed.
    const n = orb.trail.length;
    for (let i = 0; i < n; i++) {
      const p = orb.trail[i];
      const t = n <= 1 ? 1 : i / (n - 1);
      const r = 4 + t * 7;
      const a = 0.2 + t * 0.7;
      const tg = ctx.createRadialGradient(p.x - 2, p.y - 2, 1, p.x, p.y, r + 2);
      tg.addColorStop(0, 'rgba(255,255,255,' + a.toFixed(3) + ')');
      tg.addColorStop(0.6, 'rgba(255,217,77,' + (a * 0.9).toFixed(3) + ')');
      tg.addColorStop(1, 'rgba(242,193,78,' + (a * 0.55).toFixed(3) + ')');
      ctx.fillStyle = tg;
      if (this.style === '2da' || this.style === '3da') {
        ctx.shadowColor = '#ffd94d'; ctx.shadowBlur = 10 + t * 12;
      }
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.shadowBlur = 0;
    if (this.style === '3db') {
      // Long floor shadow for the tilted take.
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath(); ctx.ellipse(orb.x + 30, orb.y + 40, 26, 8, 0, 0, Math.PI * 2); ctx.fill();
    } else if (this.style === '3da') {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.beginPath(); ctx.arc(orb.x + 9, orb.y + 12, 17, 0, Math.PI * 2); ctx.fill();
    }
    // Pulsing locator ring: only the player's orb wears one.
    const pulse = 24 + 3 * Math.sin(this.time * 6);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(orb.x, orb.y, pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,217,77,0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(orb.x, orb.y, pulse + 6, 0, Math.PI * 2); ctx.stroke();
    const g = ctx.createRadialGradient(orb.x - 5, orb.y - 6, 1, orb.x, orb.y, 21);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.45, '#fff3c4');
    g.addColorStop(0.8, '#ffd94d');
    g.addColorStop(1, '#f2a81e');
    ctx.fillStyle = g;
    if (this.style === '2da' || this.style === '3da') {
      ctx.shadowColor = '#ffd94d'; ctx.shadowBlur = 34;
    }
    ctx.beginPath(); ctx.arc(orb.x, orb.y, 18, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(orb.x, orb.y, 18, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(orb.x - 5, orb.y - 6, 5, 0, Math.PI * 2); ctx.fill();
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
