import "server-only";
import { prisma } from "@/lib/prisma";
import { tmdbCatalog, tmdbConfigured, tmdbMovie } from "@/lib/tmdb";
import { isComingSoon, movieSlug } from "@/lib/movie-status";

export const catalogWhere = { tmdbId: { not: null }, catalogActive: true } as const;
const globalCatalog = globalThis as unknown as { catalogRefresh?: Promise<void> };
const syncKey="tmdb-original-titles-v1";
async function refresh() {
  if (!tmdbConfigured()) return;
  const now = new Date();
  await prisma.catalogSync.upsert({ where: { id: syncKey }, create: { id: syncKey }, update: {} });
  const claim = await prisma.catalogSync.updateMany({ where: { id: syncKey, AND: [{ OR: [{ syncedAt: null }, { syncedAt: { lt: new Date(now.getTime()-3600000) } }] }, { OR: [{ leaseUntil: null }, { leaseUntil: { lt: now } }] }] }, data: { leaseUntil: new Date(now.getTime()+300000) } });
  if (!claim.count) return;
  try {
    const movies = await tmdbCatalog();
    if (!movies.length) throw new Error("Empty TMDB catalog");
    await prisma.$transaction(async tx => {
      for (const movie of movies) {
        const { synopsis, ...summary } = movie;
        await tx.movie.upsert({ where: { tmdbId: movie.tmdbId }, update: { ...summary, ...(synopsis !== "Sinopsis belum tersedia." ? { synopsis } : {}), catalogActive: true, comingSoon: isComingSoon(movie.releaseDate,now) }, create: { ...movie, slug: movieSlug(movie.title,movie.tmdbId), tagline: "", durationMinutes: 0, ageRating: "Belum dinilai", director: "Belum tersedia", catalogActive: true, comingSoon: isComingSoon(movie.releaseDate,now) } });
      }
      await tx.movie.updateMany({ where: { OR: [{ tmdbId: null }, { tmdbId: { notIn: movies.map(movie=>movie.tmdbId) } }] }, data: { catalogActive: false, featured: false } });
      await tx.catalogSync.update({ where: { id: syncKey }, data: { syncedAt: new Date(), leaseUntil: null } });
    }, { timeout: 60000 });
  } catch {
    await prisma.catalogSync.update({ where: { id: syncKey }, data: { leaseUntil: new Date(Date.now()+60000) } });
    // Keep the last complete catalog on upstream failure; never restore dummy films.
  }
}
export async function ensureCatalog() {
  if (!globalCatalog.catalogRefresh) globalCatalog.catalogRefresh = refresh().finally(()=>{ globalCatalog.catalogRefresh=undefined; });
  await globalCatalog.catalogRefresh;
}
export async function catalogMovies() {
  await ensureCatalog();
  const movies = await prisma.movie.findMany({ where: catalogWhere, orderBy: [{ featured: "desc" }, { releaseDate: "desc" }, { title: "asc" }] });
  return movies.map(movie=>({ ...movie, comingSoon: isComingSoon(movie.releaseDate) }));
}
export async function enrichMovie(id: string, tmdbId: number, syncedAt: Date | null) {
  if (!tmdbConfigured() || (syncedAt && Date.now()-syncedAt.getTime()<86400000)) return;
  try { const data = await tmdbMovie(tmdbId); await prisma.movie.update({ where: { id }, data }); } catch { /* Cached details remain usable offline. */ }
}
