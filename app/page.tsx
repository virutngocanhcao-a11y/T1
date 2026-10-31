import { prisma } from "@/lib/prisma";
import DashboardClient from "@/components/DashboardClient";
import SideAds from "@/components/SideAds";
import { toProjectDTO } from "@/lib/toProjectDTO";

// Admin edits call revalidatePath() so content updates immediately; this is only a fallback
// refresh (status labels are recomputed client-side). Kept long to save Vercel CPU.
export const revalidate = 3600;

export default async function HomePage() {
  const projects = await prisma.project.findMany({ where: { hidden: false }, orderBy: { startDate: "desc" } });
  return (
    <SideAds>
      <DashboardClient projects={projects.map(toProjectDTO)} />
    </SideAds>
  );
}
