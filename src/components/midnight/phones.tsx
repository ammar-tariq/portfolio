/** Projects with cleared local screens, and the colour each one uses. */
export const showcaseThemes: Record<string, string> = {
  "flagship-towing": "tow",
  soundseen: "music",
  "zeus-lights": "zeus",
};
export const screenImage = (slug: string, side: string) => "/portfolio/" + slug + "-" + side + ".webp";

export function PhonePair({ slug, title }: { slug: string; title: string }) {
  return ["rear", "front"].map((side) => (
    <span className={"at-slot at-" + side} key={side}>
      <span className="at-device">
        <span className="at-screen">
          {title}
          <span className="at-shot" style={{ backgroundImage: "url(" + screenImage(slug, side) + ")" }} />
        </span>
      </span>
    </span>
  ));
}

/** Decorative app preview for a card or a case study. The text beside it names the project. */
export function AppPreview({ slug, title }: { slug: string; title: string }) {
  return (
    <div className="at-project app-preview" data-project={showcaseThemes[slug]} aria-hidden>
      <div className="at-contours" />
      <span className="at-stack">
        <PhonePair slug={slug} title={title} />
      </span>
    </div>
  );
}
