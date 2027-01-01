"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { ThemeToggle } from "@/components/nav/theme-toggle";
import { navItems } from "@/data/social";
import { Lens } from "./lens";

const hints: Record<string, string> = {
  work: "Apps and products I’ve built",
  services: "What I can do for you",
  engineering: "Technical work and CV",
  about: "Who you’d be working with",
};

export function Header({ name, calendar, whatsapp }: { name: string; calendar: string; whatsapp: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);
  const isCurrent = (href: string) => path === href || path.startsWith(href + "/");
  // The glass turns light or dark with what is under it. Phones hide the bar on the way down.
  useEffect(() => {
    const root = document.documentElement;
    const hero = document.querySelector<HTMLElement>(".at-top");
    let last = window.scrollY;
    const update = () => {
      const y = window.scrollY;
      root.dataset.tone = hero && hero.getBoundingClientRect().bottom > 44 ? "hero" : "page";
      if (y < 12) root.dataset.bar = "top";
      else if (y < 240 || y < last - 4) root.dataset.bar = "shown";
      else if (y > last + 4) root.dataset.bar = "away";
      else return;
      last = y;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      delete root.dataset.bar;
      delete root.dataset.tone;
    };
  }, [path]);
  // One drop of glass slides between the links.
  const slideTo = useCallback((link?: HTMLElement | null) => {
    const style = nav.current?.style;
    if (!style) return;
    if (link) {
      style.setProperty("--drop-x", link.offsetLeft + "px");
      style.setProperty("--drop-w", link.offsetWidth + "px");
    }
    style.setProperty("--drop", link ? "1" : "0");
  }, []);
  const rest = useCallback(
    () => slideTo(nav.current?.querySelector<HTMLElement>("[aria-current]")),
    [slideTo],
  );
  useEffect(() => {
    rest();
    void document.fonts?.ready.then(rest);
    window.addEventListener("resize", rest);
    return () => window.removeEventListener("resize", rest);
  }, [path, rest]);
  // A tap on the dimmed page closes the menu. Closing on the click itself, and not on the press,
  // keeps the tap from reaching a link underneath.
  useEffect(() => {
    const dim = document.querySelector(".at-dim");
    if (!open || !dim) return;
    const close = () => setOpen(false);
    dim.addEventListener("click", close);
    return () => dim.removeEventListener("click", close);
  }, [open]);
  return (
    <header
      data-open={open}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
      onBlur={(event) => {
        // A tap on the panel itself moves focus nowhere. Only leaving the header closes it.
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <Lens />
      <Link href="/" className="at-logo" aria-label={name + " home"}>
        <svg viewBox="0 0 39 30" aria-hidden>
          <path
            fill="currentColor"
            d="M0 27 14 3h6L6.2 27zm9 0 8.8-15.2 8.7 15.3H20L17.7 23l-2.4 4zM23.4 3H39l-3 5h-4.5v17.5l-5.4-9.4V8h-5.6z"
          />
        </svg>
        {name}
      </Link>
      <button
        type="button"
        className="at-menu"
        ref={toggle}
        aria-label={open ? "Close menu" : "Menu"}
        aria-expanded={open}
        aria-controls="main-nav"
        onClick={() => setOpen(!open)}
      >
        <span aria-hidden />
      </button>
      <nav
        aria-label="Main navigation"
        id="main-nav"
        ref={nav}
        data-expanded={open}
        onPointerLeave={rest}
        onBlur={rest}
      >
        <Lens />
        <i className="at-drop" aria-hidden />
        {navItems.map(({ id, href, label }, i) => (
          <Link
            key={href}
            href={href}
            style={{ "--i": i } as CSSProperties}
            onClick={() => setOpen(false)}
            onPointerEnter={(event) => slideTo(event.currentTarget)}
            onFocus={(event) => slideTo(event.currentTarget)}
            aria-current={isCurrent(href) ? "page" : undefined}
          >
            <span>
              {label}
              <small>{hints[id]}</small>
            </span>
            <ChevronRight aria-hidden />
          </Link>
        ))}
        <div className="at-more" style={{ "--i": navItems.length } as CSSProperties}>
          <Link className="at-pill at-primary" href="/contact?intent=build" onClick={() => setOpen(false)}>
            Start a project <ArrowUpRight aria-hidden />
          </Link>
          <div>
            <a href={calendar}>Book a call</a>
            <a href={whatsapp}>WhatsApp</a>
          </div>
          <ThemeToggle />
        </div>
      </nav>
      <Link className="at-pill at-talk" href="/contact">
        Let’s talk <ArrowUpRight aria-hidden />
      </Link>
    </header>
  );
}
