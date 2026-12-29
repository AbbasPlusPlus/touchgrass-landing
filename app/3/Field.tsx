"use client";

import { useEffect, useRef } from "react";

/** Mounts the night grass. The far one waits until it is nearly in view. */
export function Field({ className }: { className: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let gone = false;
    let destroy = () => {};
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        import("./nightgrass").then(({ createNightGrass }) => {
          if (!gone) destroy = createNightGrass(canvas);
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
