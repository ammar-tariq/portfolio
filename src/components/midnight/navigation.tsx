"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { navItems } from "@/data/social";

export function Header({ name }: { name: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  // The bar gets a background once the page moves. Phones hide it on the way down.
  useEffect(() => {
    const root = document.documentElement;
    let last = window.scrollY;
    const update = () => {
      const y = window.scrollY;
      if (y < 12) root.dataset.bar = "top";
      else if (y < 240 || y < last - 4) root.dataset.bar = "shown";
      else if (y > last + 4) root.dataset.bar = "away";
      else return;
      last = y;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      delete root.dataset.bar;
    };
  }, []);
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
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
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
        {open ? <X aria-hidden /> : <Menu aria-hidden />}
      </button>
      <nav aria-label="Main navigation" id="main-nav" data-expanded={open}>
        {navItems.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            aria-current={path === href || path.startsWith(href + "/") ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
      <Link className="at-pill at-talk" href="/contact">
        Let’s talk <ArrowUpRight aria-hidden />
      </Link>
    </header>
  );
}
