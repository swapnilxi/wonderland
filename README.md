# Bhavna’s Wonderland

A sealed birthday letter opens into a connected 3D toy town. Enter through the main gate to follow the birthday journey, or choose **Explore freely** at the ticket.

## Run locally

```sh
./.startup.sh
```

The script installs dependencies when needed and starts Next.js. Set `PORT` or `HOST` to override the defaults. `npm run build` exports the production site to `out/`.

## Explore

- **Follow the journey.** Walk or drive along the arrows. The guide advances after each activity, from the grand gift and midnight fireworks to dinner, the cinema and the penguins. Open the guide to skip a stop, revisit it or pause the route.
- **Walk.** Use the joystick, WASD or arrow keys. Swipe or drag to look around. Pinch or spread on the scene to zoom, or use the mouse wheel. Tap a nearby character or object, use the contextual button or press E.
- **Drive.** Use the gold car icon at the bottom right to call a toy car to a free spot nearby. Steer with the left joystick or A and D. Hold the pedals or W and S to drive. Use the horn icon or H. Camera angles and sightseeing mode are under Driving options.
- **Play the rides.** Board and press Start ride. Speed up the Ferris wheel or switch cabins, boost and brake on the coaster, choose a carousel horse and make it hop, or spin a teacup left and right. You can pause or switch views from the ride controls.
- **Navigate.** Search for a stop on the map, then pin a trail or use its Go button for fast travel.
- **Play with one thumb.** In Settings, switch the joystick to either side or choose One-thumb joystick to steer and accelerate together.
- **Open the grand gift.** Find the red and gold box in the center plaza. After the reveal, open any of the three smaller gifts or replay the reveal from Surprise gifts.
- **Celebrate.** Tap the sky or open Fireworks & daylight from the town menu to see the midnight garden. The sky show restores your viewpoint at the end and can be skipped or replayed. Day and night each last five minutes by default.
- **Listen.** Opening the envelope starts the original soundtrack. The music icon toggles sound, and Settings has volume, graphics and reduced-motion controls.

The illustrated ticket also works on devices without WebGL 2.

## Configuration and assets

Edit `src/game/config.ts` for the event, places, discoveries, cars, timing and graphics. The route order and stop labels are in `src/game/journey.ts`. Add licensed MP4s in `public/videos/` and list them in `birthday.movies`. The included short is an original 30-second H.264 MP4 with AAC audio, preloaded in an inline HTML video element and displayed using Three.js VideoTexture. It starts on approach and pauses on exit.

The invitation illustration was generated for the project. The 3D models, animation and Web Audio soundtrack are original procedural work.

## Test and deploy

```sh
npm run build
npx playwright install chromium
npm test
```

Set `BROWSER_PATH` to use a local Chromium-family browser. The browser tests cover the ticket fallback, guided and free exploration, seated dinner, fireworks in both orientations, cinema, simultaneous touch driving, park entry and penguins. They advance the browser clock to test the five-minute cycle.

The Vercel project uses the Next.js preset and the static export. Deploy from the linked directory with `npx vercel --prod`. No server-side secrets, databases or paid APIs are required.
