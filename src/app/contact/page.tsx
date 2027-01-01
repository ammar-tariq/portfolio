import Link from "next/link";
import { getSiteContent } from "@/lib/content";
import { SiteShell } from "@/components/providers/site-shell";
import { Intro, Section } from "@/components/midnight/shared";
import { routeMetadata } from "@/lib/seo";
import { ContactForm } from "./contact-form";
import { intents, isIntent } from "./intents";
import { ArrowUpRight } from "lucide-react";

export async function generateMetadata() {
  const c = await getSiteContent();
  return routeMetadata(c, {
    title: "Start a Project or Discuss a Role",
    description:
      "Contact " +
      c.profile.name +
      " about a new web or mobile app, a free app check, an existing project or an engineering role.",
    path: "/contact",
  });
}
export default async function Contact({
  searchParams,
}: {
  searchParams: Promise<{ intent?: string | string[] }>;
}) {
  const c = await getSiteContent();
  const { profile, social } = c;
  const param = (await searchParams).intent;
  const intent = isIntent(param) ? param : "build";
  const choice = intents[intent];
  const direct = [
    [social.calendly, "Book a call", "Pick a time in my calendar"],
    [social.whatsapp, "WhatsApp", "Send a quick question"],
    ["mailto:" + profile.email, "Email", profile.email],
  ];
  return (
    <SiteShell
      content={c}
      intro={
        <Intro
          heading={choice.title}
          copy={choice.hint}
          aside={
            <>
              <h2>Prefer to reach me directly?</h2>
              {direct.map(([href, title, hint]) => (
                <a key={title} className="at-row" href={href}>
                  <span>
                    <strong>{title}</strong>
                    <small>{hint}</small>
                  </span>
                  <ArrowUpRight aria-hidden />
                </a>
              ))}
            </>
          }
        >
          <div className="at-actions">
            <a href="#message" className="at-pill at-primary">
              Write a message ↓
            </a>
          </div>
        </Intro>
      }
    >
      <Section
        id="message"
        label="Contact"
        title="Your message"
        aside={
          <div className="next-steps">
            <h3>What happens next</h3>
            <ol>
              {choice.next.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        }
      >
        <nav className="intent-tabs" aria-label="Enquiry type">
          {Object.entries(intents).map(([key, value]) => (
            <Link
              key={key}
              scroll={false}
              aria-current={intent === key ? "true" : undefined}
              href={"/contact?intent=" + key}
            >
              {value.label}
            </Link>
          ))}
        </nav>
        <ContactForm intent={intent} email={profile.email} calendar={social.calendly} />
      </Section>
    </SiteShell>
  );
}
