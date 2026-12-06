import type { DinnerDish } from './meals';
import { create } from 'zustand';
import { surpriseTiming, type GiftShow, type SurpriseShow } from './surprise';
import { birthday } from './config';
import { nextStop, type JourneyStop, type Milestone, type Progress } from './journey';

type Phase = 'DAY' | 'SUNSET' | 'NIGHT' | 'SUNRISE';
export type View = { x: number; z: number; yaw: number; pitch: number };
export type ActivityKind = 'car' | 'dinner' | 'cinema' | 'ride' | 'surprise' | 'gift' | 'fireworks' | 'parade' | 'house';
type ActivitySession = {
  kind: ActivityKind;
  view: View;
  zoom: number;
  suspended: ActivitySession | null;
};

export type SkyShow = { started: number; reveal: number; restore: number; skipped: boolean };
export type RideControl = 'boost' | 'brake' | 'hop' | 'left' | 'right';
export const input = { rideHeld: new Set<RideControl>(), ridePulse: new Map<RideControl,number>(), x: 0, y: 0, dx: 0, dy: 0, keys: new Set<string>(), accelerator:false, brake:false, steerLeft:false, steerRight:false };
export const clearInput = () => {
  input.x = input.y = input.dx = input.dy = 0;
  input.accelerator=input.brake=input.steerLeft=input.steerRight=false;
  input.keys.clear();
  input.rideHeld.clear();
  input.ridePulse.clear();
};
export const liveView: View & { speed?: number } = { x: 0, z: 17, yaw: 0, pitch: -.06, speed: 0 };
export const cameraView = { yaw: 0 };
export const viewZoom = { factor:1, adjust(delta:number){this.factor=Math.max(.63,Math.min(1.26,this.factor*Math.exp(delta)));} };
export const car = { x: 10, z: 15, yaw: 0, speed: 0, steer: 0, door: 0, entry: 0, parked: false };
export const paradeLive = { x: 62, z: -8, yaw: 0 };
export const environment = { darkness: 0, celebration: 0 };
const baseSeconds = { DAY: birthday.duration.day, NIGHT: birthday.duration.night, SUNSET: birthday.duration.transition, SUNRISE: birthday.duration.transition };
const nextPhase: Record<Phase, Phase> = { DAY: 'SUNSET', SUNSET: 'NIGHT', NIGHT: 'SUNRISE', SUNRISE: 'DAY' };
const clockScale = Number(process.env.NEXT_PUBLIC_CLOCK_SCALE || 1);
function phaseSeconds(phase: Phase) {
  return (phase==='DAY'?birthday.duration.day:phase==='NIGHT'?birthday.duration.night:baseSeconds[phase]) * (clockScale > 0 ? clockScale : 1);
}

export const showTiming = { turn: 1350, hold: 10000, dissolve: 1050, restore: 1250 };
const sessionPhaseLight: Record<Phase, number> = { DAY: 0, SUNSET: 1, NIGHT: 1, SUNRISE: 0 };

export type Game = {
  activity: ActivitySession | null;
  enterActivity: (kind: ActivityKind, settings: Partial<Game>) => boolean;
  exitActivity: (kind: ActivityKind, position?: {x:number; z:number; yaw?:number; pitch?:number}) => boolean;
  surprise: SurpriseShow | null; surpriseOpened: boolean; giftView: boolean; giftShow: GiftShow | null;
  startSurprise: () => void; skipSurprise: () => void;
  show: SkyShow | null; skySeen: boolean; gateOpen: boolean;
  driving: boolean; drove: boolean; walked: boolean; vehicle: number; camera: number; horn: number; hornX: number; hornZ: number;
  pickedCars: string[];
  paradePausedAt:number; paradePauseDuration:number; paradeAct:number; paradePaused:boolean; paradeDone:boolean; paradeSession:number; paradeEffect:number; paradeEffectKind:string;
  joined: boolean; paradeAt: number; paradeView: boolean; tour: boolean; destination: string; decorated: boolean;
  spawn: View; trip: number; snap: boolean; panel: string; ride: string; watching: boolean;
  house: number | null; houseOffer: string; houseItemAt: number; houseCollected: string[];
  phase: Phase; ends: number; span: number; lightFrom: number; found: string[];
  focus: string; near: string; notice: string; reduced: boolean; third: boolean;
  quality: keyof typeof birthday.graphics; audioOn: boolean;
  controlSide: 'left' | 'right'; oneThumbDrive: boolean;
  rideSession: number; rideRunning: boolean; rideLaps: number; rideProgress: number; rideSpeed: number; rideSpin: number; cabin: number; wheelView:-1|0|1;
  dinnerDish:DinnerDish|null; dinnerEatingAt:number;
  candles: boolean; cut: boolean; chairs: boolean; dinnerToasted: boolean; spin: number; horse: number; external: boolean;
  guiding: boolean; step: JourneyStop | null; progress: Progress;
  travel: (spawn: View) => void;
  discover: (id: string, message: string) => void;
  setPhase: (phase: Phase, seconds?: number) => void;
  startShow: () => void;
  skipShow: () => void;
  record: (id: Milestone, status?: 'done' | 'skipped') => void;
  guideTo: (stop?: JourneyStop) => void;
  pauseGuide: () => void;
  skipStop: () => void;
};
const exploreControls = {
  dinnerEatingAt:0, chairs: false, watching: false, driving: false, paradeView: false, ride: '', rideRunning: false, tour: false,
  surprise: null, show: null, giftView: false, panel: '', external: false, house: null as number | null, houseOffer:'',
};

export const useGame = create<Game>((set, get) => ({
  activity: null,
  enterActivity: (kind, settings) => {
    const suspended = get().activity;
    // A parked car can be a seat for the drive-in or the sky show. Only the
    // foreground activity receives controls until the visitor returns.
    const canSuspend = suspended?.kind === 'car' && ['cinema','fireworks','surprise','gift','parade'].includes(kind)
      || suspended?.kind === 'dinner' && kind === 'fireworks';
    if (suspended && !canSuspend) return false;
    clearInput();
    car.speed = 0;
    const activity = {kind, view:{...liveView}, zoom:viewZoom.factor, suspended};
    set({...exploreControls, giftShow:null, notice:'', ...settings, activity});
    return true;
  },
  exitActivity: (kind, position) => {
    const session = get().activity;
    if (!session || session.kind !== kind) return false;
    clearInput();
    car.speed = 0;
    viewZoom.factor = session.zoom;
    const spawn = {...session.view,...position};
    Object.assign(liveView, spawn);
    const previous = session.suspended;
    set(s => ({...exploreControls, activity:previous, driving:previous?.kind === 'car',
      chairs:previous?.kind === 'dinner', spawn, snap:kind==='house', trip:s.trip+1,
      ...(kind==='house'?{notice:'Back outside — keep exploring!'}:{})}));
    return true;
  },
  surprise: null, surpriseOpened: false, giftView:false, giftShow: null,
  startSurprise: () => {
    const game=get();
    if(game.surprise||game.giftView||game.show||game.ride||game.watching)return;
    game.enterActivity('surprise',{surprise:{started:performance.now(),restoring:0}});
  },
  skipSurprise: () => {
    const {surprise}=get();
    if(surprise&&!surprise.restoring)set({surprise:{...surprise,restoring:performance.now()}});
  },
  show: null, skySeen: false, gateOpen: false,
  driving: false, drove:false, walked:false, vehicle: 0, camera: 0, horn: 0, hornX: 0, hornZ: 0,
  pickedCars: [],
  paradePausedAt:0,paradePauseDuration:0,paradeAct:0,paradePaused:false,paradeDone:false,paradeSession:0,paradeEffect:0,paradeEffectKind:'',
  joined: false, paradeAt: 0, paradeView: false, tour: false, destination: '', decorated: false,
  spawn: { ...liveView }, trip: 0, snap: true, panel: '', ride: '', watching: false,
  house: null, houseOffer:'', houseItemAt: 0, houseCollected: [],
  phase: 'DAY', ends: 0, span: phaseSeconds('DAY'), lightFrom: 0, found: [],
  focus: '', near: '', notice: '', reduced: false, third: true, quality: 'medium', audioOn: false, controlSide: 'left', oneThumbDrive: false,
  rideSession: 0, rideRunning: false, rideLaps: 0, rideProgress: 0, rideSpeed: 0, rideSpin: 0, cabin: 5, wheelView:0,
  dinnerDish:null,dinnerEatingAt:0,
  candles: true, cut: false, chairs: false, dinnerToasted: false, spin: 0, horse: 0, external: false,
  guiding: false, step: 'surprise', progress: {},
  travel: (spawn) => {
    Object.assign(liveView,spawn);
    clearInput();
    car.speed = 0;
    set(s => ({
      ...exploreControls, activity:null, giftShow:null, spawn, trip:s.trip+1, snap:true, destination:'', focus:'', near:'',
    }));
  },
  discover: (id, message) => {
    const found = get().found;
    const updated = found.includes(id) ? found : [...found, id];
    try { localStorage.setItem('wonderlaand-discoveries', JSON.stringify(updated)); } catch {}
    set({ found: updated, notice:message.replaceAll('{{name}}',()=>birthday.name) });
  },
  setPhase: (phase, seconds = phaseSeconds(phase)) => set({
    phase, span: seconds, ends: performance.now() + seconds * 1000, lightFrom: environment.darkness,
  }),
  startShow: () => {
    const { show, setPhase } = get();
    if (show || get().surprise || get().giftView) return;
    const now = performance.now();
    if (get().enterActivity('fireworks',{show:{started:now,reveal:now+showTiming.turn,restore:0,skipped:false}})) {
      environment.darkness=1;
      setPhase('NIGHT');
    }
  },
  skipShow: () => {
    const { show } = get();
    if (show && !show.restore) set({ show: { ...show, restore: performance.now(), skipped: true } });
  },
  record: (id, status = 'done') => {
    set(s => {
      const previous = s.progress[id];
      const progress = previous === 'done' || previous === status ? s.progress : { ...s.progress, [id]: status };
      if (s.step !== id) return progress === s.progress ? s : { progress };
      const step = nextStop(progress);
      return { progress, step, guiding: s.guiding && step !== null, destination: '' };
    });
  },
  guideTo: (stop) => {
    const s = get();
    const step = stop ?? s.step ?? nextStop(s.progress);
    set({ guiding: step !== null, step, destination: '', panel: '' });
  },
  pauseGuide: () => set({ guiding: false, destination: '', panel: '' }),
  skipStop: () => {
    const { step, record } = get();
    if (step) record(step, 'skipped');
  },
}));

export function tickPhase(now: number) {
  const { phase, ends, span, lightFrom, setPhase } = useGame.getState();
  if (!ends) return;
  const progress = Math.min(1, Math.max(0, 1 - (ends - now) / (span * 1000)));
  const target = sessionPhaseLight[phase];
  environment.darkness = phase === 'DAY' || phase === 'NIGHT' ? target : lightFrom + (target - lightFrom) * progress;
  if (now >= ends) setPhase(nextPhase[phase]);
}

export function tickShow(now: number) {
  const { show, record } = useGame.getState();
  if (!show) return;
  const end = show.reveal + showTiming.hold + showTiming.dissolve;
  if (!show.restore && now >= end) {
    useGame.setState({ show: { ...show, restore: now } });
  } else if (show.restore && now >= show.restore + showTiming.restore) {
    useGame.getState().exitActivity('fireworks');
    useGame.setState({skySeen:true});
    record('fireworks', show.skipped ? 'skipped' : 'done');
  }
}


export function tickSurprise(now: number) {
  const {surprise,giftView,giftShow,record}=useGame.getState();
  if(giftView&&giftShow&&now-giftShow.started>=surpriseTiming.gift)useGame.getState().exitActivity('gift');
  if(!surprise)return;
  if(!surprise.restoring&&now-surprise.started>=surpriseTiming.hold){
    useGame.setState({surprise:{...surprise,restoring:now}});
    return;
  }
  if(surprise.restoring&&now-surprise.restoring>=surpriseTiming.restore){
    useGame.getState().exitActivity('surprise');
    useGame.setState({surpriseOpened:true});
    record('surprise');
  }
}
