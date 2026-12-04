import { adminPageUser } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { showDate } from "@/lib/format";
import { AdminSearch } from "@/components/admin-search";
import { AdminPageHeading } from "@/components/admin-page-heading";
export const metadata = { title: "Pengguna | Gravity Admin" };
export default async function AdminUsers({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  if (!await adminPageUser("/admin/users")) return null;
  const params = await searchParams;
  const query = (typeof params.q === "string" ? params.q : "").trim().slice(0,100);
  const users = await prisma.user.findMany({ where: query ? { OR: [{ name: { contains: query, mode: "insensitive" } }, { email: { contains: query, mode: "insensitive" } }] } : {}, orderBy: { createdAt: "desc" }, take: 100, select: { id: true, name: true, email: true, role: true, createdAt: true, _count: { select: { bookings: true } } } });
  return <main className="page-content section-shell admin-page"><AdminPageHeading title="Pengguna." description="100 akun terbaru dan ringkasan pemesanannya. Perubahan role tetap dilakukan langsung melalui database."/><AdminSearch action="/admin/users" query={query} placeholder="Cari nama atau email pengguna" count={users.length}/><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Nama</th><th>Email Google</th><th>Role</th><th>Bergabung</th><th>Pemesanan</th></tr></thead><tbody>{users.map(user=><tr key={user.id}><td>{user.name ?? "Belum diisi"}</td><td>{user.email}</td><td><span className="admin-status">{user.role}</span></td><td>{showDate(user.createdAt, { year: "numeric" })}</td><td>{user._count.bookings}</td></tr>)}</tbody></table>{!users.length && <p className="admin-empty">Pengguna tidak ditemukan. Coba kata kunci lain atau reset pencarian.</p>}</div><p className="admin-role-note">Tidak ada tombol untuk menaikkan role akun. Gunakan DBeaver atau akses database pengelola untuk perubahan kewenangan.</p></main>;
}


