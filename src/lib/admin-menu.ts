export const adminMenu = [
  { href: "/admin", label: "Dashboard", description: "Ringkasan aktivitas dan pintasan pekerjaan.", icon: "screen" },
  { href: "/admin/films", label: "Daftar film", description: "Lihat katalog TMDB dan status rilis otomatis.", icon: "spark" },
  { href: "/admin/showtimes", label: "Jadwal tayang", description: "Atur jam tayang, studio, dan harga tiket.", icon: "clock" },
  { href: "/admin/cinemas", label: "Bioskop & studio", description: "Kelola bioskop Jakarta dan kapasitas studio.", icon: "pin" },
  { href: "/admin/bookings", label: "Pemesanan", description: "Temukan pesanan berdasarkan kode atau pemesan.", icon: "ticket" },
  { href: "/admin/users", label: "Pengguna", description: "Cari akun dan lihat ringkasan pemesanannya.", icon: "search" },
] as const;
