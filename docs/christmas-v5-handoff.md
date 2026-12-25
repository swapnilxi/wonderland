# Wonderland V5 — Grand Christmas World Expansion Handoff

## 1. Overview & Preserved Systems

Wonderland V5 expands the authored Christmas Village at `/world/christmas-village` while preserving every existing V1–V4 route, save key, multiplayer room hook, wardrobe system, vehicle physics, Polar Obby course, Arcade games, Tree Decoration Studio, and Toy Workshop Bench.

All new identifiers and spatial integration points are defined canonically in [src/game/christmas-v5-registry.ts](file:///Users/abundant-swapnil/Documents/Coding/wonderland/wonderland/src/game/christmas-v5-registry.ts).

### Coordinate System & Hierarchy
- **Engine**: React Three Fiber (`Three.js` 0.183), right-handed Y-up, `1 unit = 1 meter`.
- **Origin**: `(0, 0, 0)` = Center of Grand Christmas Plaza / Giant Christmas Tree.
- **Cardinal Axes**: North = `-Z`, South = `+Z`, East = `+X`, West = `-X`.
- **World Radius**: `162m` (`WORLD_RADIUS` in [src/game/christmas-village-data.ts](file:///Users/abundant-swapnil/Documents/Coding/wonderland/wonderland/src/game/christmas-village-data.ts)).
- **Ground Height**: Dynamic heightmap queried via `villageGround(x, z)`.
- **Naming Convention**: `v5:<domain>:<name>[:<slot>]`. Existing V1–V4 IDs remain unchanged.

---

## 2. Implemented V5 Environments & Visual Upgrades

| Destination | Module | Key Improvements |
| --- | --- | --- |
| **Grand Gothic Cathedral District** | [src/game/christmas-v5-cathedral.tsx](file:///Users/abundant-swapnil/Documents/Coding/wonderland/wonderland/src/game/christmas-v5-cathedral.tsx) | Rebuilt St. Nicholas Cathedral (`[44, y, -54]`) with cruciform nave, side aisles, crossing transepts, flying buttresses & pinnacles, crisp pitched slate-and-snow roofs with stone gables (eliminating V3 roof clipping), semicircular sanctuary apse, twin illuminated west Gothic spires (~37m), crossing lantern flèche, swinging carillon bell, 12-wedge leaded Rose Window with stone tracery, recessed oak double portal with wreath, grand ceremonial stair, and peaceful Cloister Courtyard. |
| **Cathedral Interior** | `CathedralInteriorV5` | Vaulted barrel ceiling with stone columns & Gothic ribs, stained-glass floor projections, subtle volumetric light shafts, carved pews with crimson cushions, elevated marble sanctuary & altar, grand 15-pipe golden organ, choir seating stalls, **left side chapel Nativity crèche**, **right prayer chapel**, **interactive votive candle stations** (west & east), carved oak reflection/confessional alcove, bell tower spiral stair, chandeliers, sanctuary trees, and Silent Night hymn bell. |
| **Silverglass Mountain Chapel** | `MountainChapelV5` & `MountainChapelInteriorV5` | Dedicated alpine timber-and-stone chapel perched at `[98, y, -18]` overlooking the Frozen Lake, River Valley, and Cathedral spires; reachable near Mountain Railway Station & north trail. Includes panoramic aurora sanctuary window and candlelit altar. |
| **Christmas Gardens** | `ChristmasGardensV5` in [src/game/christmas-v5-world-assets.tsx](file:///Users/abundant-swapnil/Documents/Coding/wonderland/wonderland/src/game/christmas-v5-world-assets.tsx) | Snow-covered parterre courtyard (`[26, 0, -35]`) with stone vista walkway, reflection font, glowing garden arches, frosted topiary spheres, and bollards framing an unobstructed sightline from the Plaza toward the Cathedral. |
| **Santa's Workshop & Multi-Room Interior** | [src/game/christmas-v5-workshop.tsx](file:///Users/abundant-swapnil/Documents/Coding/wonderland/wonderland/src/game/christmas-v5-workshop.tsx) | Added `WorkshopCargoAnnexV5` east loading bay (`[12.8, 0, -50.2]`) linking Workshop to the railway cargo depot & sleigh pad. Added explorable **8-room `WorkshopInteriorV5`**: (1) Toy Design Studio, (2) Mechanical Assembly Floor with moving conveyor belt & giant clockwork gear, (3) Painting & Customization Bay, (4) Mechanical Toy Testing Track with live miniature train oval, (5) Gift Wrapping Gallery (opens `ToyWorkshopModal`), (6) Finished Present Storage Vault, (7) Gift Loading & Dispatch Chute, (8) Elf Hearth & Cocoa Lounge. |
| **Grand Christmas Tree Plaza** | `GrandChristmasTreeV5` | Replaced 5-cone V3 tree with 6 lush frosted evergreen tiers, spiraling golden garland tube, **24 named sculpted ornament attachment points** (`v5:tree:ornament:01..24` — baubles, bells, finials, icicles), 60 animated fairy lights live-bound to `TreeDesign` (`warm`, `aurora`, `chase`, `sparkle`), multi-point 3D Bethlehem star topper, circular stepped stone-brass-and-snow ceremonial ring, and 8 uniquely wrapped base presents. |
| **Polar Express & Railway Network** | `PolarExpressConsistV5` & `RailwayNetworkV5` | Upgraded consist along existing `trainRoute` (preserving all boarding & test hooks): Hero North Star Steam Locomotive (brass cowcatcher, boiler bands, festive wreath, flared brass stack, headlamp + volumetric beam, animated spoked wheels & connecting side rods, rising steam puffs), Coal & Pinewood Tender, Starlight Passenger Coach, Hot Chocolate Lounge Car, Gift Cargo Flatcar (wrapped presents + mini spruce), and Panoramic Observation Tail Car. Added scenic **Mountain Spur** track crossing **North & South Stone River Viaducts**, 5 railway signal gantries, 5 additional station platforms, and a train maintenance siding yard near the workshop. |
| **Grand Tunnel Portal & Underground Caverns** | [src/game/christmas-v5-underground.tsx](file:///Users/abundant-swapnil/Documents/Coding/wonderland/wonderland/src/game/christmas-v5-underground.tsx) | Replaced V3 gray rib-cage at `[-20, -2]` with a dressed-granite **Triple-Arch Alpine Portal** draped in a forested snow mound: Center = high-clearance Railway Arch; East = clickable **Pedestrian Crystal Cavern Gallery** (`undergroundInside`); West = clickable **Magical Sleigh Launch Gate** (`SleighTunnelGame`). `UndergroundCavernV5` provides vaulted arches, continuous side rail tracks, glowing cyan/amethyst ice crystals, subterranean stone railway bridge with **animated passing express**, frozen shimmering waterfall, recovery checkpoint pockets, and collectible **Secret Present Vault** (`keepsake: 'cavern-present'`). Also upgraded `SleighTunnelGame` tunnel arches with glowing ice crystals & green recovery beacons. |
| **Cinematics & Atmosphere** | [src/game/christmas-v3-atmosphere.ts](file:///Users/abundant-swapnil/Documents/Coding/wonderland/wonderland/src/game/christmas-v3-atmosphere.ts), [src/game/christmas-v3-landmarks.tsx](file:///Users/abundant-swapnil/Documents/Coding/wonderland/wonderland/src/game/christmas-v3-landmarks.tsx) | Added 7 new skippable cinematic tracks alongside the 5 existing V3 cinematics: `cathedral-candlelight`, `choir-procession`, `workshop-dispatch`, `express-journey`, `mountain-chapel`, `bell-tower-view`, and `underground-sleigh`. |

---

## 3. Interaction & Scene Object Identifiers

All canonical anchors live in `v5Anchors` inside [src/game/christmas-v5-registry.ts](file:///Users/abundant-swapnil/Documents/Coding/wonderland/wonderland/src/game/christmas-v5-registry.ts):

- **Cathedral (`overworld` & `cathedral-interior`)**:
  `v5:cathedral:doors`, `v5:cathedral:bell-tower`, `v5:cathedral:courtyard`, `v5:cathedral:nave-altar`, `v5:cathedral:nativity`, `v5:cathedral:candles-west`, `v5:cathedral:candles-east`, `v5:cathedral:side-chapel-east`, `v5:cathedral:organ`, `v5:cathedral:choir`, `v5:cathedral:confessional`, `v5:cathedral:tower-stair`, `v5:cathedral:hymn-bell`
- **Mountain Chapel (`overworld` & `mountain-chapel-interior`)**:
  `v5:chapel:exterior-door`, `v5:chapel:altar`, `v5:chapel:overlook`
- **Workshop (`overworld` & `workshop-interior`)**:
  `v5:workshop:door`, `v5:workshop:cargo-annex`, `v5:workshop:station:design`, `v5:workshop:station:assembly`, `v5:workshop:station:paint`, `v5:workshop:station:testing`, `v5:workshop:station:wrapping`, `v5:workshop:station:storage`, `v5:workshop:station:dispatch`, `v5:workshop:station:lounge`
- **Grand Tree & Gardens (`overworld`)**:
  `v5:tree:grand-plaza-centerpiece`, `v5:tree:star-topper`, `v5:tree:plaza-stage`, `v5:tree:ornament:01..24`, `v5:garden:cathedral-parterre`, `v5:garden:vista`
- **Railway & Tunnel (`overworld` & `underground-network`)**:
  `v5:rail:network`, `v5:rail:station:workshop|lake|central|market|cathedral|forest|mountain|cavern`, `v5:rail:bridge:north-river|south-river|forest-gully|cavern-chasm`, `v5:rail:signal:*`, `v5:rail:maintenance-yard`, `v5:train:consist`, `v5:train:locomotive`, `v5:tunnel:portal-complex`, `v5:tunnel:underground-network`, `v5:tunnel:enter-pedestrian`, `v5:tunnel:enter-sleigh`, `v5:tunnel:frozen-falls`, `v5:tunnel:secret-vault`, `v5:tunnel:exit-city`
- **Camera Viewpoints**:
  `v5:cam:spawn-hero`, `v5:cam:bell-tower`

---

## 4. Railway Routes & Tunnel Topology

- **Live Active Consist Path**: Continues running smoothly on `trainRoute` from [src/game/christmas-village-v2.ts](file:///Users/abundant-swapnil/Documents/Coding/wonderland/wonderland/src/game/christmas-village-v2.ts) for 100% compatibility with existing boarding prompts (`train`, `train-lake`, `train-plaza`) and Playwright tests.
- **Proposed V6 Expanded Grand Circuit**: `v5GrandRailPoints` (20-point closed circuit covering Central, Market, Forest, Lake, Cathedral, Workshop Cargo Depot, and Underground Tunnel Portal).
- **Mountain Spur Track (rendered)**: `v5MountainSpurPoints` crossing the North & South river stone viaduct bridges past Silverglass Mountain Station.
- **Train Clearance Spec (`v5TunnelLayout.trainClearance`)**: `minWidthM: 4.8`, `minHeightM: 6.4`, `trackGaugeM: 1.2`.
- **Underground Sleigh Lanes**: West (`x: -5.2`), Center (`x: 0`), East (`x: +5.2`) with 4 recovery checkpoint bays (`entry`, `bridge`, `vault`, `north`).

---

## 5. Known Technical Constraints & V6 Integration Roadmap

### Technical Constraints
- **Interior Scene Switching**: Like V3/V4 (`churchInside`, `castleInside`, `activeShop`), the new V5 interiors (`workshopInside`, `undergroundInside`, `chapelInside`) swap into dedicated interior Three.js rooms with smooth camera sway and exit triggers rather than streaming live geometry inside the outer basin mesh. This preserves fast frame times on mobile and headless Chromium/SwiftShader.
- **Collision Bounds**: Updated `villageColliders` covers the enlarged Cathedral plinth (`hw: 11.6, hd: 14.1`) and Workshop Cargo Annex (`hw: 2.8, hd: 4.2`). Mountain Chapel sits on elevated ridge terrain outside main flat plaza traffic.
- **Chrome DevTools MCP**: Remote debugging was not active in the local Chrome session during this build, so automated visual verification ran via the project's Playwright Chromium WebGL/SwiftShader runner (`tests/christmas-village-v5.spec.ts`).

### Remaining Functionality for Codex V6
1. **Per-ornament interactive raycast placement**: Hook `v5:tree:ornament:01..24` into a live in-world drag/click state synced with `TreeDesign` and persisted to `localStorage`.
2. **Individual Workshop Station Mini-Games**: Bind `v5:workshop:station:design|assembly|paint|testing|storage|dispatch` directly to the V4 gameplay activities (`toy`, `wrap`, etc.) and elf NPC shift schedules.
3. **Full Consist Routing onto `v5GrandRailPoints` & Switchable Mountain Spur**: Migrate train simulation curve once boarding triggers are wired for all 8 `v5RailwayStations`, plus interior carriage camera seating using `v5CarriageSpecs[].seatOffsets`.
4. **Cathedral Persistent Lit Candles, Choir NPCs & Organ Audio**: Persist `cathedralCandles` across reloads, stage NPC choir singers along `v5:cathedral:choir` during scheduled ceremonies, and wire pipe organ chord synthesis via `christmasAudio`.
5. **Free-Walkable Physics inside `CathedralInteriorV5`, `WorkshopInteriorV5`, and `UndergroundCavernV5`**: Replace fixed interior orbit sway with full WASD/touch movement collision meshes inside each hall.
6. **Scheduled Ceremony Director**: Synchronize Plaza tree lighting waves, NPC gathering rings, music transitions, snowfall surge, and fireworks cues.
7. **Live Tunnel-to-Overworld Transitions**: Upgrade `SleighTunnelGame` with seamless exit portals into both `city-south` and `city-north` boulevard locations and checkpoint respawn recovery.

---

## 6. Verification & QA Results

- **TypeScript Check**: `npx tsc --noEmit` — passed with 0 errors.
- **Production Build**: `npm run build` (`next build --webpack`) — passed cleanly.
- **Playwright V5 Visual QA**: `tests/christmas-village-v5-qa.spec.ts` — passed (`1/1`, zero console/page errors) across spawn plaza, cathedral exterior & interior, Christmas gardens, Santa's Workshop exterior & 8-room interior, tunnel portal, underground crystal caverns, mountain chapel, daylight afternoon plaza, and mobile portrait (`390×844`).
- **Final Refinement Pass Applied**:
  - Separated `.cv-prompt-bar` (`bottom: 136px`) from `.cv-v6-actions` (`bottom: 68px`) and `.cv-v6-caption` (`bottom: 192px`) to eliminate bottom-prompt overlap in Cathedral, Workshop, and Crystal Caverns interiors.
  - Fixed mobile top-bar overflow sliver with a clean 2-row header + full-width horizontal scroll nav and comfortable thumb gap between D-pad and Jump button.
  - Brightened `UndergroundCavernV5` (glacier-blue fog, hemisphere bounce light, brighter floor/arches) and `WorkshopInteriorV5` (warmer overhead & wood/brick lighting).
  - Pulled back interior cameras (`churchInside`, `workshopInside`, `undergroundInside`) and outdoor arrival viewpoints (`church`, `gardens`, `chapel`, `tunnel`) for fuller silhouettes.
  - Raised foreground plaza string-light garland (`y: 6.2`) so cables frame the Grand Tree cleanly, offset `star-plaza` off-axis (`[4.6, 15.8]`) from the fountain centerpiece, and brightened the **Afternoon** daylight preset.

### Additional Integrated Modules (Present in Current Checkout)
- **Live V5/V6 Railway, Ceremonies & Progress**: `src/game/christmas-railway.ts`, `src/game/christmas-ceremonies.ts`, `src/game/christmas-v6-progress.ts`, `src/game/christmas-v6-scenes.tsx`, `src/app/components/christmas-v6-ui.tsx`.
- **Interactive Shop Worlds & Upgraded Wardrobe**: `src/game/christmas-shop-worlds.tsx`, `src/app/components/christmas-shop-panel.tsx`, plus expanded character customization and original **Mizuka** preset in `src/game/avatar.ts` / `src/game/wardrobe-avatar.tsx`.
