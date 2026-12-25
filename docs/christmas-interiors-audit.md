# Christmas Village — Building Interiors & Playable Activities Audit

| Building | ID | Entrance `[x, z]` | Interior Scene | Playable Activity | Mechanics | Persistence | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Santa's Workshop** | `workshop` | `[0, -47.2]` | `WorkshopInteriorV5` | Toy Factory (Orders, Craft, Paint, Test, Wrap, Dispatch) | Multi-room walk, workbench studio, rail cargo dispatch | `wonderlaand-christmas-v6` | Playable |
| **Hot Cocoa Stand** | `cocoa` | `[-39, -15]` | `CocoaCafeWorld` | Barista Cocoa Crafter | Base selection, live timing steam gauge, toppings | Session + coins | Playable |
| **Gingerbread Bakery** | `ginger` | `[-39, 3]` | `GingerBakeryWorld` | Cookie Decorator & Oven | Shapes, live oven pull timing gauge, icing toppings | Session + coins | Playable |
| **Winter Boutique** | `scarf` | `[-52, -15]` | `ScarfAtelierWorld` | Elf Knitwear & Loom Studio | Pattern weaving, live avatar scarf equip | Avatar save | Playable |
| **Toy & Bell Stall** | `bells` | `[-52, 3]` | `BellMusicWorld` | Bell Music Studio | 6-bell interactive melody play (`1–6` keys / clicks) | Session + coins | Playable |
| **Hollyhock Cottage** | `house:mint` | `[-28, -28.5]` | `HouseWorld('mint')` | Grandmother's 3×3 Memory Puzzle | Tile-swap Christmas postcard puzzle + secret recipe tin | `wonderlaand-house-progress-v1` | Playable (NEW) |
| **Berrybough Lodge** | `house:cranberry` | `[-44, -28.5]` | `HouseWorld('cranberry')` | Inventor's Clockwork Gears | 4 rotating 3D brass gears aligned to golden markers + secret hatch | `wonderlaand-house-progress-v1` | Playable (NEW) |
| **Snowbell Chalet** | `house:cream` | `[-60, -28.5]` | `HouseWorld('cream')` | Artist's Ornament & Card Studio | Freehand canvas painting + stamps shown live on 3D easel + secret sketchbook | `wonderlaand-chalet-art-v1` | Playable (NEW) |
| **Starlight Villa** | `house:blue` | `[-44, -50.5]` | `HouseWorld('blue')` | Musician's Holiday Piano | Watch-and-repeat 6-key melody game + free play + secret snow globe | `wonderlaand-house-progress-v1` | Playable (NEW) |
| **St. Nicholas Cathedral** | `church` | `[44, -42.5]` | `CathedralInteriorV5` | Candles, Choir, Prayer & Bells | Peaceful candle lighting, reflection, organ & bells (zero timers) | `wonderlaand-christmas-v6` | Peaceful |
| **Mountain Chapel** | `chapel` | `[98, -13.5]` | `MountainChapelInteriorV5` | Alpine Sanctuary Reflection | Peaceful candles & valley vista reflection | `wonderlaand-christmas-v6` | Peaceful |
| **Santa's Castle** | `castle` | `[0, -99.5]` | `CastleInterior` | Grand Hall & Crown Discovery | Explore royal hall & collect crown keepsake | Village progress | Playable |
| **Crystal Caverns** | `cavern` | `[-14.4, 11.9]` | `UndergroundCavernV5` | Cavern Walk & Sleigh Tunnel | Walkable crystal caverns + arcade sleigh runs | Arcade progress | Playable |
| **Aurora Cabin** | `cabin` | `[-48, 69]` | `DiscoveryRoom` | Secret Fireplace Hideout | Discover keepsake & aurora shelter | Village progress | Peaceful |

## Reusable Interior Registry
- Source of truth: [src/game/christmas-interiors.ts](../src/game/christmas-interiors.ts)
- Unique 3D residential interiors: [src/game/christmas-house-worlds.tsx](../src/game/christmas-house-worlds.tsx)
- Interactive residential gameplay docks: [src/app/components/christmas-house-panel.tsx](../src/app/components/christmas-house-panel.tsx)
