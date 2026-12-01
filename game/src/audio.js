// Sunpetal Garden — tiny WebAudio synth: no audio files, every sound is
// generated. M toggles mute; sounds stay quiet until the first interaction.
let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function ensure() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
  } catch { ctx = null; }
  return ctx;
}

function tone(freq, dur, type, vol, when = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.12); },
  till() { tone(180, 0.12, 'square', 0.08); tone(120, 0.14, 'square', 0.07, 0.05); },
  plant() { tone(520, 0.1, 'sine', 0.14); tone(780, 0.14, 'sine', 0.12, 0.07); },
  water() { tone(300, 0.18, 'sine', 0.1); tone(240, 0.2, 'sine', 0.08, 0.06); },
  harvest() { tone(880, 0.12, 'triangle', 0.14); tone(1174, 0.16, 'triangle', 0.14, 0.08); tone(1568, 0.2, 'triangle', 0.1, 0.16); },
  buy() { tone(740, 0.09, 'triangle', 0.12); tone(988, 0.12, 'triangle', 0.1, 0.06); },
  error() { tone(160, 0.16, 'sawtooth', 0.06); },
  night() { tone(392, 0.25, 'sine', 0.1); tone(523, 0.25, 'sine', 0.1, 0.18); tone(659, 0.35, 'sine', 0.1, 0.36); },
  goal() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.13, i * 0.12)); },
};
