# Christmas Village V6

The authored village opens at [wonderlaand.vercel.app/world/christmas-village](https://wonderlaand.vercel.app/world/christmas-village). The legacy path `/url/id=christmas-village` redirects there. The entrance has a screenshot from the game, a share button, and Christmas-specific Open Graph metadata. It can display the postcard on devices without WebGL 2 and initializes the 3D scene when a player enters.

## What changed

| Area | V6 behavior |
| --- | --- |
| Grand tree | Tap branch, gift, and topper attachments, or use the keyboard-selectable list. Move, replace, and remove decorations, undo edits, and save the layout and lighting pattern. A lighting ceremony brings in villagers and snow. |
| Toy factory | Six recipes go through parts, ordered assembly, two paint colors, animated checks, wrapping, and storage or dispatch. An interrupted check must be run again. The draft saves after each completed step. |
| North Star railway | One elapsed-time timetable drives all eight stops and six cars. The train runs regardless of where the player is. Two tight turns were widened, and the same route drives the rails, cabin views, and cavern train. Players can wait for a train, walk the coach aisle, sit, switch cars, request the next exit, and talk to the conductor. |
| Yard practice | Drive a workshop engine on a separate track. Use the throttle and brake to stop in the gold loading band. Snow buffers recover overshoots. |
| Gift delivery | Depot staff load dispatched gifts onto the train. Passengers can unload them at Christmas Market Halt and take them to Maribel. Kept gifts can be sent later. |
| Caverns and sleigh | The city portal gives direct access to walkable caverns. Practice, timed, collection, and advanced modes use separate sleigh lanes. Crystals send the sleigh back to a checkpoint, while the real-time express runs behind a barrier. Pauses, restarts, touch controls, local records, and a scenic exit are available. |
| Cathedral and chapel | Votive candles, intentions, and prayer text save on the device. Players can sit or kneel, use a quiet camera, ring individual ropes, and play the pipe organ. The service, choir, vigil, and procession use the same cue timeline. A procession can be joined after it has started. |
| Audio | The build includes two spoken cues, the candlelight procession instrumental, and the North Star Express departure sound made with Sound. The choir scene uses the project’s existing organ rendition. The Christmas reading is from the [World English Bible, Luke 2:10](https://ebible.org/engwebpb/LUK02.htm). |

## Audit and architecture

V5 already had detailed scenes, an elapsed-time railway sampler, and draft implementations for the tree, factory, cathedral, and passenger cabins. The audit found carriage compression at two sharp turns, a train-dodging course shared across entry points, stale overworld prompts in arcade mode, and a published page that could inherit a saved scene or birthday sharing metadata. V6 widens the track at both turns, replaces the sleigh activity, and gives the village a dedicated entrance. The city path starts on the cavern side of the portal, away from the railway arch.

V6 reuses the Three.js world, the shared railway sampler, local save helpers, the interior navigation surfaces, the audio mixer, and the existing arcade HUD and avatar controls. Decorations, toys, gifts, and sleigh records use `wonderland-christmas-v6`. Reflections and candles use `wonderland-christmas-private-reflection`. Earlier save keys are still read. Private reflection text is kept in browser storage and never enters co-op messages or ceremony audio.

## Verification

The isolated release snapshot kept V6 gameplay separate from the concurrent wardrobe work. The production build passed TypeScript and Next.js checks. After promotion, a Chromium guest followed the legacy redirect, entered the 3D village, and opened locomotive practice. The public route served the Christmas title and Open Graph metadata to a LinkedIn crawler user agent. The linked JPEG and cathedral narration both returned HTTP 200. The public Birthday, Park, and Explore Worlds routes also returned HTTP 200.

`tests/christmas-village-v6.spec.ts` covers route spacing and tunnel alignment, sleigh-course recovery, the public landing and fallback, saved tree edits, a full toy-to-rail-to-Maribel delivery, the cabin, candles and private prayer, cathedral cues, procession entry, locomotive practice, and touch controls. All 16 selected browser and simulation checks passed after rerunning three legacy checks with selectors and steps that match the current interfaces. The compatibility checks covered existing vehicle controls, photo export, generated worlds, direct world links, and the Sweet Shop activity.

- [Public postcard](../public/christmas-village.jpg)
- [Tree decoration](christmas-v6-qa/v6-tree-decorating.png)
- [Wrapping a factory gift](christmas-v6-qa/v6-factory-wrap.png)
- [Passenger cabin](christmas-v6-qa/v6-passenger-cabin.png)
- [Cathedral choir](christmas-v6-qa/v6-cathedral-choir.png)
- [Mobile sleigh course](christmas-v6-qa/v6-mobile-sleigh.png)
- [Locomotive practice](christmas-v6-qa/v6-yard-parked.png)

## Performance

The public entrance renders zero canvases before entry. Compact terrain uses 46,208 triangles, down from 103,968. Low graphics renders at 0.68× device-independent resolution, down from 0.8×. The grand tree updates its instanced lights at up to 24 Hz, and procession positions move in the render loop instead of rerendering the village on each timing tick. High graphics keeps the full terrain resolution.

The samples ran for five seconds after warm-up at a 1,200 × 630 CSS-pixel viewport in headless Chromium with SwiftShader.

| Plaza profile | Frames in sample | Median interval | 95th-percentile interval |
| --- | ---: | ---: | ---: |
| Before terrain and resolution changes | 24 | 200 ms | 417 ms |
| After changes | 29 | 167 ms | 317 ms |

These figures describe the software renderer on the test machine. Frame timing on physical phones depends on the device and its GPU.

## Limits

The passenger interior uses a carriage-local coordinate system with cabin switches. The passenger railway runs on its own timetable during the separate yard activity. Train schedules and ceremonies are per browser session. The stop list and countdowns use the same clock as the animation. Progress is local to the browser, including the personal sleigh records. The choir depicts an ensemble with organ accompaniment.
