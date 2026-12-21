export type ArcadeMode = null | 'obby' | 'liminal' | 'train' | 'arena' | 'tunnel';

export type ArcadeGameMeta = {
 id: Exclude<ArcadeMode, null>;
 icon: string;
 title: string;
 genre: string;
 tagline: string;
 controls: string;
 rewardLabel: string;
 accent: string;
};

export const arcadeCatalog: ArcadeGameMeta[] = [
 {
  id: 'tunnel',
  icon: '🛷',
  title: 'Sleigh Tunnel Dodge',
  genre: '3D Flight · Train Avoidance',
  tagline: 'Fly Santa’s sleigh up, down, left & right through a glowing mountain tunnel without crashing into rushing trains!',
  controls: 'WASD / Arrows / Space-Shift · fly through golden rings',
  rewardLabel: 'Sky Sleigh Ace Badge + 240 🪙',
  accent: '#22d3ee',
 },
 {
  id: 'obby',
  icon: '🎮',
  title: 'Polar Obby (10 Levels)',
  genre: 'Platformer · Double Jump',
  tagline: 'Smooth sky obstacle course with landing ring, chevron guides, fragile frost tiles, bounce pads & Polar Express roofs!',
  controls: 'WASD move · Space (x2) double jump',
  rewardLabel: 'Obby Master Badge + 425+ 🪙',
  accent: '#ef4444',
 },
 {
  id: 'liminal',
  icon: '🌌',
  title: 'Backrooms Express',
  genre: 'Liminal Mystery · Monster Boss',
  tagline: 'Explore eerie infinite amber train corridors, collect 3 Golden Tickets, blast Shadow Phantoms & defeat the Conductor Boss!',
  controls: 'WASD move · Space/E/Fire blast shadows',
  rewardLabel: 'Liminal Conductor Badge + 250 🪙',
  accent: '#f59e0b',
 },
 {
  id: 'train',
  icon: '🚂',
  title: 'Monster Train Defense',
  genre: 'High-Speed 3-Lane Action',
  tagline: 'Surf atop a speeding midnight express through the aurora tunnel, dodge barriers, grab shields & conquer 20 monsters!',
  controls: 'A/D or ←/→ lanes · W/Space jump · E/Fire blast',
  rewardLabel: 'Train Hero Badge + 200 🪙',
  accent: '#38bdf8',
 },
 {
  id: 'arena',
  icon: '⚔️',
  title: 'Toybox Monster Arena',
  genre: '3-Wave Boss Survival',
  tagline: 'Defend the glowing Gift Core from Gingerbread Golems, Frost Slimes & the Giant Yeti Boss with combo starlight blasts!',
  controls: 'WASD strafe · Space jump · E/Click/Fire blast',
  rewardLabel: 'Village Guardian Badge + 220 🪙',
  accent: '#a855f7',
 },
];

export type ArcadeHudState = {
 mode: Exclude<ArcadeMode, null | 'obby'>;
 phase: 'playing' | 'won' | 'lost';
 title: string;
 objective: string;
 hp: number;
 maxHp: number;
 score: number;
 combo: number;
 progress: number;
 goal: number;
 progressLabel: string;
 bossHp?: number;
 bossMaxHp?: number;
 powerup?: string;
 stageLabel: string;
 rewardCoins: number;
 badge?: string;
};

export type ArcadeProgress = {
 coins: number;
 badges: string[];
 liminalWins: number;
 trainWins: number;
 trainBest: number;
 arenaWins: number;
 arenaBestWave: number;
 tunnelWins: number;
 tunnelBest: number;
};

export const defaultArcadeProgress: ArcadeProgress = {
 coins: 0,
 badges: [],
 liminalWins: 0,
 trainWins: 0,
 trainBest: 0,
 arenaWins: 0,
 arenaBestWave: 0,
 tunnelWins: 0,
 tunnelBest: 0,
};

const ARCADE_KEY = 'wonderlaand-arcade-v1';

export function loadArcadeProgress(): ArcadeProgress {
 if (typeof window === 'undefined') return defaultArcadeProgress;
 try {
  const raw = JSON.parse(localStorage.getItem(ARCADE_KEY) || '{}');
  return {
   coins: typeof raw.coins === 'number' && Number.isFinite(raw.coins) ? Math.max(0, raw.coins) : 0,
   badges: Array.isArray(raw.badges) ? raw.badges.filter((s: unknown) => typeof s === 'string') : [],
   liminalWins: typeof raw.liminalWins === 'number' ? Math.max(0, raw.liminalWins) : 0,
   trainWins: typeof raw.trainWins === 'number' ? Math.max(0, raw.trainWins) : 0,
   trainBest: typeof raw.trainBest === 'number' ? Math.max(0, raw.trainBest) : 0,
   arenaWins: typeof raw.arenaWins === 'number' ? Math.max(0, raw.arenaWins) : 0,
   arenaBestWave: typeof raw.arenaBestWave === 'number' ? Math.max(0, raw.arenaBestWave) : 0,
   tunnelWins: typeof raw.tunnelWins === 'number' ? Math.max(0, raw.tunnelWins) : 0,
   tunnelBest: typeof raw.tunnelBest === 'number' ? Math.max(0, raw.tunnelBest) : 0,
  };
 } catch {
  return defaultArcadeProgress;
 }
}

export function saveArcadeProgress(p: ArcadeProgress) {
 if (typeof window === 'undefined') return;
 try { localStorage.setItem(ARCADE_KEY, JSON.stringify(p)); } catch {}
}
