import ArchiveOldProjects from "@/components/admin/ArchiveOldProjects";

export const dynamic = "force-dynamic";

export default function ArchivePage() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-1">
        <h1 className="text-2xl font-bold text-gray-900">Dọn project cũ</h1>
        <p className="text-sm text-gray-400 mt-0.5">
          <span className="text-gray-500">Home</span> <span className="mx-1">/</span> Archive
        </p>
      </div>

      <div className="mt-6">
        <ArchiveOldProjects />
      </div>
    </div>
  );
}
