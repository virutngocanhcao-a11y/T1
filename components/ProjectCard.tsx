import Link from "next/link";
import Image from "next/image";
import type { ProjectDTO } from "@/lib/types";
import { formatDateTag } from "@/lib/date";
import { STATUS_LABEL, STATUS_STYLE } from "@/lib/statusStyle";
import { memberBadgeClass } from "@/lib/memberColor";
import { getProjectCountdown } from "@/lib/countdown";
import CountdownBadge from "./CountdownBadge";

export default function ProjectCard({ project }: { project: ProjectDTO }) {
  const cover = project.images[0];
  const dateTag = formatDateTag(project.startDate, project.endDate);
  const countdown = getProjectCountdown(project);

  return (
    <Link
      href={`/project/${project.id}`}
      // Viewport prefetch would request every visible project page on each home visit.
      prefetch={false}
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
        {countdown && (
          <div className="absolute top-2 right-2">
            <CountdownBadge targetMs={countdown.targetMs} label={countdown.label} tone={countdown.tone} />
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
