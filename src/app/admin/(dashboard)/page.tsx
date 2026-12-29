import { CampaignLink } from "@/components/admin/campaign-link";
import { getSiteContent } from "@/lib/content";
import { publicProjects } from "@/lib/project-helpers";
import { siteUrlFrom } from "@/lib/seo";
import Link from "next/link";
import { getAnalytics } from "@/lib/analytics";
import { VisitorMap } from "@/components/admin/visitor-map";
import { PortfolioJsonExport } from "@/components/admin/portfolio-json-export";
import { googleMapsApiKey } from "@/lib/env";
import { AdminPageHeader, AdminPanel } from "@/components/admin/admin-ui";

export const dynamic = "force-dynamic";

export default async function AdminHomePage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const period = Number((await searchParams).days);
  const days = [1, 7, 30, 90].includes(period) ? period : 30;
  const [stats, content] = await Promise.all([getAnalytics(days), getSiteContent()]);
  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow={days === 1 ? "Last 24 hours" : "Last " + days + " days"}
        title="Dashboard"
        description="Traffic on this site, plus shortcuts into the work you do most."
      />

      <nav className="flex flex-wrap gap-4 text-sm" aria-label="Reporting period">
        {[1, 7, 30, 90].map((n) => (
          <Link
            className={days === n ? "text-accent underline" : "text-muted"}
            key={n}
            href={"/admin?days=" + n}
            aria-current={days === n ? "page" : undefined}
          >
            {n === 1 ? "24 hours" : n + " days"}
          </Link>
        ))}
      </nav>
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Visits by tab" value={stats.entries} />
        <Stat label="Page views" value={stats.views} />
        <Stat label="Daily network IDs" value={stats.uniques} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <QuickLink href="/admin/jobs" title="Jobs" hint="Find matching roles" />
        <QuickLink href="/admin/applications" title="Applications" hint="Resumes you prepared" />
        <QuickLink href="/admin/projects" title="Projects" hint="Case studies" />
      </div>

      <AdminPanel className="p-5">
        <CampaignLink
          site={siteUrlFrom(content)}
          projects={publicProjects(content.projects).map(({ slug, title }) => ({ slug, title }))}
        />
      </AdminPanel>
      <AdminPanel className="p-5">
        <h2 className="text-lg font-medium">How visits started</h2>
        <p className="mt-2 text-sm text-muted">
          First landing per tab since campaign reporting was enabled. Missing referrers are unknown. Network
          IDs rotate daily and can represent several people.
        </p>
        <TrafficTable
          columns={["Source", "Medium", "Campaign", "Landing page", "Visits"]}
          rows={stats.campaigns.map((r) => [r.source, r.medium, r.campaign, r.landing, r.count])}
        />
        <h2 className="mt-8 text-lg font-medium">Actions by campaign</h2>
        <p className="mt-2 text-sm text-muted">
          Contact and scheduling clicks show interest. Check your inbox or calendar to verify enquiries and
          appointments.
        </p>
        <TrafficTable
          columns={["Source", "Campaign", "Action", "Intent or channel", "Count"]}
          rows={stats.outcomes.map((r) => [
            r.source,
            r.campaign,
            r.event.replaceAll("_", " "),
            r.method,
            r.count,
          ])}
        />
      </AdminPanel>
      <PortfolioJsonExport />

      <AdminPanel className="p-5">
        <h2 className="text-sm font-medium">Visitor map</h2>
        <p className="mt-1 text-sm text-muted">
          City-level from IP lookup. No browser location permission is requested.
          {stats.geoUnavailable
            ? " Localhost and private IPs cannot be geolocated — this fills in on the live site."
            : null}
        </p>
        <VisitorMap points={stats.cities} apiKey={googleMapsApiKey()} />
        <TrafficTable
          columns={["Approximate city", "Country", "Page views"]}
          rows={stats.cities.map((r) => [r.city, r.country, r.count])}
        />
      </AdminPanel>

      <div className="grid gap-6 md:grid-cols-2">
        <List
          title="Pages"
          rows={stats.pages.map((row) => ({
            label: row.label,
            hint: row.path !== row.label ? row.path : undefined,
            count: row.count,
          }))}
        />
        <List
          title="Referrers"
          rows={stats.referrers.map((row) => ({ label: row.referrer, count: row.count }))}
        />
        <List
          title="Countries"
          rows={stats.countries.map((row) => ({ label: row.country, count: row.count }))}
        />
        <List
          title="Regions"
          rows={stats.regions.map((r) => ({ label: r.region + ", " + r.country, count: r.count }))}
        />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <AdminPanel className="p-5">
      <p className="font-mono text-[10px] tracking-[0.16em] text-subtle uppercase">{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p>
    </AdminPanel>
  );
}

function QuickLink({ href, title, hint }: { href: string; title: string; hint: string }) {
  return (
    <Link
      href={href}
      className="rounded-xl border border-line bg-bg-elevated/40 p-4 transition-colors hover:border-line-strong hover:bg-fg/4"
    >
      <p className="text-sm font-medium">{title}</p>
      <p className="mt-1 text-sm text-muted">{hint}</p>
    </Link>
  );
}

function List({ title, rows }: { title: string; rows: { label: string; hint?: string; count: number }[] }) {
  return (
    <AdminPanel>
      <div className="border-b border-line px-4 py-3">
        <h2 className="text-sm font-medium">{title}</h2>
      </div>
      <ul className="divide-y divide-line">
        {rows.length === 0 ? (
          <li className="px-4 py-3 text-sm text-muted">No data yet.</li>
        ) : (
          rows.map((row) => (
            <li
              key={`${row.label}-${row.hint ?? ""}`}
              className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
            >
              <span className="min-w-0">
                <span className="block truncate text-fg">{row.label}</span>
                {row.hint ? (
                  <span className="mt-0.5 block truncate font-mono text-[11px] text-subtle">{row.hint}</span>
                ) : null}
              </span>
              <span className="font-mono text-subtle">{row.count}</span>
            </li>
          ))
        )}
      </ul>
    </AdminPanel>
  );
}

function TrafficTable({ columns, rows }: { columns: string[]; rows: (string | number)[][] }) {
  if (!rows.length) return <p className="mt-4 text-sm text-muted">No data for this period.</p>;
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c} className="px-3 py-2 font-medium text-muted" scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-line">
              {row.map((v, j) => (
                <td key={columns[j]} className="px-3 py-3">
                  {v === "" ? "—" : v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
