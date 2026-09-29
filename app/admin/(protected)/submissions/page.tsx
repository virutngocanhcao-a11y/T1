import { prisma } from "@/lib/prisma";
import PendingSubmissionsList from "@/components/admin/PendingSubmissionsList";
import { toProjectDTO } from "@/lib/toProjectDTO";

export const dynamic = "force-dynamic";

export default async function SubmissionsPage() {
  const projects = await prisma.project.findMany({
    where: { pending: true },
    orderBy: { createdAt: "desc" },
  });
  const dtos = projects.map(toProjectDTO);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-1">
        <h1 className="text-2xl font-bold text-gray-900">Đề xuất chờ duyệt</h1>
        <p className="text-sm text-gray-400 mt-0.5">
          <span className="text-gray-500">Home</span> <span className="mx-1">/</span> Submissions
        </p>
      </div>

      <div className="mt-6">
        <PendingSubmissionsList projects={dtos} />
      </div>
    </div>
  );
}
