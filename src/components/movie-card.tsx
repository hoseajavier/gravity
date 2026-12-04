import Link from "@/components/app-link";
import Image from "next/image";
import type { CSSProperties } from "react";
import { releaseDateText } from "@/lib/format";
import { Icon } from "./icon";

export type MovieCardData = { id: string; slug: string; title: string; tagline: string; posterUrl: string; accent: string; genre: string; ageRating: string; durationMinutes: number; comingSoon: boolean; originalTitle?: string | null; tmdbId?: number | null; releaseDate?: string | null };

export function MovieCard({ movie, index = 0 }: { movie: MovieCardData; index?: number }) {
  return <Link className="movie-card" href={`/films/${movie.slug}`} style={{ "--poster-accent": movie.accent, "--card-delay": `${index * 45}ms` } as CSSProperties}>
    <div className={`movie-poster poster-${movie.slug} ${movie.tmdbId ? "tmdb-poster" : ""}`}>
      <Image src={movie.posterUrl} alt={`Visual film ${movie.title}`} fill sizes="(max-width: 600px) 45vw, (max-width: 1100px) 30vw, 300px"/>
      <div className="poster-shade"/>
      <div className="poster-top"><span>{movie.tmdbId ? "GRAVITY CINEMA" : "GRAVITY PICTURES"}</span><span title="Klasifikasi usia">{movie.ageRating === "Belum dinilai" ? "Usia belum tersedia" : movie.ageRating}</span></div>
      <div className="poster-lettering"><small>{movie.tagline}</small><strong>{movie.title}</strong><span>EXCLUSIVELY IN CINEMAS</span></div>
      <div className="poster-hover"><span>{movie.comingSoon ? "Lihat film" : "Pesan tiket"}<Icon name="arrow" size={17}/></span></div>
    </div>
    <div className="movie-card-info"><h3>{movie.title}</h3><span className="movie-card-meta">{movie.genre}<i/>{movie.durationMinutes ? `${movie.durationMinutes} menit` : "Lihat detail"}</span><p className="movie-release-date">{movie.releaseDate ? <>Rilis: <time dateTime={movie.releaseDate}>{releaseDateText(movie.releaseDate)}</time></> : releaseDateText(null)}</p></div>
  </Link>;
}

