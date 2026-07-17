"use client";

import { useEffect, useState } from "react";
import { REGIONS } from "@/lib/constants";

const CUSTOM_REGIONS_KEY = "t1_custom_regions";

export default function RegionPicker({
  value,
  onChange,
}: {
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const [customRegions, setCustomRegions] = useState<string[]>([]);
  const [addingRegion, setAddingRegion] = useState(false);
  const [newRegion, setNewRegion] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem(CUSTOM_REGIONS_KEY);
    if (stored) setCustomRegions(JSON.parse(stored));
  }, []);

  const regionOptions = [...REGIONS, ...customRegions.filter((c) => !(REGIONS as readonly string[]).includes(c))];

  function toggleRegion(c: string) {
    onChange(value.includes(c) ? value.filter((x) => x !== c) : [...value, c]);
  }

  function handleAddRegion() {
    const v = newRegion.trim();
    if (!v) {
      setAddingRegion(false);
      return;
    }
    if (!regionOptions.includes(v)) {
      const updated = [...customRegions, v];
      setCustomRegions(updated);
      localStorage.setItem(CUSTOM_REGIONS_KEY, JSON.stringify(updated));
    }
    onChange(value.includes(v) ? value : [...value, v]);
    setNewRegion("");
    setAddingRegion(false);
  }

  return (
    <div>
      <label className="block text-sm font-medium mb-1">Khu vực (chọn được nhiều khu vực)</label>
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
        {regionOptions.map((c) => {
          const active = value.includes(c);
          return (
            <button
              key={c}
              type="button"
              onClick={() => toggleRegion(c)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                active ? "bg-brand-cyan text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {c}
            </button>
          );
        })}

        {addingRegion ? (
          <div className="flex gap-1">
            <input
              autoFocus
              value={newRegion}
              onChange={(e) => setNewRegion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddRegion();
                }
                if (e.key === "Escape") {
                  setAddingRegion(false);
                  setNewRegion("");
                }
              }}
              placeholder="Khu vực mới (vd: Osaka)"
              className="rounded-lg border border-slate-200 px-2 py-1 text-xs w-32"
            />
            <button type="button" onClick={handleAddRegion} className="rounded-lg bg-brand-blue text-white text-xs px-2">
              OK
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAddingRegion(true)}
            title="Thêm khu vực mới"
            className="w-7 h-7 rounded-full border border-brand-cyan/40 text-brand-blue font-bold hover:bg-brand-cyan/10"
          >
            +
          </button>
        )}
      </div>
    </div>
  );
}
