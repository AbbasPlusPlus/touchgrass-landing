/**
 * An animation loop that only runs when somebody can see it: it stops when the element
 * is off-screen, when the tab is hidden, and when the visitor prefers reduced motion.
 *
 * `frame(time, dt)` gets seconds; `dt` is capped so coming back to the tab doesn't jump.
 * Returning false from it ends the animation for good and leaves the still picture.
 * `still()` draws one finished frame for people who asked for less motion.
 */
export function runWhileVisible(
  el: Element,
  { frame, still }: { frame: (time: number, dt: number) => boolean | void; still: () => void },
) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  let onScreen = false;
  let settled = false;
  let raf = 0;
  let last = 0;
  let time = 0;

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
    last = now;
    time += dt;
    if (frame(time, dt) === false) {
      settled = true;
      sync();
      still();
    }
  };

  const sync = () => {
    const run = onScreen && !document.hidden && !reduce.matches && !settled;
    if (run && !raf) {
      last = 0;
      raf = requestAnimationFrame(tick);
    } else if (!run && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    if (reduce.matches && onScreen) still();
  };

  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    sync();
  });
  io.observe(el);
  document.addEventListener("visibilitychange", sync);
  reduce.addEventListener("change", sync);

  return () => {
    io.disconnect();
    document.removeEventListener("visibilitychange", sync);
    reduce.removeEventListener("change", sync);
    cancelAnimationFrame(raf);
    raf = 0;
  };
}
