import { load, save } from './browser';

/** Game sounds, made on the spot from beeps, so there are no audio files to download. */

type Note = [pitch: number, start: number, length: number];
interface Tune { wave: OscillatorType; volume: number; notes: Note[]; slideTo?: number }

const SOUNDS = {
  jump: { wave: 'square', volume: 0.05, notes: [[330, 0, 0.12]], slideTo: 660 },
  duck: { wave: 'square', volume: 0.04, notes: [[300, 0, 0.09]], slideTo: 180 },
  sparkle: {
    wave: 'triangle', volume: 0.16,
    notes: [[1047, 0, 0.12], [1319, 0.06, 0.12], [1568, 0.12, 0.12], [2093, 0.18, 0.14], [2637, 0.25, 0.16], [3136, 0.33, 0.4]],
  },
  lose: { wave: 'sawtooth', volume: 0.09, notes: [[196, 0, 0.22], [185, 0.28, 0.22], [147, 0.56, 0.7]] },
  pick: { wave: 'triangle', volume: 0.14, notes: [[660, 0, 0.07]] },
  match: { wave: 'triangle', volume: 0.16, notes: [[784, 0, 0.09], [1175, 0.08, 0.2]] },
  wrong: { wave: 'square', volume: 0.05, notes: [[165, 0, 0.1], [131, 0.11, 0.16]] },
  tick: { wave: 'square', volume: 0.03, notes: [[988, 0, 0.04]] },
  shuffle: { wave: 'triangle', volume: 0.12, notes: [[440, 0, 0.05], [554, 0.06, 0.05], [440, 0.12, 0.05], [659, 0.18, 0.08]] },
  plop: { wave: 'sine', volume: 0.2, notes: [[520, 0, 0.12]], slideTo: 220 },
  ding: { wave: 'sine', volume: 0.22, notes: [[1568, 0, 0.7], [2349, 0, 0.5]] },
  send: { wave: 'square', volume: 0.05, notes: [[392, 0, 0.12], [392, 0.18, 0.12], [523, 0.36, 0.3]] },
  win: {
    wave: 'square', volume: 0.06,
    notes: [[523, 0, 0.12], [659, 0.12, 0.12], [784, 0.24, 0.12], [1047, 0.36, 0.2], [784, 0.56, 0.1], [1047, 0.66, 0.5]],
  },
} satisfies Record<string, Tune>;

const MUTE_KEY = 'games-muted';
let audio: AudioContext | null = null;

export const isMuted = () => load(MUTE_KEY) === 'yes';
export const setMuted = (muted: boolean) => save(MUTE_KEY, muted ? 'yes' : 'no');

/** Browsers only allow sound after a tap or key press, so the first call must come from one. */
export function play(name: keyof typeof SOUNDS) {
  if (isMuted()) return;
  try {
    audio ??= new AudioContext();
    if (audio.state !== 'running') void audio.resume();
    const { wave, volume, notes, slideTo }: Tune = SOUNDS[name];
    for (const [pitch, start, length] of notes) {
      const from = audio.currentTime + start;
      const tone = audio.createOscillator();
      const loudness = audio.createGain();
      tone.type = wave;
      tone.frequency.setValueAtTime(pitch, from);
      if (slideTo) tone.frequency.exponentialRampToValueAtTime(slideTo, from + length);
      loudness.gain.setValueAtTime(volume, from);
      loudness.gain.exponentialRampToValueAtTime(0.0001, from + length);
      tone.connect(loudness).connect(audio.destination);
      tone.start(from);
      tone.stop(from + length);
    }
  } catch {
    // No sound on this device. The games work without it.
  }
}
