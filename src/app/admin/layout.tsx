import type { Metadata } from "next";

// robots.txt already disallows /admin, but a disallow alone does not stop the
// URL itself from being indexed if linked elsewhere. Belt and suspenders.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// The build has no session, so a prerendered admin page is saved as a redirect to the login page,
// and fails with a 500 once saving content makes Next render it again.
export const dynamic = "force-dynamic";

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
