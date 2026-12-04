import { adminPageUser } from "@/lib/access";
import { ensureCatalog, catalogWhere } from "@/lib/catalog";
import { isComingSoon } from "@/lib/movie-status";
import { prisma } from "@/lib/prisma";
import Link from "@/components/app-link";
import { AdminSearch } from "@/components/admin-search";
import { AdminPageHeading } from "@/components/admin-page-heading";
export const metadata = { title: "Daftar film | Gravity Admin" };
export default async function AdminFilms({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  if (!await adminPageUser("/admin/films")) return null;
  await ensureCatalog();
  const params = await searchParams;
  const query = (typeof params.q === "string" ? params.q : "").trim().slice(0,100);
  const movies = await prisma.movie.findMany({ where: { ...catalogWhere, ...(query ? { OR: [{ title: { contains: query, mode: "insensitive" } }, { genre: { contains: query, mode: "insensitive" } }] } : {}) }, orderBy: { title: "asc" }, include: { _count: { select: { showtimes: { where: { startsAt: { gt: new Date() } } } } } } });
  return <main className="page-content section-shell admin-page"><AdminPageHeading title="Daftar film." description="Pantau film yang sedang tayang, film mendatang, dan jumlah jadwal aktif."/><p className="page-description">Katalog diperbarui otomatis dari TMDB. Status mengikuti tanggal rilis dalam WIB. Atur penayangan melalui menu Jadwal tayang.</p><Link className="button button-red tmdb-catalog-link" href="/admin/showtimes">Atur jadwal tayang ↗</Link><AdminSearch action="/admin/films" query={query} placeholder="Cari judul atau genre film" count={movies.length}/><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Film</th><th>Genre</th><th>Durasi / usia</th><th>Status</th><th>Jadwal aktif</th><th>Pratinjau</th></tr></thead><tbody>{movies.map(movie=><tr key={movie.id}><td><strong>{movie.title}</strong><small>{movie.director}</small></td><td>{movie.genre}</td><td>{movie.durationMinutes ? `${movie.durationMinutes} menit` : "Detail belum dimuat"}<small>{movie.ageRating}</small></td><td><span className="admin-status">{isComingSoon(movie.releaseDate) ? "Segera tayang" : "Sedang tayang"}</span>{movie.featured && <small>Film unggulan</small>}</td><td>{movie._count.showtimes}</td><td><Link className="admin-row-link" href={`/films/${movie.slug}`}>Lihat film ↗</Link></td></tr>)}</tbody></table>{!movies.length && <p className="admin-empty">Film tidak ditemukan. Coba kata kunci lain atau reset pencarian.</p>}</div></main>;
}


