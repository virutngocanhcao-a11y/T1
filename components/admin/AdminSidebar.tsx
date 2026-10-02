"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GridIcon, LogoutIcon, PlusCircleIcon, ExternalLinkIcon, InboxIcon, ChartBarIcon, ArchiveIcon, MegaphoneIcon } from "./icons";

function NavItem({
  href,
  icon,
  label,
  active,
  badge,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  active: boolean;
  badge?: number;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
        active ? "bg-indigo-50 text-indigo-600" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
      }`}
    >
      <span className={active ? "text-indigo-600" : "text-gray-400"}>{icon}</span>
      <span className="flex-1">{label}</span>
      {!!badge && (
        <span className="text-xs font-semibold rounded-full bg-red-500 text-white px-1.5 py-0.5 min-w-[18px] text-center">
          {badge}
        </span>
      )}
    </Link>
  );
}

export default function AdminSidebar({ pendingCount = 0 }: { pendingCount?: number }) {
  const pathname = usePathname();

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/admin/login";
  }

  return (
    <aside className="hidden lg:flex flex-col w-64 shrink-0 h-screen sticky top-0 border-r border-gray-200 bg-white">
      <div className="flex items-center gap-2.5 px-6 h-16 border-b border-gray-200">
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">
          T1
        </div>
        <span className="font-semibold text-gray-900">T1 Admin</span>
      </div>

      <nav className="flex-1 px-4 py-5 space-y-1">
        <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Menu</p>
        <NavItem href="/admin" icon={<GridIcon />} label="Quản lý Project" active={pathname === "/admin"} />
        <NavItem
          href="/admin/analytics"
          icon={<ChartBarIcon />}
          label="Thống kê"
          active={pathname === "/admin/analytics"}
        />
        <NavItem
          href="/admin/projects/new"
          icon={<PlusCircleIcon />}
          label="Thêm Project"
          active={pathname === "/admin/projects/new"}
        />
        <NavItem
          href="/admin/submissions"
          icon={<InboxIcon />}
          label="Đề xuất chờ duyệt"
          active={pathname === "/admin/submissions"}
          badge={pendingCount}
        />
        <NavItem
          href="/admin/archive"
          icon={<ArchiveIcon />}
          label="Dọn project cũ"
          active={pathname === "/admin/archive"}
        />
        <NavItem
          href="/admin/ads"
          icon={<MegaphoneIcon />}
          label="Quản lý quảng cáo"
          active={pathname === "/admin/ads"}
        />
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors"
        >
          <span className="text-gray-400">
            <ExternalLinkIcon />
          </span>
          Xem Dashboard
        </a>
      </nav>

      <div className="p-4 border-t border-gray-200">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <LogoutIcon />
          Đăng xuất
        </button>
      </div>
    </aside>
  );
}
