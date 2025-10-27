import { DateTime } from "luxon";

export interface ICSOptions {
  title: string;
  description?: string;
  startUtc: string;
  endUtc: string;
  organizer?: string;
}

const escape = (value: string) =>
  value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");

export function buildICS({ title, description, startUtc, endUtc, organizer }: ICSOptions): string {
  const dtStamp = DateTime.utc().toFormat("yyyyMMdd'T'HHmmss'Z'");
  const start = DateTime.fromISO(startUtc, { zone: "utc" }).toFormat("yyyyMMdd'T'HHmmss'Z'");
  const end = DateTime.fromISO(endUtc, { zone: "utc" }).toFormat("yyyyMMdd'T'HHmmss'Z'");
  const uid = `${DateTime.fromISO(startUtc).toMillis()}-${Math.random().toString(36).slice(2)}@meeting-time-planner`;

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Hit Club//Meeting Time Planner//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${escape(title)}`
  ];

  if (description) {
    lines.push(`DESCRIPTION:${escape(description)}`);
  }

  if (organizer) {
    lines.push(`ORGANIZER:${escape(organizer)}`);
  }

  lines.push("END:VEVENT", "END:VCALENDAR");
  return lines.join("\r\n");
}
