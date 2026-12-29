import { Up } from "@/components/midnight/up";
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
      " about a new mobile app, a free app check, an existing project or an engineering role.",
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
  const options = (
    <>
      <h2>What brings you here?</h2>
      {Object.entries(intents).map(([key, value]) => (
        <Link
          key={key}
          className="at-row"
          aria-current={intent === key ? "true" : undefined}
          href={"/contact?intent=" + key + "#message"}
        >
          <strong>{value.label}</strong>
          <ArrowUpRight aria-hidden />
        </Link>
      ))}
    </>
  );
  return (
    <SiteShell
      content={c}
      intro={
        <Intro heading={choice.title} copy={choice.hint} aside={options}>
          <div className="at-actions">
            <a href="#message" className="at-pill at-primary">
              Write a message ↓
            </a>
            <a className="at-pill at-secondary" href={social.calendly}>
              Book a call <Up />
            </a>
          </div>
          <div className="at-social">
            <a href={"mailto:" + profile.email}>{profile.email}</a>
            <a href={social.whatsapp}>WhatsApp <Up /></a>
          </div>
        </Intro>
      }
    >
      <Section id="message" label="Contact" title={choice.title}>
        <ContactForm intent={intent} email={profile.email} />
      </Section>
    </SiteShell>
  );
}
