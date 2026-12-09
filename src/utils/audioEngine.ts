/**
 * Procedural Web Audio API Underwater Hydrophone Engine.
 * Strictly requires explicit user interaction to start (never autoplays).
 */
class UnderwaterAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private subOsc: OscillatorNode | null = null;
  private isPlaying = false;
  private volume = 0.25;

  public getActiveState(): boolean {
    return this.isPlaying;
  }

  public getVolume(): number {
    return this.volume;
  }

  public setVolume(next: number): void {
    this.volume = Math.max(0, Math.min(1, next));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.isPlaying ? this.volume * 0.35 : 0,
        this.ctx.currentTime,
        0.08,
      );
    }
  }

  public updateDepthHz(depthM: number): void {
    if (!this.filterNode || !this.ctx) return;
    // Deeper water attenuates higher-frequency surf/bubble hiss
    const normalized = Math.min(1, Math.max(0, depthM / 1500));
    const cutoff = 520 - normalized * 360;
    this.filterNode.frequency.setTargetAtTime(cutoff, this.ctx.currentTime, 0.25);
  }

  public async toggle(): Promise<boolean> {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    await this.start();
    return true;
  }

  public async start(): Promise<void> {
    if (this.isPlaying) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    // Create 3-second looping Brownian-filtered noise buffer
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = lastOut * 3.0;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.Q.value = 0.7;

    const master = this.ctx.createGain();
    master.gain.value = 0.0001;

    // Gentle deep-water resonant drone
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 54;
    const oscGain = this.ctx.createGain();
    oscGain.gain.value = 0.08;

    noise.connect(filter);
    filter.connect(master);
    osc.connect(oscGain);
    oscGain.connect(master);
    master.connect(this.ctx.destination);

    noise.start();
    osc.start();
    master.gain.setTargetAtTime(this.volume * 0.35, this.ctx.currentTime, 0.3);

    this.noiseSource = noise;
    this.filterNode = filter;
    this.masterGain = master;
    this.subOsc = osc;
    this.isPlaying = true;
  }

  public playDiscoveryPing(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.35);
    gain.gain.setValueAtTime(0.08 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.46);
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.05);
    }
    try {
      this.noiseSource?.stop();
      this.subOsc?.stop();
    } catch {
      // Ignore already stopped
    }
    this.noiseSource = null;
    this.subOsc = null;
  }
}

export const audioEngine = new UnderwaterAudioEngine();
