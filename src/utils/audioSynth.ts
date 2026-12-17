// Web Audio API Synthesizer for Soothing Ambient Sounds and Breathing Cues

class SoundEngine {
  private ctx: AudioContext | null = null;
  private activeNodes: Map<string, { stop: () => void }> = new Map();

  private getContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  // Play a gentle warm cue chime for breathing transitions
  public playBreathingChime(frequency: number = 432, duration: number = 2.5) {
    try {
      const ctx = this.getContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);

      gain.gain.setValueAtTime(0.01, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Ignore audio autoplay restrictions gracefully
    }
  }

  // Start soundscape (rain, ocean, bowl, binaural)
  public startSoundscape(type: 'rain' | 'waves' | 'singing_bowl' | 'binaural', volume: number = 0.5) {
    this.stopSoundscape(type);
    try {
      const ctx = this.getContext();

      if (type === 'rain') {
        // Filtered pink/white noise for rain
        const bufferSize = ctx.sampleRate * 2;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }

        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1000, ctx.currentTime);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(volume * 0.15, ctx.currentTime);

        whiteNoise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        whiteNoise.start();
        this.activeNodes.set(type, {
          stop: () => {
            try { whiteNoise.stop(); } catch {}
          }
        });
      } else if (type === 'waves') {
        // Ocean swell: filtered noise modulated by slow LFO
        const bufferSize = ctx.sampleRate * 3;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer;
        noise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(400, ctx.currentTime);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.05, ctx.currentTime);

        // LFO to swell wave
        const lfo = ctx.createOscillator();
        lfo.frequency.setValueAtTime(0.12, ctx.currentTime); // ~8 sec ocean swell
        const lfoGain = ctx.createGain();
        lfoGain.gain.setValueAtTime(volume * 0.15, ctx.currentTime);

        lfo.connect(lfoGain);
        lfoGain.connect(gain.gain);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        noise.start();
        lfo.start();

        this.activeNodes.set(type, {
          stop: () => {
            try { noise.stop(); lfo.stop(); } catch {}
          }
        });
      } else if (type === 'singing_bowl') {
        // Warm 432Hz sine with harmonics
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();

        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(432, ctx.currentTime);
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(864, ctx.currentTime);

        gain.gain.setValueAtTime(volume * 0.12, ctx.currentTime);

        const gain2 = ctx.createGain();
        gain2.gain.setValueAtTime(volume * 0.03, ctx.currentTime);

        osc1.connect(gain);
        osc2.connect(gain2);

        gain.connect(ctx.destination);
        gain2.connect(ctx.destination);

        osc1.start();
        osc2.start();

        this.activeNodes.set(type, {
          stop: () => {
            try { osc1.stop(); osc2.stop(); } catch {}
          }
        });
      } else if (type === 'binaural') {
        // 136.1 Hz (Om frequency) with 10Hz Alpha beat
        const oscL = ctx.createOscillator();
        const oscR = ctx.createOscillator();
        const merger = ctx.createChannelMerger(2);
        const gain = ctx.createGain();

        oscL.type = 'sine';
        oscL.frequency.setValueAtTime(136.1, ctx.currentTime);

        oscR.type = 'sine';
        oscR.frequency.setValueAtTime(146.1, ctx.currentTime); // 10Hz alpha beat difference

        gain.gain.setValueAtTime(volume * 0.1, ctx.currentTime);

        oscL.connect(merger, 0, 0); // left channel
        oscR.connect(merger, 0, 1); // right channel

        merger.connect(gain);
        gain.connect(ctx.destination);

        oscL.start();
        oscR.start();

        this.activeNodes.set(type, {
          stop: () => {
            try { oscL.stop(); oscR.stop(); } catch {}
          }
        });
      }
    } catch {
      // Audio autoplay policy fallback
    }
  }

  public stopSoundscape(type: string) {
    const node = this.activeNodes.get(type);
    if (node) {
      node.stop();
      this.activeNodes.delete(type);
    }
  }

  public stopAll() {
    this.activeNodes.forEach(node => node.stop());
    this.activeNodes.clear();
  }
}

export const soundEngine = new SoundEngine();
