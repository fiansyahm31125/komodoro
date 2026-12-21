export interface LofiStation {
  id: string;
  freq: string;
  name: string;
  bpm: number;
  chords: number[][];
  bass: number[];
  melodyPool: number[];
  filterHz: number;
  noiseGain: number;
}

export const LOFI_STATIONS: LofiStation[] = [
  {
    id: 'rainy-rhodes',
    freq: '88.5 FM',
    name: 'Rainy Rhodes',
    bpm: 72,
    chords: [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [164.81, 196.0, 246.94, 293.66], // Em7
      [146.83, 174.61, 220.0, 261.63], // Dm7
      [130.81, 164.81, 196.0, 246.94], // Cmaj7
    ],
    bass: [87.31, 82.41, 73.42, 65.41],
    melodyPool: [523.25, 587.33, 659.25, 783.99, 880.0],
    filterHz: 2300,
    noiseGain: 0.028,
  },
  {
    id: 'midnight-cafe',
    freq: '92.3 FM',
    name: 'Midnight Café',
    bpm: 68,
    chords: [
      [220.0, 261.63, 329.63, 392.0, 493.88], // Am9
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [146.83, 174.61, 220.0, 261.63, 329.63], // Dm9
      [164.81, 207.65, 246.94, 293.66], // E7
    ],
    bass: [110.0, 87.31, 73.42, 82.41],
    melodyPool: [440.0, 523.25, 587.33, 659.25, 783.99],
    filterHz: 2000,
    noiseGain: 0.022,
  },
  {
    id: 'tokyo-lofi',
    freq: '96.8 FM',
    name: 'Tokyo Lo-Fi',
    bpm: 78,
    chords: [
      [146.83, 185.0, 220.0, 277.18, 329.63], // Dmaj9
      [123.47, 146.83, 185.0, 220.0], // Bm7
      [196.0, 246.94, 293.66, 369.99], // Gmaj7
      [220.0, 277.18, 329.63, 392.0], // A7
    ],
    bass: [73.42, 61.74, 98.0, 110.0],
    melodyPool: [587.33, 659.25, 739.99, 880.0, 987.77],
    filterHz: 2700,
    noiseGain: 0.018,
  },
  {
    id: 'forest-study',
    freq: '101.4 FM',
    name: 'Forest Study',
    bpm: 64,
    chords: [
      [196.0, 246.94, 293.66, 369.99], // Gmaj7
      [164.81, 196.0, 246.94, 293.66, 369.99], // Em9
      [130.81, 164.81, 196.0, 246.94], // Cmaj7
      [146.83, 185.0, 220.0, 246.94], // D6
    ],
    bass: [98.0, 82.41, 65.41, 73.42],
    melodyPool: [392.0, 493.88, 587.33, 659.25, 783.99],
    filterHz: 1850,
    noiseGain: 0.032,
  },
  {
    id: 'sunset-balcony',
    freq: '103.2 FM',
    name: 'Sunset Balcony',
    bpm: 74,
    chords: [
      [233.08, 293.66, 349.23, 440.0], // Bbmaj7
      [196.0, 233.08, 293.66, 349.23], // Gm7
      [155.56, 196.0, 233.08, 293.66], // Ebmaj7
      [174.61, 220.0, 261.63, 349.23], // Fadd9
    ],
    bass: [116.54, 98.0, 77.78, 87.31],
    melodyPool: [466.16, 523.25, 587.33, 698.46, 783.99],
    filterHz: 2450,
    noiseGain: 0.02,
  },
  {
    id: 'neon-subway',
    freq: '104.7 FM',
    name: 'Neon Subway',
    bpm: 82,
    chords: [
      [130.81, 155.56, 196.0, 233.08, 293.66], // Cm9
      [207.65, 261.63, 311.13, 392.0], // Abmaj7
      [174.61, 207.65, 261.63, 311.13], // Fm7
      [196.0, 233.08, 293.66, 349.23], // Gm7
    ],
    bass: [65.41, 103.83, 87.31, 98.0],
    melodyPool: [523.25, 587.33, 622.25, 783.99, 932.33],
    filterHz: 2850,
    noiseGain: 0.016,
  },
  {
    id: 'quiet-library',
    freq: '105.9 FM',
    name: 'Quiet Library',
    bpm: 62,
    chords: [
      [207.65, 261.63, 311.13, 392.0], // Abmaj7
      [174.61, 207.65, 261.63, 311.13], // Fm7
      [138.59, 174.61, 207.65, 261.63], // Dbmaj7
      [155.56, 196.0, 233.08, 293.66], // Eb6/9
    ],
    bass: [103.83, 87.31, 69.3, 77.78],
    melodyPool: [415.3, 466.16, 523.25, 622.25, 698.46],
    filterHz: 1750,
    noiseGain: 0.03,
  },
  {
    id: 'warm-vinyl',
    freq: '106.5 FM',
    name: 'Warm Vinyl',
    bpm: 70,
    chords: [
      [164.81, 196.0, 246.94, 293.66, 369.99], // Em9
      [220.0, 261.63, 329.63, 392.0], // Am7
      [146.83, 174.61, 220.0, 261.63], // Dm7
      [196.0, 246.94, 293.66, 369.99], // Gmaj7
    ],
    bass: [82.41, 110.0, 73.42, 98.0],
    melodyPool: [493.88, 523.25, 587.33, 659.25, 783.99],
    filterHz: 2100,
    noiseGain: 0.036,
  },
  {
    id: 'coastal-breeze',
    freq: '107.1 FM',
    name: 'Coastal Breeze',
    bpm: 76,
    chords: [
      [130.81, 164.81, 196.0, 246.94, 293.66], // Cmaj9
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [164.81, 196.0, 246.94, 293.66], // Em7
      [146.83, 174.61, 220.0, 261.63], // Dm7
    ],
    bass: [65.41, 87.31, 82.41, 73.42],
    melodyPool: [523.25, 587.33, 659.25, 783.99, 987.77],
    filterHz: 2550,
    noiseGain: 0.025,
  },
  {
    id: 'starlight-attic',
    freq: '108.0 FM',
    name: 'Starlight Attic',
    bpm: 66,
    chords: [
      [185.0, 220.0, 277.18, 329.63], // F#m7
      [146.83, 185.0, 220.0, 277.18], // Dmaj7
      [123.47, 146.83, 185.0, 220.0], // Bm7
      [164.81, 207.65, 246.94, 329.63], // Eadd9
    ],
    bass: [92.5, 73.42, 61.74, 82.41],
    melodyPool: [440.0, 493.88, 554.37, 659.25, 739.99],
    filterHz: 1950,
    noiseGain: 0.029,
  },
];

export interface LofiRadioSnapshot {
  isPlaying: boolean;
  stationIndex: number;
  station: LofiStation;
  volume: number;
  muted: boolean;
}

type Listener = (snapshot: LofiRadioSnapshot) => void;

const STORAGE_VOLUME_KEY = 'komodoro-lofi-volume';

function readInitialVolume(): number {
  if (typeof window === 'undefined') return 0.55;
  try {
    const raw = window.localStorage.getItem(STORAGE_VOLUME_KEY);
    if (raw === null) return 0.55;
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) {
      return Math.max(0, Math.min(1, parsed));
    }
  } catch {
    // ignore storage errors
  }
  return 0.55;
}

class LofiRadioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private masterFilter: BiquadFilterNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private noiseGainNode: GainNode | null = null;
  private schedulerId: number | null = null;

  private isPlaying = false;
  private stationIndex = 0;
  private volume = readInitialVolume();
  private muted = false;

  private nextStepTime = 0;
  private stepIndex = 0;
  private listeners = new Set<Listener>();

  getSnapshot(): LofiRadioSnapshot {
    return {
      isPlaying: this.isPlaying,
      stationIndex: this.stationIndex,
      station: LOFI_STATIONS[this.stationIndex],
      volume: this.volume,
      muted: this.muted,
    };
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  private ensureAudioGraph(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterFilter = this.ctx.createBiquadFilter();
      this.masterFilter.type = 'lowpass';
      this.masterFilter.frequency.value = LOFI_STATIONS[this.stationIndex].filterHz;
      this.masterFilter.Q.value = 0.7;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;

      this.masterFilter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  private startVinylNoise(ctx: AudioContext): void {
    this.stopVinylNoise();
    if (!this.masterFilter) return;

    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    // Warm brown/pink-ish noise + subtle vinyl crackle pops
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.03 * white) / 1.03;
      const crackle = Math.random() < 0.00045 ? (Math.random() * 2 - 1) * 0.45 : 0;
      data[i] = lastOut * 1.8 + crackle;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 1100;
    bandpass.Q.value = 0.6;

    const gain = ctx.createGain();
    gain.gain.value = LOFI_STATIONS[this.stationIndex].noiseGain;

    src.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(this.masterFilter);
    src.start();

    this.noiseSource = src;
    this.noiseGainNode = gain;
  }

  private stopVinylNoise(): void {
    if (this.noiseSource) {
      try {
        this.noiseSource.stop();
        this.noiseSource.disconnect();
      } catch {
        // ignore already stopped
      }
      this.noiseSource = null;
    }
    if (this.noiseGainNode) {
      this.noiseGainNode.disconnect();
      this.noiseGainNode = null;
    }
  }

  private applyStationAudioParams(): void {
    if (!this.ctx) return;
    const station = LOFI_STATIONS[this.stationIndex];
    const now = this.ctx.currentTime;
    if (this.masterFilter) {
      this.masterFilter.frequency.setTargetAtTime(station.filterHz, now, 0.15);
    }
    if (this.noiseGainNode) {
      this.noiseGainNode.gain.setTargetAtTime(station.noiseGain, now, 0.15);
    }
  }

  private applyVolume(): void {
    if (!this.ctx || !this.masterGain) return;
    const target = this.isPlaying && !this.muted ? this.volume : 0;
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.06);
  }

  private scheduleStep(time: number, step: number): void {
    if (!this.ctx || !this.masterFilter) return;
    const station = LOFI_STATIONS[this.stationIndex];
    const stepInBar = step % 16;
    const chordIdx = Math.floor(step / 16) % station.chords.length;
    const stepDuration = 60 / station.bpm / 4; // 16th note

    // 1. Warm Rhodes chord on beat 1 (and soft ghost strum on step 10)
    if (stepInBar === 0 || stepInBar === 10) {
      const chord = station.chords[chordIdx];
      const dur = stepInBar === 0 ? stepDuration * 11 : stepDuration * 5.5;
      const peak = stepInBar === 0 ? 0.075 : 0.04;
      chord.forEach((freq, idx) => {
        if (!this.ctx || !this.masterFilter) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const noteStart = time + idx * 0.018;
        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        // Slight lo-fi tape detune
        osc.frequency.setValueAtTime(freq * (1 + (Math.random() - 0.5) * 0.004), noteStart);
        gain.gain.setValueAtTime(0.0001, noteStart);
        gain.gain.linearRampToValueAtTime(peak, noteStart + 0.035);
        gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + dur);
        osc.connect(gain);
        gain.connect(this.masterFilter);
        osc.start(noteStart);
        osc.stop(noteStart + dur + 0.05);
      });
    }

    // 2. Soft sub bass on steps 0, 6, 12
    if (stepInBar === 0 || stepInBar === 6 || stepInBar === 12) {
      const bassFreq = station.bass[chordIdx];
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const dur = stepDuration * (stepInBar === 0 ? 5.5 : 3.5);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(bassFreq, time);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(stepInBar === 0 ? 0.16 : 0.1, time + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      osc.connect(gain);
      gain.connect(this.masterFilter);
      osc.start(time);
      osc.stop(time + dur + 0.04);
    }

    // 3. Gentle lofi kick on steps 0 and 10 (with slight swing)
    if (stepInBar === 0 || stepInBar === 10) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(115, time);
      osc.frequency.exponentialRampToValueAtTime(42, time + 0.11);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.18, time + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.22);
      osc.connect(gain);
      gain.connect(this.masterFilter);
      osc.start(time);
      osc.stop(time + 0.24);
    }

    // 4. Soft brushed snare on steps 4 and 12
    if (stepInBar === 4 || stepInBar === 12) {
      const len = Math.floor(this.ctx.sampleRate * 0.12);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.28));
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buf;

      const hp = this.ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = 1600;
      hp.Q.value = 0.8;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.075, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);

      noise.connect(hp);
      hp.connect(gain);
      gain.connect(this.masterFilter);
      noise.start(time);
    }

    // 5. Delicate closed hi-hat on off-beats
    if (stepInBar % 2 === 0) {
      const len = Math.floor(this.ctx.sampleRate * 0.035);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buf;

      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 5000;

      const gain = this.ctx.createGain();
      const accent = stepInBar % 4 === 2 ? 0.028 : 0.015;
      gain.gain.setValueAtTime(accent, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.03);

      noise.connect(hp);
      hp.connect(gain);
      gain.connect(this.masterFilter);
      noise.start(time);
    }

    // 6. Occasional mellow melody pluck
    if ((stepInBar === 2 || stepInBar === 7 || stepInBar === 14) && Math.random() < 0.65) {
      const note =
        station.melodyPool[Math.floor(Math.random() * station.melodyPool.length)];
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const dur = stepDuration * 3.2;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note, time);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.038, time + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      osc.connect(gain);
      gain.connect(this.masterFilter);
      osc.start(time);
      osc.stop(time + dur + 0.04);
    }
  }

  private tickScheduler = (): void => {
    if (!this.isPlaying || !this.ctx) return;
    const station = LOFI_STATIONS[this.stationIndex];
    const stepDuration = 60 / station.bpm / 4;
    const lookahead = 0.16;

    while (this.nextStepTime < this.ctx.currentTime + lookahead) {
      // Subtle humanize swing on odd 16th notes
      const swingOffset = this.stepIndex % 2 === 1 ? stepDuration * 0.12 : 0;
      this.scheduleStep(this.nextStepTime + swingOffset, this.stepIndex);
      this.nextStepTime += stepDuration;
      this.stepIndex = (this.stepIndex + 1) % 64;
    }
  };

  play(): void {
    const ctx = this.ensureAudioGraph();
    if (!ctx) return;
    if (this.isPlaying) return;

    this.isPlaying = true;
    this.nextStepTime = ctx.currentTime + 0.04;
    this.applyStationAudioParams();
    this.applyVolume();
    this.startVinylNoise(ctx);

    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
    }
    this.schedulerId = window.setInterval(this.tickScheduler, 50);
    this.emit();
  }

  pause(): void {
    if (!this.isPlaying) return;
    this.isPlaying = false;
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    this.stopVinylNoise();
    this.applyVolume();
    this.emit();
  }

  toggle(): void {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  nextStation(): void {
    this.stationIndex = (this.stationIndex + 1) % LOFI_STATIONS.length;
    this.stepIndex = 0;
    this.applyStationAudioParams();
    if (this.isPlaying && this.ctx) {
      this.nextStepTime = this.ctx.currentTime + 0.05;
    }
    this.emit();
  }

  prevStation(): void {
    this.stationIndex =
      (this.stationIndex - 1 + LOFI_STATIONS.length) % LOFI_STATIONS.length;
    this.stepIndex = 0;
    this.applyStationAudioParams();
    if (this.isPlaying && this.ctx) {
      this.nextStepTime = this.ctx.currentTime + 0.05;
    }
    this.emit();
  }

  setVolume(nextVolume: number): void {
    const clamped = Math.max(0, Math.min(1, Number.isFinite(nextVolume) ? nextVolume : this.volume));
    this.volume = clamped;
    this.muted = clamped === 0;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_VOLUME_KEY, String(clamped));
      } catch {
        // ignore storage errors
      }
    }
    this.applyVolume();
    this.emit();
  }

  toggleMute(): void {
    if (this.muted || this.volume === 0) {
      this.muted = false;
      if (this.volume === 0) {
        this.volume = 0.55;
      }
    } else {
      this.muted = true;
    }
    this.applyVolume();
    this.emit();
  }
}

export const lofiRadio = new LofiRadioEngine();
