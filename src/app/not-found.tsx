import { SiteShell } from "@/components/providers/site-shell";
import { Actions, Intro, Row } from "@/components/midnight/shared";
import { getSiteContent } from "@/lib/content";

export const metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default async function NotFound() {
  return (
    <SiteShell
      content={await getSiteContent()}
      intro={
        <Intro
          heading="Page not found"
          copy="The link may be old or mistyped. These pages cover most of what people come here for."
          aside={
            <>
              <h2>Try one of these</h2>
              <Row href="/work" title="Work" hint="Apps and case studies" />
              <Row href="/services" title="Services" hint="New apps, repairs and a free app check" />
              <Row href="/engineering" title="Engineering & CV" hint="Technical work and experience" />
            </>
          }
        >
          <Actions />
        </Intro>
      }
    >
      {null}
    </SiteShell>
  );
}
