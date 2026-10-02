import { prisma } from "@/lib/prisma";
import DashboardClient from "@/components/DashboardClient";
import SideAds from "@/components/SideAds";
import { toProjectDTO } from "@/lib/toProjectDTO";

export const revalidate = 60;

export default async function HomePage() {
  const projects = await prisma.project.findMany({ where: { hidden: false }, orderBy: { startDate: "desc" } });
  return (
    <SideAds>
      <DashboardClient projects={projects.map(toProjectDTO)} />
    </SideAds>
  );
}
