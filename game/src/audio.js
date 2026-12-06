// Small WebAudio cues: scan pings, discovery chimes and depot confirmations. No audio files.
let context = null;
function ensureContext() {
  if (context === null) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (AudioCtor) context = new AudioCtor();
  }
  if (context && context.state === 'suspended') context.resume();
  return context;
}
function tone(freq, seconds, type, gainValue, delay) {
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + (delay || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(gainValue || 0.08, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds);
}
export function playScanPing() { tone(880, 0.12, 'sine', 0.05, 0); }
export function playDiscovery() { tone(660, 0.14, 'triangle', 0.09, 0); tone(990, 0.2, 'triangle', 0.09, 0.1); }
export function playSalvage() { tone(440, 0.12, 'square', 0.05, 0); tone(587, 0.16, 'square', 0.05, 0.09); }
export function playDepot() { tone(523, 0.14, 'sine', 0.08, 0); tone(784, 0.22, 'sine', 0.08, 0.12); }
export function playAlarm() { tone(196, 0.25, 'sawtooth', 0.06, 0); }
