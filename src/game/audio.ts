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
let paradeArrangement = '';

// Happy Birthday to You in C major: [midi | null, beats, bassMidi]
const happyBirthday: readonly [number | null, number, number][] = [
  // "Hap-py Birth-day to you"
  [67, .5, 48], [67, .5, 48], [69, 1, 48], [67, 1, 48], [72, 1, 55], [71, 2, 55],
  // "Hap-py Birth-day to you"
  [67, .5, 55], [67, .5, 55], [69, 1, 55], [67, 1, 55], [74, 1, 48], [72, 2, 48],
  // "Hap-py Birth-day dear Bhav-na"
  [67, .5, 48], [67, .5, 48], [79, 1, 48], [76, 1, 53], [72, 1, 53], [71, 1, 53], [69, 1.5, 53], [null, .5, 53],
  // "Hap-py Birth-day to you!"
  [77, .5, 55], [77, .5, 55], [76, 1, 55], [72, 1, 48], [74, 1, 55], [72, 2, 48], [null, 1, 48],
];
const jingleSparkles = [84, 88, 91, 96];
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
  const arrangement=(state.paradeView||state.joined)?state.paradeSession+':'+(state.paradeAct===7?'finale':'march'):'';
  if(arrangement!==paradeArrangement){paradeArrangement=arrangement;beat=0;nextBeat=context.currentTime+.035;}
  const skyShow = !!state.show;
  const celebration = skyShow && performance.now() >= state.show!.reveal && !state.show!.restore;
  const giftDance=state.giftShow?.kind==='animals'&&performance.now()-state.giftShow.started<11000;
  const festival = skyShow || celebration || !!state.surprise || giftDance || state.joined || !!state.ride;
  const beatLen = (state.paradeView||state.joined) ? .24 : skyShow ? .34 : festival ? .37 : .42;
  const now = context.currentTime;
  score.gain.setTargetAtTime(state.paradeView&&state.paradePaused?0:state.watching && film.playing ? .10 : state.chairs ? .69 : 1, now, .55);
  if (nextBeat < now) nextBeat = now + .035;
  while (nextBeat < now + .14) {
    const march=[72,76,79,84,83,79,77,74,72,74,76,79,81,79,76,74];
    const [note, beats, root] = (state.paradeView||state.joined)&&state.paradeAct<7 ? [march[beat%march.length],1,beat%16<8?48:55] : happyBirthday[beat % happyBirthday.length];
    if(state.paradeView||state.joined){
      percussion(nextBeat,.13,beat%2?1800:650,score);
      tone(hz(root),.18,'triangle',.065,nextBeat,score);
    }
    const dur = beatLen * beats;
    if (note) {
      tone(hz(note), dur * .88, 'triangle', skyShow ? .12 : .105, nextBeat, score);
      tone(hz(note + 12), Math.min(.18, dur * .6), 'sine', skyShow ? .055 : .036, nextBeat, score);
      if (skyShow) {
        // Festive glockenspiel jingle shimmer on sky firework mode
        tone(hz(note + 24), .13, 'sine', .032, nextBeat + .02, score);
      }
    }
    if (skyShow && (beats >= 1.5 || note === null)) {
      // Celebratory bell jingle arpeggio flourish during holds/rests in sky firework mode
      jingleSparkles.forEach((sparkle, i) => {
        tone(hz(sparkle), .18, 'sine', .034, nextBeat + i * .075, score);
      });
      percussion(nextBeat, .14, 3400, score);
    }
    if (beat % 2 === 0) {
      tone(hz(root + (beat % 4 ? 12 : 0)), Math.min(.34, dur), 'sine', festival ? .16 : .115, nextBeat, score);
      tone(95, .13, 'sine', .095, nextBeat, score, 45);
    }
    if (beat % 4 === 2 || festival && beat % 2) percussion(nextBeat, skyShow ? .22 : .18, skyShow ? 2400 : festival ? 1450 : 1030, score);
    beat++;
    nextBeat += dur;
  }
}

type Sound = 'discover' | 'horn' | 'celebrate' | 'animal' | 'penguin' | 'toast' | 'ride' | 'firework';

export function chime(kind: Sound = 'discover') {
  if (!enabled || !context || !master) return;
  const now = context.currentTime + .005;
  if (kind === 'horn') {
    // Loud, cheerful Noddy-style two-tone toy car "PARP-PARP!" bulb horn
    if (score) {
      score.gain.setTargetAtTime(.32, now, .02);
      score.gain.setTargetAtTime(1, now + .46, .22);
    }
    tone(622, .13, 'triangle', .42, now, master, 710);
    tone(932, .13, 'sine', .22, now, master, 1065);
    tone(311, .13, 'sawtooth', .16, now, master, 355);
    tone(1244, .11, 'square', .08, now, master, 1396);
    tone(698, .22, 'triangle', .46, now + .155, master, 795);
    tone(1046, .22, 'sine', .25, now + .155, master, 1190);
    tone(349, .22, 'sawtooth', .18, now + .155, master, 398);
    tone(1396, .19, 'square', .09, now + .155, master, 1568);
  } else if (kind === 'penguin' || kind === 'animal') {
    tone(kind === 'penguin' ? 575 : 420, .18, 'triangle', .18, now, master, 810);
    tone(820, .18, 'sine', .15, now + .13, master, 605);
  } else if (kind === 'firework') {
    tone(99, .27, 'sine', .14, now, master, 42);
    percussion(now, .2, 480, master);
    tone(hz(84), .16, 'sine', .048, now + .03, master);
    tone(hz(91), .18, 'sine', .042, now + .09, master);
  } else if (kind === 'toast') {
    tone(1420, .38, 'sine', .12, now, master);
    tone(1960, .28, 'sine', .08, now + .09, master);
  } else {
    const notes = kind === 'celebrate' ? [72, 76, 79, 84] : kind === 'ride' ? [77, 81, 84] : [76, 79, 84];
    notes.forEach((note, i) => tone(hz(note), .41, 'sine', .17, now + i * .093, master));
  }
}
