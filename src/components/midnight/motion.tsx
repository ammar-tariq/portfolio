"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { Pause, Play } from "lucide-react";
import type { mountMidnight } from "./sculpture";
import { useAppTheme } from "./app-theme";
import { sculptureStops } from "@/data/app-themes";

const MotionContext = createContext(false);
const preference = "(prefers-reduced-motion: reduce)";
function subscribe(change: () => void) {
  const media = window.matchMedia(preference);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
}

export function Midnight({
  children,
  showcase,
  animated,
}: {
  children: ReactNode;
  showcase?: ReactNode;
  animated: boolean;
}) {
  const reduced = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(preference).matches,
    () => true,
  );
  const [paused, setPaused] = useState(false);
  const active = animated && !reduced && !paused;
  return (
    <MotionContext.Provider value={active}>
      <div className="midnight" data-motion={active ? "on" : "off"}>
        <div className="at-top">
          {children}
          {animated && !reduced && (
            <button
              type="button"
              className="at-pause"
              onClick={() => setPaused(!paused)}
              aria-label={paused ? "Resume animation" : "Pause animation"}
            >
              {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
            </button>
          )}
        </div>
        {showcase}
      </div>
    </MotionContext.Provider>
  );
}

export function Sculpture() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const art = useRef<ReturnType<typeof mountMidnight> | null>(null);
  const active = useContext(MotionContext);
  const { app } = useAppTheme();
  useEffect(() => art.current?.setColors(sculptureStops(app)), [app]);
  useEffect(() => {
    if (!active) {
      art.current?.setPaused(true);
      return;
    }
    if (art.current) {
      art.current.setPaused(false);
      return;
    }
    let cancelled = false;
    void import("./sculpture")
      .then(({ mountMidnight }) => {
        if (!cancelled && canvas.current) art.current = mountMidnight(canvas.current, false);
      })
      .catch(() => {
        /* The static illustration remains visible offline. */
      });
    return () => {
      cancelled = true;
    };
  }, [active]);
  useEffect(
    () => () => {
      art.current?.destroy();
      art.current = null;
    },
    [],
  );
  return (
    <div className="at-art">
      <button
        className="at-field"
        type="button"
        aria-label="Send a pulse through the light sculpture"
        disabled={!active}
        onClick={() => art.current?.pulse()}
      >
        <canvas ref={canvas} aria-hidden="true" />
      </button>
    </div>
  );
}

export function useAnimation() {
  return useContext(MotionContext);
}
