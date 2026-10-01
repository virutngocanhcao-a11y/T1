import type { Project } from "@prisma/client";
import { computeStatus } from "@/lib/constants";
import type { ProjectDTO } from "@/lib/types";

export function toProjectDTO(p: Project): ProjectDTO {
  return {
    id: p.id,
    name: p.name,
    organizer: p.organizer,
    members: p.members,
    category: p.category,
    promoType: p.promoType,
    status: computeStatus(p.startDate, p.endDate),
    startDate: p.startDate ? p.startDate.toISOString() : null,
    endDate: p.endDate ? p.endDate.toISOString() : null,
    timeLabel: p.timeLabel,
    address: p.address,
    region: p.region,
    country: p.country,
    note: p.note,
    images: p.images ? JSON.parse(p.images) : [],
    hidden: p.hidden,
    pending: p.pending,
    source: p.source,
  };
}
