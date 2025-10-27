"use client";

import { Fragment } from "react";
import { CitySelect, type CityOption } from "./CitySelect";

export interface ParticipantRowState {
  id: string;
  name: string;
  cityId: string;
  timezone: string;
  startTime: string;
  endTime: string;
}

interface ParticipantRowProps {
  index: number;
  participant: ParticipantRowState;
  onChange: (next: ParticipantRowState) => void;
  onRemove: () => void;
  options: CityOption[];
  disableRemove?: boolean;
}

export function ParticipantRow({ index, participant, onChange, onRemove, options, disableRemove }: ParticipantRowProps) {
  const city = options.find((option) => option.id === participant.cityId);

  return (
    <div className="grid gap-4 rounded-xl border border-slate-200 bg-white/80 p-4 shadow-sm backdrop-blur-sm sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wide text-slate-500" htmlFor={`participant-name-${participant.id}`}>
          Participant {index + 1}
        </label>
        <input
          id={`participant-name-${participant.id}`}
          value={participant.name}
          onChange={(event) => onChange({ ...participant, name: event.target.value })}
          placeholder="Name"
          className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm"
        />
        <button
          type="button"
          onClick={onRemove}
          disabled={disableRemove}
          className="text-xs font-medium text-red-600 hover:text-red-500 disabled:cursor-not-allowed disabled:text-slate-400"
        >
          Remove participant
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <CitySelect
          inputId={`participant-city-${participant.id}`}
          value={participant.cityId}
          onChange={(cityId) => {
            const match = options.find((option) => option.id === cityId);
            onChange({
              ...participant,
              cityId,
              timezone: match?.tz ?? participant.timezone
            });
          }}
          options={options}
        />
        <div className="grid grid-cols-2 gap-3">
          {([
            ["Start", "startTime"],
            ["End", "endTime"]
          ] as const).map(([label, key]) => (
            <Fragment key={key}>
              <label className="col-span-2 text-xs font-semibold uppercase tracking-wide text-slate-500" htmlFor={`${participant.id}-${key}`}>
                {label}
              </label>
              <input
                id={`${participant.id}-${key}`}
                type="time"
                value={participant[key]}
                step={300}
                onChange={(event) => onChange({ ...participant, [key]: event.target.value })}
                className="col-span-2 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm"
              />
            </Fragment>
          ))}
        </div>
        {city && (
          <p className="col-span-2 text-xs text-slate-500">
            Works in {city.city}, {city.country} ({city.tz})
          </p>
        )}
      </div>
    </div>
  );
}
