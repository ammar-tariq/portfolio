import { TiltShine } from "@/components/ui/tilt-shine";
import { RemoteImage } from "@/components/ui/remote-image";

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

export const hasPreview = (slug: string, screens: string[] = []) =>
  Boolean(showcaseThemes[slug]) || screens.length > 0;

/**
 * Decorative app preview for a card or a case study. The text beside it names the project.
 * Store images often include their own phone and headline, so those stand as posters, not in a device.
 */
export function AppPreview({
  slug,
  title,
  screens = [],
}: {
  slug: string;
  title: string;
  screens?: string[];
}) {
  return (
    <TiltShine className="at-project app-preview" data-project={showcaseThemes[slug]} aria-hidden>
      <div className="at-contours" />
      <span className="at-stack">
        {showcaseThemes[slug] ? (
          <PhonePair slug={slug} title={title} />
        ) : (
          screens.map((src, i) => (
            <span className={"at-slot at-" + (i === screens.length - 1 ? "front" : "rear")} key={src}>
              <span className="at-poster">
                <RemoteImage src={src} alt="" fill sizes="200px" className="object-cover object-top" />
              </span>
            </span>
          ))
        )}
      </span>
    </TiltShine>
  );
}
