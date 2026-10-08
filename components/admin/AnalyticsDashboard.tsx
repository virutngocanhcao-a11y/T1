"use client";

import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LabelList,
  Cell,
} from "recharts";
import type { ValueType } from "recharts/types/component/DefaultTooltipContent";
import type { ProjectDTO } from "@/lib/types";
import { CATEGORIES, MEMBERS } from "@/lib/constants";
import { hasTag } from "@/lib/filterProjects";
import { MEMBER_CHART_COLORS } from "@/lib/memberColor";
import TrafficReport, { type TrafficDay } from "./TrafficReport";

type Preset = "7d" | "30d" | "90d" | "year" | "all" | "custom";

const PRESETS: { key: Preset; label: string }[] = [
  { key: "7d", label: "7 ngày qua" },
  { key: "30d", label: "30 ngày qua" },
  { key: "90d", label: "3 tháng qua" },
  { key: "year", label: "Năm nay" },
  { key: "all", label: "Tất cả" },
];

const DAY_MS = 86400000;

function presetRange(preset: Preset): { from: Date | null; to: Date | null } {
  const now = new Date();
  if (preset === "7d") return { from: new Date(now.getTime() - 7 * DAY_MS), to: now };
  if (preset === "30d") return { from: new Date(now.getTime() - 30 * DAY_MS), to: now };
  if (preset === "90d") return { from: new Date(now.getTime() - 90 * DAY_MS), to: now };
  if (preset === "year") return { from: new Date(Date.UTC(now.getUTCFullYear(), 0, 1)), to: now };
  return { from: null, to: null };
}

function inRange(dateIso: string | null, from: Date | null, to: Date | null): boolean {
  if (!dateIso) return false;
  const t = new Date(dateIso).getTime();
  if (from && t < from.getTime()) return false;
  if (to && t > to.getTime()) return false;
  return true;
}

export default function AnalyticsDashboard({ projects, traffic }: { projects: ProjectDTO[]; traffic: TrafficDay[] }) {
  const [preset, setPreset] = useState<Preset>("all");
  const [category, setCategory] = useState<string | null>(null);
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");

  const { from, to } = useMemo(() => {
    if (preset === "custom") {
      return {
        from: customFrom ? new Date(customFrom) : null,
        to: customTo ? new Date(customTo + "T23:59:59") : null,
      };
    }
    return presetRange(preset);
  }, [preset, customFrom, customTo]);

  const withDates = useMemo(
    () => projects.filter((p) => p.startDate && (!category || p.category === category)),
    [projects, category]
  );

  const filtered = useMemo(() => withDates.filter((p) => inRange(p.startDate, from, to)), [withDates, from, to]);

  // Growth vs. the immediately preceding period of equal length — only meaningful for a bounded range.
  const growth = useMemo(() => {
    if (!from || !to) return null;
    const spanMs = to.getTime() - from.getTime();
    const prevTo = new Date(from.getTime() - 1);
    const prevFrom = new Date(prevTo.getTime() - spanMs);
    const previousCount = withDates.filter((p) => inRange(p.startDate, prevFrom, prevTo)).length;
    const currentCount = filtered.length;
    if (previousCount === 0) {
      return { previousCount, currentCount, pct: currentCount > 0 ? null : 0 };
    }
    return { previousCount, currentCount, pct: ((currentCount - previousCount) / previousCount) * 100 };
  }, [from, to, withDates, filtered]);

  const memberStats = useMemo(
    () => MEMBERS.map((m) => ({ member: m, count: filtered.filter((p) => hasTag(p.members, m)).length })),
    [filtered]
  );
  const topMember = useMemo(() => memberStats.slice().sort((a, b) => b.count - a.count)[0], [memberStats]);

  const trend = useMemo(() => buildTrend(filtered, from, to), [filtered, from, to]);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5 flex flex-wrap items-center gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.key}
            onClick={() => setPreset(p.key)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              preset === p.key ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {p.label}
          </button>
        ))}
        <div className="flex items-center gap-2 ml-1">
          <input
            type="date"
            value={customFrom}
            onChange={(e) => {
              setCustomFrom(e.target.value);
              setPreset("custom");
            }}
            className="rounded-lg border border-gray-200 px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
          <span className="text-gray-400 text-sm">-</span>
          <input
            type="date"
            value={customTo}
            onChange={(e) => {
              setCustomTo(e.target.value);
              setPreset("custom");
            }}
            className="rounded-lg border border-gray-200 px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <h2 className="text-lg font-semibold text-gray-900">Thống kê project</h2>
        <div className="flex flex-wrap gap-1">
          {[null, ...CATEGORIES].map((c) => (
            <button
              key={c ?? "all"}
              onClick={() => setCategory(c)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                category === c ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {c ?? "Tất cả loại"}
            </button>
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5">
            Tổng project{category ? ` ${category}` : ""}
          </p>
          <p className="text-3xl font-bold text-gray-900">{filtered.length}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5">So với kỳ trước</p>
          {growth ? (
            growth.pct === null ? (
              <p className="text-3xl font-bold text-green-600">Mới</p>
            ) : (
              <p className={`text-3xl font-bold ${growth.pct >= 0 ? "text-green-600" : "text-red-600"}`}>
                {growth.pct >= 0 ? "+" : ""}
                {growth.pct.toFixed(0)}%
              </p>
            )
          ) : (
            <p className="text-3xl font-bold text-gray-300">—</p>
          )}
          <p className="text-xs text-gray-400 mt-1">
            {growth ? `Kỳ trước: ${growth.previousCount} project` : "Chọn khoảng thời gian cụ thể để so sánh"}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5">Thành viên nổi bật</p>
          <p className="text-3xl font-bold text-gray-900">{topMember && topMember.count > 0 ? topMember.member : "-"}</p>
          <p className="text-xs text-gray-400 mt-1">{topMember?.count ?? 0} project</p>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="font-semibold text-gray-900 mb-4">Project theo thời gian</h2>
        {trend.length === 0 ? (
          <p className="text-sm text-gray-400 py-10 text-center">Không có dữ liệu trong khoảng đã chọn.</p>
        ) : (
          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <LineChart data={trend} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, borderColor: "#e5e7eb", fontSize: 13 }}
                  labelStyle={{ color: "#111827", fontWeight: 600 }}
                  formatter={(value: ValueType | undefined) => [`${value} project`, "Số lượng"]}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  name="Project"
                  stroke="#4f46e5"
                  strokeWidth={2}
                  dot={{ r: 3, fill: "#4f46e5" }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="font-semibold text-gray-900 mb-4">Project theo thành viên</h2>
        <div style={{ width: "100%", height: 280 }}>
          <ResponsiveContainer>
            <BarChart data={memberStats} margin={{ top: 16, right: 16, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis dataKey="member" tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 8, borderColor: "#e5e7eb", fontSize: 13 }}
                labelStyle={{ color: "#111827", fontWeight: 600 }}
                formatter={(value: ValueType | undefined) => [`${value} project`, "Số lượng"]}
              />
              <Bar dataKey="count" name="Project" radius={[4, 4, 0, 0]} maxBarSize={56}>
                <LabelList dataKey="count" position="top" style={{ fill: "#374151", fontSize: 12, fontWeight: 600 }} />
                {memberStats.map((m) => (
                  <Cell key={m.member} fill={MEMBER_CHART_COLORS[m.member] ?? "#94a3b8"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {memberStats.map((m) => (
            <div key={m.member} className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2 text-center">
              <p className="text-xs text-gray-400">{m.member}</p>
              <p className="text-sm font-semibold text-gray-800">{m.count}</p>
            </div>
          ))}
        </div>
      </div>

      <TrafficReport daily={traffic} from={from} to={to} />
    </div>
  );
}

function buildTrend(projects: ProjectDTO[], from: Date | null, to: Date | null): { label: string; count: number }[] {
  if (projects.length === 0) return [];

  const times = projects.map((p) => new Date(p.startDate as string).getTime());
  const rangeStart = from ? from.getTime() : Math.min(...times);
  const rangeEnd = to ? to.getTime() : Math.max(...times);
  const spanDays = Math.max(1, (rangeEnd - rangeStart) / DAY_MS);

  let bucketDays: number;
  let labelFmt: (d: Date) => string;
  if (spanDays <= 45) {
    bucketDays = 1;
    labelFmt = (d) => `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  } else if (spanDays <= 366) {
    bucketDays = 7;
    labelFmt = (d) => `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  } else {
    bucketDays = 30;
    labelFmt = (d) => `${String(d.getUTCMonth() + 1).padStart(2, "0")}/${d.getUTCFullYear()}`;
  }

  const bucketMs = bucketDays * DAY_MS;
  const buckets: { start: number; count: number }[] = [];
  for (let t = rangeStart; t <= rangeEnd; t += bucketMs) {
    buckets.push({ start: t, count: 0 });
  }
  if (buckets.length === 0) buckets.push({ start: rangeStart, count: 0 });

  for (const t of times) {
    if (t < rangeStart || t > rangeEnd) continue;
    let idx = Math.floor((t - rangeStart) / bucketMs);
    if (idx >= buckets.length) idx = buckets.length - 1;
    buckets[idx].count += 1;
  }

  return buckets.map((b) => ({ label: labelFmt(new Date(b.start)), count: b.count }));
}
