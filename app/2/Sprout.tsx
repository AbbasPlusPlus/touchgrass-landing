"use client";

import { useState } from "react";
import s from "./two.module.css";

/** The app's own seedling, path for path (SproutMark.swift), doing its own moves (SproutPose.swift). */
const NUDGES = [
  { word: "Blink.", move: "blink" },
  { word: "Sit up.", move: "posture" },
  { word: "Water.", move: "water" },
  { word: "Stretch.", move: "stretch" },
] as const;

export function Sprout() {
  const [at, setAt] = useState(0);
  const [plays, setPlays] = useState(0);
  const now = NUDGES[at];

  return (
    <div className={s.sprout}>
      <div className={s.plant} key={plays} data-move={now.move}>
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <g className={s.whole}>
            <path d="M60 110Q60 90 60 78" fill="none" stroke="#8ba579" strokeWidth="7" strokeLinecap="round" />
            <path className={s.leafL} d="M60 78Q30 72 26 48Q52 50 60 78Z" fill="#a6c84d" />
            <path className={s.leafR} d="M60 78Q90 72 94 48Q68 50 60 78Z" fill="#78af43" />
            <ellipse className={s.drop} cx="60" cy="74" rx="4.5" ry="6.5" fill="#cfe3ee" />
          </g>
        </svg>
        <p>{now.word}</p>
      </div>
      <div className={s.nudges} role="group" aria-label="Play a nudge">
        {NUDGES.map((n, i) => (
          <button
            key={n.move}
            type="button"
            aria-pressed={i === at}
            onClick={() => {
              setAt(i);
              setPlays(plays + 1);
            }}
          >
            {n.word.slice(0, -1)}
          </button>
        ))}
      </div>
    </div>
  );
}
