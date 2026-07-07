import AdminHeader from "@/components/admin/AdminHeader";
import ProjectForm from "@/components/admin/ProjectForm";

export default function NewProjectPage() {
  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <AdminHeader />
      <h1 className="text-2xl font-bold mb-4">Thêm project mới</h1>
      <ProjectForm />
    </div>
  );
}
