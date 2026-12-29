"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight, Calendar, Code, MapPin, Radio, Timer } from "lucide-react";
import { useContent } from "@/components/providers/content-provider";
import { Container } from "@/components/ui/section";
import { RemoteImage } from "@/components/ui/remote-image";
import { clientOffer } from "@/data/client-offer";
import { dossierEntry } from "@/lib/dossier";
import { featuredProjects } from "@/lib/project-helpers";
import { coverImage } from "@/lib/project-media";
import { handleHomeSectionClick } from "@/lib/section-nav";
import { trackEvent } from "@/lib/analytics-events";

export function Hero() {
  const { profile, projects, social } = useContent();
  const marker = dossierEntry("hero");
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const fanY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : -64]);
  const frames = featuredProjects(projects)
    .map((project) => ({ project, src: coverImage(project) }))
    .filter((item): item is { project: (typeof projects)[number]; src: string } => Boolean(item.src))
    .slice(0, 4);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative flex min-h-[calc(100dvh-var(--header)-env(safe-area-inset-top,0px))] flex-col justify-center overflow-hidden"
    >
      <div className="hero-wash" aria-hidden />
      <Container className="relative w-full py-12">
        <div className="axis-grid">
          <p className="meta-label axis-side mb-6 sm:mb-0 sm:pt-2">
            <span className="settle block text-accent">{marker?.marker}</span>
            <span className="settle settle-2 mt-1 block">{marker?.label}</span>
          </p>
          <div className="axis-main">
            <div className="grid items-end gap-10 xl:grid-cols-[minmax(0,1fr)_auto]">
              <div>
                <h1 className="hero-name settle settle-2">
                  <span className="block">{profile.firstName}</span>
                  <span className="block">{profile.lastName}</span>
                </h1>
                <p className="meta-label settle settle-3 mt-5 inline-flex items-center gap-1.5 text-fg">
                  <Code className="h-3.5 w-3.5 text-accent" aria-hidden />
                  {profile.title}
                </p>
                <p className="settle settle-4 mt-5 max-w-lg text-xl leading-snug tracking-tight text-fg md:text-2xl">
                  {clientOffer.pitch}
                </p>
                <p className="settle settle-4 mt-3 max-w-md text-base leading-relaxed text-muted">
                  {clientOffer.support}
                </p>
                <div className="settle settle-5 mt-7 flex flex-wrap gap-x-6 gap-y-3">
                  <a
                    href={social.calendly}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="external"
                    className="ctrl text-accent"
                    onClick={() => trackEvent("hire_me_click", { method: "hero" })}
                  >
                    <Calendar className="h-3.5 w-3.5" aria-hidden />
                    {clientOffer.callLabel}
                  </a>
                  <Link href="/services" className="ctrl">
                    Services
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                  <Link href="/portfolio" scroll={false} className="ctrl" onClick={(event) => handleHomeSectionClick(event, "/portfolio")}>
                    Portfolio
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                </div>
              </div>
              {frames.length ? (
                <motion.div style={{ y: fanY }} className="settle settle-4 relative mx-auto h-56 w-full max-w-[22rem] shrink-0 sm:h-64 xl:mx-0 xl:w-[22rem]">
                  {frames.map(({ project, src }, index) => (
                    <Link
                      key={project.slug}
                      href={`/work/${project.slug}`}
                      className="absolute top-2 h-48 w-[5.75rem] sm:h-56 sm:w-28"
                      style={{
                        left: `${index * 22}%`,
                        zIndex: index === 1 ? 3 : index,
                      }}
                    >
                      <span className="float-shot" style={{ animationDelay: `${index * 0.35}s` }}>
                        <span className="shot-frame relative block h-full w-full" style={{ transform: `rotate(${[-3, -1, 1, 3][index] ?? 0}deg)` }}>
                          <RemoteImage
                            src={src}
                            alt={`${project.title} screenshot`}
                            fill
                            sizes="112px"
                            className="zoom-shot object-cover object-top"
                          />
                        </span>
                      </span>
                    </Link>
                  ))}
                </motion.div>
              ) : null}
            </div>
            <dl className="settle settle-5 mt-10 grid gap-x-8 gap-y-5 border-t border-line pt-6 sm:grid-cols-2 lg:grid-cols-4">
              <Meta icon={MapPin} term="Location" value={profile.location} />
              <Meta icon={Timer} term="Practice" value={`${profile.yearsExperience}+ years`} />
              <Meta icon={Radio} term="Availability" value={clientOffer.availability} />
              <div className="min-w-0">
                <dt className="meta-label inline-flex items-center gap-1.5">
                  <ArrowUpRight className="h-3 w-3 text-accent" aria-hidden />
                  Focus
                </dt>
                <dd className="mt-1 text-sm leading-snug text-fg">{profile.focus.join(" · ")}</dd>
              </div>
            </dl>
          </div>
        </div>
      </Container>
    </section>
  );
}

function Meta({
  icon: Icon,
  term,
  value,
}: {
  icon: typeof MapPin;
  term: string;
  value: string;
}) {
  return (
    <div className="min-w-0">
      <dt className="meta-label inline-flex items-center gap-1.5">
        <Icon className="h-3 w-3 text-accent" aria-hidden />
        {term}
      </dt>
      <dd className="mt-1 text-sm leading-snug text-fg">{value}</dd>
    </div>
  );
}
