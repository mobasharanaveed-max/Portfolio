export type SfxKind = 'press' | 'open' | 'close' | 'confirm' | 'error';

let sharedAudioCtx: AudioContext | null = null;
let sharedNoiseBuffer: AudioBuffer | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioCtx) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }

  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {
      // Ignore autoplay restrictions before first gesture completes
    });
  }

  return sharedAudioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (sharedNoiseBuffer && sharedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return sharedNoiseBuffer;
  }

  const length = Math.floor(ctx.sampleRate * 0.06);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < length; i += 1) {
    // Exponentially decaying soft felt/wood texture burst
    const env = Math.pow(1 - i / length, 2.2);
    data[i] = (Math.random() * 2 - 1) * env;
  }

  sharedNoiseBuffer = buffer;
  return buffer;
}

function playFeltTap(ctx: AudioContext, startTime: number, pitchScale = 1, volume = 0.14) {
  // Subtle low-passed felt brush transient
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1150 * pitchScale, startTime);
  filter.Q.setValueAtTime(1.4, startTime);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.0001, startTime);
  noiseGain.gain.linearRampToValueAtTime(volume * 0.55, startTime + 0.004);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.032);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);

  noise.start(startTime);
  noise.stop(startTime + 0.04);

  // Warm wooden button body "thock"
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(310 * pitchScale, startTime);
  osc.frequency.exponentialRampToValueAtTime(125 * pitchScale, startTime + 0.055);

  oscGain.gain.setValueAtTime(0.0001, startTime);
  oscGain.gain.linearRampToValueAtTime(volume, startTime + 0.004);
  oscGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.062);

  osc.connect(oscGain);
  oscGain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + 0.07);
}

function playTone(
  ctx: AudioContext,
  startTime: number,
  fromFreq: number,
  toFreq: number,
  duration: number,
  volume: number,
  type: OscillatorType = 'sine',
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(fromFreq, startTime);
  if (toFreq !== fromFreq) {
    osc.frequency.exponentialRampToValueAtTime(toFreq, startTime + duration);
  }

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + 0.007);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.015);
}

/**
 * Plays subtle, handcrafted tactile foley sounds matched to the wool/wood studio aesthetic.
 */
export function playSfx(kind: SfxKind = 'press'): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Slight organic pitch variation so repeated clicks feel handmade rather than robotic
    const jitter = 0.97 + Math.random() * 0.06;

    switch (kind) {
      case 'press': {
        playFeltTap(ctx, now, 1.0 * jitter, 0.14);
        break;
      }

      case 'open': {
        // Tactile wooden latch click + warm rising wooden marimba pop
        playFeltTap(ctx, now, 1.08 * jitter, 0.11);
        playTone(ctx, now + 0.025, 392 * jitter, 523.25 * jitter, 0.095, 0.085, 'triangle');
        break;
      }

      case 'close': {
        // Soft downward wooden settle
        playFeltTap(ctx, now, 0.85 * jitter, 0.1);
        playTone(ctx, now + 0.012, 300 * jitter, 195 * jitter, 0.075, 0.065, 'sine');
        break;
      }

      case 'confirm': {
        // Warm two-note handcrafted studio chime (G4 -> D5)
        playFeltTap(ctx, now, 1.05 * jitter, 0.09);
        playTone(ctx, now + 0.015, 392, 392, 0.11, 0.085, 'triangle');
        playTone(ctx, now + 0.085, 587.33, 587.33, 0.17, 0.09, 'sine');
        break;
      }

      case 'error': {
        // Soft muted double wooden knock
        playTone(ctx, now, 195, 160, 0.08, 0.1, 'triangle');
        playTone(ctx, now + 0.095, 165, 130, 0.095, 0.095, 'triangle');
        break;
      }
    }
  } catch {
    // Gracefully ignore any Web Audio playback issues
  }
}
