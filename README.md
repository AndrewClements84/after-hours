# After Hours

A little space to focus. A cinematic, browser-local focus room built with Next.js, React, and TypeScript.

## Settle in

- Three original illustrated rooms: Tokyo rain, forest cabin, and low orbit.
- Focus for 25, 50, or 90 minutes; take a 5, 10, or 15 minute break.
- Pause, resume, reset, or finish early and save your progress.
- A deadline-based timer catches up after background tabs, sleep, and refreshes.
- Set one intention and review your last 100 focus sessions.
- Mix procedural rain, low rumble, and vinyl noise. Audio starts only when you enable it.
- Responsive layout, keyboard controls, native modal focus handling, reduced-motion support, and optional full screen.

## Run locally

Use Node.js 22.20 or newer (the test command uses Node's TypeScript stripping).

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3000. Press **Space** to start or pause when you are not editing text or focused on a control. Use the checkmark next to the timer to finish and save an early session; reset discards the current timer's progress.

## Check and build

```sh
npm test
npm run typecheck
npm run build
```

The production build is a static export in `out/`. Serve that directory with any static host, or import the GitHub repository into Vercel using its Next.js preset. `next start` is not supported for static exports, so this project deliberately has no production server script.

`.openai/hosting.json` binds the private ChatGPT Sites preview; GitHub is an additional source remote. No API keys or server services are required.

## Data and audio

Intention, timer, room, sound levels, and session history are stored in this browser's localStorage. History does not sync between devices or browser profiles. Clearing site data removes it. Audio always starts muted after a reload. Rooms are original SVG artwork; all sound is synthesized locally with Web Audio. Google Fonts are optional network requests and system fonts are used when unavailable. Scene descriptions are atmospheric, not live weather readings. There are no analytics or tracking integrations.

## Structure

- `app/page.tsx` — focus-room interface and browser state
- `components/room.tsx` — original vector scenes
- `lib/timer.ts` — timer arithmetic and defensive state restoration
- `lib/ambience.ts` — procedural sound mixer
- `tests/timer.test.ts` — timing and persistence boundary tests
