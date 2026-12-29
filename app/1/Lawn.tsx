"use client";

import { useEffect, useRef } from "react";

/** Mounts the living lawn. The engine is fetched after the page is up, so text comes first. */
export function Lawn({ className }: { className: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let gone = false;
    let destroy = () => {};
    // The second lawn is far down the page: don't build it until it is nearly in view.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        import("./meadow").then(({ createMeadow }) => {
          if (gone) return;
          destroy = createMeadow(canvas);
          canvas.dataset.ready = "true";
        });
      },
      { rootMargin: "600px" },
    );
    near.observe(canvas);
    return () => {
      gone = true;
      near.disconnect();
      destroy();
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
