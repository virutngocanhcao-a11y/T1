import Link from "next/link";
import Image from "next/image";
import type { ProjectDTO } from "@/lib/types";
import { formatDateTag } from "@/lib/date";
import { STATUS_LABEL, STATUS_STYLE } from "@/lib/statusStyle";
import { memberBadgeClass } from "@/lib/memberColor";
import CountdownBadge from "./CountdownBadge";

const COUNTDOWN_WINDOW_DAYS = 5;
const SAME_DAY_END_WINDOW_HOURS = 5;
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

function isSameDay(a: string, b: string): boolean {
  return a.slice(0, 10) === b.slice(0, 10);
}

// Date-only inputs ("2026-10-01") are stored as UTC midnight, so shift by the
// Vietnam UTC+7 offset to get the real start/end-of-day instant in VN time.
function vnStartOfDayMs(iso: string): number {
  return new Date(iso).getTime() - VN_OFFSET_MS;
}
function vnEndOfDayMs(iso: string): number {
  return new Date(iso).getTime() + (DAY_MS - VN_OFFSET_MS);
}

export default function ProjectCard({ project }: { project: ProjectDTO }) {
  const cover = project.images[0];
  const dateTag = formatDateTag(project.startDate, project.endDate);

  const isBooth = project.category === "BOOTH";
  function withinWindow(targetMs: number | null, windowHours: number): boolean {
    if (targetMs === null) return false;
    const diffHours = (targetMs - Date.now()) / 3600000;
    return diffHours >= 0 && diffHours <= windowHours;
  }
  const sameDayStartEnd = !!(project.startDate && project.endDate && isSameDay(project.startDate, project.endDate));
  const endWindowHours = sameDayStartEnd ? SAME_DAY_END_WINDOW_HOURS : COUNTDOWN_WINDOW_DAYS * 24;
  const startTargetMs = project.startDate ? vnStartOfDayMs(project.startDate) : null;
  const endTargetMs = project.endDate ? vnEndOfDayMs(project.endDate) : null;
  const showStartCountdown = project.status === "UPCOMING" && withinWindow(startTargetMs, COUNTDOWN_WINDOW_DAYS * 24);
  const showEndCountdown = isBooth && project.status === "RUNNING" && withinWindow(endTargetMs, endWindowHours);

  return (
    <Link
      href={`/project/${project.id}`}
      className="rounded-2xl border border-brand-cyan/30 bg-white shadow-card overflow-hidden flex flex-col hover:shadow-lg hover:-translate-y-0.5 transition-transform"
    >
      <div className="relative h-40 bg-slate-100 flex items-center justify-center overflow-hidden">
        {cover ? (
          <Image
            src={cover}
            alt={project.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <span className="text-slate-400 text-sm">Chưa có ảnh</span>
        )}
        {dateTag && (
          <span className="absolute top-2 left-2 text-[11px] font-semibold px-2 py-1 rounded-full bg-black/60 text-white backdrop-blur-sm">
            {dateTag}
          </span>
        )}
        {(showStartCountdown || showEndCountdown) && (
          <div className="absolute top-2 right-2 flex flex-col items-end gap-1">
            {showStartCountdown && startTargetMs !== null && (
              <CountdownBadge targetMs={startTargetMs} label="Sắp diễn ra" tone="green" />
            )}
            {showEndCountdown && endTargetMs !== null && (
              <CountdownBadge targetMs={endTargetMs} label="Sắp kết thúc" tone="red" />
            )}
          </div>
        )}
      </div>
      <div className="p-4 flex flex-col gap-2 flex-1">
        <h3 className="font-bold text-sm leading-snug uppercase line-clamp-2">{project.name}</h3>
        {project.organizer && (
          <p className="text-xs text-slate-500">Project by: {project.organizer}</p>
        )}
        {project.address && <p className="text-xs text-slate-500 line-clamp-1">{project.address}</p>}
        {project.promoType && (
          <span className="self-start text-[11px] font-medium px-2 py-0.5 rounded-full bg-brand-blue/10 text-brand-blue">
            {project.promoType}
          </span>
        )}
        <div className="mt-auto flex items-center justify-between pt-2 gap-2">
          <span className="text-xs font-medium text-slate-600 truncate">{project.region}</span>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${memberBadgeClass(project.members)}`}>
              {project.members}
            </span>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_STYLE[project.status] ?? "bg-slate-200"}`}>
              {STATUS_LABEL[project.status] ?? project.status}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
