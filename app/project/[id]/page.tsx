import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { computeStatus } from "@/lib/constants";
import { STATUS_LABEL, STATUS_STYLE } from "@/lib/statusStyle";
import { memberBadgeClass } from "@/lib/memberColor";
import { getProjectCountdown } from "@/lib/countdown";
import ProjectGallery from "@/components/ProjectGallery";
import ProjectCountdownBox from "@/components/ProjectCountdownBox";
import VisitorCounter from "@/components/VisitorCounter";
import SideAds from "@/components/SideAds";

// Admin edits call revalidatePath() so content updates immediately; this is only a fallback
// refresh (status labels are recomputed client-side). Kept long to save Vercel CPU.
export const revalidate = 3600;

export default async function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await prisma.project.findUnique({ where: { id } });
  if (!p || p.hidden) notFound();

  const status = computeStatus(p.startDate, p.endDate);
  const images: string[] = p.images ? JSON.parse(p.images) : [];
  const members = p.members.split(",").map((m) => m.trim()).filter(Boolean);
  const regions = p.region.split(",").map((r) => r.trim()).filter(Boolean);
  const countdown = getProjectCountdown({
    category: p.category,
    status,
    startDate: p.startDate ? p.startDate.toISOString() : null,
    endDate: p.endDate ? p.endDate.toISOString() : null,
  });

  return (
    <SideAds>
      <div className="max-w-6xl mx-auto px-6 py-8">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-brand-blue mb-4">
          ← Quay lại
        </Link>

        <div className="grid lg:grid-cols-2 gap-8 items-start">
          <div className="rounded-2xl border border-brand-cyan/30 bg-white overflow-hidden shadow-card">
            <ProjectGallery images={images} name={p.name} />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_STYLE[status] ?? "bg-slate-200"}`}>
                {STATUS_LABEL[status] ?? status}
              </span>
              {members.map((m) => (
                <span key={m} className={`text-xs font-semibold px-2.5 py-1 rounded-full ${memberBadgeClass(m)}`}>
                  {m}
                </span>
              ))}
            </div>

            <h1 className="text-2xl font-bold uppercase leading-snug mb-5">{p.name}</h1>

            {countdown && (
              <div className="mb-5">
                <ProjectCountdownBox targetMs={countdown.targetMs} label={countdown.label} tone={countdown.tone} />
              </div>
            )}

            <div className="rounded-xl border border-slate-200 divide-y divide-slate-100 mb-5">
              {p.organizer && (
                <div className="flex px-4 py-3 text-sm">
                  <span className="w-28 shrink-0 text-slate-400">Project by</span>
                  <span className="text-slate-700">{p.organizer}</span>
                </div>
              )}
              {p.timeLabel && (
                <div className="flex px-4 py-3 text-sm">
                  <span className="w-28 shrink-0 text-slate-400">Thời gian</span>
                  <span className="text-slate-700">{p.timeLabel}</span>
                </div>
              )}
              <div className="flex px-4 py-3 text-sm">
                <span className="w-28 shrink-0 text-slate-400">Khu vực</span>
                <span className="text-slate-700">{p.region}</span>
              </div>
              {p.address && (
                <div className="flex px-4 py-3 text-sm">
                  <span className="w-28 shrink-0 text-slate-400">Địa chỉ</span>
                  <span className="text-slate-700 whitespace-pre-line">{p.address}</span>
                </div>
              )}
            </div>

            <div className="mb-5">
              <p className="text-sm font-semibold text-slate-800 mb-2">Phân loại</p>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs font-medium px-3 py-1.5 rounded-full bg-brand-blue/10 text-brand-blue">
                  {p.category}
                  {p.promoType ? ` · ${p.promoType}` : ""}
                </span>
                {regions.map((r) => (
                  <span key={r} className="text-xs font-medium px-3 py-1.5 rounded-full bg-slate-100 text-slate-600">
                    {r}
                  </span>
                ))}
              </div>
            </div>

            {p.note && (
              <div>
                <p className="text-sm font-semibold text-slate-800 mb-2">Nội dung</p>
                <p className="text-sm text-slate-600 whitespace-pre-line">{p.note}</p>
              </div>
            )}
          </div>
        </div>

        <VisitorCounter />
      </div>
    </SideAds>
  );
}
