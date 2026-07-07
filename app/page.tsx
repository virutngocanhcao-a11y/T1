import { prisma } from "@/lib/prisma";
import DashboardClient from "@/components/DashboardClient";
import type { ProjectDTO } from "@/lib/types";
import { computeStatus } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const projects = await prisma.project.findMany({ orderBy: { startDate: "desc" } });
  const dtos: ProjectDTO[] = projects.map((p) => ({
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
  }));

  return <DashboardClient projects={dtos} />;
}
