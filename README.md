# After Hours

**A little space to focus.** A cinematic, browser-local focus room built with Next.js, React, and TypeScript.

[![Build](https://github.com/AndrewClements84/after-hours/actions/workflows/ci.yml/badge.svg)](https://github.com/AndrewClements84/after-hours/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-a8bcb5.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-111e25?logo=nextdotjs)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

Set one intention, choose your elsewhere, and make a little progress.

![After Hours showing the Tokyo rain room, a 25-minute focus timer, room choices, an intention field, and ambient sound controls.](docs/images/after-hours.jpg)

[Report a bug](https://github.com/AndrewClements84/after-hours/issues/new?template=bug_report.yml) · [Suggest an idea](https://github.com/AndrewClements84/after-hours/issues/new?template=feature_request.yml) · [Contribute](CONTRIBUTING.md)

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
The `.nvmrc` selects the Node 22 release line used in CI.

```sh
git clone https://github.com/AndrewClements84/after-hours.git
cd after-hours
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

The [ChatGPT Sites preview](https://after-hours-andrew-clements.artistickayak8.chatgpt.site) is **owner-private** and requires the owner's ChatGPT sign-in. Public source access does not grant preview access. `.openai/hosting.json` binds that preview and contains no credentials; remove or replace its project ID when setting up your own Sites project. No API keys or server services are required.

GitHub Actions runs tests, builds the production export, and checks types on pushes to `main` and pull requests. Dependabot checks npm dependencies and GitHub Actions weekly.

## Data and audio

Intention, timer, room, sound levels, and session history are stored in this browser's localStorage. History does not sync between devices or browser profiles. Clearing site data removes it. Audio always starts muted after a reload. Rooms are original SVG artwork; all sound is synthesized locally with Web Audio. Google Fonts are optional network requests and system fonts are used when unavailable. Scene descriptions are atmospheric, not live weather readings. There are no analytics or tracking integrations.

## Structure

- `app/page.tsx` — focus-room interface and browser state
- `components/room.tsx` — original vector scenes
- `lib/timer.ts` — timer arithmetic and defensive state restoration
- `lib/ambience.ts` — procedural sound mixer
- `tests/timer.test.ts` — timing and persistence boundary tests
- `docs/images/` — production screenshots used in this README
- `.github/` — CI, dependency updates, and contribution templates

## Contributing

Ideas, bug reports, and focused pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) for setup, checks, and contribution guidelines. Please report security concerns privately using [SECURITY.md](SECURITY.md).

## License and credits

[MIT](LICENSE) © 2026 Andrew Clements.

Room illustrations and procedural audio were created for After Hours. Icons are provided by [Lucide](https://lucide.dev/) under the ISC license. Optional typefaces are [DM Sans](https://fonts.google.com/specimen/DM+Sans) and [Manrope](https://fonts.google.com/specimen/Manrope), distributed under the SIL Open Font License.
