import { adminPageUser } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { rupiah, showDate, showTime } from "@/lib/format";
import { AdminSearch } from "@/components/admin-search";
import { AdminPageHeading } from "@/components/admin-page-heading";
export const metadata = { title: "Pemesanan | Gravity Admin" };
export default async function AdminBookings({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  if (!await adminPageUser("/admin/bookings")) return null;
  const params = await searchParams;
  const query = (typeof params.q === "string" ? params.q : "").trim().slice(0,100);
  const bookings = await prisma.booking.findMany({ where: query ? { OR: [{ code: { contains: query, mode: "insensitive" } }, { customerName: { contains: query, mode: "insensitive" } }, { customerEmail: { contains: query, mode: "insensitive" } }] } : {}, orderBy: { createdAt: "desc" }, take: 100, include: { seats: true, showtime: { include: { movie: true, auditorium: { include: { cinema: true } } } } } });
  return <main className="page-content section-shell admin-page"><AdminPageHeading title="Pemesanan." description="100 pemesanan terbaru beserta identitas akun, jadwal, kursi, dan total pemesanan."/><AdminSearch action="/admin/bookings" query={query} placeholder="Cari kode, nama, atau email pemesan" count={bookings.length}/><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Kode / pemesan</th><th>Film / bioskop</th><th>Jadwal</th><th>Kursi</th><th>Total</th></tr></thead><tbody>{bookings.map(booking=><tr key={booking.id}><td><strong>{booking.code}</strong><small>{booking.customerName}</small><small>{booking.customerEmail ?? "Email tidak tersedia"}</small></td><td>{booking.showtime.movie.title}<small>{booking.showtime.auditorium.cinema.name} · {booking.showtime.auditorium.name}</small></td><td>{showDate(booking.showtime.startsAt)}<small>{showTime(booking.showtime.startsAt)} WIB</small></td><td>{booking.seats.map(item=>item.seat).join(", ")}</td><td>{rupiah(booking.total)}</td></tr>)}</tbody></table>{!bookings.length && <p className="admin-empty">{query ? "Tidak ada pemesanan yang cocok. Coba kata kunci lain." : "Belum ada pemesanan."}</p>}</div></main>;
}


