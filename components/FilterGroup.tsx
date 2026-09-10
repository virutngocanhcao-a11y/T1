"use client";

function Pill({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full font-medium transition-colors whitespace-nowrap px-2 py-1 text-xs ${
        active ? "bg-brand-cyan text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
      }`}
    >
      {label}
    </button>
  );
}

export default function FilterGroup<T extends string>({
  title,
  options,
  value,
  onChange,
}: {
  title: string;
  options: readonly T[];
  value: T | null;
  onChange: (v: T | null) => void;
}) {
  return (
    <div className="rounded-2xl border border-brand-cyan/30 bg-white px-3 py-3 flex-1 min-w-[220px]">
      <p className="text-xs font-semibold text-slate-500 mb-2">{title}</p>
      <div className="flex flex-nowrap gap-1 overflow-x-auto">
        {options.map((opt) => (
          <Pill key={opt} label={opt} active={value === opt} onClick={() => onChange(value === opt ? null : opt)} />
        ))}
      </div>
    </div>
  );
}
