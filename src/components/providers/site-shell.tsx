import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { ChatLauncher } from "@/components/chat/chat-launcher";
import { CommandPalette } from "@/components/command/command-palette";
import { Midnight } from "@/components/midnight/motion";
import { Header } from "@/components/midnight/navigation";
import { showcaseThemes } from "@/components/midnight/phones";
import { Spotlight } from "@/components/midnight/spotlight";
import { ThemeToggle } from "@/components/nav/theme-toggle";
import { publicProjects } from "@/lib/project-helpers";
import type { SiteContent } from "@/types/content";
import { Folio, Sprinkles } from "@/components/midnight/app-theme";
import { appThemes } from "@/data/app-themes";
import "@/components/midnight/hero.css";
import "@/components/midnight/folio.css";
import "@/components/midnight/app-theme.css";
import "@/components/midnight/glass.css";

const screens = [
  {
    slug: "flagship-towing",
    copy: "Boaters can check their membership, see coverage and find help on the water.",
    technical: "A React Native member app, web signup and a React dashboard share one membership record.",
  },
  {
    slug: "soundseen",
    copy: "Listeners discover local artists and upcoming shows. Musicians manage their profiles and schedules.",
    technical:
      "React Navigation and RTK Query connect artist discovery, profiles and listings to the marketplace API.",
  },
  {
    slug: "zeus-lights",
    copy: "Homeowners can adjust outdoor lighting, set schedules and control individual zones from their phone.",
    technical: "A React Native app connects lighting controls to the device layer using MQTT.",
  },
];

export function SiteShell({
  content,
  intro,
  feature,
  app,
  children,
}: {
  content: SiteContent;
  intro: ReactNode;
  feature?: "home" | "engineering";
  /** Project slug whose colours the page takes. */
  app?: string;
  children: ReactNode;
}) {
  const { profile, social, commands } = content;
  const projects = publicProjects(content.projects);
  const slides = screens.flatMap((item) => {
    const project = projects.find((p) => p.slug === item.slug);
    return project
      ? [
          {
            slug: item.slug,
            title: project.title,
            theme: showcaseThemes[item.slug],
            copy: feature === "engineering" ? item.technical : item.copy,
          },
        ]
      : [];
  });
  return (
    <Folio key={app} app={app}>
      <a href="#main" className="folio-skip">
        Skip to main content
      </a>
      <div className="midnight at-bar">
        <Header name={profile.name} calendar={social.calendly} whatsapp={social.whatsapp} />
      </div>
      <div className="at-dim" aria-hidden />
      <main>
        <Midnight
          animated={Boolean(feature)}
          showcase={feature && <Spotlight slides={slides} technical={feature === "engineering"} />}
        >
          <div className="at-atmosphere" aria-hidden />
          {app && appThemes[app] && <Sprinkles />}
          <div id="main" tabIndex={-1}>
            {intro}
          </div>
          <div className="at-horizon" aria-hidden />
        </Midnight>
        <div className="folio-body">{children}</div>
      </main>
      <footer className="folio-footer">
        <div className="folio-body">
          <div className="closing">
            <div>
              <span className="folio-label">Get in touch</span>
              <h2>Let’s talk.</h2>
              <p>Tell me what you’re building or what needs fixing. I’ll reply by email.</p>
            </div>
            <div className="folio-links">
              <Link className="folio-button" href="/contact?intent=build">
                Start a project <ArrowUpRight aria-hidden />
              </Link>
              <a href={social.calendly}>Book a call</a>
              <Link href="/contact?intent=role">Discuss a role</Link>
            </div>
          </div>
          <div className="footer-columns">
            <div>
              <strong>{profile.name}</strong>
              <span>{profile.location}</span>
              <a href={"mailto:" + profile.email}>{profile.email}</a>
            </div>
            <div>
              <Link href="/work">Work</Link>
              <Link href="/services">Services</Link>
              <Link href="/about">About</Link>
              <Link href="/contact">Contact</Link>
            </div>
            <div>
              <Link href="/engineering">Engineering</Link>
              <Link href="/resume">View CV</Link>
              <a href={social.github}>GitHub</a>
              <a href={social.linkedin}>LinkedIn</a>
            </div>
            <div>
              <a href={social.calendly}>Book a call</a>
              <a href={social.upwork}>Upwork</a>
              <a href={social.whatsapp}>WhatsApp</a>
              <Link href="/guides">Guides</Link>
              <Link href="/blog" prefetch={false}>
                Medium
              </Link>
            </div>
          </div>
          <div className="folio-links fine">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <ThemeToggle />
          </div>
        </div>
      </footer>
      <CommandPalette commands={commands} />
      <ChatLauncher home={feature === "home"} owner={profile.firstName} calendar={social.calendly} />
    </Folio>
  );
}
