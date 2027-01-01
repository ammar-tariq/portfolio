import { Up } from "@/components/midnight/up";
import Link from "next/link";
import { SiteShell } from "@/components/providers/site-shell";
import { AboutMe } from "@/components/midnight/about-me";
import { Intro, Actions, Row, Section } from "@/components/midnight/shared";
import { getSiteContent } from "@/lib/content";
import { routeMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const c = await getSiteContent();
  return routeMetadata(c, {
    title: "About",
    description:
      "Meet " +
      c.profile.name +
      ", a full-stack engineer in " +
      c.profile.location +
      ". Learn how I collaborate with clients and development teams.",
    path: "/about",
  });
}
export default async function About() {
  const c = await getSiteContent();
  const { profile, social } = c;
  return (
    <SiteShell
      content={c}
      intro={
        <Intro
          heading={"Hi, I’m " + profile.firstName + "."}
          copy={
            "I’m a full-stack engineer in " +
            profile.location +
            ". I like working on both sides of a product. What a customer does on the web or in an app usually becomes work for someone on the team, and I build for both."
          }
          aside={
            <>
              <h2>Explore my work</h2>
              <Row href="/work" title="Client work" hint="Apps, dashboards and product decisions" />
              <Row href="/engineering" title="Engineering" hint="My role, code and experience" />
              <Row href="/services" title="Services" hint="Web, mobile, repairs and handover" />
            </>
          }
        >
          <Actions />
        </Intro>
      }
    >
      <AboutMe content={c} label="Background" title="How I got here">
        <p>
          I started as a software engineer at Salsoft Technologies. Mobile work took me into real-time
          calling, native modules and the APIs an app depends on. I later led engineering reviews and worked
          with teams on TypeScript standards.
        </p>
        <p>
          Today I work across React, Next.js, React Native and Node.js. I focus on turning business rules into screens
          people can use without a manual.
        </p>
        <div className="folio-links">
          <Link href="/engineering#experience">Experience →</Link>
          <a href={social.linkedin}>LinkedIn <Up /></a>
        </div>
      </AboutMe>
      <Section id="approach" label="Working together" title="What to expect">
        <h3>Examples before estimates</h3>
        <p>
          I ask you to walk through a real order, request or booking. It tells us where the difficult parts
          are and which exceptions matter.
        </p>
        <article>
          <h3>Decisions your team can revisit</h3>
          <p>
            I document important choices, review changes with the team and make time for handover. Ask me
            about a release, a technical role or an app you have inherited.
          </p>
        </article>
        <div className="folio-links">
          <a href={"mailto:" + profile.email}>{profile.email}</a>
          <a href={social.calendly}>Book a call <Up /></a>
        </div>
      </Section>
    </SiteShell>
  );
}
