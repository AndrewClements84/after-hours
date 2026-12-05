export type Timer = { duration: number; remaining: number; deadline: number | null; mode: "focus" | "break" };
export type Session = { id: string; goal: string; seconds: number; at: string; room: string; completed: boolean };
export const freshTimer = (minutes = 25, mode: Timer["mode"] = "focus"): Timer => ({ duration: minutes * 60, remaining: minutes * 60, deadline: null, mode });
export const secondsLeft = (timer: Timer, now = Date.now()) => timer.deadline === null ? timer.remaining : Math.max(0, Math.ceil((timer.deadline - now) / 1000));
export const startTimer = (timer: Timer, now = Date.now()): Timer => ({ ...timer, deadline: now + timer.remaining * 1000 });
export const pauseTimer = (timer: Timer, now = Date.now()): Timer => ({ ...timer, remaining: secondsLeft(timer, now), deadline: null });
export const formatTime = (seconds: number) => `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;
export function restoreTimer(value: unknown): Timer {
  if (!value || typeof value !== "object") return freshTimer();
  const t = value as Timer;
  if (!Number.isFinite(t.duration) || t.duration < 60 || t.duration > 10800 || !Number.isFinite(t.remaining) || t.remaining < 0 || t.remaining > t.duration || (t.mode !== "focus" && t.mode !== "break") || (t.deadline !== null && (!Number.isFinite(t.deadline) || t.deadline < 0))) return freshTimer();
  return { duration: t.duration, remaining: t.remaining, deadline: t.deadline, mode: t.mode };
}
export function restoreSessions(value: unknown): Session[] {
  if (!Array.isArray(value)) return [];
  return value.filter((s): s is Session => !!s && typeof s.id === "string" && typeof s.goal === "string" && typeof s.room === "string" && typeof s.completed === "boolean" && Number.isFinite(s.seconds) && s.seconds > 0 && s.seconds <= 10800 && typeof s.at === "string" && !Number.isNaN(Date.parse(s.at))).slice(0, 100);
}
