"use client";
import { createContext, useContext, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { appTheme } from "@/data/app-themes";

const AppContext = createContext<{ app?: string; setApp: (slug: string) => void }>({ setApp() {} });

/** The page wrapper. Its colours follow the app being shown. */
export function Folio({ app: initial, children }: { app?: string; children: ReactNode }) {
  const [app, setApp] = useState(initial);
  const value = useMemo(() => ({ app, setApp }), [app]);
  return (
    <AppContext.Provider value={value}>
      <div className="folio" {...appTheme(app)}>
        {children}
      </div>
    </AppContext.Provider>
  );
}
export function useAppTheme() {
  return useContext(AppContext);
}

const dots = Array.from({ length: 34 }, (_, i) => {
  const angle = i * 2.39996,
    reach = 0.3 + 0.7 * Math.sqrt((i + 1) / 34);
  return {
    "--x": (Math.cos(angle) * reach * 50).toFixed(1) + "cqw",
    "--y": (Math.sin(angle) * reach * 150).toFixed(0) + "px",
    "--size": 3 + ((i * 7) % 6) + "px",
    "--wait": (i % 9) * 26 + "ms",
  } as CSSProperties;
});
/** Dots in the app's two colours that scatter once and then settle. */
export function Sprinkles() {
  return (
    <span className="sprinkles" aria-hidden>
      {dots.map((style, i) => (
        <i key={i} style={style} />
      ))}
    </span>
  );
}
