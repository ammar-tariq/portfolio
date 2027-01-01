import { Sculpture } from "@/components/midnight/motion";
import { Actions } from "@/components/midnight/shared";
import { clientOffer } from "@/data/client-offer";
import type { Profile } from "@/types/content";

export function Hero({ profile }: { profile: Profile }) {
  return (
    <section className="at-hero" aria-label="Introduction">
      <div className="at-intro">
        <div className="at-eyebrow">
          <i className="at-signal" />
          {profile.location}
          <span>/</span> Remote
        </div>
        <h1>
          {profile.name}
          <span>.</span>
        </h1>
        <h2>Senior full-stack engineer</h2>
        <p>{clientOffer.heroIntro}</p>
        <Actions secondary="See my work" next="/work" />
      </div>
      <Sculpture />
    </section>
  );
}
