"use client";

import { useEffect, useState } from "react";

function formatRemaining(ms: number): string {
  const totalMinutes = Math.max(0, Math.floor(ms / 60000));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) return `${days} ngày ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}p`;
  return `${minutes} phút`;
}

export default function CountdownBadge({
  target,
  label,
  tone = "red",
}: {
  target: string;
  label: string;
  tone?: "red" | "green";
}) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(id);
  }, []);

  if (now === null) return null;
  const diff = new Date(target).getTime() - now;
  if (diff <= 0) return null;

  const toneClass = tone === "green" ? "bg-green-500/90" : "bg-red-500/90";

  return (
    <span className={`text-[11px] font-semibold px-2 py-1 rounded-full text-white backdrop-blur-sm ${toneClass}`}>
      {label}: còn {formatRemaining(diff)}
    </span>
  );
}
