"use client";
import type { ComponentProps, PointerEvent } from "react";

function follow(e: PointerEvent<HTMLElement>) {
  if (e.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - box.left) / box.width,
    y = (e.clientY - box.top) / box.height;
  const { style } = e.currentTarget;
  style.setProperty("--rx", (0.5 - y) * 12 + "deg");
  style.setProperty("--ry", (x - 0.5) * 16 + "deg");
  style.setProperty("--px", x * 100 + "%");
  style.setProperty("--py", y * 100 + "%");
}
function settle(e: PointerEvent<HTMLElement>) {
  for (const name of ["--rx", "--ry"]) e.currentTarget.style.removeProperty(name);
}

/** Tilts what is inside towards the pointer. The shine over it is in app-theme.css. */
export function TiltShine({ className = "", ...props }: ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={"tilt-shine " + className}
      onPointerMove={follow}
      onPointerLeave={settle}
      onPointerCancel={settle}
    />
  );
}
