import s from "./two.module.css";

/**
 * An afternoon with the app, drawn as grass: height is minutes of screen time since the last
 * break. The numbers follow the app's defaults (BreakEngine.swift): a break every 20 minutes,
 * a frozen timer during calls, five idle minutes counting as a break, every third break long.
 */
type Stretch = { from: number; to: number; start: number; kind: "work" | "call" | "away" };

const PARTS: { time: string; title: string; text: string; bar: string; stretches: Stretch[] }[] = [
  {
    time: "14:12",
    title: "You work, it grows",
    text: "Twenty minutes of screen time, then 30 seconds of looking at anything else.",
    bar: "8m",
    stretches: [{ from: 0, to: 20, start: 0, kind: "work" }],
  },
  {
    time: "14:34",
    title: "You’re on a call, it waits",
    text: "Camera on or call app listening: the timer stops dead. It carries on once you’ve hung up. Films and fullscreen games get the same respect.",
    bar: "Paused · Meeting",
    stretches: [
      { from: 0, to: 8, start: 0, kind: "work" },
      { from: 8, to: 26, start: 8, kind: "call" },
      { from: 26, to: 38, start: 8, kind: "work" },
    ],
  },
  {
    time: "15:10",
    title: "You make tea, it notices",
    text: "Five minutes away from the keyboard is a break. It starts again from nothing.",
    bar: "Paused · Away",
    stretches: [
      { from: 0, to: 8, start: 0, kind: "work" },
      { from: 8, to: 18, start: 0, kind: "away" },
    ],
  },
  {
    time: "15:38",
    title: "Every third break is longer",
    text: "Three minutes this time. The app’s own suggestion: “Outside, shoes optional.”",
    bar: "Break · 2:41",
    stretches: [
      { from: 0, to: 20, start: 0, kind: "work" },
      { from: 20, to: 24, start: 0, kind: "away" },
    ],
  },
];

const jitter = (n: number) => {
  const v = Math.sin(n * 91.7) * 43758.5;
  return v - Math.floor(v);
};

/** Each blade is two halves either side of a crease, so neighbours stay separate. */
function blades(part: number, st: Stretch) {
  const sides = ["", ""];
  for (let m = st.from + 0.45, i = 0; m < st.to - 0.2; m += 0.8, i++) {
    const r = jitter(part * 100 + st.from + i * 3.1);
    const minutes = st.kind === "work" ? st.start + (m - st.from) : st.kind === "call" ? st.start : 0.6;
    const h = Math.max(7, minutes * 11.2 * (0.84 + r * 0.26));
    const x = m * 10;
    const tip = x + (r - 0.45) * (6 + h * 0.12);
    const f = (n: number) => n.toFixed(1);
    [-1, 1].forEach((side, k) => {
      const w = side * 5;
      sides[k] +=
        `M${f(x)} 240L${f(x + w)} 240Q${f(x + w * 1.15)} ${f(240 - h * 0.55)} ${f(tip)} ${f(240 - h)}` +
        `Q${f(x)} ${f(240 - h * 0.5)} ${f(x)} 240Z`;
    });
  }
  return sides;
}

export function Afternoon() {
  return (
    <ol className={s.afternoon}>
      {PARTS.map((part, i) => {
        const length = part.stretches[part.stretches.length - 1].to;
        return (
          <li key={part.time} style={{ "--minutes": length } as React.CSSProperties}>
            <svg viewBox={`0 0 ${length * 10} 240`} preserveAspectRatio="none" aria-hidden="true">
              {part.stretches.map((st) =>
                blades(i, st).map((d, side) => <path key={`${st.from}-${side}`} d={d} data-kind={st.kind} />),
              )}
            </svg>
            <div className={s.moment}>
              <p className={s.when}>
                <time>{part.time}</time>
                <span className={s.bar}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/mark.svg" alt="" width={18} height={18} data-dim={part.bar.startsWith("Paused")} />
                  {part.bar}
                </span>
              </p>
              <h3>{part.title}</h3>
              <p>{part.text}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
