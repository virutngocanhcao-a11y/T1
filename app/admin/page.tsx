import Link from "next/link";
import { prisma } from "@/lib/prisma";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminProjectsTable from "@/components/admin/AdminProjectsTable";
import type { ProjectDTO } from "@/lib/types";
import { computeStatus } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  const projects = await prisma.project.findMany({ orderBy: { createdAt: "desc" } });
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

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <AdminHeader />
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Quản lý Project ({dtos.length})</h1>
        <Link
          href="/admin/projects/new"
          className="rounded-full bg-brand-blue text-white text-sm font-medium px-5 py-2"
        >
          + Thêm project
        </Link>
      </div>
      <AdminProjectsTable projects={dtos} />
    </div>
  );
}
