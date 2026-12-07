# Weekly focus

The weekly view lives inside **Your sessions**, keeping the focus room quiet. Its chart has a text equivalent for every day; the target is optional and starts off. Native dialog behavior, keyboard focus, and reduced-motion preferences remain in use.

## Preview

![Weekly focus on desktop](images/weekly-focus-desktop.png)

[Mobile preview](images/weekly-focus-mobile.png). The sessions dialog scrolls vertically on smaller screens.

## Calendar and retention

- The week is a rolling seven local calendar days, including today. Dates are constructed by calendar arithmetic rather than subtracting 24-hour intervals, so daylight-saving changes do not skip or duplicate days.
- All saved focus time counts, including early finishes. Breaks never create focus records. A session belongs to the local day of its `at` save timestamp. An overnight session is not split between days; a timer completed while the app was closed is recorded when the app saves it after reopening.
- The chart recomputes when time advances or a session is saved, including while the dialog is open at midnight. Today’s target uses that same calendar day.
- The existing 100-session retention limit is unchanged and is disclosed beside the chart. Export includes all retained entries, even those outside the visible week. The app cannot reconstruct older discarded entries.
- Seconds are summed before formatting. Displayed minutes are rounded down and positive values under 60 seconds show `<1 min`. Target completion compares seconds, so it does not complete early from rounding.

## Persistence

`after-hours:v1` gains an additive `dailyTarget: number | null` field. Missing or invalid targets restore as off; valid values are whole minutes from 1 to 720. Existing timers, intentions, rooms, audio preferences, and histories continue to restore. Target edits take effect on all of today’s saved focus time. Turning the target off retains sessions. Storage failure uses the existing visible notice and session-only fallback.

## CSV archive

The export is created in the browser using a Blob and a temporary object URL. It includes a UTF-8 BOM for spreadsheet compatibility and CRLF row endings. Columns are `saved_at` (UTC ISO timestamp), `intention`, `focused_seconds` (unrounded), `room`, and `outcome` (`Completed` or `Finished early`). Every cell is quoted and embedded quotes are doubled. Formula-like text (including leading whitespace before `=`, `+`, `-`, or `@`, and leading tabs/newlines) gains an apostrophe prefix. This protects spreadsheet opening at the cost of that visible prefix in some CSV readers.

No session information leaves the browser unless the user shares the downloaded file. The file contains intention text and is an archive, not a restore format. Empty histories cannot be exported. Object URLs are released after the download begins.

## Validation

Run `npm test`, `npm run build`, `npm run typecheck`, then `npm run test:e2e` (install Chromium with `npx playwright install chromium` first).

Domain tests cover rolling-window boundaries, empty days, accumulated seconds, local/UTC differences, both daylight-saving transitions, year rollover, target validation, and CSV quoting/formula defense. Browser tests run against the static production export and cover desktop/mobile journeys, legacy state and corrupt targets, persistence and midnight rollover, completed/early focus sessions and breaks, actual CSV downloads, dialog keyboard focus, storage failures, and axe checks for empty and populated dialog states. Automated accessibility checks are a baseline, not full accessibility certification.
