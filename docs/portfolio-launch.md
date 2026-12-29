# Portfolio release checks

The public client journey starts at `/`. Recruiters can go directly to `/engineering`. For a project discussion use `/work/flagship-towing#overview`. For an interview use `/work/flagship-towing#engineering`.

## Reproduce the preview

Run in a credential-free checkout with Node 22, matching the Docker image. The site falls back to the data in `src/data`. These checks require no live database, analytics property or mail account.

```sh
npm ci
npm run playwright:install
npm run lint
npm run typecheck
npm run test:portfolio
npm run build
mkdir -p .next/standalone/public .next/standalone/.next/static
cp -R public/. .next/standalone/public/
cp -R .next/static/. .next/standalone/.next/static/
HOSTNAME=127.0.0.1 PORT=3218 node .next/standalone/server.js
```

In a second terminal, run `npm run test:browser`. Use `TEST_MAIL_FALLBACK=1 npm run test:browser` only against the credential-free server to exercise delivery failure. The unit tests send all four form types to an in-memory substitute. Browser checks cover canonical metadata, share cards, redirects, broken links, discovery files, the private dashboard gate, keyboard interaction, mobile navigation, reduced motion, printing, no-JavaScript access and visit attribution.

## CMS review and rollback

Before editing production content, keep a private snapshot using the existing export workflow. Save the previous values of the fields you change. Never commit the snapshot. There is no database migration or reseed required for this release.

| Record | Review before publication |
| --- | --- |
| About and experience | Confirm current employer, titles, dates, location, availability, profile photo and public contact channels. Keep the general website at the root and the printable résumé at `/resume`. |
| Flagship Towing | Check team credit, personal responsibilities, dates, store listings and permission for screenshots. Two earlier descriptions disagreed about the server framework. The public version uses Node.js and omits the undated rating. See `src/data/flagship.ts` for the exact old and replacement values. Only unchanged legacy fields get the replacement. |
| iCATM | Replace five missing Cloudinary assets with cleared screenshots. The public page explains the inventory flow without relying on the old images. Keep mobile and API integration credit distinct from backend ownership. |
| SoundSeen and Zeus Lights | Review the mobile screens, API work, team attribution and permission for public use. Zeus Lights fills the third animated slot until iCATM has cleared media. Changing a slide requires matching front and rear images in `public/portfolio` and an entry in `site-shell.tsx`. |
| Other work | Check the supplied years, especially noqodi, commercial links and which projects are listed. Inspect the actual public pages after the runtime content cache refreshes. |

The local WebP files are public assets once deployed. If permission is withdrawn, remove the affected files and showcase references as well as changing the CMS record. To roll back, restore the previous image using the deployment guide and restore only the edited CMS fields from the private snapshot. Restore any changed environment flags separately.

## Runtime configuration

- Chat on Home: it needs `MONGODB_URI` for live replies and `SMTP_USER`/`SMTP_PASS` for email. MongoDB creates the `conversations` and `chatstates` collections on first use, so there is no migration. Reply at `/admin/messages` and switch on "Available to chat" there. The switch turns off two hours after that page was last open. A reply the visitor hasn't seen is emailed after about 45 seconds. Set `CONTACT_EMAIL` to the inbox that should receive summaries. After launch, send one test enquiry and check that the confirmation doesn't land in spam.
- Set `SITE_HOST`, `AUTH_URL`, `AUTH_SECRET`, GitHub login settings and `MONGODB_URI` for the deployment. Confirm private dashboard access and inspect the public content served from MongoDB. Protect the origin behind the trusted proxy and have it replace incoming IP headers. Check the reported country and region from a known external network.
- Verify `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` and `CONTACT_EMAIL`. The recipient falls back to `NOTIFY_EMAIL`, then `SMTP_USER`. Test with a controlled inbox. Confirm receipt and reply address for build, repair, role and general enquiries. Success means the configured SMTP server accepted the message. The direct email link remains available on errors.
- In the dashboard, expand **Create a campaign link**. Choose a case or Engineering, then use tags such as `email`, `outreach`, `marine-batch-1`. Open it in a fresh tab, scroll, navigate twice and reload. Expect one entry and the original attribution on subsequent views. Check contact actions separately. Use shared campaign labels without names, addresses or private IDs. Estimates of location and daily network counts cannot identify an individual.
- If using Google, choose one integration. `GA_MEASUREMENT_ID` takes priority and sends explicit `page_view` events. Check for duplicate history-change collection. For `GTM_CONTAINER_ID`, trigger the page tag from `portfolio_page_view` and use its sanitized page fields. Check that automatic form or click capture does not send personal details. Review consent and storage choices for the actual configuration before enabling third-party tags.
- Keep `ENGINEERING_CV_LIVE=false` until the public engineering URL returns 200 and the role contact path works on a phone. Then set it to `true` at runtime, restart and regenerate any new application PDFs. Check both the clickable link and the extracted text in the chosen template. Existing exported files are unchanged.

## Search and sharing after deployment

Confirm the production host, redirects, social images, robots, sitemap and both LLM feeds. Submit the canonical sitemap in the verified search console accounts. Compare organic landing pages and enquiry quality to a pre-release baseline. Historical scroll-driven page views are a poor measure of improvement.

Link to Engineering from hiring profiles, to a relevant case from client profiles and to the printable handover checklist from useful articles. Request accurate project credits only with permission. Track real referrals and enquiries. No outbound messages or backlink placements are part of the code release.
