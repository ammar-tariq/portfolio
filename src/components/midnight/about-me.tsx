import type { ReactNode } from "react";
import { RemoteImage } from "@/components/ui/remote-image";
import { profilePhotoSrc } from "@/lib/media-url";
import { profile as savedProfile } from "@/data/profile";
import type { SiteContent } from "@/types/content";

/** A short introduction with a small portrait beside it. */
export function AboutMe({
  content,
  label,
  title,
  children,
}: {
  content: SiteContent;
  label: string;
  title: string;
  children: ReactNode;
}) {
  const { profile, social } = content;
  const photo = profilePhotoSrc(profile, social);
  // The cut-out matches one photo. A new photo from the admin shows as it is.
  const cutout = photo === savedProfile.photoUrl;
  return (
    <section className="about-me">
      <div className="folio-copy">
        <span className="folio-label">{label}</span>
        <h2>{title}</h2>
        {children}
      </div>
      {photo && (
        <div className="about-photo" data-cutout={cutout}>
          <RemoteImage
            src={cutout ? "/portfolio/ammar.webp" : photo}
            alt={profile.name}
            fill
            sizes="(max-width: 800px) 104px, 232px"
          />
        </div>
      )}
    </section>
  );
}
