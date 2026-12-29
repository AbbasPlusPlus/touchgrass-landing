"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { createOvergrowth } from "./overgrowth";
import s from "./two.module.css";

const BREAK = 30;

type Stare = {
  seconds: number;
  stopped: boolean;
  /** What to say after someone comes back from another tab or a break. */
  note: string;
  setStopped: (stop: boolean) => void;
  takeBreak: () => void;
};
const StareContext = createContext<Stare | null>(null);
const useStare = () => useContext(StareContext)!;

export const mmss = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;

/** Counts how long the page has been looked at, and grows the grass to match. */
export function StareProvider({ children }: { children: React.ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const grass = useRef<ReturnType<typeof createOvergrowth>>(null);
  /** Seconds that count towards the grass. Zero again after a break, or while it is stopped. */
  const growing = useRef(0);
  const halted = useRef(false);
  const looking = useRef(0);
  const [seconds, setSeconds] = useState(0);
  const [stopped, setStoppedState] = useState(false);
  const [note, setNote] = useState("");
  const [left, setLeft] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const resting = left !== null;

  const startAgain = useCallback(() => {
    grass.current?.mow();
    growing.current = 0;
    looking.current = 0;
    setSeconds(0);
  }, []);

  useEffect(() => {
    if (!canvas.current) return;
    const g = createOvergrowth(canvas.current, () => growing.current);
    grass.current = g;
    return () => g.destroy();
  }, []);

  // The clock runs only while the tab is in front and nobody is on a break.
  useEffect(() => {
    if (resting) return;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(1, (now - last) / 1000);
      last = now;
      if (document.hidden) return;
      looking.current += dt;
      if (!halted.current) growing.current += dt;
      setSeconds(Math.floor(looking.current));
    }, 200);
    return () => window.clearInterval(id);
  }, [resting]);

  // Looking away is the whole point, so leaving the tab counts as a break.
  useEffect(() => {
    let leftAt = 0;
    const change = () => {
      if (document.hidden) {
        leftAt = performance.now();
        return;
      }
      const away = Math.round((performance.now() - leftAt) / 1000);
      if (away < 3) return;
      startAgain();
      setNote(`You looked away for ${away < 90 ? `${away} seconds` : `${Math.round(away / 60)} minutes`}. That counts.`);
    };
    document.addEventListener("visibilitychange", change);
    return () => document.removeEventListener("visibilitychange", change);
  }, [startAgain]);

  useEffect(() => {
    if (!note) return;
    const id = window.setTimeout(() => setNote(""), 7000);
    return () => window.clearTimeout(id);
  }, [note]);

  const setStopped = (stop: boolean) => {
    halted.current = stop;
    growing.current = 0;
    setStoppedState(stop);
  };

  const pending = useRef(0);
  const takeBreak = () => {
    if (pending.current) return;
    startAgain();
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Let the mower get across first.
    pending.current = window.setTimeout(
      () => {
        pending.current = 0;
        setLeft(BREAK);
      },
      calm ? 0 : 1300,
    );
  };
  useEffect(() => () => window.clearTimeout(pending.current), []);

  const endBreak = useCallback((message: string) => {
    setLeft(null);
    setNote(message);
  }, []);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (resting && !d.open) d.showModal();
    if (!resting && d.open) d.close();
  }, [resting]);

  useEffect(() => {
    if (left === null) return;
    const id = window.setTimeout(() => {
      if (left <= 1) endBreak("Break over. Your eyes say thanks.");
      else setLeft(left - 1);
    }, 1000);
    return () => window.clearTimeout(id);
  }, [left, endBreak]);

  return (
    <StareContext value={{ seconds, stopped, note, setStopped, takeBreak }}>
      <canvas ref={canvas} className={s.grass} aria-hidden="true" />
      {children}
      <dialog
        ref={dialog}
        className={s.rest}
        aria-label="A 30 second break"
        onClose={() => setLeft((now) => (now === null ? now : null))}
      >
        <div className={s.sun} style={{ "--gone": 1 - (left ?? BREAK) / BREAK } as React.CSSProperties} />
        <svg className={s.hills} viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true">
          <path fill="#12803f" d="M0 120Q260 10 560 92T1200 60V300H0Z" />
          <path fill="#074821" d="M0 200Q280 110 640 178T1200 176V300H0Z" />
        </svg>
        <div className={s.restText}>
          <p className={s.restTitle}>Look away</p>
          <p>Rest your eyes on something far away.</p>
          <p className={s.restLeft}>{mmss(left ?? BREAK)}</p>
        </div>
        <button type="button" className={s.restSkip} onClick={() => endBreak("Skipped. We’ll say no more about it.")}>
          Skip break
        </button>
      </dialog>
    </StareContext>
  );
}

/** The headline: how long you have been here. Read out once, not every second. */
export function Counter() {
  const { seconds } = useStare();
  return (
    <span className={s.counter} aria-hidden="true" data-long={seconds >= 600}>
      {[...mmss(seconds)].map((c, i) => (
        <span key={i} data-colon={c === ":"}>
          {c}
        </span>
      ))}
    </span>
  );
}

export function BreakButton({ className, children }: { className: string; children: React.ReactNode }) {
  const { takeBreak } = useStare();
  return (
    <button type="button" className={className} onClick={takeBreak}>
      {children}
    </button>
  );
}

/** Always within reach: the clock, the mower, and the off switch. */
export function Controls() {
  const { seconds, stopped, note, setStopped, takeBreak } = useStare();
  return (
    <div className={s.controls} role="group" aria-label="The grass on this page">
      <p className={s.note} role="status" data-on={note !== ""}>
        {note}
      </p>
      <span className={s.clock} aria-hidden="true">
        {mmss(seconds)}
      </span>
      <button type="button" className={s.mow} onClick={takeBreak}>
        Take a break
      </button>
      <button type="button" className={s.halt} aria-pressed={stopped} onClick={() => setStopped(!stopped)}>
        {stopped ? "Let it grow" : "Stop the grass"}
      </button>
    </div>
  );
}
