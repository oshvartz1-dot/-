
class SoundManager {
  private ctx: AudioContext | null = null;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  /**
   * Synthesizes a realistic applause sound simulating a large crowd.
   * Uses multiple layers of filtered noise and staggered gain envelopes.
   */
  public playSuccess() {
    this.init();
    if (!this.ctx) return;

    const duration = 2.0;
    const now = this.ctx.currentTime;

    // Create a "Crowd Roar" base layer (filtered low-mid noise)
    const roarBuffer = this.ctx.createBuffer(1, this.ctx.sampleRate * duration, this.ctx.sampleRate);
    const roarData = roarBuffer.getChannelData(0);
    for (let i = 0; i < roarData.length; i++) roarData[i] = Math.random() * 2 - 1;

    const roarSource = this.ctx.createBufferSource();
    roarSource.buffer = roarBuffer;
    const roarGain = this.ctx.createGain();
    const roarFilter = this.ctx.createBiquadFilter();

    roarFilter.type = 'lowpass';
    roarFilter.frequency.setValueAtTime(600, now);
    roarFilter.frequency.exponentialRampToValueAtTime(1200, now + 0.5);
    roarFilter.frequency.exponentialRampToValueAtTime(400, now + duration);

    roarGain.gain.setValueAtTime(0, now);
    roarGain.gain.linearRampToValueAtTime(0.08, now + 0.2);
    roarGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    roarSource.connect(roarFilter).connect(roarGain).connect(this.ctx.destination);
    roarSource.start(now);
    roarSource.stop(now + duration);

    // Create many individual "Clap" impulses
    const numClaps = 40;
    const clapBuffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.1, this.ctx.sampleRate);
    const clapData = clapBuffer.getChannelData(0);
    for (let i = 0; i < clapData.length; i++) {
        // High density noise at start, decaying rapidly
        clapData[i] = (Math.random() * 2 - 1) * Math.exp(-i / 500);
    }

    for (let i = 0; i < numClaps; i++) {
      const clapSource = this.ctx.createBufferSource();
      clapSource.buffer = clapBuffer;

      const clapGain = this.ctx.createGain();
      const clapFilter = this.ctx.createBiquadFilter();
      
      // Randomize start time for a natural crowd feel
      const startTime = now + Math.random() * 1.2;
      const pan = this.ctx.createPanner(); // Add some stereo width
      pan.setPosition(Math.random() * 2 - 1, 0, 1);

      clapFilter.type = 'bandpass';
      clapFilter.frequency.setValueAtTime(800 + Math.random() * 2000, startTime);
      clapFilter.Q.setValueAtTime(1.5, startTime);

      const individualClapGain = 0.05 + Math.random() * 0.1;
      clapGain.gain.setValueAtTime(0, startTime);
      clapGain.gain.linearRampToValueAtTime(individualClapGain, startTime + 0.005);
      clapGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.08);

      clapSource.connect(clapFilter).connect(clapGain).connect(pan).connect(this.ctx.destination);
      clapSource.start(startTime);
      clapSource.stop(startTime + 0.1);
    }
  }

  /**
   * Synthesizes a gentle buzzer sound using a low-frequency square wave.
   */
  public playError() {
    this.init();
    if (!this.ctx) return;

    const playBuzz = (delay: number) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'square';
      osc.frequency.setValueAtTime(120, this.ctx.currentTime + delay);
      
      gain.gain.setValueAtTime(0, this.ctx.currentTime + delay);
      gain.gain.linearRampToValueAtTime(0.05, this.ctx.currentTime + delay + 0.05);
      gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + delay + 0.2);
      
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 400;

      osc.connect(filter).connect(gain).connect(this.ctx.destination);
      osc.start(this.ctx.currentTime + delay);
      osc.stop(this.ctx.currentTime + delay + 0.2);
    };

    playBuzz(0);
    playBuzz(0.25);
  }

  /**
   * Synthesizes a cat's meow using frequency sweeps.
   */
  public playMeow() {
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'triangle';
    const now = this.ctx.currentTime;

    // The "Mee-ow" pitch curve
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);
    osc.frequency.exponentialRampToValueAtTime(300, now + 0.4);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2000, now);
    filter.frequency.exponentialRampToValueAtTime(500, now + 0.4);

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

    osc.connect(filter).connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.5);
  }
}

export const soundManager = new SoundManager();
