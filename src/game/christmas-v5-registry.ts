/**
 * Wonderland V5 — Grand Christmas World Expansion
 * Canonical spatial registry, stable identifiers, route geometry,
 * interior coordinates, and Codex V6 integration anchors.
 *
 * Coordinate System:
 * - Right-handed Y-up (Three.js standard), 1 unit = 1 meter.
 * - Origin (0, 0, 0) = Center of Grand Christmas Plaza / Giant Christmas Tree base.
 * - North = -Z, South = +Z, East = +X, West = -X.
 * - Playable basin radius = 162m (WORLD_RADIUS).
 * - Ground height queried dynamically via `villageGround(x, z)`.
 *
 * Naming Convention:
 * - `v5:<domain>:<name>[:<slot>]` for all new V5 objects and anchors.
 * - All existing V1-V4 IDs remain unchanged for save & test compatibility.
 */

export type AnchorCategory =
 | 'cathedral'
 | 'chapel'
 | 'workshop'
 | 'tree'
 | 'railway'
 | 'tunnel'
 | 'garden'
 | 'ceremony'
 | 'collectible'
 | 'camera';

export type V5Anchor = {
 readonly id: string;
 readonly category: AnchorCategory;
 readonly label: string;
 readonly position: readonly [number, number, number];
 readonly yaw?: number;
 readonly reach?: number;
 readonly sceneSpace: 'overworld' | 'cathedral-interior' | 'workshop-interior' | 'underground-network' | 'mountain-chapel-interior';
 readonly interactionKind: 'action' | 'seat' | 'station' | 'ornament' | 'checkpoint' | 'viewpoint' | 'trigger' | 'collectible';
 readonly notes: string;
};

export type V5RailwayStation = {
 readonly id: string;
 readonly stopId: 'train' | 'train-lake' | 'train-plaza' | 'train-market' | 'train-cathedral' | 'train-forest' | 'train-mountain' | 'train-cavern';
 readonly label: string;
 readonly position: readonly [number, number];
 readonly yaw: number;
 readonly district: string;
 readonly hasCargoDock?: boolean;
 readonly canopyColor: string;
};

export type V5CarriageSpec = {
 readonly id: string;
 readonly order: number;
 readonly kind: 'locomotive' | 'tender' | 'passenger' | 'cocoa-lounge' | 'cargo' | 'observation';
 readonly label: string;
 readonly length: number;
 readonly seatOffsets: readonly (readonly [number, number, number])[];
 readonly boardingOffsets: readonly (readonly [number, number, number])[];
};

export type V5CinematicId =
 | 'cathedral-candlelight'
 | 'choir-procession'
 | 'workshop-dispatch'
 | 'express-journey'
 | 'mountain-chapel'
 | 'bell-tower-view'
 | 'underground-sleigh';

export type V5CinematicSpec = {
 readonly id: V5CinematicId;
 readonly title: string;
 readonly subtitle: string;
 readonly icon: string;
 readonly duration: number;
 readonly sceneSpace: V5Anchor['sceneSpace'];
 readonly npcZones: readonly string[];
};

/** ------------------------------------------------------------------
 * 1. Expanded Polar Express Grand Circuit (continuous closed loop)
 * ------------------------------------------------------------------ */
export const v5GrandRailPoints: readonly (readonly [number, number])[] = [
 // Central Village Station (south flank of plaza, clear of spawn camera!)
 [-12, 24],
 // Market West Crossing & Halt
 [-28, 18],
 [-36, 6],
 // Enchanted Forest South-West Approach & Timber Trestle
 [-34, 28],
 [-26, 44],
 [-4, 52],
 // South Scenic Curve toward Adventure Park & Frozen Lake
 [18, 42],
 [30, 26],
 // Frozen Lake Causeway Promenade
 [26, 6],
 [23, -12],
 // Cathedral District Vista Approach (east side of gardens)
 [26, -28],
 [22, -42],
 // Santa's Workshop Cargo Depot (linked directly to dispatch dock!)
 [14, -42],
 [16, -30],
 // Cross back past Clock Tower & North West curve to Tunnel Portal
 [4, -26],
 [-10, -28],
 [-20, -20],
 // Underground Boulevard Portal Run (-20, -14 .. +10)
 [-20, -6],
 [-20, 8],
 [-18, 18],
];

/** Mountain Spur Scenic Loop (branch visual track toward Silverglass Ridge & Chapel) */
export const v5MountainSpurPoints: readonly (readonly [number, number])[] = [
 [26, -28],
 [46, -26],
 [66, -30],
 [78, -33], // North river stone railway viaduct
 [90, -26],
 [92, -16], // Silverglass Mountain Station
 [88, 2],
 [84, 18],
 [78, 21], // South river viaduct
 [60, 26],
 [42, 28],
 [30, 26],
];

export const v5RailwayStations: readonly V5RailwayStation[] = [
 {
  id: 'v5:rail:station:workshop',
  stopId: 'train',
  label: 'Workshop Cargo Depot',
  position: [15.5, -36],
  yaw: 0.12,
  district: "Santa's Workshop",
  hasCargoDock: true,
  canopyColor: '#7f1d1d',
 },
 {
  id: 'v5:rail:station:lake',
  stopId: 'train-lake',
  label: 'Lakeside Promenade Station',
  position: [29, 25],
  yaw: Math.PI * 0.45,
  district: 'Frozen Lake & Park',
  canopyColor: '#1e4b5b',
 },
 {
  id: 'v5:rail:station:central',
  stopId: 'train-plaza',
  label: 'Central Village Station',
  position: [-12, 24],
  yaw: Math.PI * 0.92,
  district: 'Grand Christmas Plaza',
  canopyColor: '#5c2a3b',
 },
 {
  id: 'v5:rail:station:market',
  stopId: 'train-market',
  label: 'Christmas Market Halt',
  position: [-34, 8],
  yaw: Math.PI * 0.15,
  district: 'Christmas Market',
  canopyColor: '#8c4b1e',
 },
 {
  id: 'v5:rail:station:cathedral',
  stopId: 'train-cathedral',
  label: 'Cathedral District Station',
  position: [26, -32],
  yaw: -0.35,
  district: 'St. Nicholas Cathedral',
  canopyColor: '#37466b',
 },
 {
  id: 'v5:rail:station:forest',
  stopId: 'train-forest',
  label: 'Enchanted Forest Halt',
  position: [-24, 42],
  yaw: Math.PI * 0.3,
  district: 'Enchanted Snow Forest',
  canopyColor: '#1e5c4a',
 },
 {
  id: 'v5:rail:station:mountain',
  stopId: 'train-mountain',
  label: 'Silverglass Mountain Station',
  position: [92, -16],
  yaw: 0,
  district: 'Mountain Chapel & Ridge',
  canopyColor: '#2d4b63',
 },
 {
  id: 'v5:rail:station:cavern',
  stopId: 'train-cavern',
  label: 'Crystal Cavern Platform',
  position: [-20, 4],
  yaw: 0,
  district: 'Underground Tunnel Network',
  canopyColor: '#1b365d',
 },
];

export const v5CarriageSpecs: readonly V5CarriageSpec[] = [
 {
  id: 'v5:train:locomotive',
  order: 0,
  kind: 'locomotive',
  label: 'North Star Steam Locomotive',
  length: 4.2,
  seatOffsets: [[0, 1.18, 0.9]],
  boardingOffsets: [[-1.3, 0, 1.1], [1.3, 0, 1.1]],
 },
 {
  id: 'v5:train:tender',
  order: 1,
  kind: 'tender',
  label: 'Coal & Pinewood Tender',
  length: 2.5,
  seatOffsets: [],
  boardingOffsets: [],
 },
 {
  id: 'v5:train:passenger-1',
  order: 2,
  kind: 'passenger',
  label: 'Starlight Passenger Coach',
  length: 3.4,
  seatOffsets: [[-0.45, 0.85, -0.7], [0.45, 0.85, -0.7], [-0.45, 0.85, 0.7], [0.45, 0.85, 0.7]],
  boardingOffsets: [[-1.2, 0, 1.2], [1.2, 0, 1.2]],
 },
 {
  id: 'v5:train:cocoa-lounge',
  order: 3,
  kind: 'cocoa-lounge',
  label: 'Hot Chocolate Lounge Car',
  length: 3.4,
  seatOffsets: [[-0.45, 0.85, -0.5], [0.45, 0.85, 0.5]],
  boardingOffsets: [[-1.2, 0, 0], [1.2, 0, 0]],
 },
 {
  id: 'v5:train:cargo',
  order: 4,
  kind: 'cargo',
  label: 'Santa Gift Cargo Flatcar',
  length: 3.2,
  seatOffsets: [],
  boardingOffsets: [],
 },
 {
  id: 'v5:train:observation',
  order: 5,
  kind: 'observation',
  label: 'Panoramic Observation Car',
  length: 3.5,
  seatOffsets: [[-0.42, 0.85, -0.4], [0.42, 0.85, -0.4], [0, 0.88, 0.9]],
  boardingOffsets: [[-1.2, 0, 1.25], [1.2, 0, 1.25]],
 },
];

export const v5RailwayBridges = [
 { id: 'v5:rail:bridge:north-river', label: 'North Stone Viaduct', x: 78, z: -33, span: 16, width: 4.4, archCount: 3 },
 { id: 'v5:rail:bridge:south-river', label: 'South Timber Trestle', x: 78, z: 21, span: 16, width: 4.4, archCount: 3 },
 { id: 'v5:rail:bridge:forest-gully', label: 'Pinewood Creek Bridge', x: -24, z: 36, span: 11, width: 3.6, archCount: 2 },
 { id: 'v5:rail:bridge:cavern-chasm', label: 'Subterranean River Arch', x: 0, z: -18, span: 18, width: 5.2, archCount: 2, underground: true },
] as const;

export const v5RailwaySignals = [
 { id: 'v5:rail:signal:portal-south', x: -16.8, z: 12.2, color: '#4ade80' },
 { id: 'v5:rail:signal:portal-north', x: -16.8, z: -16.2, color: '#fde047' },
 { id: 'v5:rail:signal:depot-entry', x: 18.2, z: -39.5, color: '#4ade80' },
 { id: 'v5:rail:signal:lake-switch', x: 24.5, z: -4.2, color: '#f97316' },
 { id: 'v5:rail:signal:mountain-viaduct', x: 69.5, z: -29.5, color: '#4ade80' },
] as const;

/** ------------------------------------------------------------------
 * 2. Grand Christmas Tree 24 Ornament Attachment Slots
 * ------------------------------------------------------------------ */
export const v5TreeOrnamentSlots: readonly {
 readonly id: string;
 readonly tier: 0 | 1 | 2 | 3 | 4;
 readonly position: readonly [number, number, number];
 readonly defaultColor: string;
 readonly kind: 'bauble' | 'bell' | 'icicle' | 'finial';
}[] = Array.from({ length: 24 }, (_, i) => {
 const tier = (i < 7 ? 0 : i < 13 ? 1 : i < 18 ? 2 : i < 22 ? 3 : 4) as 0 | 1 | 2 | 3 | 4;
 const counts = [7, 6, 5, 4, 2];
 const starts = [0, 7, 13, 18, 22];
 const radii = [4.05, 3.3, 2.52, 1.72, 0.92];
 const heights = [3.15, 5.15, 7.25, 9.25, 11.0];
 const idx = i - starts[tier];
 const angle = (idx / counts[tier]) * Math.PI * 2 + tier * 0.55;
 const palette = ['#d62839', '#f4c95d', '#38bdf8', '#f8fafc', '#1e9d76', '#e07a5f'];
 const kinds: readonly ('bauble' | 'bell' | 'icicle' | 'finial')[] = ['bauble', 'bell', 'finial', 'icicle'];
 return {
  id: `v5:tree:ornament:${String(i + 1).padStart(2, '0')}`,
  tier,
  position: [
   Number((Math.cos(angle) * radii[tier]).toFixed(2)),
   heights[tier],
   Number((Math.sin(angle) * radii[tier]).toFixed(2)),
  ],
  defaultColor: palette[i % palette.length],
  kind: kinds[i % kinds.length],
 };
});

/** ------------------------------------------------------------------
 * 3. Santa's Workshop Multi-Room Layout & Crafting Stations
 * ------------------------------------------------------------------ */
export const v5WorkshopRooms = [
 { id: 'v5:workshop:room:design', label: 'Toy Design Studio', bounds: { x: -11, z: -6, w: 7, d: 6 } },
 { id: 'v5:workshop:room:assembly', label: 'Mechanical Assembly Floor', bounds: { x: -3, z: -2, w: 8, d: 8 } },
 { id: 'v5:workshop:room:paint', label: 'Painting & Customization Bay', bounds: { x: 6, z: -6, w: 7, d: 6 } },
 { id: 'v5:workshop:room:testing', label: 'Mechanical Toy Testing Track', bounds: { x: -10, z: 3, w: 7, d: 6 } },
 { id: 'v5:workshop:room:wrapping', label: 'Gift Wrapping Gallery', bounds: { x: 2, z: 3, w: 7, d: 5 } },
 { id: 'v5:workshop:room:storage', label: 'Finished Present Vault', bounds: { x: 10, z: 2, w: 6, d: 7 } },
 { id: 'v5:workshop:room:dispatch', label: 'Rail Cargo & Sleigh Dispatch', bounds: { x: 0, z: 9, w: 12, d: 4 } },
 { id: 'v5:workshop:room:recreation', label: 'Elf Cocoa & Hearth Lounge', bounds: { x: -11, z: 9, w: 7, d: 4 } },
] as const;

/** ------------------------------------------------------------------
 * 4. Underground Tunnel & Cavern Network Topology
 * ------------------------------------------------------------------ */
export const v5TunnelLayout = {
 portals: [
  { id: 'v5:tunnel:portal:city-south', label: 'City Boulevard Portal (South)', x: -20, z: 10.5, lanes: ['rail', 'pedestrian', 'sleigh'] },
  { id: 'v5:tunnel:portal:city-north', label: 'City Boulevard Portal (North)', x: -20, z: -13.5, lanes: ['rail', 'pedestrian', 'sleigh'] },
  { id: 'v5:tunnel:portal:mountain', label: 'Silverglass Cavern Gate', x: 101, z: -44, lanes: ['pedestrian', 'crystal-gallery'] },
 ],
 chambers: [
  { id: 'v5:tunnel:chamber:vestibule', label: 'Lantern Entry Hall', center: [0, 0, 12] as const, clearanceM: { width: 22, height: 11.5 } },
  { id: 'v5:tunnel:chamber:chasm', label: 'Frozen Waterfall Chasm', center: [0, 0, -14] as const, clearanceM: { width: 28, height: 14.5 } },
  { id: 'v5:tunnel:chamber:crystals', label: 'Aurora Crystal Cavern', center: [-14, 0, -28] as const, clearanceM: { width: 18, height: 10.5 } },
  { id: 'v5:tunnel:chamber:secret', label: 'Hidden Present Vault', center: [14, 0, -28] as const, clearanceM: { width: 15, height: 9.5 } },
 ],
 sleighLanes: [
  { id: 'v5:tunnel:lane:west', x: -5.2, safeHeightRange: [1.4, 8.2] as const },
  { id: 'v5:tunnel:lane:center', x: 0, safeHeightRange: [1.4, 9.2] as const },
  { id: 'v5:tunnel:lane:east', x: 5.2, safeHeightRange: [1.4, 8.2] as const },
 ],
 checkpoints: [
  { id: 'v5:tunnel:cp:entry', label: 'South Lantern Gate', position: [0, 0, 10] as const },
  { id: 'v5:tunnel:cp:bridge', label: 'Subterranean Bridge Safe Bay', position: [0, 0, -10] as const },
  { id: 'v5:tunnel:cp:vault', label: 'Crystal Fork Safe Pocket', position: [12, 0, -26] as const },
  { id: 'v5:tunnel:cp:north', label: 'North Exit Recovery', position: [0, 0, -38] as const },
 ],
 trainClearance: { minWidthM: 4.8, minHeightM: 6.4, trackGaugeM: 1.2 },
} as const;

/** ------------------------------------------------------------------
 * 5. Master Integration Anchors for Codex V6
 * ------------------------------------------------------------------ */
export const v5Anchors: readonly V5Anchor[] = [
 // Cathedral Exterior & Interior
 { id: 'v5:cathedral:doors', category: 'cathedral', label: 'Grand Cathedral Oak Doors', position: [44, 0.8, -42.5], reach: 5.5, sceneSpace: 'overworld', interactionKind: 'action', notes: 'Enters St. Nicholas Cathedral interior.' },
 { id: 'v5:cathedral:bell-tower', category: 'cathedral', label: 'Carillon Bell Tower Belfry', position: [44, 21.5, -46.5], reach: 4, sceneSpace: 'overworld', interactionKind: 'action', notes: 'Rings full four-note carillon chime and triggers bell tower viewpoint.' },
 { id: 'v5:cathedral:courtyard', category: 'cathedral', label: 'Cathedral Cloister Courtyard', position: [44, 0.2, -33], reach: 10, sceneSpace: 'overworld', interactionKind: 'trigger', notes: 'NPC procession staging and candlelight gathering lawn.' },
 { id: 'v5:cathedral:nave-altar', category: 'cathedral', label: 'High Altar & Sanctuary', position: [0, 0.4, -9.2], sceneSpace: 'cathedral-interior', interactionKind: 'action', notes: 'Centerpiece for candlelight service and sermon audio.' },
 { id: 'v5:cathedral:nativity', category: 'cathedral', label: 'Christmas Nativity Crèche', position: [-7.6, 0.1, -6.2], sceneSpace: 'cathedral-interior', interactionKind: 'viewpoint', notes: 'Left side chapel Nativity tableau with glowing star of Bethlehem.' },
 { id: 'v5:cathedral:candles-west', category: 'cathedral', label: 'Votive Candle Station (West)', position: [-7.2, 0.1, -1.2], sceneSpace: 'cathedral-interior', interactionKind: 'action', notes: 'Player can light individual prayer candles.' },
 { id: 'v5:cathedral:candles-east', category: 'cathedral', label: 'Votive Candle Station (East)', position: [7.2, 0.1, -1.2], sceneSpace: 'cathedral-interior', interactionKind: 'action', notes: 'Player can light individual prayer candles.' },
 { id: 'v5:cathedral:side-chapel-east', category: 'cathedral', label: 'Mary & Peace Side Chapel', position: [7.8, 0.1, -6.2], sceneSpace: 'cathedral-interior', interactionKind: 'seat', notes: 'Quiet reflection chapel with stained glass wash.' },
 { id: 'v5:cathedral:organ', category: 'cathedral', label: 'Grand Cathedral Pipe Organ', position: [0, 2.5, -11.4], sceneSpace: 'cathedral-interior', interactionKind: 'action', notes: 'Playable organ console trigger for Christmas hymns.' },
 { id: 'v5:cathedral:choir', category: 'cathedral', label: 'Choir Seating Stalls', position: [-4.4, 0.25, -7.8], sceneSpace: 'cathedral-interior', interactionKind: 'seat', notes: 'NPC choir ensemble placement during Christmas choir performance.' },
 { id: 'v5:cathedral:confessional', category: 'cathedral', label: 'Reflection & Confessional Alcove', position: [-8.6, 0.1, 3.6], sceneSpace: 'cathedral-interior', interactionKind: 'seat', notes: 'Private carved oak reflection booth.' },
 { id: 'v5:cathedral:tower-stair', category: 'cathedral', label: 'Bell Tower Spiral Staircase', position: [8.4, 0.1, 5.2], sceneSpace: 'cathedral-interior', interactionKind: 'action', notes: 'Leads to Bell Tower Observation camera view.' },
 { id: 'v5:cathedral:hymn-bell', category: 'cathedral', label: 'Silent Night Sanctuary Bell', position: [5.9, 0.35, -4.4], sceneSpace: 'cathedral-interior', interactionKind: 'action', notes: 'Existing hymn bell chime preserved.' },

 // Separate Mountain Chapel
 { id: 'v5:chapel:exterior-door', category: 'chapel', label: 'Silverglass Mountain Chapel Door', position: [98, 4.2, -14], reach: 4.5, sceneSpace: 'overworld', interactionKind: 'action', notes: 'Overlooks Frozen Lake, Cathedral & Valley; near Mountain Railway Station.' },
 { id: 'v5:chapel:altar', category: 'chapel', label: 'Mountain Chapel Lantern Altar', position: [0, 0.2, -3.6], sceneSpace: 'mountain-chapel-interior', interactionKind: 'action', notes: 'Intimate wooden alpine sanctuary for quiet reflection.' },
 { id: 'v5:chapel:overlook', category: 'chapel', label: 'Chapel Bell Overlook Deck', position: [98, 4.2, -9.5], sceneSpace: 'overworld', interactionKind: 'viewpoint', notes: 'Panoramic vista framing the Cathedral spires & aurora.' },

 // Workshop Multi-Room Interior Stations
 { id: 'v5:workshop:door', category: 'workshop', label: 'Workshop Grand Interior Doors', position: [0, 0, -47], reach: 4.5, sceneSpace: 'overworld', interactionKind: 'action', notes: 'Enters the multi-room explorable Santa Workshop interior.' },
 { id: 'v5:workshop:station:design', category: 'workshop', label: 'Toy Design Drafting Table', position: [-9.8, 0, -5.8], sceneSpace: 'workshop-interior', interactionKind: 'station', notes: 'Select blueprints (train, bear, robot, nutcracker, sleigh).' },
 { id: 'v5:workshop:station:assembly', category: 'workshop', label: 'Main Conveyor Assembly Line', position: [-1.5, 0, -2.0], sceneSpace: 'workshop-interior', interactionKind: 'station', notes: 'Animated conveyor carrying toys toward painting bay.' },
 { id: 'v5:workshop:station:paint', category: 'workshop', label: 'Painting & Customization Bench', position: [7.2, 0, -5.8], sceneSpace: 'workshop-interior', interactionKind: 'station', notes: 'Color pots, brushes, and custom paint hook.' },
 { id: 'v5:workshop:station:testing', category: 'workshop', label: 'Miniature Train Test Oval', position: [-9.5, 0, 3.2], sceneSpace: 'workshop-interior', interactionKind: 'station', notes: 'Live animated miniature train running figure oval.' },
 { id: 'v5:workshop:station:wrapping', category: 'workshop', label: 'Ribbon & Gift Wrapping Table', position: [1.8, 0, 3.4], sceneSpace: 'workshop-interior', interactionKind: 'station', notes: 'Opens existing ToyWorkshopModal or V6 station game.' },
 { id: 'v5:workshop:station:storage', category: 'workshop', label: 'Finished Present Storage Racks', position: [10.4, 0, 2.2], sceneSpace: 'workshop-interior', interactionKind: 'collectible', notes: 'Stacked presents awaiting cargo dispatch.' },
 { id: 'v5:workshop:station:dispatch', category: 'workshop', label: 'Cargo Dispatch & Sleigh Chute', position: [1.5, 0, 8.2], sceneSpace: 'workshop-interior', interactionKind: 'action', notes: 'Connects conceptually to outdoor cargo spur at [14, -42] & sleigh pad at [12, -39].' },
 { id: 'v5:workshop:station:lounge', category: 'workshop', label: 'Elf Hearth & Cocoa Break Room', position: [-10.2, 0, 8.4], sceneSpace: 'workshop-interior', interactionKind: 'seat', notes: 'Cozy elf benches, cocoa urn, and glowing fireplace.' },

 // Plaza & Tree
 { id: 'v5:tree:star-topper', category: 'tree', label: 'Grand Tree Bethlehem Star', position: [0, 14.3, 0], sceneSpace: 'overworld', interactionKind: 'viewpoint', notes: 'Primary lighting ceremony crescendo focal point.' },
 { id: 'v5:tree:plaza-stage', category: 'tree', label: 'Tree Ceremony Viewing Ring', position: [0, 0, 16.5], sceneSpace: 'overworld', interactionKind: 'trigger', notes: 'Ideal spawn & ceremony camera framing plaza + spires.' },
 { id: 'v5:garden:vista', category: 'garden', label: 'Cathedral Christmas Gardens', position: [24, 0, -34], sceneSpace: 'overworld', interactionKind: 'viewpoint', notes: 'Sculpted topiary parterre framing unobstructed view of Cathedral west front.' },

 // Underground Network
 { id: 'v5:tunnel:enter-pedestrian', category: 'tunnel', label: 'Enter Underground Crystal Caverns', position: [-15.2, 0, 11], reach: 4.5, sceneSpace: 'overworld', interactionKind: 'action', notes: 'Walkable exploration entrance directly from main city.' },
 { id: 'v5:tunnel:enter-sleigh', category: 'tunnel', label: 'Launch Sleigh Tunnel Adventure', position: [-24.5, 0, 11], reach: 4.8, sceneSpace: 'overworld', interactionKind: 'action', notes: 'Launches upgraded SleighTunnelGame arcade run.' },
 { id: 'v5:tunnel:secret-vault', category: 'tunnel', label: 'Secret Cavern Present Chamber', position: [14, 0, -28], sceneSpace: 'underground-network', interactionKind: 'collectible', notes: 'Hidden gift vault reward chamber inside eastern branch.' },
 { id: 'v5:tunnel:frozen-falls', category: 'tunnel', label: 'Subterranean Frozen Waterfall', position: [0, 0, -18], sceneSpace: 'underground-network', interactionKind: 'viewpoint', notes: 'Ice curtain illuminated by aurora teal reflections.' },
 { id: 'v5:tunnel:exit-city', category: 'tunnel', label: 'Return to City Boulevard', position: [0, 0, 15.5], sceneSpace: 'underground-network', interactionKind: 'action', notes: 'Exits back to [-20, 14] in main village.' },

 // Cinematic Camera Anchors
 { id: 'v5:cam:spawn-hero', category: 'camera', label: 'Hero Spawn Framing', position: [0, 4.6, 30.5], sceneSpace: 'overworld', interactionKind: 'viewpoint', notes: 'Frames Grand Tree, Fountain, Clock Tower, and Cathedral spires in distance.' },
 { id: 'v5:cam:bell-tower', category: 'camera', label: 'Bell Tower Panorama', position: [44, 24.5, -45.5], sceneSpace: 'overworld', interactionKind: 'viewpoint', notes: 'Looks SW across Christmas Gardens, Grand Plaza & Workshop.' },
] as const;

export const v5Cinematics: Record<V5CinematicId, V5CinematicSpec> = {
 'cathedral-candlelight': {
  id: 'cathedral-candlelight',
  title: 'Candlelight Cathedral Service',
  subtitle: 'Glide down the glowing nave past stained glass & votive candles',
  icon: '🕯️',
  duration: 14,
  sceneSpace: 'cathedral-interior',
  npcZones: ['v5:cathedral:nave-altar', 'v5:cathedral:choir'],
 },
 'choir-procession': {
  id: 'choir-procession',
  title: 'Christmas Choir Procession',
  subtitle: 'Follow the lantern avenue from the Plaza to the Cathedral steps',
  icon: '🎶',
  duration: 15,
  sceneSpace: 'overworld',
  npcZones: ['v5:cathedral:courtyard', 'v5:garden:vista'],
 },
 'workshop-dispatch': {
  id: 'workshop-dispatch',
  title: "Santa's Gift Dispatch",
  subtitle: 'Watch presents move from assembly to cargo train & sleigh pad',
  icon: '🎁',
  duration: 12,
  sceneSpace: 'overworld',
  npcZones: ['v5:workshop:door', 'v5:rail:station:workshop'],
 },
 'express-journey': {
  id: 'express-journey',
  title: 'Polar Express Grand Tour',
  subtitle: 'Sweep along the bridges, stations & cathedral curve',
  icon: '🚂',
  duration: 18,
  sceneSpace: 'overworld',
  npcZones: ['v5:rail:station:central', 'v5:rail:station:cathedral'],
 },
 'mountain-chapel': {
  id: 'mountain-chapel',
  title: 'Mountain Chapel Reflection',
  subtitle: 'Peaceful twilight vista overlooking the illuminated village',
  icon: '⛰️',
  duration: 13,
  sceneSpace: 'overworld',
  npcZones: ['v5:chapel:overlook'],
 },
 'bell-tower-view': {
  id: 'bell-tower-view',
  title: 'Bell Tower Observation',
  subtitle: 'Soar around St. Nicholas spires above the entire winter valley',
  icon: '🔔',
  duration: 14,
  sceneSpace: 'overworld',
  npcZones: ['v5:cathedral:bell-tower'],
 },
 'underground-sleigh': {
  id: 'underground-sleigh',
  title: 'Crystal Cavern Sleigh Run',
  subtitle: 'Glide through glowing ice crystals & frozen subterranean falls',
  icon: '💎',
  duration: 13,
  sceneSpace: 'underground-network',
  npcZones: ['v5:tunnel:frozen-falls', 'v5:tunnel:secret-vault'],
 },
};
