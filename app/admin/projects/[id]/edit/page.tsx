import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import AdminHeader from "@/components/admin/AdminHeader";
import ProjectForm from "@/components/admin/ProjectForm";

function toDateInputValue(date: Date | null) {
  if (!date) return "";
  return date.toISOString().slice(0, 10);
}

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await prisma.project.findUnique({ where: { id } });
  if (!p) notFound();

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <AdminHeader />
      <h1 className="text-2xl font-bold mb-4">Sửa project</h1>
      <ProjectForm
        projectId={p.id}
        initial={{
          id: p.id,
          name: p.name,
          organizer: p.organizer,
          members: p.members,
          category: p.category,
          promoType: p.promoType,
          status: p.status,
          startDate: p.startDate ? p.startDate.toISOString() : null,
          endDate: p.endDate ? p.endDate.toISOString() : null,
          timeLabel: p.timeLabel,
          address: p.address,
          region: p.region,
          country: p.country,
          note: p.note,
          images: p.images ? JSON.parse(p.images) : [],
          startDateValue: toDateInputValue(p.startDate),
          endDateValue: toDateInputValue(p.endDate),
        }}
      />
    </div>
  );
}
