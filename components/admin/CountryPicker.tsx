"use client";

import { useEffect, useState } from "react";
import { COUNTRIES } from "@/lib/constants";

const CUSTOM_COUNTRIES_KEY = "t1_custom_countries";

export default function CountryPicker({
  value,
  onChange,
}: {
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const [customCountries, setCustomCountries] = useState<string[]>([]);
  const [addingCountry, setAddingCountry] = useState(false);
  const [newCountry, setNewCountry] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem(CUSTOM_COUNTRIES_KEY);
    if (stored) setCustomCountries(JSON.parse(stored));
  }, []);

  const countryOptions = [...COUNTRIES, ...customCountries.filter((c) => !(COUNTRIES as readonly string[]).includes(c))];

  function toggleCountry(c: string) {
    onChange(value.includes(c) ? value.filter((x) => x !== c) : [...value, c]);
  }

  function handleAddCountry() {
    const v = newCountry.trim();
    if (!v) {
      setAddingCountry(false);
      return;
    }
    if (!countryOptions.includes(v)) {
      const updated = [...customCountries, v];
      setCustomCountries(updated);
      localStorage.setItem(CUSTOM_COUNTRIES_KEY, JSON.stringify(updated));
    }
    onChange(value.includes(v) ? value : [...value, v]);
    setNewCountry("");
    setAddingCountry(false);
  }

  return (
    <div>
      <label className="block text-sm font-medium mb-1">Country tab (chọn được nhiều nước)</label>
      <p className="text-xs text-slate-400 mb-1">
        Chỉ chọn cấp quốc gia (Vietnam, KR, China, USA...) — tên thành phố/tỉnh xin ghi ở ô Địa chỉ, không thêm ở đây.
      </p>
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
        {countryOptions.map((c) => {
          const active = value.includes(c);
          return (
            <button
              key={c}
              type="button"
              onClick={() => toggleCountry(c)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                active ? "bg-brand-cyan text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {c}
            </button>
          );
        })}

        {addingCountry ? (
          <div className="flex gap-1">
            <input
              autoFocus
              value={newCountry}
              onChange={(e) => setNewCountry(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddCountry();
                }
                if (e.key === "Escape") {
                  setAddingCountry(false);
                  setNewCountry("");
                }
              }}
              placeholder="Tên quốc gia (vd: Japan)"
              className="rounded-lg border border-slate-200 px-2 py-1 text-xs w-32"
            />
            <button type="button" onClick={handleAddCountry} className="rounded-lg bg-brand-blue text-white text-xs px-2">
              OK
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAddingCountry(true)}
            title="Thêm country mới"
            className="w-7 h-7 rounded-full border border-brand-cyan/40 text-brand-blue font-bold hover:bg-brand-cyan/10"
          >
            +
          </button>
        )}
      </div>
    </div>
  );
}
