"use client";
import { useEffect, useId, useRef, useState } from "react";

// Red pushes pixels sideways and green pushes them up or down. Mid grey leaves them alone,
// so only the rim of the glass bends what is behind it.
function rimMap(width: number, height: number, radius: number) {
  const rim = Math.min(width, height) * 0.16;
  const box = (inset: number, rest: string) =>
    `<rect x="${inset}" y="${inset}" width="${width - inset * 2}" height="${height - inset * 2}" rx="${Math.max(0, radius - inset)}" ${rest}/>`;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><defs>` +
    `<linearGradient id="x"><stop stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient>` +
    `<linearGradient id="y" x2="0" y2="1"><stop stop-color="#000"/><stop offset="1" stop-color="#0f0"/></linearGradient></defs>` +
    `<rect width="${width}" height="${height}" fill="#808080"/>` +
    box(0, `fill="#000"`) +
    box(0, `fill="url(#x)"`) +
    box(0, `fill="url(#y)" style="mix-blend-mode:screen"`) +
    box(rim, `fill="#808080" style="filter:blur(${rim * 0.55}px)"`) +
    `</svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}

/**
 * The glass behind a floating bar or panel. It sits beside the content instead of on the parent,
 * because glass inside glass cannot see the page. Only Chromium can bend a backdrop. Safari and
 * Firefox keep the frosted version from glass.css.
 */
export function Lens() {
  const id = "lens" + useId().replace(/\W/g, "");
  const ref = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState<{ width: number; height: number; radius: number }>();
  useEffect(() => {
    const el = ref.current;
    const brands = (navigator as { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands;
    if (!el || !brands?.some(({ brand }) => brand === "Chromium")) return;
    const observer = new ResizeObserver(() => {
      const { offsetWidth: width, offsetHeight: height } = el;
      if (!width || !height) return;
      const radius = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, height / 2);
      setSize({ width, height, radius });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <span
      ref={ref}
      className="glass-lens"
      aria-hidden
      style={size && { backdropFilter: `url(#${id}) blur(var(--lens-blur, 5px)) saturate(1.7)` }}
    >
      {size && (
        <svg width="0" height="0">
          <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feImage
              href={rimMap(size.width, size.height, size.radius)}
              x="0"
              y="0"
              width={size.width}
              height={size.height}
              preserveAspectRatio="none"
              result="map"
            />
            <feDisplacementMap in="SourceGraphic" in2="map" scale="-46" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      )}
    </span>
  );
}
