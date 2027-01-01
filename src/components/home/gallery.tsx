import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { publicProjects } from "@/lib/project-helpers";
import type { SiteContent } from "@/types/content";

// Screens are cut out of the store images in public/portfolio/store.
const tiles = [
  {
    slug: "noqodi",
    label: "Payments",
    copy: "A wallet for paying government and merchant services in the UAE.",
    sides: ["rear", "front"],
  },
  {
    slug: "downtime-dating",
    label: "Dating",
    copy: "Matches shift workers by the hours they’re both free.",
    sides: ["rear", "front"],
  },
  {
    slug: "entertainment-oxygen",
    label: "Film",
    copy: "Filmmakers show their work and fans book the premiere.",
    sides: ["front"],
  },
  {
    slug: "icatm",
    label: "Inventory",
    copy: "Every spare part in the warehouse, described the same way.",
    sides: ["front"],
  },
  {
    slug: "najednation",
    label: "Shopping",
    copy: "The shopping app for a Saudi fashion brand.",
    sides: ["front"],
  },
];

export function Gallery({ content }: { content: SiteContent }) {
  const projects = publicProjects(content.projects);
  const shown = tiles.flatMap((tile) => {
    const project = projects.find((p) => p.slug === tile.slug);
    return project ? [{ ...tile, title: project.title }] : [];
  });
  return (
    <section className="gallery" id="work">
      <div className="section-head">
        <div>
          <span className="folio-label">In production</span>
          <h2>Products I’ve helped ship</h2>
        </div>
        <Link href="/work">
          See all {projects.length} projects <ArrowRight size={17} aria-hidden />
        </Link>
      </div>
      <div className="tiles">
        {shown.map((tile) => (
          <Link className="tile" data-tile={tile.slug} href={"/work/" + tile.slug} key={tile.slug}>
            <span className="tile-text">
              <small>{tile.label}</small>
              <strong>
                {tile.title}
                <ArrowUpRight aria-hidden />
              </strong>
              <span>{tile.copy}</span>
            </span>
            <span className="tile-screens" aria-hidden>
              {tile.sides.map((side) => (
                <span className={"tile-phone tile-" + side} key={side}>
                  <span>
                    <Image
                      src={"/portfolio/gallery/" + tile.slug + "-" + side + ".webp"}
                      alt=""
                      fill
                      sizes="(max-width: 620px) 200px, 240px"
                    />
                  </span>
                </span>
              ))}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
