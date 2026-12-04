import { WatchlistButton } from "@/components/watchlist-button";
﻿import Image from "next/image";
import { auth } from "@/auth";
import Link from "@/components/app-link";
import { notFound } from "next/navigation";
import { releaseDateText } from "@/lib/format";
import { ensureAutomaticShowtimes } from "@/lib/automatic-showtimes";
import { enrichMovie } from "@/lib/catalog";
import { isComingSoon } from "@/lib/movie-status";
import { prisma } from "@/lib/prisma";
import { BookingFlow } from "@/components/booking-flow";
import { MovieExtras } from "@/components/movie-extras";
import { Icon } from "@/components/icon";

export const dynamic = "force-dynamic";

export default async function FilmPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const session = await auth();
  const initial = await prisma.movie.findUnique({ where: { slug } });
  if (!initial?.tmdbId) notFound();
  await enrichMovie(initial.id, initial.tmdbId, initial.originalTitle ? initial.tmdbSyncedAt : null);
  await ensureAutomaticShowtimes();
  const movie = await prisma.movie.findUnique({ where: { slug }, include: { showtimes: { where: { startsAt: { gt: new Date() } }, include: { auditorium: { include: { cinema: true } } }, orderBy: { startsAt: "asc" } } } });
  if (!movie) notFound();
  movie.comingSoon = isComingSoon(movie.releaseDate);
  const saved = session?.user?.id ? Boolean(await prisma.watchlist.findUnique({where:{userId_movieId:{userId:session.user.id,movieId:movie.id}}})) : false;
  const shows = movie.showtimes.map(show => ({ id: show.id, startsAt: show.startsAt.toISOString(), price: show.price, auditorium: show.auditorium.name, rows: show.auditorium.rows, columns: show.auditorium.columns, cinema: show.auditorium.cinema.name, city: show.auditorium.cinema.city, address: show.auditorium.cinema.address }));
  return <main className="film-page">
    <div className="film-backdrop"><Image src={movie.backdropUrl || movie.posterUrl} alt="" fill priority sizes="100vw"/><div/></div>
    <section className="film-detail section-shell">
      <Link className="back-link" href="/films">← Semua film</Link>
      <div className="film-detail-grid"><div className={`detail-poster poster-${movie.slug} ${movie.tmdbId ? "tmdb-poster" : ""}`}><Image src={movie.posterUrl} alt={`Visual ${movie.title}`} fill sizes="260px"/><div className="poster-shade"/><strong>{movie.title}</strong><span>{movie.tmdbId ? "GRAVITY CINEMA" : "GRAVITY PICTURES"}</span></div>
        <div className="film-description"><p className="eyebrow">{movie.comingSoon ? "SEGERA DI LAYAR LEBAR" : "NOW SHOWING / GRAVITY CINEMA"}</p><h1>{movie.title}</h1>{movie.originalTitle && <p className="film-original-title">Original title: <span lang={movie.originalLanguage || undefined}>{movie.originalTitle}</span></p>}<div className="film-meta"><span className="age-badge" title="Klasifikasi usia">{movie.ageRating === "Belum dinilai" ? "Usia belum tersedia" : movie.ageRating}</span><span>{movie.genre}</span><span><Icon name="clock" size={15}/>{movie.durationMinutes ? `${movie.durationMinutes} menit` : "Durasi belum tersedia"}</span><span>2D{movie.originalLanguage ? ` · ${movie.originalLanguage.toUpperCase()}` : " · Bahasa Indonesia"}</span></div><p className="film-release-date">{movie.releaseDate ? <>Tanggal rilis: <time dateTime={movie.releaseDate}>{releaseDateText(movie.releaseDate)}</time></> : releaseDateText(null)}</p><p className="film-tagline">{movie.tagline}</p><p className="synopsis">{movie.synopsis}</p><p className="director">SUTRADARA <span>{movie.director}</span></p><WatchlistButton movieId={movie.id} slug={movie.slug} saved={saved} loggedIn={!!session?.user?.id}/></div>
      </div>
    </section>
    <MovieExtras cast={movie.cast} images={movie.images} trailerUrl={movie.trailerUrl} movieTitle={movie.title} previewUrl={movie.backdropUrl || movie.posterUrl}/>
    {movie.comingSoon ? <section className="section-shell coming-soon"><Icon name="spark" size={28}/><h2>Sebuah cerita baru sedang mendekat.</h2><p>Jadwal pemesanan belum tersedia. Jelajahi film yang sedang tayang sambil menunggu.</p><Link className="button button-red" href="/films">Jelajahi film<Icon name="arrow"/></Link></section> : <BookingFlow movieTitle={movie.title} shows={shows} customer={session?.user?.email ? { name: session.user.name || session.user.email, email: session.user.email } : null}/>}
  </main>;
}


