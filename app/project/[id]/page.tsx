import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { computeStatus } from "@/lib/constants";

export const dynamic = "force-dynamic";

const STATUS_STYLE: Record<string, string> = {
  RUNNING: "bg-brand-cyan text-white",
  UPCOMING: "bg-amber-400 text-white",
  END: "bg-slate-300 text-slate-700",
};

const STATUS_LABEL: Record<string, string> = {
  RUNNING: "Running",
  UPCOMING: "Upcoming",
  END: "End",
};

export default async function ProjectDetailPage({ params }: { params: { id: string } }) {
  const p = await prisma.project.findUnique({ where: { id: params.id } });
  if (!p) notFound();

  const status = computeStatus(p.startDate, p.endDate);
  const images: string[] = p.images ? JSON.parse(p.images) : [];
  const members = p.members
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <Link href="/" className="text-sm text-slate-500 hover:text-brand-blue">
        ← Quay lại Dashboard
      </Link>

      <div className="mt-4 rounded-2xl border border-brand-cyan/30 bg-white overflow-hidden shadow-card">
        {images.length > 0 ? (
          <div className="h-72 bg-slate-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={images[0]} alt={p.name} className="w-full h-full object-cover" />
          </div>
        ) : (
          <div className="h-40 bg-slate-100 flex items-center justify-center text-slate-400 text-sm">Chưa có ảnh</div>
        )}

        <div className="p-6">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-brand-blue/10 text-brand-blue">
              {p.category}
              {p.promoType ? ` · ${p.promoType}` : ""}
            </span>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_STYLE[status] ?? "bg-slate-200"}`}>
              {STATUS_LABEL[status] ?? status}
            </span>
          </div>

          <h1 className="text-2xl font-bold uppercase leading-snug">{p.name}</h1>

          <div className="mt-4 grid sm:grid-cols-2 gap-4 text-sm text-slate-600">
            {p.organizer && (
              <div>
                <span className="font-semibold text-slate-800">Organizer: </span>
                {p.organizer}
              </div>
            )}
            {members.length > 0 && (
              <div>
                <span className="font-semibold text-slate-800">Member: </span>
                {members.join(", ")}
              </div>
            )}
            {p.timeLabel && (
              <div>
                <span className="font-semibold text-slate-800">Thời gian: </span>
                {p.timeLabel}
              </div>
            )}
            <div>
              <span className="font-semibold text-slate-800">Khu vực: </span>
              {p.region || p.country}
            </div>
            {p.address && (
              <div className="sm:col-span-2 whitespace-pre-line">
                <span className="font-semibold text-slate-800">Địa chỉ: </span>
                {p.address}
              </div>
            )}
          </div>

          {p.note && (
            <div className="mt-6">
              <h2 className="font-semibold text-slate-800 mb-2">Nội dung</h2>
              <p className="text-sm text-slate-600 whitespace-pre-line">{p.note}</p>
            </div>
          )}

          {images.length > 0 && (
            <div className="mt-6">
              <h2 className="font-semibold text-slate-800 mb-2">Hình ảnh</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {images.map((url) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={url} src={url} alt="" className="w-full h-32 object-cover rounded-lg border border-slate-200" />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
