import Link from "@/components/app-link";
import { requireUser, isAdmin } from "@/lib/access";
import { AdminContext } from "@/components/admin-context";
import { ADMIN_ENABLED } from "@/lib/features";
import { notFound } from "next/navigation";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!ADMIN_ENABLED) notFound();
  const user = await requireUser("/admin");
  if (!isAdmin(user.role)) return <main className="page-content section-shell empty-state"><p className="eyebrow">AKSES TERBATAS</p><h1>Halaman khusus admin.</h1><p>Akunmu tidak memiliki akses ke dashboard ini.</p><Link className="button button-red" href="/profile">Kembali ke profil</Link></main>;
  return <div className="admin-shell admin-top-layout"><div className="admin-workspace"><AdminContext role={user.role}/>{children}</div></div>;
}
