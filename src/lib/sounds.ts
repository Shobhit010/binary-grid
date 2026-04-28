const audioCtx = typeof window !== 'undefined' ? new (window.AudioContext || (window as any).webkitAudioContext)() : null;

function playTone(freq: number, type: OscillatorType, duration: number, volume: number) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

  gain.gain.setValueAtTime(volume, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

export const soundEffects = {
  click: () => playTone(300, 'sine', 0.1, 0.05),
  toggle: () => playTone(400, 'triangle', 0.15, 0.03),
  error: () => {
    playTone(150, 'square', 0.1, 0.02);
    setTimeout(() => playTone(120, 'square', 0.15, 0.02), 50);
  },
  success: () => {
    playTone(523.25, 'sine', 0.2, 0.1); // C5
    setTimeout(() => playTone(659.25, 'sine', 0.2, 0.1), 100); // E5
    setTimeout(() => playTone(783.99, 'sine', 0.3, 0.1), 200); // G5
  }
};
