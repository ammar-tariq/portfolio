import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { clientPackages } from "@/data/client-offer";
import { hiringFaq } from "@/lib/faq";
import { publicProjects } from "@/lib/project-helpers";
import { Section } from "@/components/midnight/shared";
import type { SiteContent } from "@/types/content";

export function Offers({ content }: { content: SiteContent }) {
  const projects = publicProjects(content.projects);
  return (
    <section className="offers" id="offers">
      <span className="folio-label">Services</span>
      <h2>What do you need?</h2>
      <div>
        {clientPackages.map((plan, i) => {
          const example = projects.find((p) => p.slug === plan.example?.slug);
          return (
            <article id={plan.id} key={plan.id}>
              <span className="folio-label">
                0{i + 1} / {plan.price}
              </span>
              <h3>{plan.title}</h3>
              <p>{plan.summary}</p>
              <ul>
                {plan.includes.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <p>{plan.note}</p>
              {plan.id === "app-check" ? (
                <Link href="/services#sample-check">See a sample check</Link>
              ) : plan.id === "ai-built-app" ? (
                <Link href="/services/ai-built-app-launch">How I get it from preview to live</Link>
              ) : example ? (
                <Link href={"/work/" + example.slug}>
                  {plan.example?.label} · {example.title}
                </Link>
              ) : null}
              <Link className="service-link" href={"/contact?intent=" + plan.intent}>
                {plan.action} <ArrowUpRight size={16} aria-hidden />
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}
/** The home page version: three paid services as cards, and the free check on its own. */
export function HomeOffers() {
  const paid = clientPackages.filter((plan) => plan.id !== "app-check");
  return (
    <section className="offers offers-home" id="offers">
      <span className="folio-label">Services</span>
      <h2>What do you need?</h2>
      <p>Tell me about it on a short call and I’ll send you a quote for a first release.</p>
      <div>
        {paid.map((plan) => (
          <article id={plan.id} key={plan.id}>
            <h3>{plan.title}</h3>
            <p>{plan.summary}</p>
            <ul>
              {plan.includes.map((item) => (
                <li key={item}>
                  <Check aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
            <Link className="service-link" href={"/services#" + plan.id}>
              See the details <ArrowUpRight size={16} aria-hidden />
            </Link>
          </article>
        ))}
      </div>
      <aside className="free-check" id="app-check">
        <div>
          <h3>Already have an app or website? I’ll check it for free.</h3>
          <p>
            I go through one thing your customers do, such as signing up or paying, and send you a written list
            of what to fix first. Any developer can work from it.
          </p>
        </div>
        <Link href="/contact?intent=repair">
          Request a free check <ArrowUpRight size={17} aria-hidden />
        </Link>
      </aside>
    </section>
  );
}
export function Questions({ content }: { content: SiteContent }) {
  return (
    <Section label="Common questions" id="faq" title="Before we start">
      {hiringFaq(content.profile).map(({ question, answer }) => (
        <details key={question}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>
      ))}
    </Section>
  );
}
