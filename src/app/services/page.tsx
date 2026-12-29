import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Calendar, MapPin } from "lucide-react";
import { Container } from "@/components/ui/section";
import { BrandMark } from "@/components/ui/brand-mark";
import { JsonLd } from "@/components/seo/json-ld";
import { routeMetadata, servicesPageJsonLd } from "@/lib/seo";
import { clientOffer, clientPackages } from "@/data/client-offer";
import { getSiteContent } from "@/lib/content";
import { SERVICE_DEFINITIONS, projectsForService } from "@/lib/services";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getSiteContent();
  return routeMetadata(content, {
    title: "Services",
    description: `${clientOffer.pitch} Free app check, repairs to an existing app, or a new app from start to store. ${clientOffer.availability}.`,
    path: "/services",
    ogTitle: `Services — ${content.profile.name}`,
    keywords: [
      content.profile.name,
      "React Native development",
      "React development",
      "Node.js development",
      "full-stack software engineer",
      "remote software engineer",
      "freelance software engineer",
    ],
  });
}

export default async function ServicesPage() {
  const content = await getSiteContent();
  const { profile, social } = content;

  return (
    <div className="min-h-svh bg-bg pb-24 text-fg">
      <JsonLd data={servicesPageJsonLd(content)} />
      <Container className="relative pt-[max(4rem,calc(env(safe-area-inset-top)+1.25rem))]">
        <div className="hero-wash" aria-hidden />
        <Link href="/" className="glass-quiet relative z-[1] inline-flex items-center gap-2.5 rounded-full border py-1 pr-3.5 pl-1 text-sm text-muted hover:text-fg">
          <BrandMark className="h-8 w-8" name={profile.name} />
          <span>{profile.name}</span>
        </Link>
        <header className="relative z-[1] mt-10 max-w-2xl">
          <p className="meta-label inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-accent" aria-hidden />
            {profile.location}
          </p>
          <h1 className="settle mt-4 text-[clamp(1.85rem,4vw,3.4rem)] leading-[1.02] font-medium tracking-[-0.03em]">
            {clientOffer.pitch}
          </h1>
          <p className="settle settle-3 mt-4 text-lg text-muted">{clientOffer.support}</p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
            <a href={social.calendly} target="_blank" rel="noopener noreferrer" className="ctrl text-accent">
              <Calendar className="h-3.5 w-3.5" aria-hidden />
              {clientOffer.callLabel}
            </a>
            <Link href="/contact" className="ctrl">
              Contact {profile.firstName}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
            <Link href="/work" className="ctrl">
              Portfolio
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </header>

        <section id="packages" aria-label="Ways to work together" className="relative z-[1] mt-16 grid scroll-mt-28 gap-px border border-line bg-line md:grid-cols-3">
          {clientPackages.map((item) => (
            <div key={item.id} className="bg-bg p-6">
              <h2 className="text-xl font-medium tracking-tight">{item.title}</h2>
              <p className="meta-label mt-2 text-accent">{item.price}</p>
              <p className="mt-4 text-sm leading-relaxed text-muted">{item.summary}</p>
              <ul className="mt-5 list-disc space-y-2 pl-4 text-sm leading-relaxed text-fg marker:text-accent">
                {item.includes.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <div className="relative z-[1] mt-16 space-y-16">
          {SERVICE_DEFINITIONS.map((service) => {
            const projects = projectsForService(content.projects, service);
            return (
              <section key={service.id} id={service.id} className="scroll-mt-28 border-t border-line pt-10">
                <h2 className="max-w-[20ch] text-[clamp(1.5rem,3vw,2.2rem)] leading-tight font-medium tracking-[-0.03em]">
                  {service.title}
                </h2>
                <p className="mt-4 max-w-2xl text-muted">{service.summary}</p>
                {projects.length ? (
                  <ul className="mt-6 max-w-2xl divide-y divide-line border-y border-line">
                    {projects.map((project) => (
                      <li key={project.slug}>
                        <Link href={`/work/${project.slug}`} className="group flex items-baseline justify-between gap-4 py-3">
                          <span>
                            <span className="text-fg group-hover:text-accent">{project.seoLabel}</span>
                            <span className="mt-1 block text-sm text-muted">{project.tagline}</span>
                          </span>
                          <ArrowUpRight className="h-4 w-4 shrink-0 text-accent" aria-hidden />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-6 text-sm text-muted">
                    No public case study lists this stack yet.{" "}
                    <Link href="/ai" className="link-underline text-fg">
                      AI systems
                    </Link>{" "}
                    describes the approach.
                  </p>
                )}
              </section>
            );
          })}

          <section id="availability" className="scroll-mt-28 border-t border-line pt-10">
            <h2 className="max-w-[20ch] text-[clamp(1.5rem,3vw,2.2rem)] leading-tight font-medium tracking-[-0.03em]">
              How we work together
            </h2>
            <ul className="mt-5 max-w-2xl space-y-3 text-muted">
              <li>We start with a free call about your business and what the app has to do.</li>
              <li>You get a written scope and a quote before any paid work begins.</li>
              <li>I work remotely with clients worldwide, from {profile.location}.</li>
            </ul>
            <p className="mt-6 text-sm text-muted">
              <Link href="/skills" className="link-underline text-fg">
                Skills
              </Link>
              {" · "}
              <Link href="/resume" className="link-underline text-fg">
                Resume
              </Link>
              {" · "}
              <Link href="/contact" className="link-underline text-fg">
                Contact
              </Link>
            </p>
          </section>
        </div>
      </Container>
    </div>
  );
}
