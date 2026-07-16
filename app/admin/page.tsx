import Link from "next/link";
import { prisma } from "@/lib/prisma";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminProjectsTable from "@/components/admin/AdminProjectsTable";
import { toProjectDTO } from "@/lib/toProjectDTO";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  const projects = await prisma.project.findMany({ orderBy: { createdAt: "desc" } });
  const dtos = projects.map(toProjectDTO);

  return (
    <div className="max-w-[1600px] mx-auto px-6 py-8">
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
