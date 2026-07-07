"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AdminHeader() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <header className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-4">
        <Link href="/admin" className="font-bold text-lg">
          T1 Admin
        </Link>
        <Link href="/" className="text-sm text-slate-500 hover:underline">
          Xem Dashboard
        </Link>
      </div>
      <button onClick={handleLogout} className="text-sm text-slate-500 hover:text-red-500">
        Đăng xuất
      </button>
    </header>
  );
}
