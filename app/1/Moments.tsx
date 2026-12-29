"use client";

import { useState } from "react";
import s from "./one.module.css";

/** Menu bar strings are the app's own (StatusPresentation.swift, PauseReason.shortLabel). */
const MOMENTS = [
  {
    you: "working",
    bar: "14m",
    dim: false,
    then: "It counts. Minutes only in the menu bar, because a ticking clock is its own kind of stress.",
  },
  {
    you: "on a call",
    bar: "Paused · Meeting",
    dim: true,
    then: "Your camera is on, so the timer stops. Nobody on the call sees your screen go misty. It starts again a minute after you hang up.",
  },
  {
    you: "watching a film",
    bar: "Paused · Video",
    dim: true,
    then: "The film wins. So does a fullscreen game.",
  },
  {
    you: "mid-sentence",
    bar: "Typing…",
    dim: false,
    then: "The break is due, but you’re halfway through a thought. It waits until your hands stop.",
  },
  {
    you: "making tea",
    bar: "Paused · Away",
    dim: true,
    then: "Two minutes without a keypress and it stops counting. Stay away for five and that was your break. Well done.",
  },
] as const;

export function Moments() {
  const [at, setAt] = useState(1);
  const now = MOMENTS[at];

  return (
    <div className={s.moments}>
      <fieldset className={s.choices}>
        <legend className={s.legend}>Say you’re</legend>
        {MOMENTS.map((m, i) => (
          <label key={m.you} className={s.choice}>
            <input type="radio" name="moment" checked={i === at} onChange={() => setAt(i)} />
            <span>{m.you}</span>
          </label>
        ))}
      </fieldset>

      <div className={s.readout}>
        <div className={s.bigbar}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/mark.svg" alt="" width={64} height={64} data-dim={now.dim} />
          <output aria-label="The menu bar says">{now.bar}</output>
        </div>
        <p className={s.then}>{now.then}</p>
      </div>
    </div>
  );
}
