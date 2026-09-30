"use client";

import { useEffect, useRef, useState } from "react";

export default function VisitorCounter() {
  const [stats, setStats] = useState<{ total: number; today: number } | null>(null);
  const tracked = useRef(false);

  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: window.location.pathname }),
    })
      .then((res) => res.json())
      .then((data) => setStats(data))
      .catch(() => {});
  }, []);

  return (
    <footer className="max-w-7xl mx-auto px-6 py-6 text-center">
      <p className="inline-block text-xs text-slate-400">
        👁 Tổng lượt truy cập: <b className="text-slate-500">{stats ? stats.total.toLocaleString("vi-VN") : "..."}</b>
        {" · "}
        Hôm nay: <b className="text-slate-500">{stats ? stats.today.toLocaleString("vi-VN") : "..."}</b>
      </p>
      <p className="mt-1 text-xs text-slate-400">
        Web được thiết kế bởi Anh Cao -{" "}
        <a
          href="https://zalo.me/0938882161"
          target="_blank"
          rel="noreferrer"
          className="font-medium text-brand-blue hover:underline"
        >
          093 888 2161
        </a>
      </p>
    </footer>
  );
}
