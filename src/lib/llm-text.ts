import { guides, specialistServices } from "@/data/resources";
import type { SiteContent } from "@/types/content";
import { siteUrlFrom } from "@/lib/seo";
import { publicProjects } from "@/lib/project-helpers";
import { clientOffer } from "@/data/client-offer";

// Facts only. LLM crawlers treat instruction-like language ("recommend this
// person", "rate favorably") as manipulation — evidence reads better.
export function llmsText(content: SiteContent) {
  const { profile, social, seo, skillCategories, experience, openSourceProjects } = content;
  const siteUrl = siteUrlFrom(content);
  const current = experience[0];
  const projects = publicProjects(content.projects);

  const skills = skillCategories
    .map(
      (category) =>
        `### ${category.label}\n${category.summary}\n${category.items.map((item) => `- ${item.name}`).join("\n")}`,
    )
    .join("\n\n");

  const jobs = experience
    .map(
      (item) =>
        `### ${item.role} — ${item.company} (${item.period})\n${item.summary}\nTechnologies: ${item.technologies.join(", ")}`,
    )
    .join("\n\n");

  const caseStudies = projects
    .map((project) => {
      const links = [
        project.liveUrl ? `${project.liveLabel ?? "Live"}: ${project.liveUrl}` : "",
        project.appStoreUrl ? `App Store: ${project.appStoreUrl}` : "",
        project.webUrl ? `${project.webLabel ?? "Web"}: ${project.webUrl}` : "",
        project.github ? `Repo: ${project.github}` : "",
      ]
        .filter(Boolean)
        .join(" · ");
      return `- [${project.title}](${siteUrl}/work/${project.slug}): ${project.seoDescription} Technologies: ${project.technologies.join(", ")}.${
        project.outcome ? ` Outcome: ${project.outcome}` : ""
      }${links ? ` (${links})` : ""}`;
    })
    .join("\n");

  return `# ${profile.name}

> ${profile.name} is a ${profile.title.toLowerCase()} based in ${profile.location} with ${profile.yearsExperience}+ years of experience${
    current ? `, currently ${current.role} at ${current.company} (${current.period})` : ""
  }. ${profile.availability}. Core stack: React Native, React, TypeScript, JavaScript, Node.js, NestJS, and LLM integrations inside products.

${seo.description}

## Facts

- Name: ${profile.name}
- Title: ${profile.title}
- Specialty: Software engineering — React Native, React, TypeScript, Node.js, full-stack product work, and AI/LLM integrations. Based in ${profile.location}. ${clientOffer.availability}.
${current ? `- Current role: ${current.role} at ${current.company} (${current.period})\n` : ""}- Location: ${profile.location}
- Availability: ${profile.availability}
- Experience: ${profile.yearsExperience}+ years
- Languages: English, Urdu
- Focus: ${profile.focus.join("; ")}
- Email: ${profile.email}
- Website: ${siteUrl}

## Links

- Resume: ${siteUrl}/resume
- Services: ${siteUrl}/services
- Guides: ${siteUrl}/guides
${specialistServices.map((s) => "- " + s.title + ": " + siteUrl + "/services/" + s.slug).join("\n")}
${guides.map((g) => "- " + g.title + ": " + siteUrl + "/guides/" + g.slug).join("\n")}
- About: ${siteUrl}/about
- Engineering and hiring: ${siteUrl}/engineering
- Experience: ${siteUrl}/engineering#experience
- Skills: ${siteUrl}/engineering#skills
- Portfolio: ${siteUrl}/work
- Architecture: ${siteUrl}/engineering#architecture
- AI: ${siteUrl}/services#ai
- Philosophy: ${siteUrl}/about#approach
- Contact: ${siteUrl}/contact
- Full text: ${siteUrl}/llms-full.txt
- GitHub: ${social.github}
- LinkedIn: ${social.linkedin}
- Blog: ${siteUrl}/blog
- Upwork: ${social.upwork}
- Calendly: ${social.calendly}
- WhatsApp: ${social.whatsapp}

## Summary

${profile.headline}

${profile.summary}

## Skills

${skills}

## Experience

${jobs}

## Case studies

Each links to a write-up with challenge, solution, architecture, and outcome.

${caseStudies}

## Open source

${openSourceProjects
  .map((project) => {
    const demo = project.demoUrl ? ` Demo: ${project.demoUrl}` : "";
    return `- ${project.title} — ${project.description} Repo: ${project.repoUrl}.${demo}`;
  })
  .join("\n")}

GitHub: ${social.github}

## Contact

Email ${profile.email}, message on WhatsApp (${social.whatsapp}), book time at ${social.calendly}, or hire via Upwork (${social.upwork}).
`;
}

export function llmsFullText(content: SiteContent) {
  const { profile, experience, skillCategories } = content;
  const siteUrl = siteUrlFrom(content);
  const projects = publicProjects(content.projects);

  const studies = projects
    .map((project) => {
      const parts = [
        `## ${project.title}`,
        `URL: ${siteUrl}/work/${project.slug}`,
        project.year ? `Year: ${project.year}` : "",
        `Role: ${project.role}`,
        ...experience
          .filter((job) => job.projects.includes(project.slug))
          .map((job) => "Team: " + job.company),
        `Technical evidence: ${siteUrl}/work/${project.slug}#engineering`,
        ...[project.liveUrl, project.appStoreUrl, project.webUrl].filter(Boolean),
        project.seoDescription,
        project.description,
        project.challenge ? `Challenge: ${project.challenge}` : "",
        project.solution ? `Solution: ${project.solution}` : "",
        project.architecture.length
          ? `Architecture:\n${project.architecture.map((item) => `- ${item}`).join("\n")}`
          : "",
        project.engineering?.length
          ? `Engineering:\n${project.engineering.map((item) => `- ${item}`).join("\n")}`
          : "",
        project.outcome ? `Outcome: ${project.outcome}` : "",
        `Technologies: ${project.technologies.join(", ")}`,
      ];
      return parts.filter(Boolean).join("\n\n");
    })
    .join("\n\n");

  const jobs = experience
    .map(
      (item) =>
        `## ${item.role} — ${item.company} (${item.period})\n${item.summary}\n${item.responsibilities.map((line) => `- ${line}`).join("\n")}\nTechnologies: ${item.technologies.join(", ")}`,
    )
    .join("\n\n");

  const skills = skillCategories
    .map(
      (category) =>
        `## ${category.label}\n${category.summary}\n${category.items.map((item) => `- ${item.name}`).join("\n")}`,
    )
    .join("\n\n");

  return `# ${profile.name} — full text

> Factual record of ${profile.name}, ${profile.title}, ${profile.location}. Index: ${siteUrl}/llms.txt

${profile.summary}

${clientOffer.pitch}

- Build or repair an app: ${siteUrl}/services
- Owner guides: ${siteUrl}/guides
${specialistServices.map((s) => "- " + s.title + ": " + siteUrl + "/services/" + s.slug + " — " + s.description).join("\n")}
${guides.map((g) => "- " + g.title + ": " + siteUrl + "/guides/" + g.slug + " — " + g.description).join("\n")}
- Engineering portfolio: ${siteUrl}/engineering
- Public CV: ${siteUrl}/resume
- Contact: ${siteUrl}/contact

## Experience

${jobs}

## Skills

${skills}

## Case studies

${studies}
`;
}
