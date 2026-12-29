"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BreakFace, CursorPill, NotchCard, clock } from "./AppPieces";
import s from "@/app/page.module.css";
import p from "./pieces.module.css";

type Stage = "idle" | "card" | "pill" | "break" | "done" | "snoozed";

const BREAK = 30;

/**
 * The app's real sequence, played on this page: the card from the notch, the note that follows
 * your pointer, then the screen frosts over. The minute between them is skipped.
 */
export function TryBreak() {
  const [stage, setStage] = useState<Stage>("idle");
  const [left, setLeft] = useState(0);
  const [time, setTime] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const pill = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  const go = useCallback((next: Stage, seconds = 0) => {
    setStage(next);
    setLeft(seconds);
  }, []);
  const startBreak = useCallback(() => {
    const now = new Date();
    setTime(`${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`);
    go("break", BREAK);
  }, [go]);

  // One tick a second moves the whole sequence along.
  useEffect(() => {
    if (stage === "idle" || stage === "done") return;
    const id = window.setTimeout(() => {
      if (stage === "card") {
        if (left <= 56) go("pill", 5);
        else setLeft(left - 1);
      } else if (stage === "pill") {
        if (left <= 1) startBreak();
        else setLeft(left - 1);
      } else if (stage === "break") {
        if (left <= 1) go("done");
        else setLeft(left - 1);
      } else if (left > 0) setLeft(left - 1);
      else go("idle");
    }, 1000);
    return () => window.clearTimeout(id);
  }, [stage, left, go, startBreak]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (stage === "break" && !d.open) d.showModal();
    if (stage !== "break" && d.open) {
      d.close();
      opener.current?.focus({ preventScroll: true });
    }
  }, [stage]);

  // Keep the note beside the pointer. On a touch screen it waits in the middle instead.
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !pill.current) return;
      const x = Math.min(e.clientX + 16, window.innerWidth - 230);
      pill.current.style.transform = `translate(${x}px, ${e.clientY + 18}px)`;
      pill.current.dataset.follows = "true";
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  const busy = stage === "card" || stage === "pill";

  return (
    <>
      <button
        ref={opener}
        type="button"
        className={s.show}
        aria-disabled={busy}
        onClick={() => !busy && go("card", 60)}
      >
        {busy ? "Here it comes…" : stage === "done" ? "Again?" : "Show me a break"}
      </button>

      <div className={p.fromNotch} data-on={stage === "card"} inert={stage !== "card"}>
        <NotchCard seconds={stage === "card" ? left : 60}>
          <button type="button" onClick={() => go("snoozed", 2)}>
            <small>zz</small> 5m
          </button>
          <button type="button" data-main onClick={startBreak}>
            Start
          </button>
        </NotchCard>
      </div>

      <div ref={pill} className={p.follow} data-on={stage === "pill"} aria-hidden="true">
        <CursorPill>Starting break in {stage === "pill" ? left : 1}</CursorPill>
      </div>

      <div className={p.toast} data-on={stage === "snoozed"} aria-hidden="true">
        Snoozed 5 minutes
      </div>

      <p className="sr-only" role="status">
        {stage === "card" && "A break is coming in a few seconds."}
        {stage === "snoozed" && "Snoozed 5 minutes"}
        {stage === "done" && "Break over."}
      </p>

      <dialog
        ref={dialog}
        className={p.frost}
        aria-label="A 30 second break"
        onClose={() => setStage((now) => (now === "break" ? "done" : now))}
      >
        <BreakFace time={time} left={clock(left).padStart(5, "0")} />
        <div className={p.frostFoot}>
          <button type="button" onClick={() => go("done")}>
            Skip Break
          </button>
          <span>
            or press <kbd>Esc</kbd>
          </span>
        </div>
      </dialog>
    </>
  );
}
