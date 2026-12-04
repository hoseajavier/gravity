import Link from "@/components/app-link";
import { adminPageUser } from "@/lib/access";
import { adminSummary } from "@/lib/admin";
import { adminMenu } from "@/lib/admin-menu";
import { showDate, showTime } from "@/lib/format";
import { Icon } from "@/components/icon";
export const metadata = { title: "Dashboard admin | Gravity Cinema" };
export default async function AdminPage() {
  const user = await adminPageUser("/admin");
  if (!user) return null;
  const summary = await adminSummary();
  const stats = [
    { label: "Pemesanan", value: summary.bookings, href: "/admin/bookings", icon: "ticket" as const, detail: "Seluruh pemesanan tersimpan" },
    { label: "Film", value: summary.movies, href: "/admin/films", icon: "spark" as const, detail: "Sedang dan segera tayang" },
    { label: "Bioskop", value: summary.cinemas, href: "/admin/cinemas", icon: "pin" as const, detail: "Lokasi dalam jaringan Gravity" },
    { label: "Pengguna", value: summary.users, href: "/admin/users", icon: "search" as const, detail: "Akun yang sudah terdaftar" },
  ];
  return <main className="page-content section-shell admin-page admin-dashboard-page"><div className="admin-welcome"><div><p className="eyebrow">SELAMAT DATANG, {user.name?.split(" ")[0].toUpperCase() ?? "ADMIN"}</p><h1>Dashboard admin.</h1><p className="page-description">Semua aktivitas bioskop, lebih mudah dipantau dari satu tempat.</p></div><div className="admin-welcome-access"><span><Icon name="check" size={15}/>Akses terverifikasi</span><strong>{user.role === "SUPER_ADMIN" ? "Super admin" : "Administrator"}</strong><small>Lihat dan cari data operasional</small></div></div>
    <div className="admin-stats">{stats.map(stat=><Link href={stat.href} key={stat.label} className="admin-stat-link"><span><Icon name={stat.icon} size={18}/>{stat.label}<span aria-hidden="true">↗</span></span><strong>{stat.value}</strong><small>{stat.detail}</small></Link>)}</div>
    <section className="admin-task-section"><div className="admin-section-heading"><div><h2>Apa yang ingin kamu periksa?</h2><p>Pilih tugas untuk langsung menuju data yang dibutuhkan.</p></div></div><div className="admin-task-grid">{adminMenu.filter(item=>item.href !== "/admin").map(item=><Link key={item.href} href={item.href} className="admin-task-card"><span className="admin-task-icon"><Icon name={item.icon} size={22}/></span><div><h3>{item.label}</h3><p>{item.description}</p></div><Icon name="chevron" size={17}/></Link>)}</div></section>
    <div className="admin-overview-grid"><section className="admin-overview-panel"><div className="admin-section-heading"><div><h2>Pemesanan terbaru</h2><p>Aktivitas pemesanan yang terakhir masuk.</p></div><Link className="text-link" href="/admin/bookings">Lihat semua<Icon name="arrow" size={15}/></Link></div>{summary.latest.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Pemesan / kode</th><th>Film</th><th>Jadwal / kursi</th></tr></thead><tbody>{summary.latest.slice(0,6).map(booking=><tr key={booking.id}><td>{booking.customerName}<small>{booking.code}</small></td><td>{booking.showtime.movie.title}<small>{booking.showtime.auditorium.cinema.name}</small></td><td>{showDate(booking.showtime.startsAt)} · {showTime(booking.showtime.startsAt)}<small>{booking.seats.map(item=>item.seat).join(", ")}</small></td></tr>)}</tbody></table></div> : <div className="admin-friendly-empty"><span><Icon name="ticket" size={28}/></span><h3>Belum ada pemesanan.</h3><p>Pesanan pelanggan akan tampil di sini setelah mereka mengonfirmasi tiket.</p><Link href="/admin/bookings" className="text-link">Buka daftar pemesanan<Icon name="arrow" size={16}/></Link></div>}</section>
    <section className="admin-overview-panel"><div className="admin-section-heading"><div><h2>Jadwal terdekat</h2><p>Pertunjukan berikutnya di Gravity.</p></div></div><div className="admin-next-shows">{summary.nextShows.map(show=><Link href="/admin/showtimes" key={show.id}><span className="admin-show-time">{showTime(show.startsAt)}<small>{showDate(show.startsAt)}</small></span><span><strong>{show.movie.title}</strong><small>{show.auditorium.cinema.name}<br/>{show.auditorium.name}</small></span><Icon name="chevron" size={15}/></Link>)}</div>{!summary.nextShows.length && <p className="admin-empty">Belum ada jadwal mendatang.</p>}<Link className="text-link admin-all-shows" href="/admin/showtimes">Semua jadwal<Icon name="arrow" size={16}/></Link></section></div>
  </main>;
}
