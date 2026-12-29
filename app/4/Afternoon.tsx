"use client";

import { useEffect, useState } from "react";
import { GitHubMark } from "@/components/icons";
import { facts } from "@/lib/shared/facts";
import { BreakFace, CursorPill, NotchCard } from "./AppPieces";
import s from "./four.module.css";
import p from "./pieces.module.css";

/**
 * One afternoon with the app. The page's own top bar plays the menu bar: as each line comes to
 * the middle of the screen, the bar says what the app would be saying.
 *
 * The times add up. 20 minutes from 14:00, stopped at 14:08 with 12 left, going again at 14:39.
 * Tea at 14:45 lasts more than five minutes, so it counts as the break and the 20 starts over
 * at 14:52. That makes the next break due at 15:12.
 */
type Entry = {
  id: string;
  time: string;
  head: React.ReactNode;
  body: string;
  bar: string;
  dim?: boolean;
  show?: "card" | "pill";
};

const BUSY: Entry[] = [
  {
    id: "work",
    time: "14:00",
    head: "You’re working.",
    body: "It counts. Minutes only in the menu bar, because a ticking clock is its own kind of stress.",
    bar: "20m",
  },
  {
    id: "call",
    time: "14:08",
    head: "You’re on a call.",
    body: "Your camera is on, so the timer stops. Nobody on the call sees your screen go misty. It starts again a minute after you hang up.",
    bar: "Paused · Meeting",
    dim: true,
  },
  {
    id: "tea",
    time: "14:47",
    head: "You’re making tea.",
    body: "Two minutes without a keypress and it stops counting. Stay away for five and that was your break. Well done.",
    bar: "Paused · Away",
    dim: true,
  },
];

const ARRIVES: Entry[] = [
  {
    id: "card",
    time: "15:11",
    head: "A minute before.",
    body: "A card slips out from the top of the screen. Snooze it, or start early if you’re keen.",
    bar: "1m",
    show: "card",
  },
  {
    id: "pill",
    time: "15:11",
    head: "Ten seconds before.",
    body: "A small note follows your pointer, where you’re already looking.",
    bar: "1m",
    show: "pill",
  },
  {
    id: "typing",
    time: "15:12",
    head: (
      <>
        You’re <span className={s.whole}>mid-sentence.</span>
      </>
    ),
    body: "The break is due, but you’re halfway through a thought. It waits until your hands stop.",
    bar: "Typing…",
  },
];

const ALL = [...BUSY, ...ARRIVES];
const BREAK = 30;

export function Afternoon({ children }: { children: React.ReactNode }) {
  const [at, setAt] = useState<string>("top");
  const [left, setLeft] = useState(BREAK);

  // Whichever line crosses the middle of the window is "now".
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setAt((e.target as HTMLElement).dataset.at!);
      },
      { rootMargin: "-50% 0px -49% 0px" },
    );
    for (const el of document.querySelectorAll("[data-at]")) io.observe(el);
    return () => io.disconnect();
  }, []);

  const resting = at === "break";
  useEffect(() => {
    if (!resting) return;
    const id = window.setInterval(() => setLeft((n) => (n <= 1 ? BREAK : n - 1)), 1000);
    return () => window.clearInterval(id);
  }, [resting]);

  const entry = ALL.find((e) => e.id === at);
  const bar = resting
    ? `Break · 0:${String(left).padStart(2, "0")}`
    : at === "long"
      ? "Break · 3:00"
      : (entry?.bar ?? "20m");
  const time = resting ? "15:13" : entry?.time;

  const lines = (list: Entry[]) => (
    <ol>
      {list.map((e) => (
        <li key={e.id} data-at={e.id} data-now={e.id === at}>
          <time>{e.time}</time>
          <h3>{e.head}</h3>
          <p>{e.body}</p>
          {e.show === "pill" && (
            <span className={s.pointer} aria-hidden="true">
              <svg className={p.arrow} viewBox="0 0 20 28">
                <path d="M2 1.5v21l5-4.6 3.4 7.6 3.6-1.6-3.3-7.4h6.8z" />
              </svg>
              <CursorPill>Starting break in 10</CursorPill>
            </span>
          )}
        </li>
      ))}
    </ol>
  );

  return (
    <div>
      <div className={s.bar}>
        <a href="#main">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/mark.svg" alt="" width={24} height={24} />
          {facts.name}
        </a>
        <div className={s.barRight}>
          <a href={facts.github} className={s.hub} aria-label="GitHub">
            <GitHubMark width={15} height={15} /> <span>GitHub</span>
          </a>
          {/* Decoration for the story below, which is written out in full further down. */}
          <span className={s.item} aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/mark.svg" alt="" width={20} height={20} data-dim={entry?.dim ?? false} />
            <span key={bar.split(" ")[0]}>{bar}</span>
          </span>
          {time && (
            <span className={s.time} aria-hidden="true">
              {time}
            </span>
          )}
        </div>
      </div>

      <div className={s.card} data-on={entry?.show === "card"} aria-hidden="true">
        <NotchCard seconds={60}>
          <span>
            <small>zz</small> 1m
          </span>
          <span>
            <small>zz</small> 5m
          </span>
          <span data-main>Start</span>
        </NotchCard>
      </div>

      {children}

      <section aria-labelledby="busy" className={s.log}>
        <h2 id="busy" className={s.label} data-at="work">
          It can tell when you’re busy.
        </h2>
        {lines(BUSY)}
      </section>
      <section aria-labelledby="arrives" className={s.log}>
        <h2 id="arrives" className={s.label}>
          Nothing jumps out at you.
        </h2>
        {lines(ARRIVES)}
      </section>

      {/* The break itself, at full size, laid out as the app lays it out in daylight. */}
      <section className={s.rest} data-at="break" aria-labelledby="frost">
        <h2 id="frost" className="sr-only">
          Then it frosts over
        </h2>
        <div className={s.restFace} aria-hidden="true">
          <BreakFace time="15:13" left={`00:${String(left).padStart(2, "0")}`} />
        </div>
        <p className={s.restFoot}>Thirty seconds, then your work is back exactly as you left it.</p>
      </section>
    </div>
  );
}
