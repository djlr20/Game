// Simple Web Audio API sound effects generator
// No external files needed - generates sounds procedurally

class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private enabled: boolean = true;

  init() {
    try {
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.3;
      this.masterGain.connect(this.ctx.destination);
    } catch (e) {
      console.warn('Audio not available');
      this.enabled = false;
    }
  }

  private playTone(freq: number, duration: number, type: OscillatorType = 'sine', volume: number = 0.3) {
    if (!this.ctx || !this.masterGain || !this.enabled) return;
    
    try {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.value = volume;
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
      
      osc.connect(gain);
      gain.connect(this.masterGain);
      
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      // Ignore audio errors
    }
  }

  private playNoise(duration: number, volume: number = 0.2) {
    if (!this.ctx || !this.masterGain || !this.enabled) return;
    
    try {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      
      const bufferSize = this.ctx.sampleRate * duration;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
      }
      
      const source = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      
      source.buffer = buffer;
      gain.gain.value = volume;
      
      source.connect(gain);
      gain.connect(this.masterGain);
      
      source.start();
    } catch (e) {
      // Ignore
    }
  }

  // Sound effects
  hit() {
    this.playNoise(0.1, 0.3);
    this.playTone(200, 0.1, 'square', 0.2);
  }

  critHit() {
    this.playNoise(0.15, 0.4);
    this.playTone(400, 0.15, 'square', 0.3);
    this.playTone(600, 0.1, 'sine', 0.2);
  }

  playerHit() {
    this.playTone(150, 0.2, 'sawtooth', 0.3);
    this.playNoise(0.1, 0.2);
  }

  dash() {
    this.playNoise(0.15, 0.15);
    this.playTone(800, 0.1, 'sine', 0.1);
  }

  monsterDeath() {
    this.playTone(300, 0.1, 'square', 0.2);
    this.playTone(200, 0.15, 'square', 0.15);
    this.playTone(100, 0.2, 'square', 0.1);
  }

  ringAbsorb() {
    this.playTone(440, 0.2, 'sine', 0.3);
    setTimeout(() => this.playTone(554, 0.2, 'sine', 0.3), 100);
    setTimeout(() => this.playTone(659, 0.3, 'sine', 0.3), 200);
    setTimeout(() => this.playTone(880, 0.5, 'sine', 0.4), 350);
  }

  uiClick() {
    this.playTone(1000, 0.05, 'sine', 0.1);
  }

  portal() {
    this.playTone(330, 0.3, 'sine', 0.2);
    this.playTone(440, 0.3, 'sine', 0.2);
  }

  bossAppear() {
    this.playTone(80, 0.5, 'sawtooth', 0.3);
    this.playTone(60, 0.8, 'sawtooth', 0.2);
  }

  victory() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((note, i) => {
      setTimeout(() => this.playTone(note, 0.4, 'sine', 0.3), i * 200);
    });
  }

  death() {
    this.playTone(200, 0.3, 'sawtooth', 0.3);
    setTimeout(() => this.playTone(150, 0.3, 'sawtooth', 0.25), 200);
    setTimeout(() => this.playTone(100, 0.5, 'sawtooth', 0.2), 400);
  }

  skill() {
    this.playTone(600, 0.1, 'sine', 0.2);
    this.playTone(800, 0.15, 'sine', 0.25);
    this.playNoise(0.1, 0.15);
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  isEnabled() {
    return this.enabled;
  }
}

export const audioManager = new AudioManager();
