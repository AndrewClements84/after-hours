import test from "node:test";
import assert from "node:assert/strict";
import { freshTimer, startTimer, pauseTimer, secondsLeft, restoreTimer, restoreSessions, formatTime } from "../lib/timer.ts";
test("timer catches up when a background tab is restored", () => {
  const timer = startTimer(freshTimer(25), 10000);
  assert.equal(secondsLeft(timer, 610000), 900);
  assert.equal(secondsLeft(timer, 1610000), 0);
});
test("pause and resume preserve the remaining time", () => {
  const paused = pauseTimer(startTimer(freshTimer(25), 10000), 13500);
  assert.equal(paused.remaining, 1497);
  assert.equal(secondsLeft(paused, 900000), 1497);
  assert.equal(secondsLeft(startTimer(paused, 1000000), 1001000), 1496);
});
test("restored running and expired timers retain their deadline", () => {
  const timer = startTimer(freshTimer(50), 1000);
  const restored = restoreTimer(JSON.parse(JSON.stringify(timer)));
  assert.deepEqual(restored, timer);
  assert.equal(secondsLeft(restored, 3002000), 0);
});
test("corrupted or out-of-range browser state falls back safely", () => {
  for (const bad of [null, {}, { ...freshTimer(), duration: -1 }, { ...freshTimer(), remaining: Infinity }, { ...freshTimer(), deadline: "bad" }, { ...freshTimer(), mode: "bad" }]) assert.deepEqual(restoreTimer(bad), freshTimer());
  assert.deepEqual(restoreSessions([{id:"bad"},null]), []);
  assert.deepEqual(restoreSessions({}), []);
});
test("valid session history is bounded to 100 entries", () => {
  const session = { id: "1", goal: "Build", seconds: 1500, at: "2026-12-05T21:00:00.000Z", room: "Tokyo rain", completed: true };
  assert.equal(restoreSessions(Array(120).fill(session)).length, 100);
});
test("display is stable at minute boundaries and for longer sessions", () => {
  assert.equal(formatTime(0), "00:00"); assert.equal(formatTime(59), "00:59");
  assert.equal(formatTime(60), "01:00"); assert.equal(formatTime(5400), "90:00");
});
