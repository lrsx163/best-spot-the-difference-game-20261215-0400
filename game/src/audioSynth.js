// WebAudio synth: chimes, buzzes and fanfares with no audio files.

export function createAudioSynth() {
  let context = null;
  let muted = false;

  function ensureContext() {
    if (!context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) context = new AudioCtor();
    }
    if (context && context.state === "suspended") context.resume();
    return context;
  }

  function tone(frequency, startIn, length, type, volume) {
    const ctx = ensureContext();
    if (!ctx || muted) return;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = ctx.currentTime + startIn;
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + length);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + length + 0.02);
  }

  return {
    unlock() { ensureContext(); },
    toggleMuted() { muted = !muted; return muted; },
    isMuted() { return muted; },
    foundChime(streak) {
      const base = 660 + Math.min(streak, 8) * 55;
      tone(base, 0, 0.16, "sine", 0.22);
      tone(base * 1.5, 0.07, 0.2, "sine", 0.2);
    },
    wrongBuzz() { tone(160, 0, 0.22, "sawtooth", 0.12); tone(120, 0.05, 0.22, "sawtooth", 0.1); },
    hintPulse() { tone(990, 0, 0.12, "triangle", 0.16); tone(1320, 0.12, 0.14, "triangle", 0.14); },
    levelFanfare() {
      [523, 659, 784, 1046].forEach((note, i) => tone(note, i * 0.11, 0.28, "triangle", 0.22));
    },
    gameOverTone() { tone(392, 0, 0.3, "triangle", 0.18); tone(311, 0.22, 0.42, "triangle", 0.18); },
    tick() { tone(880, 0, 0.05, "square", 0.05); },
  };
}
