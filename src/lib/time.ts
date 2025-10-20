import { DateTime, Interval } from "luxon";

export type OverlapMode = "all" | "majority" | "minimum";

export interface ParticipantAvailability {
  id: string;
  name: string;
  timezone: string;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  cityId: string;
}

export interface SlotOptions {
  utcDate: string; // ISO date (yyyy-mm-dd) interpreted in UTC
  durationMinutes: 15 | 30 | 60;
  participants: ParticipantAvailability[];
}

export interface SlotAvailability {
  startUtc: string;
  endUtc: string;
  participantsAvailable: string[];
}

const MINUTES_IN_DAY = 24 * 60;

function minutesFromTime(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function buildShiftIntervals(
  anchor: DateTime,
  startMinutes: number,
  endMinutes: number
): Interval[] {
  const base = anchor.startOf("day");
  if (startMinutes === endMinutes) {
    return [
      Interval.fromDateTimes(base.plus({ minutes: startMinutes }), base.plus({ minutes: startMinutes }).plus({ minutes: 1 }))
    ];
  }

  if (startMinutes < endMinutes) {
    return [
      Interval.fromDateTimes(
        base.plus({ minutes: startMinutes }),
        base.plus({ minutes: endMinutes })
      )
    ];
  }

  return [
    Interval.fromDateTimes(
      base.plus({ minutes: startMinutes }),
      base.plus({ days: 1 })
    ),
    Interval.fromDateTimes(
      base.plus({ days: 1 }),
      base.plus({ days: 1, minutes: endMinutes })
    )
  ];
}

function isSlotWithinWorkingHours(
  slot: Interval,
  localStart: DateTime,
  startMinutes: number,
  endMinutes: number
): boolean {
  const currentDayIntervals = buildShiftIntervals(localStart, startMinutes, endMinutes);
  const previousDayIntervals = buildShiftIntervals(localStart.minus({ days: 1 }), startMinutes, endMinutes);
  return [...currentDayIntervals, ...previousDayIntervals].some((interval) => interval.engulfs(slot));
}

export function generateDailySlots(options: SlotOptions): SlotAvailability[] {
  const { utcDate, durationMinutes, participants } = options;
  const baseDate = DateTime.fromISO(utcDate, { zone: "UTC" }).startOf("day");
  const slots: SlotAvailability[] = [];

  for (let minute = 0; minute < MINUTES_IN_DAY; minute += 15) {
    const slotStart = baseDate.plus({ minutes: minute });
    const slotEnd = slotStart.plus({ minutes: durationMinutes });
    const slotInterval = Interval.fromDateTimes(slotStart, slotEnd);

    const participantsAvailable = participants
      .filter((participant) => {
        if (!participant.timezone) return false;
        const localStart = slotStart.setZone(participant.timezone);
        const localEnd = slotEnd.setZone(participant.timezone);
        const startMinutes = minutesFromTime(participant.startTime);
        const endMinutes = minutesFromTime(participant.endTime);
        return isSlotWithinWorkingHours(slotInterval, localStart, startMinutes, endMinutes);
      })
      .map((participant) => participant.id);

    slots.push({
      startUtc: slotStart.toISO(),
      endUtc: slotEnd.toISO(),
      participantsAvailable
    });
  }

  return slots;
}

export function getOverlapThreshold(
  mode: OverlapMode,
  participantCount: number,
  minimum: number
): number {
  if (participantCount === 0) return 0;
  switch (mode) {
    case "all":
      return participantCount;
    case "majority":
      return Math.ceil(participantCount / 2);
    case "minimum":
      return Math.min(Math.max(minimum, 1), participantCount);
    default:
      return participantCount;
  }
}

export function summarizeTopSlots(
  slots: SlotAvailability[],
  threshold: number
): SlotAvailability[] {
  return slots
    .filter((slot) => slot.participantsAvailable.length >= threshold)
    .sort((a, b) =>
      DateTime.fromISO(a.startUtc).toMillis() - DateTime.fromISO(b.startUtc).toMillis()
    )
    .slice(0, 10);
}

export function formatLocalRange(
  startUtc: string,
  endUtc: string,
  timezone: string
): string {
  const start = DateTime.fromISO(startUtc, { zone: "UTC" }).setZone(timezone);
  const end = DateTime.fromISO(endUtc, { zone: "UTC" }).setZone(timezone);
  const format = start.hasSame(end, "day") ? "ccc, dd LLL yyyy HH:mm" : "ccc, dd LLL yyyy HH:mm";
  return `${start.toFormat(format)} – ${end.toFormat("HH:mm")} (${start.offsetNameShort})`;
}

export function summarizeParticipantView(
  participant: ParticipantAvailability,
  slots: SlotAvailability[],
  threshold: number
): string[] {
  const relevant = slots.filter((slot) => slot.participantsAvailable.includes(participant.id));
  return relevant
    .slice(0, 3)
    .map((slot) => formatLocalRange(slot.startUtc, slot.endUtc, participant.timezone));
}

