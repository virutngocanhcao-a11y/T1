import { prisma } from "@/lib/prisma";
import AnalyticsDashboard from "@/components/admin/AnalyticsDashboard";
import { toProjectDTO } from "@/lib/toProjectDTO";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const projects = await prisma.project.findMany({
    where: { pending: false },
    orderBy: { startDate: "asc" },
  });
  const dtos = projects.map(toProjectDTO);

  return (
    <div className="max-w-[1600px] mx-auto">
      <div className="mb-1">
        <h1 className="text-2xl font-bold text-gray-900">Thống kê</h1>
        <p className="text-sm text-gray-400 mt-0.5">
          <span className="text-gray-500">Home</span> <span className="mx-1">/</span> Analytics
        </p>
      </div>

      <div className="mt-6">
        <AnalyticsDashboard projects={dtos} />
      </div>
    </div>
  );
}
