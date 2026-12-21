# Wonderland V4 engineering plan

## Audit

| Area | Finding | Implementation |
| --- | --- | --- |
| Routes | Saved world IDs and query links already load the authored village, with a bundled fallback. Generated scenes and Birthday Wonderland have separate entry points. | Keep the existing routes. Scope the village journal to its authored world ID and keep compatible equipment in a player-wide profile. |
| Rendering and assets | The village uses a lazily loaded Three.js canvas, procedural assets, instancing, adaptive quality and a paused preview renderer. | Preserve that pipeline. Reuse meshes and attach props to the existing scene. Keep simulation updates outside the React render loop. |
| Character and vehicles | The wardrobe and vehicle registries are shared. Walking, jumping and driving still live inside the village frame callback. Large frame gaps discard movement time. | Share bounded simulation steps and safe-point queries. Use the existing avatar and vehicle formats for loadouts and preferred rides. |
| Interaction and NPCs | Most actions are gated by a local switch. Resident meshes move independently from their interaction coordinates. The fox follows a straight line. | Resolve prompts and clicks against the same live positions. Give residents schedules and use obstacle-aware motion for companions. |
| Activities and events | Existing race checkpoints and snowball physics are playable. Several other interactions immediately award a result. Event time checks are spread across scene components. | Add validated activity sessions with in-world inputs, scoring and replay. Drive gameplay event edges from a resumable clock and configured windows. |
| Audio | The village already has a gesture-gated audio engine with separate buses. The birthday soundtrack has different assets and lifecycle. | Keep both renderers and expose a small audio-cue interface for shared systems. Route village cues through the existing mix. |
| Save data | Avatar, audio, older village progress and party progress already have local keys. No village checkpoint, active activity or shared loadout is saved. | Add a versioned profile and per-world session. Import legacy records and keep their established keys readable. Throttle location writes and flush on exit or page hide. |
| Touch and testing | The village supports an on-screen directional pad and touch orbit. Existing browser coverage checks routing, wardrobe, garage and photo export. | Preserve those controls and test quest completion, retry, profile migration, resume and touch interaction. Use an isolated SQLite database for the wider suite. |

## Delivery phases

1. Add save codecs, quest objectives, activity rules, event edges and navigation primitives with deterministic tests.
2. Bind the services to village content. Connect NPC schedules, four quest lines, replayable activity stations, companions and player progression.
3. Verify the real routes and controls in desktop and mobile browser automation. Compare any wider-suite failures with the prior build before treating them as regressions.

The checkout contains the current village implementation and the existing visual refinements. It has no separately runnable V1, V2 and V3 branches. The older save format and the current runtime are both covered by migration tests.
