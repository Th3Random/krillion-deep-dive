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
    amp.gain.linearRampToValueAtTime(gain, now + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    setEnabled(val) {
      enabled = Boolean(val);
    },
    isEnabled() {
      return enabled;
    },
    sonarPing() {
      tone(780, 0.36, { type: 'sine', gain: 0.05, endFreq: 740 });
    },
    tick() {
      tone(520, 0.05, { type: 'triangle', gain: 0.035 });
    },
    reject() {
      tone(220, 0.14, { type: 'triangle', gain: 0.07, endFreq: 135 });
    },
    timeout() {
      tone(300, 0.28, { type: 'sine', gain: 0.06, endFreq: 140 });
      tone(220, 0.36, { type: 'sine', gain: 0.05, delay: 0.16, endFreq: 110 });
    },
    reveal(tierId) {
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
        tone(n, tierId === 'krillion' ? 0.65 : 0.42, {
          type: idx === notes.length - 1 && tierId === 'krillion' ? 'triangle' : 'sine',
          gain: tierId === 'krillion' ? 0.065 : 0.055,
          delay: idx * 0.065,
        });
      });
    },
  };
}
