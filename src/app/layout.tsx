import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Meeting Time Planner | Hit Club",
    template: "%s | Meeting Time Planner"
  },
  description:
    "Plan meetings across time zones effortlessly. Compare participant availability, visualize overlaps, and export invites instantly.",
  metadataBase: new URL("https://example.com"),
  alternates: {
    canonical: "/"
  },
  openGraph: {
    title: "Meeting Time Planner",
    description:
      "Plan meetings across time zones effortlessly. Compare participant availability, visualize overlaps, and export invites instantly.",
    url: "https://example.com",
    siteName: "Meeting Time Planner",
    locale: "en_US",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "Meeting Time Planner",
    description:
      "Plan meetings across time zones effortlessly. Compare participant availability, visualize overlaps, and export invites instantly."
  }
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-100">
        <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 pb-12 pt-8 sm:px-6 lg:px-8">
          <header className="mb-10">
            <nav className="flex items-center justify-between">
              <a className="text-xl font-semibold tracking-tight text-primary-700" href="/">
                Hit Club Tools
              </a>
              <a
                className="rounded-full bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
                href="/meeting-time"
              >
                Meeting Time Planner
              </a>
            </nav>
          </header>
          <main className="flex-1">{children}</main>
          <footer className="mt-16 border-t border-slate-200 pt-6 text-sm text-slate-500">
            <p>&copy; {new Date().getFullYear()} Hit Club. Crafted for world-class remote teams.</p>
          </footer>
        </div>
      </body>
    </html>
  );
}
