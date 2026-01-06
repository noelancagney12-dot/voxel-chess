
class AudioService {
  private ctx: AudioContext | null = null;

  private async init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
  }

  private playTone(freq: number, type: OscillatorType, duration: number, volume: number = 0.1, decay: boolean = true) {
    this.init().then(() => {
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      
      gain.gain.setValueAtTime(volume, this.ctx.currentTime);
      if (decay) {
        gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
      } else {
        gain.gain.setValueAtTime(volume, this.ctx.currentTime + duration * 0.8);
        gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + duration);
      }

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    });
  }

  playSelect() {
    this.playTone(800, 'sine', 0.05, 0.03);
  }

  playCancel() {
    this.playTone(400, 'sine', 0.08, 0.02);
  }

  playMove() {
    // A woody "clack"
    this.playTone(150, 'triangle', 0.1, 0.1);
    this.playTone(300, 'square', 0.05, 0.02);
  }

  playCapture() {
    // Crunchy block break sound
    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        const noise = Math.random() * 100 + 50;
        this.playTone(noise, 'sawtooth', 0.1, 0.05);
      }, i * 30);
    }
  }

  playCheck() {
    this.playTone(1200, 'sine', 0.1, 0.05);
    setTimeout(() => this.playTone(1500, 'sine', 0.1, 0.05), 100);
  }

  playGameOver(isWin: boolean) {
    const freqs = isWin ? [523, 659, 784, 1046] : [440, 349, 293, 220];
    freqs.forEach((f, i) => {
      setTimeout(() => this.playTone(f, 'sine', 0.5, 0.08), i * 150);
    });
  }
}

export const audioService = new AudioService();
