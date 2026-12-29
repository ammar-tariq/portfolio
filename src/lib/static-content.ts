import { profile as profileData } from "@/data/profile";
import { navItems as navData, social as socialData } from "@/data/social";
import { projects as projectData } from "@/data/projects";
import { experience as experienceData } from "@/data/experience";
import { skillCategories as skillData } from "@/data/skills";
import { principles as principleData } from "@/data/philosophy";
import { industries as industryData } from "@/data/industries";
import {
  aiConcepts,
  aiPipeline,
  identityGraph,
  systemArchitecture,
} from "@/data/architecture";
import { githubConfig, openSourceProjects } from "@/data/github";
import { seoDescription, seoKeywords, seoTitle, seoTopics } from "@/data/seo-keywords";
import { rewriteProjectMedia } from "@/lib/media-url";
import type {
  ArchitectureContent,
  Project,
  SiteContent,
  SiteSettings,
} from "@/types/content";

export function staticSettings(): SiteSettings {
  return {
    profile: {
      name: profileData.name,
      firstName: profileData.firstName,
      lastName: profileData.lastName,
      title: profileData.title,
      headline: profileData.headline,
      summary: profileData.summary,
      location: profileData.location,
      availability: profileData.availability,
      yearsExperience: profileData.yearsExperience,
      email: profileData.email,
      phone: "",
      resumeUrl: profileData.resumeUrl,
      website: profileData.website,
      focus: [...profileData.focus],
      aboutHeadline: profileData.aboutHeadline,
      aboutBody: profileData.aboutBody,
      photoUrl: profileData.photoUrl,
      photoPublicId: profileData.photoPublicId,
    },
    social: { ...socialData },
    navItems: navData.map((item) => ({
      id: item.id,
      label: item.label,
      href: item.href,
      ...("external" in item && item.external ? { external: true as const } : {}),
    })),
    seo: {
      title: seoTitle,
      description: seoDescription,
      keywords: [...seoKeywords],
      topics: [...seoTopics],
    },
    defaultResumeTemplate: "modern",
  };
}

export function staticArchitecture(): ArchitectureContent {
  return JSON.parse(
    JSON.stringify({
      identityGraph,
      systemArchitecture,
      aiPipeline,
      aiConcepts,
    }),
  ) as ArchitectureContent;
}

export function staticContent(): SiteContent {
  const settings = staticSettings();
  return {
    profile: settings.profile,
    social: settings.social,
    navItems: settings.navItems,
    seo: settings.seo,
    defaultResumeTemplate: settings.defaultResumeTemplate ?? "modern",
    projects: (projectData as Project[]).map(rewriteProjectMedia),
    experience: experienceData.map((item, index) => ({ ...item, sortOrder: index })),
    skillCategories: skillData.map((item, index) => ({ ...item, sortOrder: index })),
    principles: principleData.map((item, index) => ({ ...item, sortOrder: index })),
    industries: industryData.map((item) => ({ id: item.id, label: item.label })),
    architecture: staticArchitecture(),
    openSourceProjects: openSourceProjects.map((item, index) => ({ ...item, sortOrder: index })),
    commands: [
      { id: "services", label: "Services", hint: "Build or repair an app", href: "/services" },
      { id: "engineering", label: "Engineering & CV", hint: "Technical portfolio", href: "/engineering" },
      { id: "guides", label: "Guides", hint: "App handover and launch", href: "/guides" },
      { id: "portfolio", label: "Work", hint: "Case studies", href: "/work" },
      { id: "open-source", label: "Open source", hint: "Public repositories", href: "/engineering#open-source" },
      { id: "experience", label: "Experience", hint: "Career timeline", href: "/engineering#experience" },
      { id: "skills", label: "Skills", hint: "Technology ecosystem", href: "/engineering#skills" },
      { id: "about", label: "About", hint: "Profile", href: "/about" },
      { id: "blogs", label: "Blogs", hint: "Medium", href: "/blog" },
      { id: "contact", label: "Contact", hint: "Start a conversation", href: "/contact" },
      { id: "ai", label: "AI systems", hint: "LLM orchestration", href: "/services#ai" },
      { id: "architecture", label: "Architecture", hint: "System map", href: "/engineering#architecture" },
      {
        id: "github",
        label: "GitHub",
        hint: githubConfig.username,
        href: settings.social.github,
        external: true,
      },
      { id: "whatsapp", label: "WhatsApp", hint: "Message on WhatsApp", href: settings.social.whatsapp, external: true },
      { id: "calendly", label: "Book a meeting", hint: "Calendly", href: settings.social.calendly, external: true },
      { id: "upwork", label: "Upwork", hint: "Hire on Upwork", href: settings.social.upwork, external: true },
      { id: "linkedin", label: "LinkedIn", hint: "Professional profile", href: settings.social.linkedin, external: true },
      { id: "resume", label: "Resume", hint: "Printable overview", href: "/resume" },
      { id: "email", label: "Email", hint: settings.profile.email, href: `mailto:${settings.profile.email}`, external: true },
      { id: "theme", label: "Toggle theme", hint: "Light / dark", href: "action:theme" },
    ],
  };
}
