import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProjectForm from "@/components/admin/ProjectForm";
import { toProjectDTO } from "@/lib/toProjectDTO";

function toDateInputValue(date: Date | null) {
  if (!date) return "";
  return date.toISOString().slice(0, 10);
}

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await prisma.project.findUnique({ where: { id } });
  if (!p) notFound();

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Sửa project</h1>
      <p className="text-sm text-gray-400 mt-0.5 mb-6">
        <span className="text-gray-500">Home</span> <span className="mx-1">/</span> Projects{" "}
        <span className="mx-1">/</span> Sửa
      </p>
      <ProjectForm
        projectId={p.id}
        initial={{
          ...toProjectDTO(p),
          startDateValue: toDateInputValue(p.startDate),
          endDateValue: toDateInputValue(p.endDate),
        }}
      />
    </div>
  );
}
