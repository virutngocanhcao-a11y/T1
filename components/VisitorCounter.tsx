"use client";

import { useEffect, useRef, useState } from "react";

export default function VisitorCounter() {
  const [stats, setStats] = useState<{ total: number; today: number } | null>(null);
  const tracked = useRef(false);

  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;

    // Count each page once per browser session; reloads/back-navigation reuse the last
    // numbers instead of invoking a serverless function again (saves Vercel CPU).
    const path = window.location.pathname;
    const seenKey = `pv:${path}`;
    let seen = false;
    try {
      seen = sessionStorage.getItem(seenKey) === "1";
      const last = sessionStorage.getItem("pv:stats");
      if (seen && last) {
        setStats(JSON.parse(last));
        return;
      }
    } catch {}

    const req = seen
      ? fetch("/api/track")
      : fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ path }),
        });
    req
      .then((res) => res.json())
      .then((data) => {
        setStats(data);
        try {
          sessionStorage.setItem(seenKey, "1");
          sessionStorage.setItem("pv:stats", JSON.stringify(data));
        } catch {}
      })
      .catch(() => {});
  }, []);

  return (
    <footer className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-1 sm:grid-cols-3 items-center gap-2">
      <div className="hidden sm:block" />
      <div className="text-xs text-slate-400 text-center order-1">
        <p>© {new Date().getFullYear()} baeucrush — All rights reserved.</p>
        <p className="mt-1">
          Thiết kế bởi Aurora Cao -{" "}
          <a
            href="https://zalo.me/0938882161"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-brand-blue hover:underline"
          >
            093 888 2161
          </a>
        </p>
      </div>
      <p className="text-xs text-slate-400 text-center sm:text-right order-2">
        👁 Tổng lượt truy cập: <b className="text-slate-500">{stats ? stats.total.toLocaleString("vi-VN") : "..."}</b>
        {" · "}
        Hôm nay: <b className="text-slate-500">{stats ? stats.today.toLocaleString("vi-VN") : "..."}</b>
      </p>
    </footer>
  );
}
