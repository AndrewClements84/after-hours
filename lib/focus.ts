import type { Session } from "./timer.ts";

export const MAX_DAILY_TARGET = 720;

export function restoreDailyTarget(value: unknown): number | null {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= MAX_DAILY_TARGET ? value : null;
}

export function localDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export type FocusDay = { date: Date; key: string; seconds: number; sessions: number };

// Calendar arithmetic preserves local days across daylight-saving changes.
// Each session belongs to the local date it was saved, matching the history.
export function focusWeek(sessions: Session[], now: number): FocusDay[] {
  const today = new Date(now);
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6 + index);
    return { date, key: localDateKey(date), seconds: 0, sessions: 0 };
  });
  const byDate = new Map(days.map(day => [day.key, day]));
  for (const session of sessions) {
    const day = byDate.get(localDateKey(new Date(session.at)));
    if (day) { day.seconds += session.seconds; day.sessions += 1; }
  }
  return days;
}

export function focusDuration(seconds: number): string {
  if (seconds > 0 && seconds < 60) return "<1 min";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)}h${minutes % 60 ? ` ${minutes % 60}m` : ""}`;
}

function csvCell(value: string): string {
  // Quoting alone does not prevent spreadsheets interpreting formulas.
  const safe = /^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function sessionsToCsv(sessions: Session[]): string {
  const rows = [
    ["saved_at", "intention", "focused_seconds", "room", "outcome"],
    ...sessions.map(session => [session.at, session.goal, String(session.seconds), session.room, session.completed ? "Completed" : "Finished early"]),
  ];
  return rows.map(row => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}
