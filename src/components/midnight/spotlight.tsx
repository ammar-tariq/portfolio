"use client";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useAnimation } from "./motion";
import { Sprinkles, useAppTheme } from "./app-theme";
import { PhonePair, screenImage } from "./phones";

export type Slide = { slug: string; title: string; copy: string; theme: string };

export function Spotlight({ slides, technical = false }: { slides: Slide[]; technical?: boolean }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const active = useAnimation();
  const { setApp } = useAppTheme();
  const phone = useRef<HTMLSpanElement>(null);
  // Fetch the other screens once the page has settled so a switch shows them at once.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      for (const slide of slides.slice(1))
        for (const side of ["front", "rear"]) new Image().src = screenImage(slide.slug, side);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [slides]);
  const item = slides[index];
  if (!item) return null;
  const href = "/work/" + item.slug + (technical ? "#engineering" : "#overview");
  const split = item.title === "SoundSeen" ? 5 : item.title.lastIndexOf(" ") + 1;
  function advance(step: number) {
    setDirection(step);
    const next = (index + slides.length + step) % slides.length;
    setIndex(next);
    // The whole page takes on the colours of the app in view.
    setApp(slides[next].slug);
  }
  function reset() {
    phone.current?.style.removeProperty("--rx");
    phone.current?.style.removeProperty("--ry");
  }
  return (
    <section
      className="at-project"
      data-project={item.theme}
      aria-label="Selected work"
      data-direction={direction}
    >
      <div className="at-text">
        <div className="at-work-head">
          <span className="at-eyebrow">{technical ? "Project spotlight" : "Selected work"}</span>
          <span className="at-div" />
          <span className="at-count">
            {String(index + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
          </span>
        </div>
        <div aria-live="polite" aria-atomic="true">
          <div key={item.slug} className="at-description">
            <h2>
              {item.title.slice(0, split)}
              <em>{item.title.slice(split)}</em>
            </h2>
            <p>{item.copy}</p>
          </div>
        </div>
        <div className="at-project-actions">
          <Link className="at-case" href={href}>
            {technical ? "Explore engineering" : "View case study"} <ArrowUpRight aria-hidden />
          </Link>
          {slides.length > 1 && (
            <div className="at-arrows">
              {[-1, 1].map((step) => (
                <button
                  type="button"
                  key={step}
                  aria-label={step < 0 ? "Previous project" : "Next project"}
                  onClick={() => advance(step)}
                >
                  <ArrowRight aria-hidden />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="at-window">
        <div className="at-contours" aria-hidden />
        {direction !== 0 && <Sprinkles key={item.slug} />}
        <Link
          className="at-phones"
          aria-label={"Explore " + item.title}
          href={href}
          onPointerLeave={reset}
          onPointerCancel={reset}
          onPointerMove={(e) => {
            if (!active || e.pointerType === "touch" || !phone.current) return;
            const box = e.currentTarget.getBoundingClientRect();
            phone.current.style.setProperty("--rx", (0.5 - (e.clientY - box.top) / box.height) * 10 + "deg");
            phone.current.style.setProperty("--ry", ((e.clientX - box.left) / box.width - 0.5) * 16 + "deg");
          }}
        >
          <span key={item.slug} ref={phone} className="at-stack">
            <PhonePair slug={item.slug} title={item.title} />
          </span>
        </Link>
      </div>
    </section>
  );
}
