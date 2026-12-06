// Procedural WebAudio: small brass-and-glass synthesis voices created at run
// time. No sound files, no network, and browsers without audio still play fine.

export class AstrolabeAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.lastAmbient = 0;
  }

  ensure() {
    if (this.ctx) return true;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.16;
      this.master.connect(this.ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  tone(freq = 440, duration = 0.12, type = 'sine', gain = 0.2, bend = 1) {
    if (!this.ensure()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq * bend), now + duration);
    amp.gain.setValueAtTime(0, now);
    amp.gain.linearRampToValueAtTime(gain, now + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(amp);
    amp.connect(this.master);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  noise(duration = 0.15, gain = 0.12, filterFreq = 900) {
    if (!this.ensure()) return;
    const now = this.ctx.currentTime;
    const buffer = this.ctx.createBuffer(1, Math.max(1, Math.floor(this.ctx.sampleRate * duration)), this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const amp = this.ctx.createGain();
    amp.gain.value = gain;
    source.connect(filter);
    filter.connect(amp);
    amp.connect(this.master);
    source.start(now);
  }

  play(kind) {
    if (!this.ensure()) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    switch (kind) {
      case 'scan':
        this.tone(620, 0.12, 'sine', 0.12, 1.4);
        this.tone(930, 0.2, 'triangle', 0.07, 1.1);
        break;
      case 'discovery':
        this.tone(392, 0.18, 'triangle', 0.13, 1.0);
        setTimeout(() => this.tone(587, 0.22, 'triangle', 0.12, 1.0), 80);
        setTimeout(() => this.tone(784, 0.32, 'sine', 0.12, 1.0), 170);
        break;
      case 'impact':
        this.noise(0.16, 0.2, 260);
        this.tone(95, 0.16, 'sawtooth', 0.1, 0.72);
        break;
      case 'contract':
        this.tone(523, 0.12, 'square', 0.07, 1.0);
        setTimeout(() => this.tone(659, 0.18, 'square', 0.06, 1.0), 70);
        break;
      case 'drill':
        this.noise(0.08, 0.08, 1500);
        break;
      case 'jump':
        this.tone(180, 0.55, 'sawtooth', 0.08, 2.4);
        this.tone(720, 0.42, 'sine', 0.07, 0.55);
        break;
      case 'click':
        this.tone(720, 0.045, 'triangle', 0.05, 1.0);
        break;
      default:
        this.tone(440, 0.08, 'sine', 0.06, 1.0);
    }
  }

  ambient(state) {
    if (!this.ctx || this.ctx.state === 'suspended') return;
    if (state.time - this.lastAmbient < 5.5) return;
    this.lastAmbient = state.time;
    const root = state.mode === 'surface' ? 92 : 110;
    this.tone(root, 2.8, 'sine', 0.022, 1.005);
    this.tone(root * 1.5, 2.2, 'triangle', 0.012, 0.998);
    if (state.ship.scanBeam > 0.2) this.tone(840, 0.42, 'sine', 0.025, 1.08);
  }
}
