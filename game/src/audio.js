// audio.js — all sound is synthesized with WebAudio, no audio files.
// One tiny synth: oscillators + gain envelopes, pitch follows the game
// (bounce blips climb with the combo, rings chime, the Warden growls).

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  // Browsers only allow audio after a user gesture; call from input.
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.35;
      this.master.connect(this.ctx.destination);
    } catch (_e) { /* audio is optional; the game plays silent */ }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.35;
    return this.muted;
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol || 0.2, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain); gain.connect(this.master);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }

  bounce(combo) {
    // Blip climbs a semitone-ish ladder as the ricochet chain grows.
    const base = 220 * Math.pow(1.0595, Math.min(combo, 24));
    this.tone(base, 0.09, 'triangle', 0.22, base * 1.5);
  }

  ring(mult) {
    // A bright two-note chime; bigger rings ring higher.
    const f = 520 + mult * 60;
    this.tone(f, 0.16, 'sine', 0.25);
    this.tone(f * 1.5, 0.22, 'sine', 0.18);
  }

  launch() { this.tone(180, 0.25, 'sawtooth', 0.16, 720); }

  catchOrb() {
    this.tone(660, 0.1, 'sine', 0.22);
    this.tone(990, 0.18, 'sine', 0.2);
  }

  loseLife() { this.tone(220, 0.5, 'sawtooth', 0.2, 55); }

  gem() { this.tone(880, 0.08, 'square', 0.12, 1320); }

  draft() {
    this.tone(392, 0.12, 'sine', 0.2);
    this.tone(523, 0.12, 'sine', 0.2);
    this.tone(659, 0.2, 'sine', 0.2);
  }

  wardenRoar() {
    this.tone(90, 0.7, 'sawtooth', 0.25, 45);
    this.tone(135, 0.7, 'square', 0.12, 60);
  }

  victory() {
    // A rising gold arpeggio for clearing the Eternity Vault.
    const notes = [523, 659, 784, 1047, 1319];
    notes.forEach((f, i) => {
      if (!this.ctx || this.muted) return;
      const t0 = this.ctx.currentTime + i * 0.13;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle'; osc.frequency.setValueAtTime(f, t0);
      gain.gain.setValueAtTime(0.22, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.4);
      osc.connect(gain); gain.connect(this.master);
      osc.start(t0); osc.stop(t0 + 0.42);
    });
  }

  gameOver() {
    const notes = [392, 311, 262, 196];
    notes.forEach((f, i) => {
      if (!this.ctx || this.muted) return;
      const t0 = this.ctx.currentTime + i * 0.16;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle'; osc.frequency.setValueAtTime(f, t0);
      gain.gain.setValueAtTime(0.2, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.3);
      osc.connect(gain); gain.connect(this.master);
      osc.start(t0); osc.stop(t0 + 0.32);
    });
  }
}
