"use client";

function Pill({
  label,
  active,
  onClick,
  compact,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  compact?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full font-medium transition-colors whitespace-nowrap ${
        compact ? "px-1.5 py-0.5 text-xs" : "px-3 py-1.5 text-sm"
      } ${active ? "bg-brand-cyan text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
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
  compact,
}: {
  title: string;
  options: readonly T[];
  value: T | null;
  onChange: (v: T | null) => void;
  compact?: boolean;
}) {
  return (
    <div className={`rounded-2xl border border-brand-cyan/30 bg-white py-3 flex-1 min-w-[220px] ${compact ? "px-3" : "px-4"}`}>
      <p className="text-xs font-semibold text-slate-500 mb-2">{title}</p>
      <div className={compact ? "flex flex-nowrap gap-0.5 overflow-x-auto" : "flex flex-wrap gap-2"}>
        {options.map((opt) => (
          <Pill key={opt} label={opt} active={value === opt} onClick={() => onChange(value === opt ? null : opt)} compact={compact} />
        ))}
      </div>
    </div>
  );
}
