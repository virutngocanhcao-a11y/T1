"use client";

import { MEMBERS } from "@/lib/constants";

export default function MemberPicker({
  value,
  onChange,
}: {
  value: string[];
  onChange: (next: string[]) => void;
}) {
  function toggle(m: string) {
    onChange(value.includes(m) ? value.filter((x) => x !== m) : [...value, m]);
  }

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">Member (chọn được nhiều thành viên)</label>
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5">
        {MEMBERS.map((m) => {
          const active = value.includes(m);
          return (
            <button
              key={m}
              type="button"
              onClick={() => toggle(m)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                active ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {m}
            </button>
          );
        })}
      </div>
    </div>
  );
}
