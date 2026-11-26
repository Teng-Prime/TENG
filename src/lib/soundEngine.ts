// Pure Web Audio API sound engine for TENG Digital Universe.
// Never autoplays; AudioContext initializes only upon explicit user action.

type WebkitWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

class TengSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneGain: GainNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;
  private droneOscs: OscillatorNode[] = [];
  private lfoOsc: OscillatorNode | null = null;
  private lfoGain: GainNode | null = null;
  private stopDroneTimer: number | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private enabled = false;
  private reducedMotion = false;
  private lastHoverAt = 0;
  private lastClickAt = 0;
  private lastWhooshAt = 0;

  private getAudioContextConstructor(): typeof AudioContext | null {
    if (typeof window === 'undefined') return null;
    return window.AudioContext || (window as WebkitWindow).webkitAudioContext || null;
  }

  private ensureContext(): AudioContext | null {
    const AudioCtx = this.getAudioContextConstructor();
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(1, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Ignore resume errors when called outside active user gesture
      });
    }

    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.45);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
    if (this.ctx && this.lfoGain) {
      const now = this.ctx.currentTime;
      this.lfoGain.gain.cancelScheduledValues(now);
      this.lfoGain.gain.setValueAtTime(this.lfoGain.gain.value, now);
      this.lfoGain.gain.linearRampToValueAtTime(reduced ? 0 : 75, now + 0.25);
    }
  }

  public setEnabled(next: boolean): void {
    if (this.enabled === next) return;
    this.enabled = next;

    if (next) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      this.startAmbientDrone(ctx);
    } else {
      this.stopAmbientDrone();
    }
  }

  public handleVisibilityChange(hidden: boolean): void {
    if (!this.ctx || !this.droneGain || !this.enabled) return;
    const now = this.ctx.currentTime;
    const target = hidden ? 0.0001 : 0.028;

    this.droneGain.gain.cancelScheduledValues(now);
    this.droneGain.gain.setValueAtTime(Math.max(this.droneGain.gain.value, 0.0001), now);
    this.droneGain.gain.exponentialRampToValueAtTime(target, now + 0.4);
  }

  private clearDroneNodes(): void {
    this.droneOscs.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already stopped oscillator
      }
    });
    this.droneOscs = [];

    if (this.lfoOsc) {
      try {
        this.lfoOsc.stop();
        this.lfoOsc.disconnect();
      } catch {
        // Ignore already stopped LFO
      }
      this.lfoOsc = null;
    }

    this.lfoGain?.disconnect();
    this.lfoGain = null;

    this.droneFilter?.disconnect();
    this.droneFilter = null;

    this.droneGain?.disconnect();
    this.droneGain = null;
  }

  private startAmbientDrone(ctx: AudioContext): void {
    if (this.stopDroneTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.stopDroneTimer);
      this.stopDroneTimer = null;
    }

    if (this.droneGain && this.droneOscs.length > 0) {
      const now = ctx.currentTime;
      this.droneGain.gain.cancelScheduledValues(now);
      this.droneGain.gain.setValueAtTime(Math.max(this.droneGain.gain.value, 0.0001), now);
      this.droneGain.gain.exponentialRampToValueAtTime(0.028, now + 0.75);
      return;
    }

    if (!this.masterGain) return;

    const now = ctx.currentTime;
    const droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.0001, now);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(240, now);
    filter.Q.setValueAtTime(1.6, now);

    // Subtle breathing LFO modulating lowpass cutoff
    const lfoOsc = ctx.createOscillator();
    lfoOsc.type = 'sine';
    lfoOsc.frequency.setValueAtTime(0.09, now);

    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(this.reducedMotion ? 0 : 75, now);

    lfoOsc.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    // Detuned warm futuristic pad chord (A1 + detuned A1 + soft E2 fifth)
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(55, now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(55.35, now);

    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(110.2, now);

    const subGain2 = ctx.createGain();
    subGain2.gain.setValueAtTime(0.32, now);

    const subGain3 = ctx.createGain();
    subGain3.gain.setValueAtTime(0.24, now);

    osc1.connect(filter);
    osc2.connect(subGain2);
    subGain2.connect(filter);
    osc3.connect(subGain3);
    subGain3.connect(filter);

    filter.connect(droneGain);
    droneGain.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    lfoOsc.start(now);

    droneGain.gain.exponentialRampToValueAtTime(0.028, now + 0.85);

    this.droneGain = droneGain;
    this.droneFilter = filter;
    this.lfoOsc = lfoOsc;
    this.lfoGain = lfoGain;
    this.droneOscs = [osc1, osc2, osc3];
  }

  private stopAmbientDrone(): void {
    if (!this.ctx || !this.droneGain) return;
    const now = this.ctx.currentTime;
    const gain = this.droneGain.gain;

    gain.cancelScheduledValues(now);
    gain.setValueAtTime(Math.max(gain.value, 0.0001), now);
    gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
    gain.linearRampToValueAtTime(0, now + 0.42);

    if (typeof window !== 'undefined') {
      if (this.stopDroneTimer !== null) {
        window.clearTimeout(this.stopDroneTimer);
      }
      this.stopDroneTimer = window.setTimeout(() => {
        if (!this.enabled) {
          this.clearDroneNodes();
        }
        this.stopDroneTimer = null;
      }, 460);
    }
  }

  public playHover(): void {
    if (!this.enabled || this.reducedMotion) return;
    const nowMs = performance.now();
    if (nowMs - this.lastHoverAt < 75) return;
    this.lastHoverAt = nowMs;

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.065);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.018, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.095);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  }

  public playClick(): void {
    if (!this.enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastClickAt < 50) return;
    this.lastClickAt = nowMs;

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || ctx.state !== 'running') return;

    const now = ctx.currentTime;

    // Tactile low-mid body
    const bodyOsc = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    bodyOsc.type = 'triangle';
    bodyOsc.frequency.setValueAtTime(240, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(88, now + 0.065);

    bodyGain.gain.setValueAtTime(0.0001, now);
    bodyGain.gain.linearRampToValueAtTime(0.036, now + 0.006);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

    bodyOsc.connect(bodyGain);
    bodyGain.connect(this.masterGain);
    bodyOsc.start(now);
    bodyOsc.stop(now + 0.085);

    // Subtle crystalline upper overtone
    const pingOsc = ctx.createOscillator();
    const pingGain = ctx.createGain();
    pingOsc.type = 'sine';
    pingOsc.frequency.setValueAtTime(1180, now);
    pingOsc.frequency.exponentialRampToValueAtTime(840, now + 0.045);

    pingGain.gain.setValueAtTime(0.0001, now);
    pingGain.gain.linearRampToValueAtTime(0.016, now + 0.005);
    pingGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    pingOsc.connect(pingGain);
    pingGain.connect(this.masterGain);
    pingOsc.start(now);
    pingOsc.stop(now + 0.065);

    bodyOsc.onended = () => {
      bodyOsc.disconnect();
      bodyGain.disconnect();
    };
    pingOsc.onended = () => {
      pingOsc.disconnect();
      pingGain.disconnect();
    };
  }

  public playWhoosh(): void {
    if (!this.enabled || this.reducedMotion) return;
    const nowMs = performance.now();
    if (nowMs - this.lastWhooshAt < 200) return;
    this.lastWhooshAt = nowMs;

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = this.getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(1.4, now);
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(1450, now + 0.14);
    filter.frequency.exponentialRampToValueAtTime(360, now + 0.32);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.032, now + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    source.start(now);
    source.stop(now + 0.36);
    source.onended = () => {
      source.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
  }

  public destroy(): void {
    if (this.stopDroneTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.stopDroneTimer);
      this.stopDroneTimer = null;
    }
    this.enabled = false;
    this.clearDroneNodes();
    this.masterGain?.disconnect();
    this.masterGain = null;
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const soundEngine = new TengSoundEngine();
