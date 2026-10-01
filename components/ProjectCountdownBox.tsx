"use client";

import { useEffect, useState } from "react";

function splitRemaining(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

export default function ProjectCountdownBox({
  targetMs,
  label,
  tone,
}: {
  targetMs: number;
  label: string;
  tone: "green" | "red";
}) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (now === null) return null;
  const diff = targetMs - now;
  if (diff <= 0) return null;

  const { days, hours, minutes, seconds } = splitRemaining(diff);
  const boxClass = tone === "green" ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50";
  const numClass = tone === "green" ? "text-green-600" : "text-red-600";
  const dotClass = tone === "green" ? "bg-green-500" : "bg-red-500";

  const units = [
    { value: days, label: "Ngày" },
    { value: hours, label: "Giờ" },
    { value: minutes, label: "Phút" },
    { value: seconds, label: "Giây" },
  ];

  return (
    <div className={`rounded-xl border p-4 ${boxClass}`}>
      <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 mb-3">
        <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
        {label}
      </p>
      <div className="grid grid-cols-4 gap-2 text-center">
        {units.map((u) => (
          <div key={u.label}>
            <p className={`text-2xl font-bold tabular-nums ${numClass}`}>{u.value}</p>
            <p className="text-xs text-slate-500">{u.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
