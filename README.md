# Wonderlaand

A sealed birthday letter opens into a connected 3D toy town. Enter through the main gate to follow the birthday journey, or choose **Explore freely** at the ticket.

## Run locally

```sh
./.startup.sh
```

The script installs dependencies when needed and starts Next.js. Set `PORT` or `HOST` to override the defaults. `npm run build` builds the production Next.js app. Run `npm start` to serve it.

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

## Explore worlds

The **Explore worlds** gate beside the town entrance, or the gate button in the HUD, asks for consent before opening an experimental world viewer. The **Open next world** button creates another code-made scene without a fixed limit. Guests can choose Toy, Christmas, or Cyberpunk style and describe a world in the text box. The scene uses code alone unless the host has saved an OpenAI API key under `/config` or the guest enters their own key for that tab. AI supplies only a short scene specification; the same lightweight renderer draws every scene. A host key is encrypted at rest, never sent to guests, and its use is limited to 20 requests per hour per visitor and party.

`/birthday` opens the combined birthday and park journey. `/park` enters at the existing amusement park; the HUD links back to Birthday. `/christmas` and `/cyberpunk` open those styles directly. Every world has a **Copy world link** button, which creates a `/world?scene=…` link containing its validated scene specification. This link opens the same scene without a database entry. A host chooses the starting style at signup and can change it in `/config`; the party invite link follows that choice.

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

The Vercel project uses the Next.js preset with server routes for shared settings. Deploy from the linked directory with `npx vercel --prod`. No server-side secrets, databases or paid APIs are required.


## Shared configuration

Open `/config` to manage the birthday name, ticket details, finale message, default music and graphics, day/night duration, and movie URL. Changes apply to new visits. Existing visitors can reload to receive them.

The server uses Turso SQLite through `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`. For local testing, `TURSO_DATABASE_URL=file:/absolute/path/settings.sqlite` works without an auth token. Owner access uses a server-only `CONFIG_SESSION_SECRET` and a private initial `CONFIG_SETUP_KEY`. The setup URL is `/config#setup=<key>`. After the owner creates a password, subsequent access uses that password. Keep these variables in Vercel environment settings or a git-ignored `.env.local`.

The bundled movie contains its own artwork and lettering. To personalize the video itself, provide a replacement H.264 MP4 URL in the configuration page.


### Exploration rewards and name hunt

Open the gem pouch to track daily gems, five randomly placed hidden gifts, shop stamps and the birthday-name hunt. Letters use the configured birthday name, including repeated letters as separate collectibles. Find letters in the world, complete their shop challenge, or catch them after reaching 25% of the assigned ride. Finding the whole name awards 15 gems once.

All 13 shops have free playable workshops: assemble treats or crafts, echo a pattern, or search for a wishing gift. Each shop awards 5 gems once per day. Gems buy visible starlight, petals or car decorations. Visitor progress saves locally per birthday/party; daily gems, gifts and shop rewards reset while letters, balance and purchased keepsakes remain. No purchases use real money.

Rider view follows each ride's actual moving seat. Use the camera button to switch to the outside view; exit restores the exploration camera and zoom. Reduced motion remains available in Settings.
