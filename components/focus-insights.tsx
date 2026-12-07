"use client";

import { useState, type FormEvent } from "react";
import { Download } from "lucide-react";
import { focusDuration, focusWeek, MAX_DAILY_TARGET, restoreDailyTarget } from "@/lib/focus";
import type { Session } from "@/lib/timer";

type Props = {
  sessions: Session[];
  now: number;
  dailyTarget: number | null;
  onTargetChange: (minutes: number | null) => void;
  onExport: () => void;
};

export function FocusInsights({ sessions, now, dailyTarget, onTargetChange, onExport }: Props) {
  const [draft, setDraft] = useState(String(dailyTarget ?? 60));
  const days = focusWeek(sessions, now);
  const today = days[6];
  const totalSeconds = days.reduce((sum, day) => sum + day.seconds, 0);
  const sessionCount = days.reduce((sum, day) => sum + day.sessions, 0);
  const peak = Math.max(60, ...days.map(day => day.seconds));
  const dateLabel = (date: Date) => date.toLocaleDateString([], { day: "numeric", month: "short" });

  function saveTarget(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const target = restoreDailyTarget(Number(draft));
    if (target !== null) onTargetChange(target);
  }

  return <section className="focus-insights" aria-labelledby="week-heading">
    <div className="week-heading">
      <div><h3 id="week-heading">A little rhythm.</h3><p>{dateLabel(days[0].date)} – {dateLabel(today.date)} · Last 7 days</p></div>
      <strong className="week-total">{focusDuration(totalSeconds)}<span>{sessionCount} {sessionCount === 1 ? "session" : "sessions"} saved</span></strong>
    </div>
    <ol className="week-chart" aria-label="Daily focus time">
      {days.map((day, index) => <li key={day.key} aria-current={index === 6 ? "date" : undefined}>
        <span className="sr-only">{day.date.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long", year: "numeric" })}: {focusDuration(day.seconds)}, {day.sessions} {day.sessions === 1 ? "session" : "sessions"}.</span>
        <span className="day-value" aria-hidden="true">{focusDuration(day.seconds)}</span>
        <span className="day-track" aria-hidden="true"><span style={{ height: `${day.seconds / peak * 100}%`, minHeight: day.seconds > 0 ? 3 : 0 }}/></span>
        <span className="day-label" aria-hidden="true">{index === 6 ? "Today" : day.date.toLocaleDateString([], { weekday: "short" })}</span>
      </li>)}
    </ol>
    <p className="insights-note">Based on your last 100 saved focus sessions. Completed and early finishes count on the local day they were saved. Breaks don’t count.</p>
    <section className="daily-target" aria-labelledby="target-heading">
      <div className="target-heading"><h3 id="target-heading">Your own pace.</h3><span>{dailyTarget === null ? "Target off" : "Optional daily target"}</span></div>
      <p className="target-copy">A little intention for today. Set a target if it helps; leave it off if it doesn’t.</p>
      {dailyTarget !== null && <div className="target-progress">
        <div><span>{focusDuration(today.seconds)} of {dailyTarget} min today</span><strong>{today.seconds >= dailyTarget * 60 ? "A little intention, met." : `${focusDuration(dailyTarget * 60 - today.seconds)} to go`}</strong></div>
        <progress aria-label="Today's daily target" max={dailyTarget * 60} value={Math.min(today.seconds, dailyTarget * 60)}/>
      </div>}
      <form className="target-form" onSubmit={saveTarget}>
        <label htmlFor="daily-target">Daily target (minutes)<input id="daily-target" name="dailyTarget" type="number" min="1" max={MAX_DAILY_TARGET} step="1" required value={draft} onChange={event => setDraft(event.target.value)} aria-describedby="target-hint"/></label>
        <button className="secondary-button" type="submit">{dailyTarget === null ? "Set target" : "Save target"}</button>
        {dailyTarget !== null && <button className="secondary-button" type="button" onClick={() => onTargetChange(null)}>Turn off</button>}
      </form>
      <p className="insights-note" id="target-hint">1–720 whole minutes. Saved in this browser; applies to today’s saved focus time.</p>
    </section>
    <div className="history-tools"><div><h3>Keep your small steps.</h3><p>Download all {sessions.length} saved {sessions.length === 1 ? "session" : "sessions"} as CSV.</p></div><button className="secondary-button" onClick={onExport} disabled={!sessions.length}><Download size={16}/>Export sessions</button></div>
  </section>;
}
