import type { ParticipantAvailability, OverlapMode } from "./time";

export interface PlannerState {
  utcDate: string;
  durationMinutes: 15 | 30 | 60;
  overlapMode: OverlapMode;
  minimumOverlap: number;
  participants: ParticipantAvailability[];
}

const STATE_PARAM = "s";

function encodeBase64(value: string): string {
  if (typeof window === "undefined") {
    return Buffer.from(value, "utf-8").toString("base64url");
  }
  return btoa(value)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function decodeBase64(value: string): string {
  if (typeof window === "undefined") {
    return Buffer.from(value, "base64url").toString("utf-8");
  }
  value = value.replace(/-/g, "+").replace(/_/g, "/");
  const padding = value.length % 4;
  if (padding) {
    value = value + "=".repeat(4 - padding);
  }
  return atob(value);
}

export function encodeState(state: PlannerState): string {
  const payload = JSON.stringify(state);
  return encodeBase64(payload);
}

export function decodeState(raw: string | null): PlannerState | null {
  if (!raw) return null;
  try {
    const json = decodeBase64(raw);
    const parsed = JSON.parse(json) as PlannerState;
    if (!parsed.utcDate || !parsed.durationMinutes) {
      return null;
    }
    return parsed;
  } catch (error) {
    console.warn("Unable to decode planner state", error);
    return null;
  }
}

export function buildSearchParam(state: PlannerState): string {
  return `${STATE_PARAM}=${encodeState(state)}`;
}

export const STATE_KEY = STATE_PARAM;
