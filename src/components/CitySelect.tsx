"use client";

import { useMemo } from "react";
import type { ChangeEventHandler } from "react";

export interface CityOption {
  id: string;
  city: string;
  country: string;
  tz: string;
}

interface CitySelectProps {
  value: string;
  onChange: (cityId: string) => void;
  options: CityOption[];
  inputId: string;
}

export function CitySelect({ value, onChange, options, inputId }: CitySelectProps) {
  const selected = useMemo(() => options.find((option) => option.id === value), [options, value]);

  const handleChange: ChangeEventHandler<HTMLInputElement> = (event) => {
    const match = options.find(
      (option) => option.id === event.target.value || option.city.toLowerCase() === event.target.value.toLowerCase()
    );
    onChange(match ? match.id : event.target.value);
  };

  return (
    <div className="space-y-1">
      <label className="text-xs font-semibold uppercase tracking-wide text-slate-500" htmlFor={inputId}>
        City / Time zone
      </label>
      <input
        list={`${inputId}-cities`}
        id={inputId}
        value={selected ? selected.city : value}
        onChange={handleChange}
        placeholder="Select a city"
        className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm"
      />
      <datalist id={`${inputId}-cities`}>
        {options.map((option) => (
          <option key={option.id} value={option.city}>{`${option.city} (${option.country}) – ${option.tz}`}</option>
        ))}
      </datalist>
      {selected && (
        <p className="text-xs text-slate-500">Timezone: {selected.tz}</p>
      )}
    </div>
  );
}
