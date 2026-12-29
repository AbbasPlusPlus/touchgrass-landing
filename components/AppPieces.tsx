import type { ReactNode } from "react";
import s from "./pieces.module.css";

/**
 * The app's own surfaces, redrawn from its source so nothing here is a mock-up of something
 * that doesn't exist: NotchReminderView, CursorPillView and BreakView (light appearance).
 */

export function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function NotchCard({ seconds, children }: { seconds: number; children?: ReactNode }) {
  return (
    <div className={s.notch}>
      <div className={s.notchCount}>
        <span>Break in</span>
        <b>{clock(seconds)}</b>
      </div>
      <div className={s.notchBody}>
        <p>Wrap up the thought. The rest can wait.</p>
        <div className={s.notchRow}>{children}</div>
      </div>
      <svg className={s.notchEdge} viewBox="0 0 468 132" preserveAspectRatio="none" aria-hidden="true">
        <path d="M2 0V106Q2 130 26 130H442Q466 130 466 106V0" pathLength={100} />
      </svg>
    </div>
  );
}

export function CursorPill({ children }: { children: ReactNode }) {
  return (
    <span className={s.pill}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/mark.svg" alt="" width={20} height={20} />
      {children}
    </span>
  );
}

export function BreakFace({ time, left }: { time: ReactNode; left: string }) {
  return (
    <>
      <span className={s.breakTime}>{time}</span>
      <div className={s.breakMid}>
        <p className={s.breakTitle}>Look away</p>
        <p className={s.breakSub}>Rest your eyes on something far away</p>
        <i className={s.breakLine} />
        <span className={s.breakLeft}>{left}</span>
      </div>
    </>
  );
}
