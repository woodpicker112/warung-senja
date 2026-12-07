// All sound is synthesised with WebAudio: no audio files, no network.
// A soft click, a match strike, a lantern chime, a pour, and a win jingle.
// Press M (or the speaker button) to mute.
export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  /** Create the AudioContext on the first user gesture (browsers demand it). */
  ensure() {
    if (!this.context) {
      try {
        const Ctor = window.AudioContext ?? window.webkitAudioContext;
        if (Ctor) this.context = new Ctor();
      } catch {
        this.context = null;
      }
    }
    if (this.context && this.context.state === 'suspended') {
      this.context.resume().catch(() => {});
    }
    return this.context;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(frequency, duration, type, gainValue, when = 0, slideTo = null) {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(gainValue, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }

  noiseBurst(duration, gainValue, filterFrequency) {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    const t0 = ctx.currentTime;
    const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFrequency;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainValue, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start(t0);
  }

  click() {
    this.tone(660, 0.08, 'sine', 0.12);
  }

  pickup() {
    this.tone(520, 0.09, 'triangle', 0.14);
    this.tone(780, 0.12, 'triangle', 0.12, 0.07);
  }

  /** A match striking: a short bright noise scrape, then a warm pop. */
  strike() {
    this.noiseBurst(0.16, 0.22, 3200);
    this.tone(220, 0.18, 'sine', 0.1, 0.05, 110);
  }

  /** A lantern lighting: three rising chime notes. */
  chime() {
    this.strike();
    this.tone(523.25, 0.5, 'sine', 0.12, 0.1);
    this.tone(659.25, 0.5, 'sine', 0.12, 0.2);
    this.tone(783.99, 0.7, 'sine', 0.14, 0.3);
  }

  /** Coffee pouring: a low filtered wash of noise. */
  pour() {
    this.noiseBurst(0.9, 0.16, 900);
    this.tone(392, 0.4, 'sine', 0.08, 0.5);
    this.tone(523.25, 0.5, 'sine', 0.08, 0.7);
  }

  /** The win jingle: a small gamelan-flavoured rising melody. */
  win() {
    const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    notes.forEach((note, i) => {
      this.tone(note, 0.55, 'triangle', 0.13, i * 0.13);
      this.tone(note * 2, 0.3, 'sine', 0.05, i * 0.13);
    });
  }
}
