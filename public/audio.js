// Procedural Web Audio API sound effects (zero external audio files required).

export function createSoundEngine() {
  let ctx = null;
  let enabled = true;

  function ensureCtx() {
    if (!enabled) return null;
    if (!ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, { type = 'sine', gain = 0.08, delay = 0, endFreq = null } = {}) {
    const audio = ensureCtx();
    if (!audio) return;
    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const amp = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + 0.014);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.025);
  }

  function noiseBurst(duration, { gain = 0.045, delay = 0, cutoff = 900 } = {}) {
    const audio = ensureCtx();
    if (!audio) return;
    const sampleCount = Math.max(1, Math.floor(audio.sampleRate * duration));
    const buffer = audio.createBuffer(1, sampleCount, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.45));
    }
    const src = audio.createBufferSource();
    src.buffer = buffer;

    const filter = audio.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = cutoff;
    filter.Q.value = 1.6;

    const amp = audio.createGain();
    const now = audio.currentTime + delay;
    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(amp);
    amp.connect(audio.destination);
    src.start(now);
  }

  return {
    setEnabled(val) {
      enabled = Boolean(val);
    },
    isEnabled() {
      return enabled;
    },
    unlock() {
      ensureCtx();
    },
    sonarPing() {
      tone(780, 0.36, { type: 'sine', gain: 0.045, endFreq: 735 });
    },
    ballastLock() {
      // Subtle metallic latch + deep sub-thump right before the drop starts
      tone(190, 0.11, { type: 'triangle', gain: 0.065, endFreq: 112 });
      tone(110, 0.32, { type: 'sine', gain: 0.055, delay: 0.04, endFreq: 58 });
      noiseBurst(0.18, { gain: 0.032, delay: 0.12, cutoff: 620 });
    },
    tierCross(idx = 0) {
      // Ascending crisp sonar ping as the plaque breaks past each tier threshold
      const pitches = [350, 420, 510, 620, 740, 880];
      const f = pitches[Math.max(0, Math.min(pitches.length - 1, idx))];
      tone(f, 0.22, { type: 'sine', gain: 0.048, endFreq: f * 1.03 });
      tone(f * 2, 0.11, { type: 'triangle', gain: 0.018 });
    },
    bubblePop() {
      noiseBurst(0.24, { gain: 0.05, cutoff: 1200 });
    },
    tick() {
      tone(520, 0.045, { type: 'triangle', gain: 0.032 });
    },
    reject() {
      tone(220, 0.14, { type: 'triangle', gain: 0.065, endFreq: 132 });
    },
    timeout() {
      tone(300, 0.28, { type: 'sine', gain: 0.055, endFreq: 140 });
      tone(215, 0.36, { type: 'sine', gain: 0.05, delay: 0.15, endFreq: 108 });
    },
    reveal(tierId) {
      noiseBurst(0.22, { gain: 0.042, cutoff: 1050 });
      const chords = {
        plankton: [330, 392],
        too_clever: [349, 415, 466],
        schooler: [392, 494, 587],
        rare: [440, 554, 659],
        deep_cut: [392, 494, 587, 784],
        krillion: [392, 523, 659, 784, 1046],
      };
      const notes = chords[tierId] || chords.schooler;
      notes.forEach((n, idx) => {
        tone(n, tierId === 'krillion' ? 0.7 : 0.44, {
          type: idx === notes.length - 1 && tierId === 'krillion' ? 'triangle' : 'sine',
          gain: tierId === 'krillion' ? 0.065 : 0.052,
          delay: 0.04 + idx * 0.068,
        });
      });
    },
  };
}
