import Link from "next/link";

export default function HomePage() {
  return (
    <div className="grid gap-12 lg:grid-cols-[1.3fr,1fr]">
      <section className="space-y-6">
        <p className="inline-flex rounded-full bg-primary-50 px-3 py-1 text-sm font-medium text-primary-600">
          Remote-first productivity toolkit
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Schedule meetings when everyone says “yes”.
        </h1>
        <p className="text-lg text-slate-600">
          Meeting Time Planner turns global time zones into actionable availability.
          Add up to eight participants, visualize overlaps in real time, and send
          an invite with one click.
        </p>
        <ul className="space-y-3 text-base text-slate-700">
          <li>✅ Supports tricky offsets like India (UTC+5:30) and Nepal (UTC+5:45).</li>
          <li>✅ Handles daylight saving transitions across US, EU, APAC.</li>
          <li>✅ No login, no server — everything runs in your browser.</li>
        </ul>
        <div className="flex flex-wrap gap-4 pt-2">
          <Link
            href="/meeting-time"
            className="inline-flex items-center justify-center rounded-lg bg-primary-600 px-6 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-primary-500"
          >
            Launch Meeting Time Planner
          </Link>
          <a
            href="#how-it-works"
            className="inline-flex items-center justify-center rounded-lg border border-primary-200 px-6 py-3 text-base font-semibold text-primary-700 hover:border-primary-300"
          >
            See how it works
          </a>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white/70 p-6 shadow-sm backdrop-blur">
          <h2 className="text-lg font-semibold text-slate-900">Why teams love it</h2>
          <p className="mt-3 text-slate-600">
            One scrollable heatmap surfaces the best slots instantly. Export to
            Google, Apple, or Outlook Calendar with a single tap.
          </p>
        </div>
      </section>
      <aside className="space-y-6" id="how-it-works">
        <div className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">How it works</h2>
          <ol className="mt-4 space-y-3 text-sm text-slate-600">
            <li>1. Add participants and set their working hours.</li>
            <li>2. Pick slot length and overlap rule.</li>
            <li>3. Explore the heatmap. Click a slot to export the ICS file.</li>
            <li>4. Share the deep link for instant collaboration.</li>
          </ol>
        </div>
        <div className="rounded-2xl border border-dashed border-primary-200 bg-primary-50/60 p-6 text-sm text-primary-700">
          <p className="font-semibold uppercase tracking-wide text-primary-600">Ad space</p>
          <p className="mt-2">
            Reserve this premium slot for contextual productivity tools. Visible,
            respectful, under 30% density.
          </p>
        </div>
      </aside>
    </div>
  );
}
