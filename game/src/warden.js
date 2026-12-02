// warden.js — the Mirror Warden and the Eternity Warden.
// One job: spawn the boss, run its phases, and draw it ENORMOUS — a full
// armoured figure with a mirror shield at least 500px tall, centre-frame,
// so the boss reads as a boss and never as a crossing of lines.
import { W, H, WALL_L, WALL_R, WALL_T, FLOOR_Y } from './state.js';
import { BOSSES, bossPhaseOf } from './data-bosses.js';
import { roundRect } from './entities.js';

export function spawnBoss(run, bossId) {
  const def = BOSSES[bossId];
  const phase = bossPhaseOf(def, 0);
  run.boss = {
    id: bossId, def, x: W / 2, y: 400,
    shieldTop: 176, shieldBottom: 676,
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
  b.shieldTop = 176 + Math.sin(run.time * 0.8) * 8;
  b.shieldBottom = 676;
}

// Draw the Warden: helmet, horns, pauldrons, plated torso, and the huge
// mirror shield held centre-frame. Total figure height ~520px.
export function drawWarden(ctx, run) {
  const b = run.boss;
  if (!b) return;
  const cx = b.x, top = 168;
  const def = b.def;
  const flash = b.hp <= 2 ? (Math.sin(run.time * 10) > 0 ? 1 : 0) : 0;
  ctx.save();
  ctx.translate(cx, 0);
  ctx.shadowColor = def.color; ctx.shadowBlur = 24;

  // Back glow halo.
  const halo = ctx.createRadialGradient(0, 400, 40, 0, 400, 320);
  halo.addColorStop(0, def.color + '44'); halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(-320, 120, 640, 560);

  // Pauldrons — wide, so the armoured shoulders read past the shield.
  ctx.fillStyle = '#3a2a55';
  ctx.strokeStyle = def.color; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-152, 268, 58, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(152, 268, 58, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = def.color;
  ctx.beginPath(); ctx.arc(-152, 250, 13, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(152, 250, 13, 0, Math.PI * 2); ctx.fill();

  // Torso armour plates — wider than the shield, so the body stays visible.
  ctx.fillStyle = '#2c1c46';
  roundRect(ctx, -122, 300, 244, 210, 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#4a2f6e';
  roundRect(ctx, -96, 322, 192, 34, 10); ctx.fill();
  roundRect(ctx, -96, 372, 192, 34, 10); ctx.fill();
  roundRect(ctx, -96, 422, 192, 34, 10); ctx.fill();
  // (The chest gem lives on the shield itself — see the shield gem below.)

  // Arms: left arm grips the shield rim, right arm holds the mirror sword.
  ctx.strokeStyle = '#3a2a55'; ctx.lineWidth = 22; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-150, 300); ctx.lineTo(-84, 380); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(150, 300); ctx.lineTo(176, 360); ctx.stroke();
  ctx.strokeStyle = def.color; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-150, 300); ctx.lineTo(-84, 380); ctx.stroke();
  // Mirror sword, held low on the right.
  ctx.strokeStyle = '#e8f4ff'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(176, 360); ctx.lineTo(214, 580); ctx.stroke();
  ctx.strokeStyle = def.color; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(176, 360); ctx.lineTo(214, 580); ctx.stroke();
  ctx.fillStyle = '#ffd700';
  ctx.beginPath(); ctx.arc(176, 360, 9, 0, Math.PI * 2); ctx.fill();

  // Helmet + horns, raised clear of the shield top.
  ctx.fillStyle = '#3a2a55';
  ctx.beginPath(); ctx.arc(0, 206, 48, Math.PI, 0); ctx.fill(); ctx.stroke();
  ctx.fillRect(-48, 206, 96, 28);
  ctx.strokeStyle = def.color; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-44, 184); ctx.quadraticCurveTo(-150, 118, -210, 168); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(44, 184); ctx.quadraticCurveTo(150, 118, 210, 168); ctx.stroke();
  // Eyes: two burning slits, above the shield's top rim.
  ctx.fillStyle = flash ? '#ffffff' : '#ff5c7a';
  ctx.shadowColor = '#ff5c7a'; ctx.shadowBlur = 16;
  ctx.fillRect(-28, 168, 19, 5);
  ctx.fillRect(9, 168, 19, 5);
  ctx.shadowBlur = 24;

  // THE MIRROR SHIELD: a tall reflective oval held before the body.
  // Slightly translucent so the armour plates ghost through it.
  ctx.globalAlpha = 0.94;
  const sg = ctx.createLinearGradient(-70, 190, 70, 660);
  sg.addColorStop(0, '#ffffff');
  sg.addColorStop(0.35, def.shield);
  sg.addColorStop(0.6, '#8fa8c8');
  sg.addColorStop(1, '#3a4a66');
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.ellipse(0, 426, 78, 250, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = def.color; ctx.lineWidth = 6; ctx.stroke();
  // Shield gem set into the mirror's face.
  ctx.fillStyle = def.color;
  ctx.beginPath(); ctx.moveTo(0, 286); ctx.lineTo(13, 300); ctx.lineTo(0, 314); ctx.lineTo(-13, 300); ctx.closePath(); ctx.fill();
  // Mirror glare diagonal — one slim streak, not a white bar.
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-52, 300); ctx.lineTo(28, 560); ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-20, 260); ctx.lineTo(52, 480); ctx.stroke();
  // Cracks grow as the shield weakens — thin, at most three.
  const cracks = Math.min(3, b.maxHp - b.hp);
  ctx.strokeStyle = '#1a0b2e'; ctx.lineWidth = 1.5;
  for (let i = 0; i < cracks; i++) {
    ctx.beginPath();
    ctx.moveTo(-30 + i * 22, 300 + i * 40);
    ctx.lineTo(-6 + i * 18, 340 + i * 40);
    ctx.lineTo(-24 + i * 20, 380 + i * 40);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Crown spikes on the shield rim.
  ctx.fillStyle = def.color;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(i * 28 - 8, 200); ctx.lineTo(i * 28, 176); ctx.lineTo(i * 28 + 8, 200); ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // Boss name plate ABOVE the figure — clear of the shield, never overlapping it.
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#14061e';
  roundRect(ctx, cx - 190, top - 34, 380, 30, 8); ctx.fill();
  ctx.strokeStyle = def.color; ctx.lineWidth = 2;
  roundRect(ctx, cx - 190, top - 34, 380, 30, 8); ctx.stroke();
  ctx.fillStyle = def.color;
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText(def.name + '  ·  ' + def.phases[b.phaseIndex].label, cx, top - 18);
  // Shield HP pips, in their own row below the plate.
  for (let i = 0; i < b.maxHp; i++) {
    ctx.fillStyle = i < b.hp ? def.color : 'rgba(255,255,255,0.18)';
    ctx.fillRect(cx - b.maxHp * 11 + i * 22, top + 2, 16, 8);
  }
  ctx.restore();
}
