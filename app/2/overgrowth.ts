/**
 * The grass for version 2: flat, cut-paper blades on a plain 2D canvas. It grows for as long
 * as you look at it. `mow()` sends a small mower across and the page starts again from short.
 */
import { runWhileVisible } from "@/lib/shared/loop";

/** Two flat tones per blade, one each side of the crease. Every one is dark enough for pale type. */
const TONES = [
  ["#0f7238", "#0c6431"],
  ["#0c652f", "#095628"],
  ["#095628", "#074821"],
  ["#074821", "#053a1a"],
] as const;
const GROUPS = 12;
const STUB = 30;

type Blade = {
  x: number;
  w: number;
  reach: number;
  lean: number;
  phase: number;
  h: number;
  v: number;
  cutAt: number;
};
type Clipping = { x: number; y: number; vx: number; vy: number; a: number; va: number; s: number; tone: string };

/** 0 to 1: how far up the window the grass has got after this many seconds of staring. */
export const growthAfter = (seconds: number) => 0.13 + 0.92 * (1 - Math.exp(-seconds / 62));

export function createOvergrowth(canvas: HTMLCanvasElement, staredFor: () => number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return { mow: () => {}, destroy: () => {} };

  let w = 0;
  let h = 0;
  let groups: Blade[][] = [];
  let clippings: Clipping[] = [];
  let mower = -1; // -1 parked, otherwise 0..1 across the page
  let now = 0;

  const seed = () => {
    const n = Math.round(Math.min(260, 60 + w / 7));
    groups = Array.from({ length: GROUPS }, () => []);
    for (let i = 0; i < n; i++) {
      const g = i % GROUPS;
      const front = g / (GROUPS - 1);
      const reach = (1.04 - front * 0.5) * (0.72 + Math.random() * 0.36);
      groups[g].push({
        x: ((i * 0.618034) % 1) * (w + 80) - 40,
        w: (17 + Math.random() * 20) * (0.8 + front * 0.5) * (w < 600 ? 0.78 : 1),
        reach,
        lean: (Math.random() - 0.5) * 0.44,
        phase: Math.random() * 6.283,
        h: growthAfter(staredFor()) * h * reach,
        v: 0,
        cutAt: -9,
      });
    }
  };

  const resize = () => {
    const nw = canvas.clientWidth;
    const nh = canvas.clientHeight;
    if (!nw || !nh) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(nw * dpr);
    canvas.height = Math.round(nh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // A phone's address bar changes the height all the time: only a new width needs new grass.
    const replant = nw !== w;
    w = nw;
    h = nh;
    if (replant) seed();
  };

  const half = (b: Blade, side: -1 | 1, tipX: number) => {
    const foot = h + 8;
    const top = foot - b.h;
    const midX = b.x + (tipX - b.x) * 0.3;
    const midY = foot - b.h * 0.56;
    const width = b.w * Math.min(1, 0.45 + b.h / 260);
    ctx.moveTo(b.x + side * width * 0.5, foot);
    ctx.quadraticCurveTo(midX + side * width * 0.62, midY, tipX, top);
    ctx.quadraticCurveTo(midX, midY, b.x, foot);
  };

  const paint = () => {
    ctx.clearRect(0, 0, w, h);
    const breeze = Math.sin(now * 0.5) * 0.5 + Math.sin(now * 0.21 + 2) * 0.5;
    groups.forEach((blades, g) => {
      const tones = TONES[Math.min(TONES.length - 1, Math.floor((g / GROUPS) * TONES.length))];
      const tips = blades.map(
        (b) => b.x + b.h * (b.lean + (Math.sin(now * 0.9 + b.phase) * 0.05 + breeze * 0.05)),
      );
      for (const side of [-1, 1] as const) {
        ctx.fillStyle = tones[side === -1 ? 0 : 1];
        ctx.beginPath();
        blades.forEach((b, i) => half(b, side, tips[i]));
        ctx.fill();
      }
    });
    for (const c of clippings) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.a);
      ctx.fillStyle = c.tone;
      ctx.beginPath();
      ctx.moveTo(-c.s, 0);
      ctx.quadraticCurveTo(0, -c.s * 0.34, c.s, 0);
      ctx.quadraticCurveTo(0, c.s * 0.34, -c.s, 0);
      ctx.fill();
      ctx.restore();
    }
    if (mower >= 0) paintMower(-140 + (w + 280) * mower);
  };

  const paintMower = (x: number) => {
    const y = h - 14 + Math.sin(now * 34) * 1.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#f6ffd9";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x - 34, y - 34);
    ctx.lineTo(x - 104, y - 128);
    ctx.lineTo(x - 130, y - 128);
    ctx.stroke();
    ctx.fillStyle = "#ffbfdc";
    ctx.beginPath();
    ctx.roundRect(x - 58, y - 52, 112, 40, [20, 26, 6, 6]);
    ctx.fill();
    ctx.fillStyle = "#f6ffd9";
    ctx.beginPath();
    ctx.roundRect(x - 26, y - 76, 48, 28, 8);
    ctx.fill();
    for (const wx of [x - 42, x + 38]) {
      ctx.fillStyle = "#053a1a";
      ctx.beginPath();
      ctx.arc(wx, y - 10, 19, 0, 6.3);
      ctx.fill();
      ctx.fillStyle = "#ffbfdc";
      ctx.beginPath();
      ctx.arc(wx, y - 10, 7, 0, 6.3);
      ctx.fill();
    }
  };

  const frame = (time: number, dt: number) => {
    now = time;
    const grown = growthAfter(staredFor()) * h;
    if (mower >= 0) {
      mower += dt / 1.5;
      if (mower > 1) mower = -1;
    }
    const edge = mower >= 0 ? -90 + (w + 280) * mower : -Infinity;
    groups.forEach((blades, g) => {
      for (const b of blades) {
        if (mower >= 0 && b.x < edge && time - b.cutAt > 2) {
          b.cutAt = time;
          if (b.h > 90 && clippings.length < 90) {
            clippings.push({
              x: b.x,
              y: h - Math.min(b.h, h) * (0.3 + Math.random() * 0.5),
              vx: 60 + Math.random() * 220,
              vy: -160 - Math.random() * 260,
              a: b.lean + 1.5,
              va: (Math.random() - 0.5) * 9,
              s: 16 + Math.min(70, b.h * 0.12),
              tone: TONES[g % 2][0],
            });
          }
          b.h = STUB * (0.7 + b.reach * 0.5);
          b.v = 0;
        }
        const target = Math.max(STUB, grown * b.reach);
        b.v += ((target - b.h) * 5 - b.v * 4.6) * dt;
        b.h += b.v * dt;
      }
    });
    for (const c of clippings) {
      c.vy += 980 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.a += c.va * dt;
    }
    clippings = clippings.filter((c) => c.y < h + 80);
    paint();
  };

  /** Less motion: one calm, short lawn that neither grows nor sways. */
  const still = () => {
    for (const blades of groups) for (const b of blades) b.h = Math.max(STUB, h * 0.26 * b.reach);
    clippings = [];
    mower = -1;
    paint();
  };

  resize();
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const ro = new ResizeObserver(() => {
    resize();
    if (reduce.matches) still();
    else paint();
  });
  ro.observe(canvas);
  const stop = runWhileVisible(canvas, { frame, still });

  return {
    mow: () => {
      if (!reduce.matches && mower < 0) mower = 0;
    },
    destroy: () => {
      stop();
      ro.disconnect();
    },
  };
}
