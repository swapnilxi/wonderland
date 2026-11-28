import { film } from './media';
import { useGame } from './state';

let context: AudioContext | undefined;
let master: GainNode | undefined;
let score: GainNode | undefined;
let noise: AudioBuffer | undefined;
let scheduleId = 0;
let request = 0;
let enabled = false;
let nextBeat = 0;
let beat = 0;

const melody = [72, 76, 79, 76, 77, 81, 79, null, 74, 77, 81, 79, 76, 74, 72, null];
const fanfare = [72, 76, 79, 84, 82, 81, 79, null, 77, 81, 84, 88, 86, 84, 79, null];
const filmMelody=[67,72,76,79,null,76,72,74,77,81,84,81,79,76,72,null];
const bassline = [48, 53, 50, 55];
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

export function audioVolume(value: number) {
  if (context && master && enabled) master.gain.setTargetAtTime(value * .48, context.currentTime, .12);
}

export async function enableAudio(volume: number) {
  if (enabled) return true;
  const currentRequest = ++request;
  try {
    if (!context) {
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0;
      score = context.createGain();
      score.connect(master);
      const limiter = context.createDynamicsCompressor();
      limiter.threshold.value = -13;
      limiter.ratio.value = 7;
      master.connect(limiter).connect(context.destination);
      noise = context.createBuffer(1, Math.ceil(context.sampleRate * .22), context.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    await context.resume();
    if (request !== currentRequest) return false;
    enabled = true;
    audioVolume(volume);
    useGame.setState({ audioOn: true });
    nextBeat = context.currentTime + .06;
    if (!scheduleId) scheduleId = window.setInterval(schedule, 55);
    return true;
  } catch {
    return false;
  }
}

export function disableAudio() {
  request++;
  enabled = false;
  window.clearInterval(scheduleId);
  scheduleId = 0;
  if (master && context) master.gain.setTargetAtTime(0, context.currentTime, .08);
  useGame.setState({ audioOn: false });
}

function tone(freq: number, length: number, type: OscillatorType, volume: number, at: number, target: GainNode, end = freq) {
  if (!context) return;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(freq, at);
  if (freq !== end) oscillator.frequency.exponentialRampToValueAtTime(end, at + length * .9);
  gain.gain.setValueAtTime(.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + .024);
  gain.gain.exponentialRampToValueAtTime(.0001, at + length);
  oscillator.connect(gain).connect(target);
  oscillator.start(at);
  oscillator.stop(at + length + .01);
}

function percussion(at: number, volume: number, cutoff: number, target: GainNode) {
  if (!context || !noise) return;
  const source = context.createBufferSource();
  source.buffer = noise;
  const filter = context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = cutoff;
  const gain = context.createGain();
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(.0001, at + .17);
  source.connect(filter).connect(gain).connect(target);
  source.start(at);
}

function schedule() {
  if (!enabled || !context || !score || document.hidden) return;
  const state = useGame.getState();
  const celebration = !!state.show && performance.now() >= state.show.reveal && !state.show.restore;
  const giftDance=state.giftShow?.kind==='animals'&&performance.now()-state.giftShow.started<11000;
  const festival = celebration || !!state.surprise || giftDance || state.joined || !!state.ride;
  const filmScore=state.watching&&!film.element&&film.playing&&!film.muted;
  const tempo=filmScore?.43:festival?.285:.38;
  const notes=filmScore?filmMelody:festival?fanfare:melody;
  const now = context.currentTime;
  score.gain.setTargetAtTime(celebration?1:filmScore?film.volume*.91:state.watching?.23 : state.chairs ? .69 : 1, now, .55);
  if (nextBeat < now) nextBeat = now + .035;
  while (nextBeat < now + .13) {
    const note = notes[beat % notes.length];
    const root = bassline[Math.floor(beat / 4) % bassline.length];
    if (note) {
      tone(hz(note), tempo * .86, 'triangle', .107, nextBeat, score);
      tone(hz(note + 12), .14, 'sine', .038, nextBeat, score);
    }
    if (beat % 2 === 0) {
      tone(hz(root + (beat % 4 ? 12 : 0)), .31, 'sine', festival ? .17 : .115, nextBeat, score);
      tone(95, .13, 'sine', .095, nextBeat, score, 45);
    }
    if (beat % 4 === 2 || festival && beat % 2) percussion(nextBeat, .25, festival ? 1450 : 1030, score);
    beat++;
    nextBeat += tempo;
  }
}

type Sound = 'discover' | 'horn' | 'celebrate' | 'animal' | 'penguin' | 'toast' | 'ride' | 'firework';

export function chime(kind: Sound = 'discover') {
  if (!enabled || !context || !master) return;
  const now = context.currentTime + .005;
  if (kind === 'horn') {
    // Playful Noddy-style two-tone toy car "parp-parp!" horn
    tone(622, .11, 'triangle', .22, now, master, 698);
    tone(932, .11, 'sine', .11, now, master, 1046);
    tone(311, .11, 'sawtooth', .055, now, master, 349);
    tone(698, .18, 'triangle', .24, now + .145, master, 784);
    tone(1046, .18, 'sine', .12, now + .145, master, 1175);
    tone(349, .18, 'sawtooth', .06, now + .145, master, 392);
  } else if (kind === 'penguin' || kind === 'animal') {
    tone(kind === 'penguin' ? 575 : 420, .18, 'triangle', .18, now, master, 810);
    tone(820, .18, 'sine', .15, now + .13, master, 605);
  } else if (kind === 'firework') {
    tone(99, .27, 'sine', .14, now, master, 42);
    percussion(now, .2, 480, master);
  } else if (kind === 'toast') {
    tone(1420, .38, 'sine', .12, now, master);
    tone(1960, .28, 'sine', .08, now + .09, master);
  } else {
    const notes = kind === 'celebrate' ? [72, 76, 79, 84] : kind === 'ride' ? [77, 81, 84] : [76, 79, 84];
    notes.forEach((note, i) => tone(hz(note), .41, 'sine', .17, now + i * .093, master));
  }
}
