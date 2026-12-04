import type { AudioSettings } from '@/src/types/user';
import type { StoryNode } from '@/src/types/world';

class CinematicAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private ambientNodes: AudioNode[] = [];
  private currentWorldId: string | null = null;
  private lastFootstepAt = 0;
  private settings: AudioSettings = {
    masterVolume: 0.75,
    sfxVolume: 0.8,
    musicVolume: 0.65,
    muted: false,
  };

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();

      this.sfxGain.connect(this.masterGain);
      this.musicGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.applySettings(this.settings);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public unlockFromGesture(): void {
    this.ensureContext();
  }

  public applySettings(next: AudioSettings): void {
    this.settings = { ...next };
    if (!this.ctx || !this.masterGain || !this.sfxGain || !this.musicGain) return;
    const now = this.ctx.currentTime;
    const masterTarget = next.muted ? 0 : next.masterVolume;
    this.masterGain.gain.setTargetAtTime(masterTarget, now, 0.08);
    this.sfxGain.gain.setTargetAtTime(next.sfxVolume, now, 0.08);
    this.musicGain.gain.setTargetAtTime(next.musicVolume, now, 0.08);
  }

  public stopAmbient(): void {
    for (const node of this.ambientNodes) {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Already stopped
      }
    }
    this.ambientNodes = [];
    this.currentWorldId = null;
  }

  public startWorldAmbient(worldId: string): void {
    if (this.currentWorldId === worldId) return;
    this.stopAmbient();
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return;
    this.currentWorldId = worldId;

    // Create subtle noise buffer for wind / rain / river bed
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    const filter = ctx.createBiquadFilter();
    const noiseGain = ctx.createGain();

    // Base warm harmonic drone
    const oscA = ctx.createOscillator();
    const oscB = ctx.createOscillator();
    const droneGain = ctx.createGain();
    oscA.type = 'sine';
    oscB.type = 'triangle';

    switch (worldId) {
      case 'last-city':
        filter.type = 'bandpass';
        filter.frequency.value = 1150;
        filter.Q.value = 0.7;
        noiseGain.gain.value = 0.14;
        oscA.frequency.value = 65.4; // C2
        oscB.frequency.value = 98.0; // G2
        droneGain.gain.value = 0.05;
        break;
      case 'forbidden-forest':
        filter.type = 'lowpass';
        filter.frequency.value = 680;
        noiseGain.gain.value = 0.11;
        oscA.frequency.value = 110.0;
        oscB.frequency.value = 164.81;
        droneGain.gain.value = 0.04;
        break;
      case 'beyond-earth':
        filter.type = 'lowpass';
        filter.frequency.value = 340;
        noiseGain.gain.value = 0.09;
        oscA.frequency.value = 55.0;
        oscB.frequency.value = 82.4;
        droneGain.gain.value = 0.065;
        break;
      case 'haunted-estate':
        filter.type = 'bandpass';
        filter.frequency.value = 420;
        filter.Q.value = 1.4;
        noiseGain.gain.value = 0.075;
        oscA.frequency.value = 73.42;
        oscB.frequency.value = 109.9;
        droneGain.gain.value = 0.045;
        break;
      default:
        // lost-civilization
        filter.type = 'lowpass';
        filter.frequency.value = 520;
        noiseGain.gain.value = 0.07;
        oscA.frequency.value = 98.0;
        oscB.frequency.value = 146.83;
        droneGain.gain.value = 0.05;
        break;
    }

    noiseSource.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.musicGain);

    oscA.connect(droneGain);
    oscB.connect(droneGain);
    droneGain.connect(this.musicGain);

    noiseSource.start();
    oscA.start();
    oscB.start();

    this.ambientNodes.push(noiseSource, filter, noiseGain, oscA, oscB, droneGain);
  }

  public playFootstep(isRunning: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const nowMs = performance.now();
    const interval = isRunning ? 310 : 480;
    if (nowMs - this.lastFootstepAt < interval) return;
    this.lastFootstepAt = nowMs;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(115 + Math.random() * 25, t);
    osc.frequency.exponentialRampToValueAtTime(48, t + 0.07);

    gain.gain.setValueAtTime(0.06, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.09);
  }

  public playNarrativeCue(mood: StoryNode['audioMood'], spatialOffsetX = 0): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const t = ctx.currentTime;

    const panner = ctx.createPanner();
    panner.panningModel = 'HRTF';
    panner.setPosition(spatialOffsetX, 0, -1);
    panner.connect(this.sfxGain);

    const freqs =
      mood === 'ancient-chime'
        ? [293.66, 440, 587.33]
        : mood === 'rain-radio'
          ? [523.25, 659.25, 783.99]
          : mood === 'forest-bell'
            ? [220, 329.63, 493.88]
            : mood === 'orbital-pulse'
              ? [196, 293.66, 392]
              : [174.61, 261.63, 349.23];

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = mood === 'rain-radio' ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, t + idx * 0.14);

      gain.gain.setValueAtTime(0.0001, t + idx * 0.14);
      gain.gain.linearRampToValueAtTime(0.11, t + idx * 0.14 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + idx * 0.14 + 1.4);

      osc.connect(gain);
      gain.connect(panner);
      osc.start(t + idx * 0.14);
      osc.stop(t + idx * 0.14 + 1.45);
    });
  }
}

export const audioEngine = new CinematicAudioEngine();
