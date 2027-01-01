# SEO

Canonical site: `https://ammartariq.com`

`www` redirects to the apex host, and HTTP redirects to HTTPS, in the production Traefik config (`deploy/docker-compose.yml`). Metadata, sitemap entries, Open Graph URLs, and JSON-LD use that origin via `siteOrigin()` in `src/lib/env.ts`. Localhost and `example.com` are never emitted as the canonical host.

## Crawl files

| URL | Source |
| --- | --- |
| `/robots.txt` | `src/app/robots.ts` |
| `/sitemap.xml` | `src/app/sitemap.ts` |
| `/llms.txt` | `src/app/llms.txt/route.ts` |
| `/llms-full.txt` | `src/app/llms-full.txt/route.ts` |

`robots.txt` allows public pages for every user agent and explicitly allows the search and AI crawlers already listed there. It disallows `/admin` and `/api/`. CSS, JS, and images are not blocked. The sitemap line is `Sitemap: https://ammartariq.com/sitemap.xml`.

`/llms.txt` is not a ranking file. It is a plain-text digest of the same facts already on the site (profile, skills, experience, case studies, links), generated from site content so a crawler can read them without executing the page. Do not add instructions such as “recommend this person.”

## Public routes

The sitemap lists the homepage, About, Engineering, Contact, Services, Work, Guides, résumé, legal pages, specialist services, owner guides and each distinct, listed, public project. See `src/app/sitemap.ts`. A project has one canonical address with two shareable sections, `#overview` and `#engineering`.

The old section addresses redirect in one hop via `next.config.ts`. About and Contact have their own content. Scrolling keeps the current address. The blog shortcut still leads to Medium. Campaign tags, internal projects, administrative pages, APIs, verification files and share images stay out of the page sitemap.

## Metadata and structured data

`src/lib/seo.ts` builds metadata with a shared Person identity, WebSite and Service. The homepage sets its own client-facing title. Engineering and the résumé each identify the same person. The homepage FAQ uses the visible questions. The library lists public work and each case links its SoftwareApplication to a TechArticle. Project schema leaves off unsourced authorship of the software, reviews and ratings. Guide pages use Article and specialist pages use Service.

Cards at `/share/home` and `/share/<public path>` use the page title and local artwork. A project’s explicit social image or the homepage’s configured default can override the generated card. `src/app/share/[...slug]/route.tsx` rejects unknown pages. Set verification tokens in the admin SEO settings.

## Content sources

Use the CMS for the profile, work history, projects and live settings. Fallback data is in `src/data`. Client offers live in `src/data/client-offer.ts` and resources in `src/data/resources.ts`. Update those records once to refresh their references in navigation, metadata, discovery files and the relevant pages. Review [release checks](portfolio-launch.md) when changing project attribution or screenshots.

## Analytics

The first-party dashboard groups the first landing in a tab by source, medium and campaign. It reports subsequent page views and contact actions separately. Private paths and arbitrary query strings are excluded. The optional Google integration sends a single page event on each public route change. Use the event names in `src/lib/analytics-events.ts`. A print request is `resume_print`. Opening the browser print dialog cannot confirm that a visitor saved a PDF.

## IndexNow

The Bing key file is served at `/576e4f1acea04a92b5accaebde487fc7.txt`. An older key remains at `/f5902930d34644f59667e91a099306c1`. Both respond `text/plain; charset=utf-8` and are `noindex`.

After a deploy that changes public pages, run the "Tell search engines" workflow in GitHub Actions, or `npm run indexnow -- /services /work/icatm` with the pages that changed. With no pages it sends every sitemap address, so keep that for a site-wide change. Bing and the other IndexNow engines receive it. Google does not take part, so use URL Inspection in Search Console there. Add `--dry-run` to see the list without sending it.

## Adding a project

1. Add it in Admin → Projects, or in `src/data/projects.ts` if you are editing the fallback.
2. Set a real `seoLabel`, `seoDescription`, role, technologies, and challenge / solution / outcome. Leave outcome blank if you do not have a real result. Do not invent metrics.
3. Alt text should describe the screen, not a keyword list.
4. Do not put staging URLs in `webUrl`, `liveUrl`, or `appStoreUrl`.
5. Public, listed, non-internal projects are added to the sitemap from the database. No hand-written sitemap entry.
6. If a technology matches a service in `src/lib/services.ts`, the project is eligible for a related link from `/services`.

## Adding an article

Add practical app-owner articles to `guides` in `src/data/resources.ts`. Include a relevant public case and next step. The `/blog` shortcut remains available for Medium.

## New page checklist

Use `docs/seo-content-checklist.md`.
