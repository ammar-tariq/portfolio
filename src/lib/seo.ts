import type { Metadata } from "next";
import type { Project, SiteContent } from "@/types/content";
import { ogImages, shareCardPath } from "@/lib/og";
import { profilePhotoSrc } from "@/lib/media-url";
import { coverImage, allScreenshots } from "@/lib/project-media";
import { publicProjects } from "@/lib/project-helpers";
import { siteOrigin } from "@/lib/env";
import { hiringFaq } from "@/lib/faq";
import { clientOffer } from "@/data/client-offer";

export function siteUrlFrom(content: SiteContent) {
  return siteOrigin(content.profile.website);
}

export function skillNames(content: SiteContent) {
  return content.skillCategories.flatMap((category) => category.items.map((item) => item.name));
}

// Capped so a stale/oversized topic list in the database can never balloon
// the Person entity back into keyword-stuffing territory.
const primaryTopics = [
  "full-stack development",
  "React",
  "React Native",
  "TypeScript",
  "NestJS",
  "Node.js",
  "Expo",
  "web development",
  "mobile app development",
];

function uniqueKnowsAbout(content: SiteContent) {
  return [...new Set([...primaryTopics, ...skillNames(content), ...content.seo.topics])].slice(0, 48);
}

function currentEmployer(content: SiteContent) {
  return content.experience[0]?.company;
}

function postalAddress(location: string) {
  const [locality, ...rest] = location
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  return {
    "@type": "PostalAddress",
    ...(locality ? { addressLocality: locality } : {}),
    ...(rest.length ? { addressCountry: rest.join(", ") } : {}),
  };
}

function operatingSystems(project: Project) {
  const live = `${project.liveLabel ?? ""} ${project.liveUrl ?? ""}`.toLowerCase();
  const systems = [
    project.appStoreUrl || project.iosScreenshots?.length ? "iOS" : "",
    project.androidScreenshots?.length || /play\.google|android/.test(live) ? "Android" : "",
    project.webUrl ? "Web" : "",
  ].filter(Boolean);
  return systems.length ? systems.join(", ") : undefined;
}

function articleBody(project: Project) {
  return [
    project.description,
    project.challenge ? `Challenge: ${project.challenge}` : "",
    project.solution ? `Solution: ${project.solution}` : "",
    project.architecture.length ? `Architecture: ${project.architecture.join(" ")}` : "",
    project.engineering?.length ? `Engineering: ${project.engineering.join(" ")}` : "",
    project.outcome ? `Outcome: ${project.outcome}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function personJsonLd(content: SiteContent) {
  const siteUrl = siteUrlFrom(content);
  const { profile, social, seo, experience } = content;
  const employer = currentEmployer(content);
  return {
    "@type": "Person",
    "@id": `${siteUrl}/#person`,
    name: profile.name,
    givenName: profile.firstName,
    familyName: profile.lastName,
    jobTitle: profile.title,
    description: profile.summary || seo.description,
    url: siteUrl,
    email: profile.email,
    image: profilePhotoSrc(profile, social) ?? seo.defaultOgImage ?? siteUrl + shareCardPath("/"),
    sameAs: [
      social.github,
      social.linkedin,
      social.medium,
      social.upwork,
      social.cursorHandle ? `https://cursor.com/@${social.cursorHandle.replace(/^@/, "")}` : "",
      siteUrl,
    ].filter(Boolean),
    knowsLanguage: ["en", "ur"],
    knowsAbout: uniqueKnowsAbout(content),
    homeLocation: {
      "@type": "Place",
      name: profile.location,
    },
    address: postalAddress(profile.location),
    ...(employer
      ? {
          worksFor: {
            "@type": "Organization",
            name: employer,
          },
        }
      : {}),
    hasOccupation: experience.map((item) => ({
      "@type": "Occupation",
      name: item.role,
      occupationLocation: {
        "@type": "Place",
        name: item.location ?? profile.location,
      },
      skills: item.technologies.join(", "),
    })),
  };
}

export const HOME_TITLE = "Full-Stack Developer";

export function websiteJsonLd(content: SiteContent) {
  const siteUrl = siteUrlFrom(content);
  return {
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: content.profile.name,
    url: siteUrl,
    description: content.seo.description,
    inLanguage: "en",
    publisher: { "@id": `${siteUrl}/#person` },
  };
}

export function professionalServiceJsonLd(content: SiteContent) {
  const siteUrl = siteUrlFrom(content);
  return {
    "@type": "Service",
    "@id": `${siteUrl}/#services`,
    name: `${content.profile.name} — Web and Mobile App Development`,
    url: siteUrl + "/services",
    description: content.seo.description,
    image: content.seo.defaultOgImage ?? siteUrl + shareCardPath("/"),
    areaServed: "Worldwide",
    serviceType: [
      "Full-stack development",
      "Web app development",
      "React development",
      "React Native development",
      "Node.js development",
      "TypeScript development",
      "Mobile app development",
      "Backend and API development",
      "AI and LLM integration",
      "Remote software engineering",
      "Freelance software engineering",
    ],
    provider: { "@id": `${siteUrl}/#person` },
  };
}

export function profilePageJsonLd(content: SiteContent) {
  const siteUrl = siteUrlFrom(content);
  return {
    "@type": "ProfilePage",
    "@id": `${siteUrl}/#profile`,
    url: siteUrl,
    name: `${HOME_TITLE} — ${content.profile.name}`,
    about: { "@id": `${siteUrl}/#person` },
    mainEntity: { "@id": `${siteUrl}/#person` },
  };
}

export function resumeProfilePageJsonLd(content: SiteContent) {
  const siteUrl = siteUrlFrom(content);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${siteUrl}/resume#profile`,
        url: `${siteUrl}/resume`,
        name: `Resume — ${content.profile.name}`,
        description: `Resume of ${content.profile.name}, ${content.profile.title} based in ${content.profile.location}.`,
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: { "@id": `${siteUrl}/#person` },
        mainEntity: { "@id": `${siteUrl}/#person` },
      },
      breadcrumbJsonLd(siteUrl, [
        { name: content.profile.name, url: siteUrl },
        { name: "Resume", url: `${siteUrl}/resume` },
      ]),
    ],
  };
}

export function caseStudyArticleJsonLd(content: SiteContent, project: Project) {
  const siteUrl = siteUrlFrom(content);
  const image = coverImage(project);
  return {
    "@type": "TechArticle",
    "@id": `${siteUrl}/work/${project.slug}#article`,
    headline: `${project.title} — case study`,
    name: project.title,
    description: project.seoDescription,
    articleBody: articleBody(project),
    inLanguage: "en",
    url: `${siteUrl}/work/${project.slug}`,
    author: { "@id": `${siteUrl}/#person` },
    about: { "@id": `${siteUrl}/work/${project.slug}#app` },
    isPartOf: { "@id": `${siteUrl}/#website` },
    keywords: project.technologies.join(", "),
    ...(project.updatedAt ? { dateModified: project.updatedAt } : {}),
    ...(image ? { image } : {}),
  };
}

/** Site-wide entities as a single @graph script (rendered in the root layout). */
export function siteGraphJsonLd(content: SiteContent) {
  return {
    "@context": "https://schema.org",
    "@graph": [personJsonLd(content), websiteJsonLd(content), professionalServiceJsonLd(content)],
  };
}

export function faqPageJsonLd(content: SiteContent) {
  const siteUrl = siteUrlFrom(content);
  return {
    "@type": "FAQPage",
    "@id": `${siteUrl}/#faq`,
    url: siteUrl,
    isPartOf: { "@id": `${siteUrl}/#website` },
    about: { "@id": `${siteUrl}/#person` },
    mainEntity: hiringFaq(content.profile).map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function servicesPageJsonLd(content: SiteContent) {
  const siteUrl = siteUrlFrom(content);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${siteUrl}/services#webpage`,
        url: `${siteUrl}/services`,
        name: `Services — ${content.profile.name}`,
        description: `${clientOffer.pitch} ${content.profile.name} is based in ${content.profile.location}. ${clientOffer.availability}.`,
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: { "@id": `${siteUrl}/#person` },
        mainEntity: { "@id": `${siteUrl}/#services` },
      },
      breadcrumbJsonLd(siteUrl, [
        { name: content.profile.name, url: siteUrl },
        { name: "Services", url: `${siteUrl}/services` },
      ]),
    ],
  };
}

export function homeGraphJsonLd(content: SiteContent) {
  return { "@context": "https://schema.org", "@graph": [profilePageJsonLd(content), faqPageJsonLd(content)] };
}

export function projectJsonLd(content: SiteContent, project: Project) {
  const siteUrl = siteUrlFrom(content);
  const sameAs = [project.liveUrl, project.appStoreUrl, project.webUrl].filter((url): url is string =>
    Boolean(url),
  );
  const image = coverImage(project);
  const screenshots = allScreenshots(project);
  return {
    "@type": "SoftwareApplication",
    "@id": `${siteUrl}/work/${project.slug}#app`,
    name: project.title,
    description: project.seoDescription,
    url: `${siteUrl}/work/${project.slug}`,
    applicationCategory: project.applicationCategory,
    operatingSystem: operatingSystems(project),
    inLanguage: "en",
    isPartOf: { "@id": `${siteUrl}/#website` },

    keywords: project.technologies.join(", "),
    ...(project.updatedAt ? { dateModified: project.updatedAt } : {}),
    ...(image ? { image } : {}),
    ...(screenshots.length ? { screenshot: screenshots.map((shot) => shot.src) } : {}),
    ...(project.github ? { codeRepository: project.github } : {}),
    ...(sameAs.length === 1 ? { sameAs: sameAs[0] } : sameAs.length > 1 ? { sameAs } : {}),
  };
}

export function workIndexJsonLd(content: SiteContent) {
  const siteUrl = siteUrlFrom(content);
  return {
    "@type": "ItemList",
    "@id": `${siteUrl}/work#list`,
    name: `Portfolio — ${content.profile.name}`,
    itemListElement: publicProjects(content.projects).map((project, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${siteUrl}/work/${project.slug}`,
      item: `${siteUrl}/work/${project.slug}`,
      name: project.title,
      description: project.seoDescription,
    })),
  };
}

export function breadcrumbJsonLd(siteUrl: string, items: { name: string; url: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/** Work index page entities as a single @graph script. */
export function workPageGraphJsonLd(content: SiteContent) {
  const siteUrl = siteUrlFrom(content);
  return {
    "@context": "https://schema.org",
    "@graph": [
      workIndexJsonLd(content),
      breadcrumbJsonLd(siteUrl, [
        { name: content.profile.name, url: siteUrl },
        { name: "Portfolio", url: `${siteUrl}/work` },
      ]),
    ],
  };
}

/** Case study page entities as a single @graph script. */
export function projectGraphJsonLd(content: SiteContent, project: Project) {
  const siteUrl = siteUrlFrom(content);
  return {
    "@context": "https://schema.org",
    "@graph": [
      projectJsonLd(content, project),
      caseStudyArticleJsonLd(content, project),
      breadcrumbJsonLd(siteUrl, [
        { name: content.profile.name, url: siteUrl },
        { name: "Portfolio", url: `${siteUrl}/work` },
        { name: project.title, url: `${siteUrl}/work/${project.slug}` },
      ]),
    ],
  };
}

export function routeMetadata(
  content: SiteContent,
  {
    title,
    description,
    path,
    type = "website",
    ogTitle,
    ogDescription = description,
    imageSource,
    imageAlt,
    keywords,
    robots,
    modifiedTime,
    absoluteTitle,
  }: {
    title: string;
    description: string;
    path: string;
    type?: "website" | "article" | "profile";
    ogTitle?: string;
    /** Text under the title when the link is shared. Search results keep the description. */
    ogDescription?: string;
    imageSource?: string;
    imageAlt?: string;
    keywords?: string[];
    robots?: Metadata["robots"];
    modifiedTime?: string;
    absoluteTitle?: boolean;
  },
): Metadata {
  const siteUrl = siteUrlFrom(content);
  const url = path === "/" ? siteUrl : `${siteUrl}${path}`;
  const socialTitle =
    ogTitle ?? (title.includes(content.profile.name) ? title : `${title} — ${content.profile.name}`);
  const images = ogImages(
    imageSource ?? (path === "/" ? content.seo.defaultOgImage : undefined),
    siteUrl,
    imageAlt ?? socialTitle,
  ) ?? [
    {
      url: siteUrl + shareCardPath(path),
      width: 1200,
      height: 630,
      type: "image/jpeg",
      alt: imageAlt ?? socialTitle,
    },
  ];
  return {
    title: absoluteTitle || path === "/" ? { absolute: absoluteTitle ? title : socialTitle } : title,
    description,
    ...(keywords ? { keywords: [...new Set(keywords)].slice(0, 24) } : {}),
    alternates: {
      canonical: url,
      types: { "text/plain": siteUrl + "/llms.txt", "text/markdown": siteUrl + "/llms-full.txt" },
    },
    ...(robots ? { robots } : {}),
    openGraph: {
      type,
      url,
      title: socialTitle,
      description: ogDescription,
      siteName: content.profile.name,
      locale: "en_US",
      images,
      ...(type === "profile"
        ? { firstName: content.profile.firstName, lastName: content.profile.lastName }
        : {}),
      ...(type === "article"
        ? {
            ...(modifiedTime ? { modifiedTime } : {}),
            authors: [content.profile.name],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: ogDescription,
      ...(content.seo.twitterHandle ? { creator: content.seo.twitterHandle } : {}),
      images: images.map((image) => image.url),
    },
  };
}

export function rootMetadata(content: SiteContent): Metadata {
  const siteUrl = siteUrlFrom(content);
  const images = ogImages(content.seo.defaultOgImage, siteUrl, content.profile.name);
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: content.seo.title,
      template: `%s — ${content.profile.name}`,
    },
    description: content.seo.description,
    // Hard cap: the stored list may be long (editable in the admin), but the
    // rendered tag must stay a short, curated set.
    keywords: [...content.seo.keywords].slice(0, 36),
    alternates: {
      types: {
        "text/plain": `${siteUrl}/llms.txt`,
        "text/markdown": `${siteUrl}/llms-full.txt`,
      },
    },
    authors: [{ name: content.profile.name, url: siteUrl }],
    creator: content.profile.name,
    publisher: content.profile.name,
    category: "technology",
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "48x48" },
        { url: "/logo-at.png", type: "image/png", sizes: "150x150" },
      ],
      apple: "/logo-at.png",
      shortcut: "/favicon.ico",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    verification: {
      google: content.seo.googleVerification || undefined,
      other: content.seo.bingVerification ? { "msvalidate.01": content.seo.bingVerification } : undefined,
    },
    openGraph: {
      siteName: content.profile.name,
      locale: "en_US",
      title: content.seo.title,
      description: content.seo.description,
      ...(images ? { images } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: content.seo.title,
      description: content.seo.description,
      ...(content.seo.twitterHandle ? { creator: content.seo.twitterHandle } : {}),
      ...(images ? { images: images.map((image) => image.url) } : {}),
    },
  };
}
