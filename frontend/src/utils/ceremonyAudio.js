let audioCtx = null;

function ensureAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function unlockCeremonyAudio() {
  const ctx = ensureAudioContext();
  return Boolean(ctx);
}

export function playCountdownTone(step) {
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const playNote = () => {
    const now = ctx.currentTime;
    const freqMap = { 3: 440, 2: 493.88, 1: 523.25 };
    const freq = freqMap[step] || 440;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.34);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  };

  if (ctx.state === 'suspended') {
    ctx.resume().then(playNote).catch(() => {});
  } else {
    playNote();
  }
}

/**
 * Plays a warm, dignified ceremonial chime & harp arpeggio
 * when the official banner reveals after Chief Guest confirmation.
 */
export function playCelebrationSound() {
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const triggerChime = () => {
    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.65, now);

    const warmthFilter = ctx.createBiquadFilter();
    warmthFilter.type = 'lowpass';
    warmthFilter.frequency.setValueAtTime(2800, now);

    warmthFilter.connect(masterGain);
    masterGain.connect(ctx.destination);

    // Ascending warm C-major celebratory harp / bell chime
    const notes = [
      { freq: 261.63, delay: 0.0, duration: 2.0, vol: 0.14 }, // C4
      { freq: 329.63, delay: 0.11, duration: 2.0, vol: 0.13 }, // E4
      { freq: 392.0, delay: 0.22, duration: 2.1, vol: 0.13 }, // G4
      { freq: 523.25, delay: 0.34, duration: 2.3, vol: 0.15 }, // C5
      { freq: 659.25, delay: 0.48, duration: 2.4, vol: 0.12 }, // E5
      { freq: 783.99, delay: 0.62, duration: 2.5, vol: 0.11 }, // G5
      { freq: 1046.5, delay: 0.78, duration: 2.7, vol: 0.08 }, // C6 soft bell shimmer
    ];

    notes.forEach(({ freq, delay, duration, vol }) => {
      const start = now + delay;

      // Pure warm fundamental
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(vol, start + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0005, start + duration);

      osc.connect(gain);
      gain.connect(warmthFilter);
      osc.start(start);
      osc.stop(start + duration + 0.05);

      // Gentle soft octave shimmer
      const harmonic = ctx.createOscillator();
      const harmGain = ctx.createGain();
      harmonic.type = 'sine';
      harmonic.frequency.setValueAtTime(freq * 2, start);

      harmGain.gain.setValueAtTime(0.0001, start);
      harmGain.gain.linearRampToValueAtTime(vol * 0.18, start + 0.025);
      harmGain.gain.exponentialRampToValueAtTime(0.0004, start + duration * 0.65);

      harmonic.connect(harmGain);
      harmGain.connect(warmthFilter);
      harmonic.start(start);
      harmonic.stop(start + duration * 0.7);
    });
  };

  if (ctx.state === 'suspended') {
    ctx.resume().then(triggerChime).catch(() => {});
  } else {
    triggerChime();
  }
}

export function playLampIgniteSound() {
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const trigger = () => {
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const start = now + idx * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.09, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0005, start + 1.2);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1.25);
    });
  };

  if (ctx.state === 'suspended') {
    ctx.resume().then(trigger).catch(() => {});
  } else {
    trigger();
  }
}

export const playApplauseSound = playCelebrationSound;
export const playCeremonyFanfare = playCelebrationSound;
