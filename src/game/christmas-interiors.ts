export type HouseActivityId = 'memory-puzzle' | 'clockwork-gears' | 'ornament-painter' | 'melody-piano';

export type BuildingRegistryEntry = {
 id: string;
 name: string;
 category: 'workshop' | 'shop' | 'home' | 'sacred' | 'landmark' | 'secret';
 entrance: [number, number];
 interiorScene: string;
 activity: string;
 mechanics: string;
 status: 'playable' | 'peaceful';
 secretHint?: string;
};

/** Canonical building & interior mini-world registry for Christmas Village */
export const buildingRegistry: BuildingRegistryEntry[] = [
 { id: 'workshop', name: "Santa's Workshop", category: 'workshop', entrance: [0, -47.2], interiorScene: 'WorkshopInteriorV5', activity: 'Toy Factory (Orders, Build, Paint, Test, Wrap, Dispatch)', mechanics: 'Multi-room walk, workbench studio, conveyor & rail cargo', status: 'playable', secretHint: 'Check the brass gear behind the east wall.' },
 { id: 'cocoa', name: 'Hot Cocoa Stand', category: 'shop', entrance: [-39, -15], interiorScene: 'CocoaCafeWorld', activity: 'Barista Cocoa Crafter', mechanics: 'Flavor selection, live timing steam gauge, toppings', status: 'playable' },
 { id: 'ginger', name: 'Gingerbread Bakery', category: 'shop', entrance: [-39, 3], interiorScene: 'GingerBakeryWorld', activity: 'Cookie Decorator & Oven', mechanics: 'Shape cutter, oven pull timing gauge, icing toppings', status: 'playable' },
 { id: 'scarf', name: 'Winter Boutique', category: 'shop', entrance: [-52, -15], interiorScene: 'ScarfAtelierWorld', activity: 'Elf Knitwear & Loom Studio', mechanics: 'Pattern weaving, live avatar scarf equip', status: 'playable' },
 { id: 'bells', name: 'Toy & Bell Stall', category: 'shop', entrance: [-52, 3], interiorScene: 'BellMusicWorld', activity: 'Bell Music Studio', mechanics: '6-bell interactive melody play & keyboard 1–6', status: 'playable' },
 { id: 'house:mint', name: 'Hollyhock Cottage', category: 'home', entrance: [-28, -28.5], interiorScene: 'HouseWorld(mint)', activity: "Grandmother's 3×3 Memory Photo Puzzle", mechanics: 'Swap shuffled Christmas postcard tiles, zero timer', status: 'playable', secretHint: "Tap the glowing recipe tin beside the hearth." },
 { id: 'house:cranberry', name: 'Berrybough Lodge', category: 'home', entrance: [-44, -28.5], interiorScene: 'HouseWorld(cranberry)', activity: "Inventor's Clockwork Gear Puzzle", mechanics: 'Rotate 4 interlocking 3D brass gears to gold markers', status: 'playable', secretHint: 'Tap the tiny brass hatch beneath the workbench.' },
 { id: 'house:cream', name: 'Snowbell Chalet', category: 'home', entrance: [-60, -28.5], interiorScene: 'HouseWorld(cream)', activity: "Artist's Ornament & Card Painter", mechanics: 'Freehand drawing, festive stamps, live 3D easel display', status: 'playable', secretHint: 'Tap the sketchbook tucked beside the bauble rack.' },
 { id: 'house:blue', name: 'Starlight Villa', category: 'home', entrance: [-44, -50.5], interiorScene: 'HouseWorld(blue)', activity: "Musician's Holiday Melody Piano", mechanics: 'Watch-and-repeat 6-key piano + free play mode', status: 'playable', secretHint: 'Tap the glowing snow globe on the side table.' },
 { id: 'church', name: 'St. Nicholas Cathedral', category: 'sacred', entrance: [44, -42.5], interiorScene: 'CathedralInteriorV5', activity: 'Candles, Choir, Prayer & Bells', mechanics: 'Peaceful reflection, candle lighting, organ & bell ropes', status: 'peaceful' },
 { id: 'chapel', name: 'Mountain Chapel', category: 'sacred', entrance: [98, -13.5], interiorScene: 'MountainChapelInteriorV5', activity: 'Alpine Sanctuary Reflection', mechanics: 'Quiet candle lighting & scenic prayer seating', status: 'peaceful' },
 { id: 'castle', name: "Santa's Castle", category: 'landmark', entrance: [0, -99.5], interiorScene: 'CastleInterior', activity: 'Grand Hall & Crown Discovery', mechanics: 'Explore royal hall & collect sleigh balcony keepsake', status: 'playable' },
 { id: 'cavern', name: 'Crystal Caverns', category: 'landmark', entrance: [-14.4, 11.9], interiorScene: 'UndergroundCavernV5', activity: 'Cavern Exploration & Sleigh Run', mechanics: 'Walkable ice caverns + arcade sleigh tunnel courses', status: 'playable' },
 { id: 'cabin', name: 'Aurora Cabin', category: 'secret', entrance: [-48, 69], interiorScene: 'DiscoveryRoom', activity: 'Cozy Secret Fireplace Hideout', mechanics: 'Discover secret keepsake & enjoy aurora shelter', status: 'peaceful' },
];

export type HouseMeta = {
 activityId: HouseActivityId;
 title: string;
 residentTitle: string;
 icon: string;
 accent: string;
 secretId: string;
 secretLabel: string;
 secretReward: string;
};

export const houseMetaMap: Record<string, HouseMeta> = {
 mint: {
  activityId: 'memory-puzzle',
  title: "Grandmother's Memory Puzzle",
  residentTitle: 'The Baker Family · Hearth & Memories',
  icon: '🧩',
  accent: '#34d399',
  secretId: 'secret-mint-recipe',
  secretLabel: "Grandmother's Recipe Tin",
  secretReward: 'You found the secret Honey-Gingerbread recipe note!',
 },
 cranberry: {
  activityId: 'clockwork-gears',
  title: "Inventor's Clockwork Gears",
  residentTitle: 'Clara & Pip · Mechanical Studio',
  icon: '⚙️',
  accent: '#f59e0b',
  secretId: 'secret-cranberry-hatch',
  secretLabel: 'Hidden Clockwork Hatch',
  secretReward: 'A tiny brass compass ticks awake inside the hatch!',
 },
 cream: {
  activityId: 'ornament-painter',
  title: "Artist's Card & Ornament Studio",
  residentTitle: 'Old Man Winter · Skylight Atelier',
  icon: '🎨',
  accent: '#f472b6',
  secretId: 'secret-cream-sketch',
  secretLabel: 'Secret Starlight Sketchbook',
  secretReward: 'You discovered an early watercolor sketch of the village!',
 },
 blue: {
  activityId: 'melody-piano',
  title: "Musician's Holiday Piano",
  residentTitle: 'The Carol Singers · Music Hall',
  icon: '🎹',
  accent: '#60a5fa',
  secretId: 'secret-blue-globe',
  secretLabel: 'Enchanted Music Snow Globe',
  secretReward: 'Golden snow swirls silently inside the tiny globe!',
 },
};

export type HouseProgress = {
 completedHouses: string[];
 secretsFound: string[];
 puzzleWins: number;
 gearWins: number;
 artSaved: number;
 pianoBestStreak: number;
};

const HOUSE_PROGRESS_KEY = 'wonderlaand-house-progress-v1';
const HOUSE_ART_KEY = 'wonderlaand-chalet-art-v1';

export function loadHouseProgress(): HouseProgress {
 const fallback: HouseProgress = {
  completedHouses: [],
  secretsFound: [],
  puzzleWins: 0,
  gearWins: 0,
  artSaved: 0,
  pianoBestStreak: 0,
 };
 if (typeof window === 'undefined') return fallback;
 try {
  const raw = JSON.parse(localStorage.getItem(HOUSE_PROGRESS_KEY) || '{}');
  return {
   completedHouses: Array.isArray(raw.completedHouses) ? raw.completedHouses.filter((x: unknown): x is string => typeof x === 'string') : [],
   secretsFound: Array.isArray(raw.secretsFound) ? raw.secretsFound.filter((x: unknown): x is string => typeof x === 'string') : [],
   puzzleWins: typeof raw.puzzleWins === 'number' ? raw.puzzleWins : 0,
   gearWins: typeof raw.gearWins === 'number' ? raw.gearWins : 0,
   artSaved: typeof raw.artSaved === 'number' ? raw.artSaved : 0,
   pianoBestStreak: typeof raw.pianoBestStreak === 'number' ? raw.pianoBestStreak : 0,
  };
 } catch {
  return fallback;
 }
}

export function saveHouseProgress(progress: HouseProgress) {
 if (typeof window === 'undefined') return;
 try { localStorage.setItem(HOUSE_PROGRESS_KEY, JSON.stringify(progress)); } catch {}
}

export function loadHouseArt(): string | null {
 if (typeof window === 'undefined') return null;
 try { return localStorage.getItem(HOUSE_ART_KEY); } catch { return null; }
}

export function saveHouseArt(dataUrl: string) {
 if (typeof window === 'undefined') return;
 try { localStorage.setItem(HOUSE_ART_KEY, dataUrl); } catch {}
}

/** Generate a guaranteed-shuffled solvable 3x3 swap-tile array (swap puzzle is always solvable!). */
export function generateShuffledTiles(): number[] {
 const tiles = [0, 1, 2, 3, 4, 5, 6, 7, 8];
 for (let i = tiles.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
 }
 // Never start already solved
 if (tiles.every((v, i) => v === i)) {
  [tiles[0], tiles[1]] = [tiles[1], tiles[0]];
 }
 return tiles;
}

/** Generate 4 random non-zero gear notch offsets (in 90° quarter-turns: 1..3). */
export function generateGearState(): { steps: number[]; targets: number[] } {
 const targets = [0, 0, 0, 0];
 const steps = targets.map(() => 1 + Math.floor(Math.random() * 3));
 return { steps, targets };
}

export const villaSongs: { name: string; notes: number[]; labels: string[]; midis: number[] }[] = [
 { name: 'Jingle Bells', notes: [0, 0, 0, 0, 0, 0, 0, 2, 3, 4, 0], labels: ['E', 'F', 'G', 'C', 'D', 'A'], midis: [64, 65, 67, 60, 62, 69] },
 { name: 'Deck the Halls', notes: [2, 1, 0, 4, 3, 4, 0, 3], labels: ['E', 'F', 'G', 'C', 'D', 'A'], midis: [64, 65, 67, 60, 62, 69] },
 { name: 'Silent Night', notes: [2, 5, 2, 0, 2, 5, 2, 0], labels: ['E', 'F', 'G', 'C', 'D', 'A'], midis: [64, 65, 67, 60, 62, 69] },
];
