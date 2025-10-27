"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { DateTime } from "luxon";
import { useRouter, useSearchParams } from "next/navigation";
import cities from "../../data/cities.json";
import type { CityOption } from "../../components/CitySelect";
import { ParticipantRow, type ParticipantRowState } from "../../components/ParticipantRow";
import { Heatmap } from "../../components/Heatmap";
import {
  generateDailySlots,
  getOverlapThreshold,
  summarizeTopSlots,
  summarizeParticipantView,
  type OverlapMode,
  type ParticipantAvailability
} from "../../lib/time";
import { buildICS } from "../../lib/ics";
import { buildSearchParam, decodeState, encodeState, STATE_KEY, type PlannerState } from "../../lib/state";

const cityOptions = cities as CityOption[];
const MAX_PARTICIPANTS = 8;
const MIN_PARTICIPANTS = 2;

function createParticipant(seedIndex: number): ParticipantRowState {
  const option = cityOptions[seedIndex % cityOptions.length];
  return {
    id: `p-${seedIndex}-${Date.now()}`,
    name: `Participant ${seedIndex + 1}`,
    cityId: option.id,
    timezone: option.tz,
    startTime: "09:00",
    endTime: "18:00"
  };
}

function toAvailability(participant: ParticipantRowState): ParticipantAvailability {
  const city = cityOptions.find((option) => option.id === participant.cityId);
  return {
    id: participant.id,
    name: participant.name,
    cityId: participant.cityId,
    startTime: participant.startTime,
    endTime: participant.endTime,
    timezone: city?.tz ?? participant.timezone
  };
}

export default function MeetingTimePlannerPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [hydrated, setHydrated] = useState(false);
  const [utcDate, setUtcDate] = useState(() => DateTime.utc().toISODate() ?? "");
  const [durationMinutes, setDurationMinutes] = useState<15 | 30 | 60>(30);
  const [overlapMode, setOverlapMode] = useState<OverlapMode>("majority");
  const [minimumOverlap, setMinimumOverlap] = useState(2);
  const [participants, setParticipants] = useState<ParticipantRowState[]>(() => [createParticipant(0), createParticipant(1)]);
  const [feedbackMessage, setFeedbackMessage] = useState<string>("");

  useEffect(() => {
    setMinimumOverlap((previous) => {
      if (overlapMode !== "minimum") {
        return previous;
      }
      return Math.min(Math.max(previous, 1), participants.length);
    });
  }, [participants.length, overlapMode]);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    const rawState = searchParams.get(STATE_KEY);
    const decoded = decodeState(rawState);
    if (decoded) {
      setUtcDate(decoded.utcDate);
      setDurationMinutes(decoded.durationMinutes);
      setOverlapMode(decoded.overlapMode);
      setMinimumOverlap(decoded.minimumOverlap);
      const restored = decoded.participants.slice(0, MAX_PARTICIPANTS).map((participant, index) => {
        const city = cityOptions.find((option) => option.id === participant.cityId);
        return {
          id: participant.id || `restored-${index}`,
          name: participant.name || `Participant ${index + 1}`,
          cityId: participant.cityId && city ? participant.cityId : cityOptions[index % cityOptions.length].id,
          timezone: city?.tz ?? participant.timezone ?? cityOptions[index % cityOptions.length].tz,
          startTime: participant.startTime || "09:00",
          endTime: participant.endTime || "18:00"
        };
      });
      setParticipants(restored.length >= MIN_PARTICIPANTS ? restored : [createParticipant(0), createParticipant(1)]);
    }
  }, [searchParams]);

  const plannerState: PlannerState = useMemo(
    () => ({
      utcDate,
      durationMinutes,
      overlapMode,
      minimumOverlap,
      participants: participants.map(toAvailability)
    }),
    [utcDate, durationMinutes, overlapMode, minimumOverlap, participants]
  );

  useEffect(() => {
    if (!hydrated) return;
    const encoded = encodeState(plannerState);
    const current = searchParams.get(STATE_KEY);
    if (current === encoded) return;
    const query = buildSearchParam(plannerState);
    router.replace(`?${query}`, { scroll: false });
  }, [hydrated, plannerState, router, searchParams]);

  const availability = useMemo(() =>
    generateDailySlots({
      utcDate,
      durationMinutes,
      participants: participants.map(toAvailability)
    }),
  [utcDate, durationMinutes, participants]);

  const participantCount = participants.length;
  const threshold = getOverlapThreshold(overlapMode, participantCount, minimumOverlap);
  const topSlots = useMemo(() => summarizeTopSlots(availability, threshold), [availability, threshold]);

  const handleSlotSelect = useCallback(
    (slot: { startUtc: string; endUtc: string }) => {
      const title = "Team Meeting";
      const description = participants
        .map((participant) => `${participant.name} – ${participant.startTime} to ${participant.endTime} local`)
        .join("; ");
      const ics = buildICS({
        title,
        description,
        startUtc: slot.startUtc,
        endUtc: slot.endUtc
      });
      const blob = new Blob([ics], { type: "text/calendar" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `meeting-${DateTime.fromISO(slot.startUtc).toFormat("yyyyMMdd-HHmm")}.ics`;
      link.click();
      URL.revokeObjectURL(url);
      setFeedbackMessage("ICS file generated. Check your downloads folder.");
    },
    [participants]
  );

  const canAddParticipant = participantCount < MAX_PARTICIPANTS;

  const jsonLd = useMemo(() => {
    const baseUrl = "https://example.com/meeting-time";
    return [
      {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: "Meeting Time Planner",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD"
        },
        url: baseUrl,
        description:
          "Plan meetings across time zones with heatmaps, deep links, and instant ICS export.",
        featureList: [
          "Heatmap availability",
          "Daylight saving time aware",
          "Deep link collaboration",
          "ICS calendar export"
        ]
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "Can I export meetings to Google Calendar?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes. Click any heatmap slot to download an ICS file compatible with Google, Apple, and Outlook calendars."
            }
          },
          {
            "@type": "Question",
            name: "How many participants are supported?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "You can plan for two to eight participants simultaneously with instant overlap insights."
            }
          }
        ]
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://example.com"
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Meeting Time Planner",
            item: baseUrl
          }
        ]
      },
      {
        "@context": "https://schema.org",
        "@type": "HowTo",
        name: "Find the perfect meeting slot across time zones",
        step: [
          {
            "@type": "HowToStep",
            name: "Add participants",
            text: "Enter participant names, pick their city, and adjust working hours."
          },
          {
            "@type": "HowToStep",
            name: "Choose overlap",
            text: "Select the desired slot length and overlap rule."
          },
          {
            "@type": "HowToStep",
            name: "Export to calendar",
            text: "Click a highlighted slot to download the ICS invite."
          }
        ]
      }
    ];
  }, []);

  const deepLink = useMemo(() => {
    if (!hydrated) return "";
    const origin = typeof window !== "undefined" ? window.location.origin : "https://example.com";
    return `${origin}/meeting-time?s=${encodeState(plannerState)}`;
  }, [hydrated, plannerState]);

  return (
    <div className="space-y-10">
      <script type="application/ld+json" suppressHydrationWarning>{JSON.stringify(jsonLd)}</script>
      <section className="space-y-6">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">Meeting Time Planner</h1>
        <p className="text-lg text-slate-600">
          Align global teams in seconds. Add participants, compare working hours, and surface the best meeting slots with a
          responsive heatmap. Everything runs client-side for instant feedback.
        </p>
        <div className="rounded-2xl border border-dashed border-primary-200 bg-primary-50/70 p-6 text-sm text-primary-700">
          <p className="font-semibold uppercase tracking-wide text-primary-600">Ad space</p>
          <p className="mt-2">High-impact placement for collaboration tools. Visible after hero copy for optimal viewability.</p>
        </div>
      </section>

      <section className="space-y-6 rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm backdrop-blur">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500" htmlFor="utc-date">
              Base day (UTC)
            </label>
            <input
              id="utc-date"
              type="date"
              value={utcDate}
              onChange={(event) => setUtcDate(event.target.value)}
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500" htmlFor="duration">
              Slot length
            </label>
            <select
              id="duration"
              value={durationMinutes}
              onChange={(event) => setDurationMinutes(Number(event.target.value) as 15 | 30 | 60)}
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm"
            >
              <option value={15}>15 minutes</option>
              <option value={30}>30 minutes</option>
              <option value={60}>60 minutes</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500" htmlFor="overlap-mode">
              Overlap rule
            </label>
            <select
              id="overlap-mode"
              value={overlapMode}
              onChange={(event) => setOverlapMode(event.target.value as OverlapMode)}
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm"
            >
              <option value="all">All participants</option>
              <option value="majority">Majority</option>
              <option value="minimum">At least N people</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500" htmlFor="minimum-overlap">
              Minimum participants
            </label>
            <input
              id="minimum-overlap"
              type="number"
              min={1}
              max={participantCount}
              value={minimumOverlap}
              onChange={(event) => setMinimumOverlap(Number(event.target.value))}
              disabled={overlapMode !== "minimum"}
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm disabled:cursor-not-allowed disabled:bg-slate-100"
            />
          </div>
        </div>

        <div className="space-y-4">
          {participants.map((participant, index) => (
            <ParticipantRow
              key={participant.id}
              index={index}
              participant={participant}
              options={cityOptions}
              disableRemove={participantCount <= MIN_PARTICIPANTS}
              onChange={(next) =>
                setParticipants((prev) => prev.map((current) => (current.id === next.id ? next : current)))
              }
              onRemove={() =>
                setParticipants((prev) => prev.filter((current) => current.id !== participant.id))
              }
            />
          ))}
          <div className="flex flex-wrap justify-between gap-4">
            <p className="text-sm text-slate-500">
              Participants: {participantCount} (min {MIN_PARTICIPANTS}, max {MAX_PARTICIPANTS})
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() =>
                  setParticipants((prev) => [...prev, createParticipant(prev.length)])
                }
                disabled={!canAddParticipant}
                className="inline-flex items-center justify-center rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-primary-500 disabled:cursor-not-allowed disabled:bg-slate-200"
              >
                Add participant
              </button>
              <button
                type="button"
                onClick={() =>
                  setParticipants((prev) =>
                    prev.length > MIN_PARTICIPANTS ? prev.slice(0, prev.length - 1) : prev
                  )
                }
                disabled={participantCount <= MIN_PARTICIPANTS}
                className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:bg-slate-100"
              >
                Remove last
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <Heatmap
          slots={availability}
          participantsCount={participantCount}
          threshold={threshold}
          onSelect={handleSlotSelect}
        />
        <div className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Top matching slots</h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-600">
            {topSlots.length === 0 && <li>No slots meet the selected overlap. Try adjusting working hours or rules.</li>}
            {topSlots.map((slot) => (
              <li key={slot.startUtc} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 shadow-sm">
                <div>
                  <p className="font-medium text-slate-900">
                    {DateTime.fromISO(slot.startUtc).toFormat("ccc, dd LLL yyyy HH:mm")} – {DateTime.fromISO(slot.endUtc).toFormat("HH:mm")} UTC
                  </p>
                  <p className="text-xs text-slate-500">{slot.participantsAvailable.length} / {participantCount} available</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleSlotSelect(slot)}
                  className="inline-flex items-center justify-center rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-primary-500"
                >
                  Export .ics
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white/70 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Participant previews</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {participants.map((participant) => {
              const previews = summarizeParticipantView(participant, topSlots, threshold);
              const city = cityOptions.find((option) => option.id === participant.cityId);
              return (
                <div key={participant.id} className="rounded-xl border border-slate-200 bg-white/90 p-4 shadow-sm">
                  <h3 className="text-base font-semibold text-slate-900">{participant.name || "Unnamed"}</h3>
                  <p className="text-xs uppercase tracking-wide text-slate-500">
                    {city ? `${city.city}, ${city.country}` : participant.timezone}
                  </p>
                  <ul className="mt-3 space-y-2 text-sm text-slate-600">
                    {previews.length === 0 && <li>No upcoming slots that meet the threshold.</li>}
                    {previews.map((preview) => (
                      <li key={preview}>{preview}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-dashed border-primary-200 bg-primary-50/80 p-6 text-sm text-primary-700">
          <p className="font-semibold uppercase tracking-wide text-primary-600">Ad space</p>
          <p className="mt-2">Secondary placement below the results for additional inventory with &gt;70% viewability.</p>
        </div>

        <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-sm md:grid-cols-[2fr,1fr]">
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500" htmlFor="deep-link">
              Shareable deep link
            </label>
            <input
              id="deep-link"
              readOnly
              value={deepLink}
              className="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700"
            />
            <p className="text-xs text-slate-500">
              State is encoded in the URL. Copy and share to let teammates load the same plan instantly.
            </p>
          </div>
          <div className="flex items-end justify-end">
            <button
              type="button"
              onClick={() => {
                if (navigator.clipboard && deepLink) {
                  navigator.clipboard.writeText(deepLink);
                  setFeedbackMessage("Link copied to clipboard.");
                }
              }}
              className="inline-flex items-center justify-center rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-primary-500"
            >
              Copy link
            </button>
          </div>
        </div>

        {feedbackMessage && (
          <div role="status" aria-live="polite" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {feedbackMessage}
          </div>
        )}
      </section>
    </div>
  );
}
