"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/** Jump links that stay in view and mark the section being read. */
export function SectionNav({
  label,
  items,
  action,
}: {
  label: string;
  items: { id: string; label: string }[];
  action: { href: string; label: string };
}) {
  const [current, setCurrent] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const ids = items.map((item) => item.id).join();
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setCurrent(entry.target.id);
          else setCurrent((id) => (id === entry.target.id ? "" : id));
        }
      },
      { rootMargin: "-28% 0px -71% 0px" },
    );
    for (const id of ids.split(",")) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [ids]);
  useEffect(() => {
    // Scroll only the strip. scrollIntoView would also move the page.
    const strip = list.current;
    const link = strip?.querySelector<HTMLElement>("[aria-current]");
    if (strip && link) strip.scrollTo({ left: link.offsetLeft - 24, behavior: "smooth" });
  }, [current]);
  return (
    <nav aria-label={label} className="section-nav">
      <div ref={list}>
        {items.map((item) => (
          <a key={item.id} href={"#" + item.id} aria-current={current === item.id ? "true" : undefined}>
            {item.label}
          </a>
        ))}
      </div>
      <Link href={action.href}>{action.label}</Link>
    </nav>
  );
}
