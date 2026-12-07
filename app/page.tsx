"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Moon, Headphones, Volume2, VolumeX, CloudRain, Radio, Wind, Maximize2, Minimize2, History, X, Check, RotateCcw, Pause, Play, Sparkles, Coffee, Trees, Orbit } from "lucide-react";
import { Room, type RoomName } from "@/components/room";
import { FocusInsights } from "@/components/focus-insights";
import { localDateKey, restoreDailyTarget, sessionsToCsv } from "@/lib/focus";
import { Ambience, type Channel } from "@/lib/ambience";
import { freshTimer, formatTime, pauseTimer, restoreSessions, restoreTimer, secondsLeft, startTimer, type Session, type Timer } from "@/lib/timer";

const KEY = "after-hours:v1";
const rooms = [
  { id: "tokyo" as const, name: "Tokyo rain", subtitle: "A city slowing down", icon: CloudRain, tag: "SHINJUKU, TOKYO" },
  { id: "cabin" as const, name: "Forest cabin", subtitle: "Somewhere off the grid", icon: Trees, tag: "DEEP IN THE PINES" },
  { id: "orbit" as const, name: "Low orbit", subtitle: "A little perspective", icon: Orbit, tag: "400 KM ABOVE IT ALL" },
];
const channels: { id: Channel; label: string; icon: typeof CloudRain }[] = [{ id: "rain", label: "Soft rain", icon: CloudRain }, { id: "rumble", label: "Low rumble", icon: Wind }, { id: "vinyl", label: "Vinyl warmth", icon: Radio }];

export default function Home() {
  const [timer, setTimer] = useState<Timer>(() => freshTimer());
  const [now, setNow] = useState(0);
  const [ready, setReady] = useState(false);
  const [goal, setGoal] = useState("");
  const [room, setRoom] = useState<RoomName>("tokyo");
  const [motion, setMotion] = useState(true);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [dailyTarget, setDailyTarget] = useState<number | null>(null);
  const [volumes, setVolumes] = useState({ rain: 55, rumble: 28, vinyl: 18 });
  const [audioOn, setAudioOn] = useState(false);
  const [audioBusy, setAudioBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [fullscreen, setFullscreen] = useState(false);
  const [modal, setModal] = useState<"history" | "recap" | null>(null);
  const [recap, setRecap] = useState<Session | null>(null);
  const audio = useRef<Ambience | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const completedDeadline = useRef<number | null>(null);
  const left = secondsLeft(timer, now || Date.now());
  const elapsed = Math.max(0, timer.duration - left);
  const running = timer.deadline !== null;
  const started = running || timer.remaining < timer.duration;
  const activeRoom = rooms.find(r => r.id === room)!;
  const today = new Date(now || Date.now()).toDateString();
  const todaysSessions = ready ? sessions.filter(s => new Date(s.at).toDateString() === today) : [];
  const todayMinutes = Math.floor(todaysSessions.reduce((sum, s) => sum + s.seconds, 0) / 60);

  useEffect(() => {
    setNow(Date.now());
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const data = JSON.parse(raw);
        setTimer(restoreTimer(data.timer));
        if (typeof data.goal === "string") setGoal(data.goal.slice(0, 140));
        if (rooms.some(r => r.id === data.room)) setRoom(data.room);
        if (typeof data.motion === "boolean") setMotion(data.motion);
        setSessions(restoreSessions(data.sessions));
        setDailyTarget(restoreDailyTarget(data.dailyTarget));
        if (data.volumes && channels.every(c => typeof data.volumes[c.id] === "number" && Number.isFinite(data.volumes[c.id]) && data.volumes[c.id] >= 0 && data.volumes[c.id] <= 100)) setVolumes(data.volumes);
      }
    } catch { setNotice("Browser storage is unavailable. This session will still work, but may not be saved."); }
    setReady(true);
    const tick = window.setInterval(() => setNow(Date.now()), 250);
    const sync = () => setNow(Date.now());
    document.addEventListener("visibilitychange", sync);
    const full = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", full);
    return () => { clearInterval(tick); document.removeEventListener("visibilitychange", sync); document.removeEventListener("fullscreenchange", full); audio.current?.close(); audio.current = null; };
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify({ timer, goal, room, sessions, volumes, motion, dailyTarget })); }
    catch { setNotice("Browser storage is full or unavailable. Your latest changes may not be saved."); }
  }, [ready, timer, goal, room, sessions, volumes, motion, dailyTarget]);

  const finish = useCallback((completed: boolean) => {
    const seconds = timer.duration - secondsLeft(timer);
    if (timer.mode === "focus" && seconds > 0) {
      const session: Session = { id: crypto.randomUUID(), goal: goal.trim() || "A little progress", seconds, at: new Date().toISOString(), room: rooms.find(r => r.id === room)!.name, completed };
      setSessions(previous => [session, ...previous].slice(0, 100)); setRecap(session); setModal("recap");
    } else if (timer.mode === "break" && completed) {
      setNotice("Break complete. A fresh page, a fresh start.");
    }
    setTimer(freshTimer(timer.duration / 60, timer.mode));
  }, [timer, goal, room]);

  useEffect(() => {
    if (!ready || !timer.deadline || left > 0 || completedDeadline.current === timer.deadline) return;
    completedDeadline.current = timer.deadline; finish(true);
  }, [ready, timer.deadline, left, finish]);

  useEffect(() => { document.title = running ? `${formatTime(left)} · After Hours` : "After Hours — A little space to focus"; }, [running, left]);
  useEffect(() => {
    if (modal && dialog.current && !dialog.current.open) dialog.current.showModal();
    if (!modal && dialog.current?.open) dialog.current.close();
  }, [modal]);
  useEffect(() => { for (const c of channels) audio.current?.setVolume(c.id, volumes[c.id]); }, [volumes]);

  const toggleTimer = useCallback(() => {
    if (!ready) return;
    setNow(Date.now());
    setTimer(t => t.deadline === null ? startTimer(t) : pauseTimer(t));
  }, [ready]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (event.code !== "Space" || event.repeat || modal || /INPUT|TEXTAREA|BUTTON|SELECT/.test(target.tagName) || target.isContentEditable || event.ctrlKey || event.altKey || event.metaKey) return;
      event.preventDefault(); toggleTimer();
    };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, [modal, toggleTimer]);

  function changeDailyTarget(minutes: number | null) {
    setDailyTarget(minutes);
    setNotice(minutes === null ? "Daily target turned off. Your progress is still here." : `Daily target saved: ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`);
  }

  function exportSessions() {
    let url: string | undefined;
    let link: HTMLAnchorElement | undefined;
    try {
      const csv = new Blob(["\uFEFF", sessionsToCsv(sessions)], { type: "text/csv;charset=utf-8" });
      url = URL.createObjectURL(csv);
      link = document.createElement("a");
      link.href = url;
      link.download = `after-hours-sessions-${localDateKey(new Date(now))}.csv`;
      document.body.append(link);
      link.click();
      setNotice(`Exported ${sessions.length} saved focus ${sessions.length === 1 ? "session" : "sessions"}.`);
    } catch { setNotice("Your sessions could not be exported. Please try again."); }
    finally {
      link?.remove();
      // Let the browser start the download before releasing the object URL.
      if (url) { const downloadUrl = url; window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000); }
    }
  }

  async function toggleAudio() {
    setAudioBusy(true);
    try {
      if (!audio.current) { audio.current = new Ambience(); for (const c of channels) audio.current.setVolume(c.id, volumes[c.id]); }
      await audio.current.setEnabled(!audioOn); setAudioOn(!audioOn);
    } catch { setNotice("Audio could not start. Try again in a browser that supports Web Audio."); }
    finally { setAudioBusy(false); }
  }
  async function toggleFullscreen() {
    try { if (document.fullscreenElement) await document.exitFullscreen(); else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen(); else setNotice("Full screen is not supported in this browser. You can still use the focus room here."); }
    catch { setNotice("Full screen is unavailable in this window."); }
  }

  return <main className={`app ${running ? "is-focusing" : ""}`}>
    <Room room={room} motion={motion}/>
    <header className="header">
      <a href="/" className="brand" aria-label="After Hours home"><span className="brand-mark"><Moon size={22}/></span><span>after hours<span className="brand-period">.</span></span></a>
      <span className="header-note">A LITTLE SPACE TO FOCUS</span>
      <div className="header-actions"><button className="history-button" aria-label="Your sessions" disabled={!ready} onClick={() => setModal("history")}><History size={17}/><span>Your sessions</span>{sessions.length > 0 && <span className="count">{sessions.length}</span>}</button><span className="header-divider"/><button className="icon-button" onClick={toggleFullscreen} aria-label={fullscreen ? "Exit full screen" : "Enter full screen"}>{fullscreen ? <Minimize2 size={19}/> : <Maximize2 size={19}/>}</button></div>
    </header>

    <section className="workspace" aria-label="Focus room">
      <aside className="room-picker"><p className="eyebrow">FIND YOUR ELSEWHERE</p><div className="room-list">{rooms.map(r => <button key={r.id} onClick={() => setRoom(r.id)} className={`room-option ${room === r.id ? "selected" : ""}`} aria-pressed={room === r.id}><span className={`room-thumbnail thumb-${r.id}`}><r.icon size={21}/></span><span className="room-copy"><strong>{r.name}</strong><small>{r.subtitle}</small></span>{room === r.id && <span className="room-selected"><Check size={13}/></span>}</button>)}</div><div className="room-caption"><span className="caption-line"/><p>Different scenery.<br/>Same little world of your own.</p></div></aside>

      <div className="focus-panel">
        <div className="location"><span className="location-dot"/>{activeRoom.tag}<span className="location-weather">{room === "tokyo" ? "RAIN ON THE WINDOW" : room === "cabin" ? "WIND IN THE PINES" : "THE QUIET SIDE"}</span></div>
        <h1>{running ? "You’re right where" : "The world can"}<br/><em>{running ? "you need to be." : "wait a little."}</em></h1>
        <p className="intro">One thing at a time. A little closer than before.</p>
        <div className="timer-card">
          <div className="timer-tabs" aria-label="Timer mode"><button className={timer.mode === "focus" ? "active" : ""} disabled={started} onClick={() => setTimer(freshTimer())}><Sparkles size={14}/>Deep focus</button><button className={timer.mode === "break" ? "active" : ""} disabled={started} onClick={() => setTimer(freshTimer(5,"break"))}><Coffee size={15}/>Take a breath</button></div>
          <div className="timer-number" role="timer" aria-label={`${Math.floor(left / 60)} minutes ${left % 60} seconds remaining`}>{formatTime(left)}</div>
          <div className="timer-progress" role="progressbar" aria-label="Session progress" aria-valuenow={Math.floor(elapsed / timer.duration * 100)} aria-valuemin={0} aria-valuemax={100}><span style={{width:`${elapsed / timer.duration * 100}%`}}/></div>
          <div className="duration-options" aria-label="Session duration">{(timer.mode === "focus" ? [25,50,90] : [5,10,15]).map(minutes => <button key={minutes} disabled={started} className={timer.duration === minutes * 60 ? "active" : ""} onClick={() => setTimer(freshTimer(minutes,timer.mode))}>{minutes} min</button>)}</div>
          <div className="timer-actions"><button className="reset-button" aria-label="Reset timer" title="Reset timer" disabled={!started} onClick={() => setTimer(freshTimer(timer.duration / 60,timer.mode))}><RotateCcw size={18}/></button><button className="start-button" onClick={toggleTimer} disabled={!ready}>{running ? <Pause size={17} fill="currentColor"/> : <Play size={17} fill="currentColor"/>}{running ? "Pause session" : started ? "Keep going" : timer.mode === "break" ? "Start your break" : "Start your session"}</button><button className="finish-button" aria-label="Finish and save session" title="Finish and save session" disabled={elapsed < 1} onClick={() => finish(false)}><Check size={20}/></button></div>
          <p className="keyboard-hint">{running ? "You’ve made a little space. Make it yours." : <><kbd>space</kbd> to {started ? "resume" : "begin"} · no rush, just rhythm</>}</p>
        </div>
      </div>

      <aside className="intention-panel"><div className="intention-heading"><span className="tiny-spark"><Sparkles size={17}/></span><p className="eyebrow">JUST ONE THING</p></div><label htmlFor="intention">What’s on <br/>your mind tonight?</label><textarea id="intention" value={goal} maxLength={140} onChange={e => setGoal(e.target.value)} placeholder="Ship that little idea…" rows={3}/><p className="intention-note">It doesn’t have to be big. <br/>It just has to be yours.</p><div className="today-stats"><div><strong>{todayMinutes}<small> min</small></strong><span>of space made today</span></div><span className="stat-moon"><Moon size={24}/></span></div><div className="session-tally">{todaysSessions.length === 0 ? "Your evening is a blank page." : `${todaysSessions.length} ${todaysSessions.length === 1 ? "session" : "sessions"} in your own little world.`}</div></aside>
    </section>

    <footer className="footer"><div className="sound-section"><button className={`sound-toggle ${audioOn ? "sound-on" : ""}`} disabled={audioBusy} onClick={toggleAudio} aria-label={audioOn ? "Mute ambience" : "Enable ambience"} aria-pressed={audioOn}>{audioOn ? <Volume2 size={20}/> : <VolumeX size={20}/>}</button><div className="sound-title"><span>SET THE MOOD</span><small>{audioOn ? "Your evening soundtrack" : "Sound is off. Settle in."}</small></div><div className="sound-mixer">{channels.map(c => <label className="sound-channel" key={c.id}><span><c.icon size={15}/>{c.label}</span><input type="range" min="0" max="100" value={volumes[c.id]} onChange={e=>setVolumes(v=>({...v,[c.id]:Number(e.target.value)}))} aria-label={`${c.label} volume`} style={{"--volume": `${volumes[c.id]}%`} as React.CSSProperties}/></label>)}</div></div><div className="footer-right"><button className="motion-button" aria-pressed={motion} onClick={() => setMotion(!motion)}>Motion<span className={`toggle-track ${motion ? "on" : ""}`}><i/></span></button><span className="headphones-note"><Headphones size={15}/>Better with headphones</span></div></footer>
    <div className="bottom-line"><span>LESS NOISE. MORE YOU.</span><span>Made for the hours that are yours.</span><span suppressHydrationWarning>{ready ? new Date(now).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit",hour12:false}) : "—:—"} <span className="local-time">LOCAL TIME</span></span></div>
    {notice && !modal && <div className="notice" role="status"><span>{notice}</span><button onClick={()=>setNotice("")} aria-label="Dismiss message"><X size={16}/></button></div>}
    <span className="sr-only" aria-live="polite">{running ? "Session running" : started ? "Session paused" : "Ready when you are"}</span>

    <dialog ref={dialog} className={`modal ${modal === "history" ? "history-modal" : ""}`} onCancel={event=>{event.preventDefault();setModal(null);}} onClose={event=>{if(!event.currentTarget.open) setModal(null);}} onClick={event=>{ if(event.target===event.currentTarget) { const rect=event.currentTarget.getBoundingClientRect(); if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom) setModal(null); } }} aria-labelledby="modal-title"><button className="modal-close icon-button" onClick={()=>setModal(null)} aria-label="Close dialog"><X size={21}/></button>
      {notice && modal && <div className="notice dialog-notice" role="status"><span>{notice}</span><button onClick={()=>setNotice("")} aria-label="Dismiss message"><X size={16}/></button></div>}
      {modal === "recap" && recap ? <div className="recap"><span className="recap-icon"><Moon size={29}/></span><p className="eyebrow">A LITTLE PROGRESS, MADE.</p><h2 id="modal-title">That time was yours.</h2><p className="recap-goal">{recap.goal}</p><div className="recap-stats"><strong>{formatTime(recap.seconds)}<span>time focused</span></strong><strong>{recap.room}<span>your little elsewhere</span></strong></div><p className="recap-note">{recap.completed ? "You stayed with it. Let that be enough for a moment." : "A small step still counts. Your session has been saved."}</p><button className="start-button" onClick={()=>{setTimer(freshTimer(5,"break"));setModal(null);}}><Coffee size={17}/>Take a breath</button><button className="text-button" onClick={()=>setModal(null)}>Stay a little longer</button></div> : <div><p className="eyebrow">THE SMALL STEPS ADD UP</p><h2 id="modal-title">Your time, well spent.</h2><p className="history-intro">A little perspective on the space you’ve made.</p>{ready && modal === "history" && <FocusInsights sessions={sessions} now={now} dailyTarget={dailyTarget} onTargetChange={changeDailyTarget} onExport={exportSessions}/>}<h3 className="history-list-heading">Your saved sessions</h3><p className="insights-note">Your last 100 focus sessions, saved in this browser.</p>{sessions.length ? <ul className="session-list">{sessions.map(s=><li key={s.id}><span className="session-check"><Check size={17}/></span><div><strong>{s.goal}</strong><small>{new Date(s.at).toLocaleDateString([], {day:"numeric",month:"short"})} · {s.room} · {s.completed ? "Completed" : "Finished early"}</small></div><span className="session-length">{formatTime(s.seconds)}</span></li>)}</ul> : <div className="empty-history"><Moon size={35}/><h3>Your first chapter starts here.</h3><p>Set an intention and start a session.<br/>We’ll keep a little record of your progress.</p><button className="start-button" onClick={()=>setModal(null)}>Find your focus <Sparkles size={17}/></button></div>}</div>}
    </dialog>
  </main>;
}
