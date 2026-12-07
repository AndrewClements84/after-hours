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
- See a rolling seven-day focus chart, choose an optional daily target, and export saved sessions as CSV.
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
npx playwright install chromium
npm run test:e2e
```

Unit tests cover timer restoration, local calendar and daylight-saving boundaries, daily-target validation, and CSV escaping/formula protection. Chromium browser tests cover weekly totals, legacy state, target persistence and validation, midnight rollover, timer integration, CSV downloads, keyboard focus, mobile layouts, and automated accessibility checks on the sessions dialog.

The production build is a static export in `out/`. Serve that directory with any static host, or import the GitHub repository into Vercel using its Next.js preset. `next start` is not supported for static exports, so this project deliberately has no production server script.

The [ChatGPT Sites preview](https://after-hours-andrew-clements.artistickayak8.chatgpt.site) is **owner-private** and requires the owner's ChatGPT sign-in. Public source access does not grant preview access. `.openai/hosting.json` binds that preview and contains no credentials; remove or replace its project ID when setting up your own Sites project. No API keys or server services are required.

GitHub Actions runs unit and browser tests, builds the production export, and checks types on pushes to `main` and pull requests. Dependabot checks npm dependencies and GitHub Actions weekly.

## Your week, at your own pace

Open **Your sessions** to see today and the six previous local calendar days, with focus time and a session count for each day. Empty days stay visible. Completed and early-finished focus sessions count; breaks do not. Each session is attributed entirely to the local date it was saved, rather than split across midnight. Time-zone changes can change its day. Totals accumulate seconds before rounding down to minutes; a nonzero total under one minute appears as **<1 min**.

The chart and totals use only the **last 100 saved sessions** in this browser, so they are not a complete historical record once older entries have been removed by that limit. No streaks or missed-target penalties are added.

The daily target starts **off**. Set **1–720 whole minutes**, save a different target, or choose **Turn off** at any time. It applies to today’s saved focus time, including sessions already saved, and persists locally. Reaching the target leaves the timer available. A new local day starts fresh progress without changing your target.

**Export sessions** downloads every retained session, including entries outside the seven-day chart, as a UTF-8 CSV with a header, UTC save timestamp, intention, focused seconds, room, and completion outcome. Exports include personal intention text: keep or share them thoughtfully. Quotes, commas and line breaks are escaped; text that could be read as a spreadsheet formula is prefixed with an apostrophe. Export is disabled when there are no sessions. CSV is an archive, not an import or cross-device sync feature.

## Data and audio

Intention, timer, room, sound levels, daily target, and session history are stored in this browser's localStorage. History does not sync between devices or browser profiles. Clearing site data removes it. Audio always starts muted after a reload. Rooms are original SVG artwork; all sound is synthesized locally with Web Audio. Google Fonts are optional network requests and system fonts are used when unavailable. Scene descriptions are atmospheric, not live weather readings. There are no analytics or tracking integrations.

## Structure

- `app/page.tsx` — focus-room interface and browser state
- `components/room.tsx` — original vector scenes
- `lib/timer.ts` — timer arithmetic and defensive state restoration
- `lib/focus.ts` — local-calendar focus summaries, target validation, and safe CSV encoding
- `components/focus-insights.tsx` — weekly chart, target controls, and export entry point
- `lib/ambience.ts` — procedural sound mixer
- `tests/*.test.ts` — timer, focus-summary, persistence, and CSV boundary tests
- `tests/e2e/` — production browser workflows and dialog accessibility
- `docs/weekly-focus.md` — feature decisions and validation notes
- `docs/images/` — production screenshots used in this README
- `.github/` — CI, dependency updates, and contribution templates

## Contributing

Ideas, bug reports, and focused pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) for setup, checks, and contribution guidelines. Please report security concerns privately using [SECURITY.md](SECURITY.md).

## License and credits

[MIT](LICENSE) © 2026 Andrew Clements.

Room illustrations and procedural audio were created for After Hours. Icons are provided by [Lucide](https://lucide.dev/) under the ISC license. Optional typefaces are [DM Sans](https://fonts.google.com/specimen/DM+Sans) and [Manrope](https://fonts.google.com/specimen/Manrope), distributed under the SIL Open Font License.
