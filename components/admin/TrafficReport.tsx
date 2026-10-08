"use client";

import { useMemo, useState } from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

export type TrafficDay = { day: string; total: number; home: number; project: number };

type Granularity = "day" | "month" | "year";

const GRANULARITIES: { key: Granularity; label: string }[] = [
  { key: "day", label: "Ngày" },
  { key: "month", label: "Tháng" },
  { key: "year", label: "Năm" },
];

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

// "YYYY-MM-DD" of the Vietnam calendar day containing this instant.
function vnDayKey(d: Date): string {
  return new Date(d.getTime() + VN_OFFSET_MS).toISOString().slice(0, 10);
}

function addDays(key: string, days: number): string {
  return new Date(new Date(key + "T00:00:00Z").getTime() + days * DAY_MS).toISOString().slice(0, 10);
}

function daysBetween(fromKey: string, toKey: string): number {
  return Math.round((new Date(toKey + "T00:00:00Z").getTime() - new Date(fromKey + "T00:00:00Z").getTime()) / DAY_MS) + 1;
}

function bucketKey(dayKey: string, g: Granularity): string {
  return g === "day" ? dayKey : g === "month" ? dayKey.slice(0, 7) : dayKey.slice(0, 4);
}

function bucketLabel(key: string, g: Granularity): string {
  if (g === "day") return `${key.slice(8, 10)}/${key.slice(5, 7)}/${key.slice(0, 4)}`;
  if (g === "month") return `${key.slice(5, 7)}/${key.slice(0, 4)}`;
  return key;
}

type Bucket = { key: string; label: string; total: number; home: number; project: number };

function TrafficTooltip({ active, payload }: { active?: boolean; payload?: { payload: Bucket }[] }) {
  if (!active || !payload?.length) return null;
  const b = payload[0].payload;
  return (
    <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-[13px] shadow-sm">
      <p className="font-semibold text-gray-900 mb-1">{b.label}</p>
      <p className="text-gray-700">Tổng: <b>{b.total.toLocaleString("vi-VN")}</b> lượt</p>
      <p className="text-gray-500">Trang chủ: {b.home.toLocaleString("vi-VN")}</p>
      <p className="text-gray-500">Trang project: {b.project.toLocaleString("vi-VN")}</p>
    </div>
  );
}

export default function TrafficReport({ daily, from, to }: { daily: TrafficDay[]; from: Date | null; to: Date | null }) {
  const [granularity, setGranularity] = useState<Granularity>("day");

  const byDay = useMemo(() => new Map(daily.map((d) => [d.day, d])), [daily]);

  const range = useMemo(() => {
    if (daily.length === 0) return null;
    const fromKey = from ? vnDayKey(from) : daily[0].day;
    const toKey = to ? vnDayKey(to) : vnDayKey(new Date());
    return fromKey <= toKey ? { fromKey, toKey } : null;
  }, [daily, from, to]);

  const sumDays = useMemo(
    () => (fromKey: string, toKey: string) => {
      const acc = { total: 0, home: 0, project: 0 };
      for (let k = fromKey; k <= toKey; k = addDays(k, 1)) {
        const d = byDay.get(k);
        if (d) {
          acc.total += d.total;
          acc.home += d.home;
          acc.project += d.project;
        }
      }
      return acc;
    },
    [byDay]
  );

  const buckets = useMemo<Bucket[]>(() => {
    if (!range) return [];
    const map = new Map<string, Bucket>();
    for (let k = range.fromKey; k <= range.toKey; k = addDays(k, 1)) {
      const bk = bucketKey(k, granularity);
      const b = map.get(bk) ?? { key: bk, label: bucketLabel(bk, granularity), total: 0, home: 0, project: 0 };
      const d = byDay.get(k);
      if (d) {
        b.total += d.total;
        b.home += d.home;
        b.project += d.project;
      }
      map.set(bk, b);
    }
    return [...map.values()];
  }, [range, granularity, byDay]);

  const stats = useMemo(() => {
    if (!range) return null;
    const days = daysBetween(range.fromKey, range.toKey);
    const current = sumDays(range.fromKey, range.toKey);
    const previous = sumDays(addDays(range.fromKey, -days), addDays(range.fromKey, -1));
    const pct = previous.total === 0 ? null : ((current.total - previous.total) / previous.total) * 100;
    const peak = buckets.reduce<Bucket | null>((best, b) => (!best || b.total > best.total ? b : best), null);
    return { days, current, previous, pct, peak };
  }, [range, buckets, sumDays]);

  const granularityLabel = GRANULARITIES.find((g) => g.key === granularity)!.label.toLowerCase();

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-gray-900">Lượt truy cập web</h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Mỗi lần mở trang tính 1 lượt (theo giờ Việt Nam). Dùng chung khoảng thời gian đã chọn ở trên.
          </p>
        </div>
        <div className="flex gap-1">
          {GRANULARITIES.map((g) => (
            <button
              key={g.key}
              onClick={() => setGranularity(g.key)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                granularity === g.key ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      {!stats || stats.current.total === 0 ? (
        <p className="text-sm text-gray-400 py-10 text-center">Không có lượt truy cập trong khoảng đã chọn.</p>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Tổng lượt truy cập</p>
              <p className="text-2xl font-bold text-gray-900">{stats.current.total.toLocaleString("vi-VN")}</p>
              <p className="text-xs text-gray-400 mt-1">
                Trang chủ {stats.current.home.toLocaleString("vi-VN")} · Project {stats.current.project.toLocaleString("vi-VN")}
              </p>
            </div>
            <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">So với kỳ trước</p>
              {stats.pct === null ? (
                <p className="text-2xl font-bold text-gray-300">—</p>
              ) : (
                <p className={`text-2xl font-bold ${stats.pct >= 0 ? "text-green-600" : "text-red-600"}`}>
                  {stats.pct >= 0 ? "+" : ""}
                  {stats.pct.toFixed(0)}%
                </p>
              )}
              <p className="text-xs text-gray-400 mt-1">
                {stats.previous.total === 0
                  ? "Chưa có dữ liệu kỳ trước"
                  : `${stats.days} ngày trước đó: ${stats.previous.total.toLocaleString("vi-VN")} lượt`}
              </p>
            </div>
            <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Trung bình / ngày</p>
              <p className="text-2xl font-bold text-gray-900">
                {Math.round(stats.current.total / stats.days).toLocaleString("vi-VN")}
              </p>
              <p className="text-xs text-gray-400 mt-1">Trong {stats.days} ngày</p>
            </div>
            <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">
                {granularity === "day" ? "Ngày" : granularity === "month" ? "Tháng" : "Năm"} cao nhất
              </p>
              <p className="text-2xl font-bold text-gray-900">{stats.peak?.label ?? "-"}</p>
              <p className="text-xs text-gray-400 mt-1">{stats.peak?.total.toLocaleString("vi-VN")} lượt</p>
            </div>
          </div>

          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={buckets} margin={{ top: 8, right: 16, left: -8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: "#6b7280" }}
                  axisLine={{ stroke: "#e5e7eb" }}
                  tickLine={false}
                  tickFormatter={(l: string) => (granularity === "day" ? l.slice(0, 5) : l)}
                  minTickGap={16}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                <Tooltip content={<TrafficTooltip />} cursor={{ fill: "#eef2ff" }} />
                <Bar dataKey="total" name="Lượt truy cập" fill="#4f46e5" radius={[4, 4, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="rounded-lg border border-gray-100 overflow-hidden">
            <div className="max-h-80 overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-left text-gray-500 text-xs uppercase tracking-wide sticky top-0">
                  <tr>
                    <th className="px-4 py-2.5 font-medium capitalize">{granularityLabel}</th>
                    <th className="px-4 py-2.5 font-medium text-right">Tổng</th>
                    <th className="px-4 py-2.5 font-medium text-right">Trang chủ</th>
                    <th className="px-4 py-2.5 font-medium text-right">Trang project</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {[...buckets].reverse().map((b) => (
                    <tr key={b.key} className="hover:bg-gray-50">
                      <td className="px-4 py-2 text-gray-700">{b.label}</td>
                      <td className="px-4 py-2 text-right font-semibold text-gray-900 tabular-nums">{b.total.toLocaleString("vi-VN")}</td>
                      <td className="px-4 py-2 text-right text-gray-500 tabular-nums">{b.home.toLocaleString("vi-VN")}</td>
                      <td className="px-4 py-2 text-right text-gray-500 tabular-nums">{b.project.toLocaleString("vi-VN")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
