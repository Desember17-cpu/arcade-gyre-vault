// audio.js — tiny WebAudio synth for GYRE VAULT.
// One job: bleeps for bounce, ring, catch, death and boss hits. No audio
// files, no network. Created lazily on first user gesture; M toggles mute.
export function createAudio() {
  return { ctx: null, muted: false };
}

function ensure(audio) {
  if (audio.ctx) return audio.ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    audio.ctx = new AC();
  } catch (e) { audio.ctx = null; }
  return audio.ctx;
}

export function playTone(audio, freq, dur, type, vol) {
  if (audio.muted) return;
  const ctx = ensure(audio);
  if (!ctx || ctx.state === 'suspended') { if (ctx) ctx.resume().catch(() => {}); return; }
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol || 0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + dur);
  } catch (e) { /* audio is garnish, never fatal */ }
}

export function sfx(audio, name) {
  if (audio.muted) return;
  switch (name) {
    case 'bounce': playTone(audio, 320, 0.07, 'triangle', 0.10); break;
    case 'ring': playTone(audio, 880, 0.16, 'sine', 0.14); setTimeout(() => playTone(audio, 1320, 0.18, 'sine', 0.10), 60); break;
    case 'catch': playTone(audio, 520, 0.12, 'square', 0.08); break;
    case 'launch': playTone(audio, 220, 0.14, 'sawtooth', 0.08); break;
    case 'shard': playTone(audio, 140, 0.3, 'sawtooth', 0.16); break;
    case 'lost': playTone(audio, 98, 0.5, 'sawtooth', 0.14); break;
    case 'warden': playTone(audio, 180, 0.2, 'square', 0.12); break;
    case 'boss-phase': playTone(audio, 660, 0.25, 'sine', 0.14); break;
    case 'draft': playTone(audio, 740, 0.12, 'sine', 0.12); break;
    default: break;
  }
}
