// warden.js — the Mirror Warden and the Eternity Warden.
// One job: spawn the boss, run its phases, and draw it ENORMOUS — a full
// armoured figure with a mirror shield at least 500px tall, centre-frame,
// so the boss reads as a boss and never as a crossing of lines.
//
// R4 revision: the shield is now a DARK saturated violet mirror (the old
// pale-white oval hid the whole body), the horned helmet and its burning
// red eyes sit fully ABOVE the shield top, the pauldrons / plated torso /
// sword arm all read past the shield silhouette, and every shape carries
// a dark outline so the figure separates from the busy ricochet field.
// The nameplate is sized to its text and sits fully inside the gold
// frame; the HP pips live in their own row below the shield.
import { W, H, WALL_L, WALL_R, WALL_T, FLOOR_Y } from './state.js';
import { BOSSES, bossPhaseOf } from './data-bosses.js';
import { roundRect } from './entities.js';

export function spawnBoss(run, bossId) {
  const def = BOSSES[bossId];
  const phase = bossPhaseOf(def, 0);
  run.boss = {
    id: bossId, def, x: W / 2, y: 400,
    shieldTop: 230, shieldBottom: 560,
    phaseIndex: 0, hp: phase.hp, maxHp: phase.hp,
    walls: [], fakes: [], dead: [],
  };
  applyBossPhase(run);
  return run.boss;
}

export function applyBossPhase(run) {
  const b = run.boss;
  const phase = bossPhaseOf(b.def, b.phaseIndex);
  b.hp = phase.hp; b.maxHp = phase.hp;
  run.walls = [];
  run.deadZones = [];
  for (let i = 0; i < phase.walls; i++) {
    run.walls.push({ x: WALL_L + 120 + i * 260, y: 200 + i * 90, w: 26, h: 190 - i * 20, vx: (i % 2 === 0 ? 1 : -1) * phase.move });
  }
  for (let i = 0; i < phase.dead; i++) {
    run.deadZones.push({ x: 260 + i * 300, y: 420 + (i % 2) * 90, w: 150, h: 70 });
  }
  // Fake rings: red, cracked, worth nothing — thread one and the chain breaks.
  for (let i = 0; i < phase.fakes; i++) {
    run.rings.push({
      x: 300 + run.rng() * 640, y: 210 + run.rng() * 300,
      r: 34, mult: 8, hit: false, fake: true, flash: 0,
      drift: 20, phase: run.rng() * 6.28,
    });
  }
  run.message = b.def.phases[b.phaseIndex].label;
  run.messageT = 3;
}

// A phase is beaten when the shield's HP hits zero.
export function advanceBossPhase(run) {
  const b = run.boss;
  if (b.phaseIndex + 1 < b.def.phases.length) {
    b.phaseIndex++;
    applyBossPhase(run);
    run.score += 2000;
    return 'phase';
  }
  // Boss down: big bonus, vault clears, Warden falls.
  run.score += b.def.defeatBonus;
  run.bossDown++;
  run.boss = null;
  run.walls = [];
  run.deadZones = [];
  run.rings = run.rings.filter((r) => !r.fake);
  run.message = b.def.name + ' SHATTERED! +' + b.def.defeatBonus.toLocaleString('en-US');
  run.messageT = 3;
  return 'down';
}

// Step the boss: slow patrol drift, wall slide, shield shimmer.
export function stepBoss(run, dt) {
  const b = run.boss;
  if (!b) return;
  b.x = W / 2 + Math.sin(run.time * 0.5) * 60;
  b.shieldTop = 230 + Math.sin(run.time * 0.8) * 8;
  b.shieldBottom = 560;
}

// Draw the Warden: horned helmet with burning eyes ABOVE the shield,
// spiked pauldrons, plated torso, sword arm, and the dark mirror shield
// held centre-frame. Total figure height ~430px (y 162–590 with pips).
export function drawWarden(ctx, run) {
  const b = run.boss;
  if (!b) return;
  const cx = b.x;
  const def = b.def;
  const flash = b.hp <= 2 ? (Math.sin(run.time * 10) > 0 ? 1 : 0) : 0;
  ctx.save();
  ctx.translate(cx, 0);
  ctx.shadowColor = def.color; ctx.shadowBlur = 24;

  // Dark saturated-violet halo behind the figure: it separates the
  // armoured silhouette from the ricochet field. The halo stays saturated
  // (high red, low green) so it never flattens into the background class.
  const halo = ctx.createRadialGradient(0, 390, 20, 0, 390, 300);
  halo.addColorStop(0, 'rgba(40,8,70,0.55)');
  halo.addColorStop(0.7, 'rgba(40,8,70,0.28)');
  halo.addColorStop(1, 'rgba(40,8,70,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(-300, 120, 600, 560);

  // Horns — thick, swept wide, gold-tipped, rising clear of the helmet.
  // (Peak of the curve stays below the nameplate pill at y 126–156.)
  ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.strokeStyle = '#0a0313'; ctx.lineWidth = 20;
    ctx.beginPath(); ctx.moveTo(s * 42, 202); ctx.quadraticCurveTo(s * 165, 156, s * 226, 182); ctx.stroke();
    ctx.strokeStyle = '#3a2a55'; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(s * 42, 202); ctx.quadraticCurveTo(s * 165, 156, s * 226, 182); ctx.stroke();
    ctx.fillStyle = '#ffd700';
    ctx.beginPath(); ctx.arc(s * 226, 182, 7, 0, Math.PI * 2); ctx.fill();
  }

  // Pauldrons — wide and spiked, so the armoured shoulders read past the shield.
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#3a2a55';
    ctx.strokeStyle = '#0a0313'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(s * 185, 305, 64, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(s * 185, 305, 64, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffd700';
    ctx.beginPath(); ctx.arc(s * 185, 283, 10, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(s * 171, 252); ctx.lineTo(s * 185, 228); ctx.lineTo(s * 199, 252); ctx.closePath(); ctx.fill();
  }

  // Torso armour plates — wider than the shield, so the body stays visible
  // at both sides of it. Belt + side tassets below the plates.
  ctx.fillStyle = '#2c1c46';
  ctx.strokeStyle = '#0a0313'; ctx.lineWidth = 5;
  roundRect(ctx, -150, 320, 300, 180, 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#4a2f6e';
  roundRect(ctx, -132, 336, 264, 36, 10); ctx.fill();
  roundRect(ctx, -132, 388, 264, 36, 10); ctx.fill();
  roundRect(ctx, -132, 440, 264, 36, 10); ctx.fill();
  ctx.fillStyle = '#ffd700';
  ctx.fillRect(-132, 376, 264, 3);
  ctx.fillRect(-132, 428, 264, 3);
  ctx.fillStyle = '#8a5a1e';
  ctx.fillRect(-150, 472, 300, 18);
  ctx.fillStyle = '#ffd700';
  ctx.fillRect(-150, 472, 300, 3);
  ctx.fillStyle = '#3a2a55';
  ctx.strokeStyle = '#0a0313'; ctx.lineWidth = 4;
  roundRect(ctx, -125, 492, 70, 58, 10); ctx.fill(); ctx.stroke();
  roundRect(ctx, 55, 492, 70, 58, 10); ctx.fill(); ctx.stroke();

  // Arms: left arm grips the shield rim, right arm holds the mirror sword.
  ctx.strokeStyle = '#0a0313'; ctx.lineWidth = 30;
  ctx.beginPath(); ctx.moveTo(-185, 330); ctx.lineTo(-78, 430); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(185, 330); ctx.lineTo(205, 395); ctx.stroke();
  ctx.strokeStyle = '#3a2a55'; ctx.lineWidth = 22;
  ctx.beginPath(); ctx.moveTo(-185, 330); ctx.lineTo(-78, 430); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(185, 330); ctx.lineTo(205, 395); ctx.stroke();
  // Gold gauntlets at the grip and the sword hand.
  ctx.fillStyle = '#ffd700';
  ctx.beginPath(); ctx.arc(-78, 430, 10, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(205, 395, 10, 0, Math.PI * 2); ctx.fill();
  // Mirror sword, held low on the right — blade tip stops inside the x2
  // ring's opening, clear of its hoop.
  ctx.strokeStyle = '#0a0313'; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(205, 395); ctx.lineTo(268, 488); ctx.stroke();
  ctx.strokeStyle = '#e8f4ff'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(205, 395); ctx.lineTo(268, 488); ctx.stroke();
  ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(205, 395); ctx.lineTo(268, 488); ctx.stroke();
  // Sword guard across the hilt.
  ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(197, 400); ctx.lineTo(213, 390); ctx.stroke();

  // Helmet + face, raised clear of the shield top (shield top y=230):
  // dome, dark face plate, two burning red eyes, gold nose guard.
  ctx.fillStyle = '#3a2a55';
  ctx.strokeStyle = '#0a0313'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, 206, 44, Math.PI, 0); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 206, 44, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#1a0b2e';
  ctx.strokeStyle = '#0a0313'; ctx.lineWidth = 4;
  ctx.fillRect(-44, 206, 88, 24); ctx.strokeRect(-44, 206, 88, 24);
  // Eyes: two burning slits, above the shield's top rim.
  ctx.fillStyle = flash ? '#ffffff' : '#ff2e4d';
  ctx.shadowColor = '#ff2e4d'; ctx.shadowBlur = 18;
  ctx.fillRect(-30, 212, 22, 8);
  ctx.fillRect(8, 212, 22, 8);
  ctx.shadowBlur = 24;
  // Gold nose guard + chin bar.
  ctx.fillStyle = '#ffd700';
  ctx.fillRect(-2, 210, 4, 20);
  ctx.fillRect(-44, 226, 88, 4);

  // THE MIRROR SHIELD: a dark saturated violet mirror — never a pale oval.
  // Bright crown fading to a near-black foot, plus a bold mirror sheen
  // across the face, so it reads as a reflective mirror with real
  // luminance range: the dark body stays dark, the light is a reflection.
  // Gold rim with a dark outline and a bright rim light, so it separates
  // from the background instead of washing out.
  const sg = ctx.createLinearGradient(-68, 230, 68, 560);
  sg.addColorStop(0, '#a88cff');
  sg.addColorStop(0.25, '#7a4de0');
  sg.addColorStop(0.5, '#4a2a8a');
  sg.addColorStop(0.75, '#2a1a5e');
  sg.addColorStop(1, '#120826');
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.ellipse(0, 395, 68, 165, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#0a0313'; ctx.lineWidth = 10; ctx.stroke();
  ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 5; ctx.stroke();
  // Rim light along the upper-left edge.
  ctx.strokeStyle = 'rgba(255,233,168,0.95)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, 395, 68, 165, 0, Math.PI * 0.9, Math.PI * 1.7); ctx.stroke();
  // Bold mirror sheen: a bright diagonal reflection band, clipped to the shield.
  ctx.save();
  ctx.beginPath(); ctx.ellipse(0, 395, 68, 165, 0, 0, Math.PI * 2); ctx.clip();
  const sheen = ctx.createLinearGradient(-60, 280, 60, 480);
  sheen.addColorStop(0, 'rgba(232,244,255,0.95)');
  sheen.addColorStop(0.45, 'rgba(200,180,255,0.55)');
  sheen.addColorStop(1, 'rgba(200,180,255,0)');
  ctx.fillStyle = sheen;
  ctx.beginPath();
  ctx.moveTo(-58, 300); ctx.lineTo(-6, 290); ctx.lineTo(58, 500); ctx.lineTo(6, 510); ctx.closePath(); ctx.fill();
  ctx.restore();
  // Mirror sheen — violet, not white.
  ctx.strokeStyle = 'rgba(180,140,255,0.55)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-46, 340); ctx.lineTo(18, 520); ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-20, 290); ctx.lineTo(46, 460); ctx.stroke();
  // Shield gem set into the mirror's face.
  ctx.fillStyle = '#ffd700';
  ctx.beginPath(); ctx.moveTo(0, 292); ctx.lineTo(14, 310); ctx.lineTo(0, 328); ctx.lineTo(-14, 310); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(0, 300); ctx.lineTo(6, 310); ctx.lineTo(0, 320); ctx.lineTo(-6, 310); ctx.closePath(); ctx.fill();
  // Cracks grow as the shield weakens — bright on the dark mirror, at most three.
  const cracks = Math.min(3, b.maxHp - b.hp);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.5;
  for (let i = 0; i < cracks; i++) {
    ctx.beginPath();
    ctx.moveTo(-26 + i * 20, 350 + i * 40);
    ctx.lineTo(-4 + i * 16, 390 + i * 40);
    ctx.lineTo(-22 + i * 18, 430 + i * 40);
    ctx.stroke();
  }
  ctx.restore();

  // Boss name plate — fully inside the gold frame, opaque dark pill,
  // sized to the text so nothing overflows or clips.
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 16px system-ui, sans-serif';
  const label = def.name + '  ·  ' + def.phases[b.phaseIndex].label;
  const tw = ctx.measureText(label).width;
  const pw = tw + 56;
  ctx.fillStyle = '#14061e';
  roundRect(ctx, cx - pw / 2, 126, pw, 30, 8); ctx.fill();
  ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 2;
  roundRect(ctx, cx - pw / 2, 126, pw, 30, 8); ctx.stroke();
  ctx.fillStyle = '#ffe066';
  ctx.fillText(label, cx, 142);
  // Shield HP pips, in their own row below the shield.
  for (let i = 0; i < b.maxHp; i++) {
    ctx.fillStyle = i < b.hp ? '#ff5c7a' : 'rgba(255,255,255,0.18)';
    ctx.fillRect(cx - b.maxHp * 11 + i * 22, 572, 16, 8);
  }
  ctx.restore();
}
