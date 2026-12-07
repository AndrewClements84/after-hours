import test from "node:test";
import assert from "node:assert/strict";
import { focusDuration, focusWeek, localDateKey, restoreDailyTarget, sessionsToCsv } from "../lib/focus.ts";
import type { Session } from "../lib/timer.ts";

const session = (at: Date, seconds = 1500, completed = true): Session => ({ id: at.toISOString(), at: at.toISOString(), seconds, goal: "Ship the idea", room: "Tokyo rain", completed });

test("rolling week includes today, fills empty days and excludes older and future days", () => {
  const now = new Date(2026, 11, 7, 23, 59);
  const days = focusWeek([
    session(new Date(2026, 11, 1, 0)), session(new Date(2026, 11, 7, 0), 300, false),
    session(new Date(2026, 11, 7, 23, 58), 60), session(new Date(2026, 10, 30, 23, 59)), session(new Date(2026, 11, 8)),
  ], now.getTime());
  assert.deepEqual(days.map(day => day.key), ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06", "2026-12-07"]);
  assert.equal(days[0].seconds, 1500);
  assert.equal(days[6].seconds, 360);
  assert.equal(days[6].sessions, 2);
  assert.equal(days[1].seconds, 0);
});

test("local calendar weeks handle midnight and month/year boundaries", () => {
  const before = new Date(2027, 0, 1, 23, 59, 59);
  const saved = session(before, 45);
  const days = focusWeek([saved], new Date(2027, 0, 2, 0).getTime());
  assert.equal(days[0].key, "2026-12-27");
  assert.equal(days[5].seconds, 45);
  assert.equal(days[6].seconds, 0);
  assert.equal(localDateKey(before), "2027-01-01");
});

test("daylight-saving weeks use local calendar dates, including the full final day", () => {
  const original = process.env.TZ;
  try {
    process.env.TZ = "America/New_York";
    for (const [month, day] of [[2, 10], [10, 3]]) {
      const now = new Date(2026, month, day, 12);
      const days = focusWeek([session(new Date(2026, month, day - 6, 0, 1)), session(new Date(2026, month, day, 23, 59))], now.getTime());
      assert.equal(new Set(days.map(item => item.key)).size, 7);
      assert.equal(days[0].seconds, 1500);
      assert.equal(days[6].seconds, 1500);
      assert.equal(days[6].date.getHours(), 0);
    }
    // UTC date is the next day, but this belongs to 7 December locally.
    const days = focusWeek([session(new Date("2026-12-08T02:00:00Z"))], new Date(2026, 11, 7, 23).getTime());
    assert.equal(days[6].seconds, 1500);
  } finally {
    if (original === undefined) delete process.env.TZ; else process.env.TZ = original;
  }
});

test("durations preserve small steps and accumulate seconds before rounding", () => {
  assert.equal(focusDuration(0), "0 min");
  assert.equal(focusDuration(1), "<1 min");
  assert.equal(focusDuration(59), "<1 min");
  assert.equal(focusDuration(60), "1 min");
  assert.equal(focusDuration(3600), "1h");
  assert.equal(focusDuration(5461), "1h 31m");
  const now = new Date(2026, 11, 7, 12);
  const days = focusWeek([session(now, 40), session(now, 40, false)], now.getTime());
  assert.equal(focusDuration(days[6].seconds), "1 min");
});

test("daily target restoration preserves legacy data and rejects malformed values", () => {
  for (const value of [undefined, null, {}, [], "60", true, 0, -1, 721, 1.5, Infinity, NaN]) assert.equal(restoreDailyTarget(value), null);
  for (const value of [1, 60, 720]) assert.equal(restoreDailyTarget(value), value);
});

test("CSV preserves quotes, commas, line breaks, Unicode, seconds and outcomes", () => {
  const row = { ...session(new Date("2026-12-07T20:00:00Z"), 61, false), goal: 'Ship "the idea", café\nthen rest' };
  assert.equal(sessionsToCsv([row]), '"saved_at","intention","focused_seconds","room","outcome"\r\n"2026-12-07T20:00:00.000Z","Ship ""the idea"", café\nthen rest","61","Tokyo rain","Finished early"\r\n');
  assert.equal(sessionsToCsv([]).split("\r\n").length, 2);
});

test("CSV neutralizes spreadsheet formulas in every text column", () => {
  for (const value of ["=1+1", "+SUM(1,2)", "-2+3", "@SUM(1)", "  =1+1", "\tformula", "\rformula", "\nformula", "\uFEFF=1+1"]) {
    const row = { ...session(new Date()), goal: value, room: value };
    const escaped = value.replaceAll('"', '""');
    assert.equal(sessionsToCsv([row]).split(`"'${escaped}"`).length, 3);
  }
});
