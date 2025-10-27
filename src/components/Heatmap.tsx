"use client";

import { DateTime } from "luxon";
import classNames from "classnames";
import type { SlotAvailability } from "../lib/time";

interface HeatmapProps {
  slots: SlotAvailability[];
  participantsCount: number;
  threshold: number;
  onSelect: (slot: SlotAvailability) => void;
}

function intensityClasses(ratio: number): string {
  if (ratio >= 1) return "bg-primary-600 text-white";
  if (ratio >= 0.8) return "bg-primary-500 text-white";
  if (ratio >= 0.6) return "bg-primary-400 text-white";
  if (ratio >= 0.4) return "bg-primary-200 text-primary-800";
  if (ratio >= 0.2) return "bg-primary-100 text-primary-900";
  return "bg-slate-100 text-slate-600";
}

export function Heatmap({ slots, participantsCount, threshold, onSelect }: HeatmapProps) {
  const hours = Array.from({ length: 24 }, (_, index) => index);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <h3 className="text-base font-semibold text-slate-900">Overlap heatmap</h3>
        <p className="text-sm text-slate-500">
          Showing slots meeting at least <span className="font-medium">{threshold}</span> availability.
        </p>
      </div>
      <div className="max-h-[480px] overflow-auto">
        <table className="min-w-full border-separate border-spacing-1 p-2 text-sm">
          <thead className="sticky top-0 z-10 bg-white">
            <tr>
              <th className="sticky left-0 z-20 bg-white px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                UTC Hour
              </th>
              <th colSpan={4} className="px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Quarter hours
              </th>
            </tr>
          </thead>
          <tbody>
            {hours.map((hour) => (
              <tr key={hour}>
                <th className="sticky left-0 z-10 bg-white px-2 py-2 text-left text-xs font-semibold text-slate-500">
                  {hour.toString().padStart(2, "0")}:00
                </th>
                {Array.from({ length: 4 }).map((_, quarter) => {
                  const minute = hour * 60 + quarter * 15;
                  const slot = slots[minute / 15];
                  if (!slot) {
                    return (
                      <td key={quarter} className="px-1 py-1">
                        <div className="rounded-md border border-dashed border-slate-200 px-3 py-2 text-center text-xs text-slate-400">
                          N/A
                        </div>
                      </td>
                    );
                  }

                  const available = slot.participantsAvailable.length;
                  const ratio = participantsCount ? available / participantsCount : 0;
                  const meetsThreshold = available >= threshold;

                  return (
                    <td key={quarter} className="px-1 py-1">
                      <button
                        type="button"
                        disabled={!meetsThreshold}
                        onClick={() => onSelect(slot)}
                        className={classNames(
                          "flex w-full flex-col items-center justify-center rounded-md px-3 py-2 text-xs shadow-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500",
                          meetsThreshold ? intensityClasses(ratio) : "cursor-not-allowed bg-slate-100 text-slate-400"
                        )}
                        aria-label={`UTC ${hour.toString().padStart(2, "0")}:${(quarter * 15).toString().padStart(2, "0")}, ${available} available`}
                      >
                        <span className="font-semibold">{DateTime.fromISO(slot.startUtc).toFormat("HH:mm")}</span>
                        <span>{available}/{participantsCount}</span>
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
