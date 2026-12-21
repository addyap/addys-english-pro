import { memo, useCallback, useRef } from "react";
import { useScrollProgress } from "@/hooks/useScrollProgress";

/** Thin bar at the very top of every page, filling as the page scrolls. */
export const ScrollProgressBar = memo(() => {
  const ref = useRef<HTMLDivElement>(null);
  const setValue = useCallback((percent: number) => {
    ref.current?.setAttribute("aria-valuenow", String(percent));
  }, []);
  useScrollProgress(ref, setValue);

  return (
    <div
      ref={ref}
      className="fixed top-0 left-0 z-[60] h-0.5 bg-accent"
      style={{ width: "0%" }}
      role="progressbar"
      aria-valuenow={0}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Progression de lecture"
    />
  );
});
