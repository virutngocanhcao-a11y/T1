import Link from "next/link";
import { prisma } from "@/lib/prisma";
import AdminProjectsTable from "@/components/admin/AdminProjectsTable";
import { PlusCircleIcon } from "@/components/admin/icons";
import { toProjectDTO } from "@/lib/toProjectDTO";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  const projects = await prisma.project.findMany({ orderBy: { createdAt: "desc" } });
  const dtos = projects.map(toProjectDTO);

  return (
    <div className="max-w-[1600px] mx-auto">
      <div className="flex items-center justify-between mb-1">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quản lý Project</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            <span className="text-gray-500">Home</span> <span className="mx-1">/</span> Projects
          </p>
        </div>
        <Link
          href="/admin/projects/new"
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 text-white text-sm font-medium px-4 py-2.5 hover:bg-indigo-700 transition-colors"
        >
          <PlusCircleIcon className="w-4 h-4" />
          Thêm project
        </Link>
      </div>

      <div className="mt-6">
        <AdminProjectsTable projects={dtos} />
      </div>
    </div>
  );
}
