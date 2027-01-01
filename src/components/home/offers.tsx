import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { clientPackages } from "@/data/client-offer";
import { hiringFaq } from "@/lib/faq";
import { publicProjects } from "@/lib/project-helpers";
import { Section } from "@/components/midnight/shared";
import type { SiteContent } from "@/types/content";

export function Offers({ detail = false, content }: { detail?: boolean; content: SiteContent }) {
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
              {detail && (
                <>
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
                </>
              )}
              <Link
                className="service-link"
                href={detail ? "/contact?intent=" + plan.intent : "/services#" + plan.id}
              >
                {detail ? plan.action : "See what’s included"} <ArrowUpRight size={16} aria-hidden />
              </Link>
            </article>
          );
        })}
      </div>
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
