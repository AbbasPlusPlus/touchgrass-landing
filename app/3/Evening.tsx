"use client";

import { useEffect, useState } from "react";
import { facts } from "@/lib/shared/facts";
import { GitHubMark } from "@/components/icons";
import s from "./three.module.css";

/**
 * One evening with the app, told as a log. The page's own top bar plays the menu bar: as each
 * line comes to the middle of the screen, the bar says what the app would be saying.
 * Strings and timings are the app's own (StatusPresentation, NotchReminderView, Settings).
 */
type Entry = {
  id: string;
  time: string;
  head: string;
  body: string;
  bar: string;
  dim?: boolean;
  show?: "card" | "pill";
};

const LOG: Entry[] = [
  {
    id: "start",
    time: "21:04",
    head: "You sit down.",
    body: "It starts counting. The menu bar shows minutes, not seconds. You have enough things ticking.",
    bar: "20m",
  },
  {
    id: "call",
    time: "21:12",
    head: "Someone calls.",
    body: "Camera on, so everything stops. No break is going to drop in on your meeting.",
    bar: "Paused · Meeting",
    dim: true,
  },
  {
    id: "back",
    time: "21:42",
    head: "They hang up.",
    body: "It gives you a minute to breathe, then carries on from where it left off. Films and fullscreen games work the same way.",
    bar: "12m",
  },
  {
    id: "card",
    time: "21:53",
    head: "One minute’s notice.",
    body: "A card slides out from the top of the screen. Snooze it if you must.",
    bar: "1m",
    show: "card",
  },
  {
    id: "pill",
    time: "21:54",
    head: "Ten seconds.",
    body: "A note follows your pointer. If you’re still typing, it waits for you to stop.",
    bar: "1m",
    show: "pill",
  },
];

const BREAK = 30;

export function Evening({ children }: { children: React.ReactNode }) {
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

  const entry = LOG.find((e) => e.id === at);
  const bar = resting
    ? `Break · 0:${String(left).padStart(2, "0")}`
    : at === "long"
      ? "Break · 3:00"
      : (entry?.bar ?? "20m");
  const time = resting ? "21:54" : entry?.time;

  return (
    <div>
      <div className={s.bar}>
        <a href="#main" className={s.home}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/mark.svg" alt="" width={22} height={22} />
          touchgrass
        </a>
        <div className={s.barRight}>
          <a href={facts.github} className={s.hub}>
            <GitHubMark width={14} height={14} /> <span>github</span>
          </a>
          {/* Decoration for the story below, which is written out in full further down. */}
          <span className={s.item} aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/mark.svg" alt="" width={18} height={18} data-dim={entry?.dim ?? false} />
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
        <div>
          <small>Break in</small>
          <b>1:00</b>
        </div>
        <div>
          <p>Wrap up the thought. The rest can wait.</p>
          <p className={s.pills}>
            <span>zz 1m</span>
            <span>zz 5m</span>
            <span data-main>Start</span>
          </p>
        </div>
        <svg viewBox="0 0 468 132" preserveAspectRatio="none">
          <path d="M2 0V106Q2 130 26 130H442Q466 130 466 106V0" />
        </svg>
      </div>

      {children}

      <section aria-labelledby="evening" className={s.log}>
        <h2 id="evening" className={s.label} data-at="start">
          one evening
        </h2>
        <ol>
          {LOG.map((e) => (
            <li key={e.id} data-at={e.id} data-now={e.id === at}>
              <time>{e.time}</time>
              <h3>{e.head}</h3>
              <p>{e.body}</p>
              {e.show === "pill" && (
                <span className={s.pill} aria-hidden="true">
                  <svg viewBox="0 0 20 28">
                    <path d="M2 1.5v21l5-4.6 3.4 7.6 3.6-1.6-3.3-7.4h6.8z" />
                  </svg>
                  <span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/mark.svg" alt="" width={20} height={20} />
                    Starting break in 10
                  </span>
                </span>
              )}
            </li>
          ))}
        </ol>
      </section>

      {/* The break itself, at full size, laid out as the app lays it out. */}
      <section className={s.rest} data-at="break" aria-label="21:54, the break">
        <time className={s.restTime}>21:54</time>
        <div className={s.restMid}>
          <h3>Look away</h3>
          <p>Rest your eyes on something far away</p>
          <i />
          <span className={s.restLeft} aria-hidden="true">
            00:{String(left).padStart(2, "0")}
          </span>
          <span className="sr-only">For 30 seconds.</span>
        </div>
        <p className={s.restFoot}>That’s it. That’s the app.</p>
      </section>
    </div>
  );
}
