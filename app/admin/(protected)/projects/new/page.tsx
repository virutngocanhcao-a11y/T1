import ProjectForm from "@/components/admin/ProjectForm";

export default function NewProjectPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Thêm project mới</h1>
      <p className="text-sm text-gray-400 mt-0.5 mb-6">
        <span className="text-gray-500">Home</span> <span className="mx-1">/</span> Projects{" "}
        <span className="mx-1">/</span> Thêm mới
      </p>
      <ProjectForm />
    </div>
  );
}
