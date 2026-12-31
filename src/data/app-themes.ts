import type { CSSProperties } from "react";

/**
 * Colours for each app, as OKLCH hues taken from its store icon or screens.
 * Lightness is fixed in app-theme.css, so text keeps its contrast in every theme.
 * An app without an entry keeps the site's cobalt.
 */
type AppTheme = {
  hue: number;
  /** Second colour, for the sculpture, glows and sprinkles. */
  second: number;
  /** 1 is full strength. Lower it for muted brands. */
  chroma?: number;
  /** Warm colours turn brown behind white text, so these use a bright button with dark text. */
  bright?: boolean;
};
export const appThemes: Record<string, AppTheme> = {
  "flagship-towing": { hue: 264, second: 150 },
  icatm: { hue: 250, second: 60 },
  // No store icon to match. A cocktail red with citrus.
  bargenius: { hue: 12, second: 75 },
  soundseen: { hue: 285, second: 245 },
  "entertainment-oxygen": { hue: 302, second: 330 },
  noqodi: { hue: 245, second: 205 },
  "gurrl-talk": { hue: 26, second: 195, bright: true },
  lancecraft: { hue: 8, second: 140 },
  "the-landing-list": { hue: 62, second: 85, bright: true },
  "zeus-lights": { hue: 85, second: 62, bright: true },
  "downtime-dating": { hue: 236, second: 200 },
  najednation: { hue: 62, second: 82, chroma: 0.5, bright: true },
  manifestyrdreamz: { hue: 78, second: 100, chroma: 0.85, bright: true },
};

/** Attributes that colour an element, and everything inside it, for one app. */
export function appTheme(slug?: string) {
  const theme = slug ? appThemes[slug] : undefined;
  if (!theme) return {};
  return {
    "data-app": slug,
    "data-bright": theme.bright ? "true" : undefined,
    style: { "--h": theme.hue, "--h2": theme.second, "--c": theme.chroma ?? 1 } as CSSProperties,
  };
}

function rgb(lightness: number, chroma: number, hue: number) {
  const a = chroma * Math.cos((hue * Math.PI) / 180),
    b = chroma * Math.sin((hue * Math.PI) / 180);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((v) => {
    const x = Math.max(0, Math.min(1, v));
    return Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055));
  });
}

/** Six colour stops for the light sculpture, or undefined for the default ones. */
export function sculptureStops(slug?: string) {
  const theme = slug ? appThemes[slug] : undefined;
  if (!theme) return;
  const { hue, second, chroma = 1 } = theme;
  return [
    rgb(0.83, 0.13 * chroma, second),
    rgb(0.7, 0.17 * chroma, hue),
    rgb(0.62, 0.2 * chroma, hue),
    rgb(0.7, 0.17 * chroma, second),
    rgb(0.78, 0.13 * chroma, hue),
    rgb(0.76, 0.14 * chroma, second),
  ];
}

/** The same colours for a link preview image, which cannot read CSS. The site's cobalt when there is no theme. */
export function shareColors(slug?: string) {
  const { hue, second, chroma = 1 } = (slug && appThemes[slug]) || { hue: 264, second: 264 };
  const css = (lightness: number, strength: number, h: number, alpha = 1) =>
    `rgba(${rgb(lightness, strength * chroma, h).join(",")},${alpha})`;
  return {
    background: css(0.17, 0.045, hue),
    glow: css(0.5, 0.17, hue, 0.75),
    glowEnd: css(0.5, 0.17, hue, 0),
    secondGlow: css(0.55, 0.14, second, 0.4),
    secondGlowEnd: css(0.55, 0.14, second, 0),
    line: css(0.68, 0.17, hue),
    soft: css(0.88, 0.07, hue),
  };
}
