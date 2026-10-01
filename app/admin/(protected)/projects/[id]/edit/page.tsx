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
      {p.pending && (
        <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Đây là đề xuất từ cộng đồng đang chờ duyệt. Kiểm tra và chỉnh lại thông tin, sau đó bấm{" "}
          <b>Lưu project</b> để duyệt — project sẽ tự động hiển thị công khai và chuyển vào mục quản lý.
        </div>
      )}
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
