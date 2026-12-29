import { Up } from "@/components/midnight/up";
import { specialistServices } from "@/data/resources";
import Link from "next/link";
import { SiteShell } from "@/components/providers/site-shell";
import { Intro, Actions, Row, Section } from "@/components/midnight/shared";
import { Offers, Questions } from "@/components/home/offers";
import { getSiteContent } from "@/lib/content";
import { routeMetadata, servicesPageJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { SERVICE_DEFINITIONS, projectsForService } from "@/lib/services";

export async function generateMetadata() {
  return routeMetadata(await getSiteContent(), {
    title: "Mobile App Development and Repair",
    description:
      "Build a new iPhone or Android app, take over an existing codebase or request a free review of a public app flow. See scope, pricing factors and examples.",
    path: "/services",
  });
}
export default async function Services() {
  const content = await getSiteContent();
  return (
    <SiteShell
      content={content}
      intro={
        <Intro
          heading="Build or repair an app"
          copy="Whether you’re starting from a sketch or taking over an existing app, we can start with the most important thing customers need to do."
          aside={
            <>
              <h2>Ways to work together</h2>
              <Row href="#new-app" title="Build a new app" hint="Mobile, web dashboard and launch" />
              <Row
                href="#fix-and-improve"
                title="Fix and improve"
                hint="Takeover, repairs and new features"
              />
              <Row href="#app-check" title="Free app check" hint="A review of one public customer journey" />
            </>
          }
        >
          <Actions secondary="Discuss a repair" next="/contact?intent=repair" />
        </Intro>
      }
    >
      <JsonLd data={servicesPageJsonLd(content)} />
      <Offers detail content={content} />
      <Section label="Planning a project" title="Choose a starting point">
        {specialistServices.map((service) => (
          <Link className="folio-row" key={service.slug} href={"/services/" + service.slug}>
            <strong>{service.title} <Up /></strong>
            <span>{service.description}</span>
          </Link>
        ))}
        <Link className="inline-action" href="/guides/app-handover-checklist">
          Free app handover checklist →
        </Link>
      </Section>
      <Section id="sample-check" label="Sample app check" title="A booking that looks unfinished">
        <p>
          Illustrative example. A customer taps Confirm, the screen keeps spinning and the button is still
          active. They tap again. Did the first request go through?
        </p>
        <ol className="steps">
          <li>
            <h3>First check</h3>
            <p>
              Try the public booking flow on a slow connection up to the point of submission. Record what the
              customer sees without creating a real booking.
            </p>
          </li>
          <li>
            <h3>Recommendation</h3>
            <p>
              Show a pending state, prevent duplicate taps and let the customer check the status of the
              original request before retrying.
            </p>
          </li>
        </ol>
        <Link className="inline-action" href="/contact?intent=repair">
          Request a free check →
        </Link>
      </Section>
      <Section label="Technology" title="What’s behind the app">
        {SERVICE_DEFINITIONS.map((service, i) => (
          <article id={service.id} key={service.id}>
            <h3>{service.title}</h3>
            <p>
              {
                [
                  "I build iPhone and Android interfaces in React Native, including navigation, sign-in, API integration and store releases.",
                  "Web dashboards let staff manage accounts, memberships, bookings and requests in a browser.",
                  "Node.js services connect customer actions to staff tools, data and external providers.",
                  "A recommendation feature needs useful inputs and a way to keep working if the model takes too long. Bar Genius is an example of AI-assisted drink recommendations.",
                ][i]
              }
            </p>
            <div className="folio-links">
              {projectsForService(content.projects, service)
                .slice(0, 3)
                .map((p) => (
                  <Link key={p.slug} href={"/work/" + p.slug + "#engineering"}>
                    {p.title} <Up />
                  </Link>
                ))}
            </div>
          </article>
        ))}
      </Section>
      <Questions content={content} />
    </SiteShell>
  );
}
