"use client";

import Image from "next/image";
import Link from "./app-link";
import { useEffect, useRef, useState } from "react";
import { releaseDateText } from "@/lib/format";
import { Icon } from "./icon";
import { ReplayCurtain } from "./curtain";

type HeroMovie = { id: string; slug: string; title: string; synopsis: string; genre: string; ageRating: string; durationMinutes: number; posterUrl: string; backdropUrl?: string | null; tmdbId?: number | null; comingSoon?: boolean; releaseDate?: string | null };

export function HeroCarousel({ movies }: { movies: HeroMovie[] }) {
  const [index, setIndex] = useState(0);
  const [hidden, setHidden] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const touch = useRef<number | null>(null);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReducedMotion(media.matches);
    const updateVisibility = () => setHidden(document.hidden);
    updateMotion(); updateVisibility();
    media.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => { media.removeEventListener("change", updateMotion); document.removeEventListener("visibilitychange", updateVisibility); };
  }, []);
  const running = !hidden && !reducedMotion && movies.length > 1;
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setIndex(value => (value + 1) % movies.length), 5000);
    return () => clearTimeout(timer);
  }, [index, running, movies.length]);
  if (!movies.length) return null;
  const movie = movies[index];
  const words = movie.title.toUpperCase().split(" ");
  const middle = Math.ceil(words.length / 2);
  const change = (direction: number) => setIndex(value => (value + direction + movies.length) % movies.length);

  return <section className="cinema-hero hero-carousel" aria-roledescription="carousel" aria-label="Film unggulan"
    onKeyDown={event => { if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); change(event.key === "ArrowRight" ? 1 : -1); } }}
    onTouchStart={event => { touch.current = event.touches[0].clientX; }}
    onTouchEnd={event => { if (touch.current === null) return; const distance = event.changedTouches[0].clientX - touch.current; if (Math.abs(distance) > 55) { change(distance < 0 ? 1 : -1);  } touch.current = null; }}>
    {movies.map((item, position) => <Image key={item.id} className={`hero-art hero-carousel-art ${position === index ? "is-active" : ""}`} src={item.backdropUrl || item.posterUrl} alt={position === index ? `Visual film ${item.title}` : ""} aria-hidden={position !== index} fill priority={position === 0} loading={position === 0 ? undefined : "eager"} sizes="100vw"/>)}
    <div className="hero-vignette"/>
    <div className="hero-content section-shell"><div className="hero-kicker"><span className="live-dot"/> THE BIG SCREEN IS CALLING</div>
      <div className="hero-slide-content" key={movie.id} role="group" aria-roledescription="slide" aria-label={`${index + 1} dari ${movies.length}: ${movie.title}`}>
        <p className="hero-overline">{movie.comingSoon ? "SEGERA TAYANG DI GRAVITY" : "SEDANG TAYANG DI GRAVITY"}</p>
        <h1 aria-label={movie.title.toUpperCase()}>{words.slice(0,middle).join(" ")}<br/><span>{words.slice(middle).join(" ")}</span></h1>
        <div className="film-meta"><span className="age-badge" title="Klasifikasi usia">{movie.ageRating === "Belum dinilai" ? "Usia belum tersedia" : movie.ageRating}</span><span>{movie.genre.toUpperCase()}</span>{movie.durationMinutes > 0 && <span>{movie.durationMinutes} menit</span>}<span className="format-badge">2D</span></div>
        <p className="hero-release-date">{movie.releaseDate ? <>Rilis: <time dateTime={movie.releaseDate}>{releaseDateText(movie.releaseDate)}</time></> : releaseDateText(null)}</p><p className="hero-description">{movie.synopsis}</p>
        <div className="hero-actions"><Link className="button button-red" href={`/films/${movie.slug}`}><Icon name="ticket"/>{movie.comingSoon ? "Lihat film" : "Pesan tiket"}<Icon name="arrow" size={18}/></Link><a className="button button-glass" href="#films">Jelajahi film<Icon name="chevron" size={16}/></a></div>
        <div className="hero-caption"><span className="hero-caption-line"/> {movie.tmdbId ? "FEEL EVERY FRAME / GRAVITY CINEMA" : "A GRAVITY PICTURES ORIGINAL"}</div>
      </div>
    </div>
    <div className="hero-bottom section-shell"><div className="carousel-controls" aria-label="Kontrol carousel">
      <button className="carousel-arrow" aria-label="Film sebelumnya" onClick={() => change(-1)} disabled={movies.length < 2}><Icon name="chevron" size={17} style={{transform:"rotate(180deg)"}}/></button>
      <span className="carousel-counter" aria-hidden="true">{String(index + 1).padStart(2,"0")} <span>/ {String(movies.length).padStart(2,"0")}</span></span>
      <div className="carousel-dots">{movies.map((item, position) => <button key={item.id} aria-label={`Tampilkan ${item.title}`} aria-current={position === index ? "true" : undefined} className={position === index ? "is-active" : ""} onClick={() => setIndex(position)}><span/></button>)}</div>
      <button className="carousel-arrow" aria-label="Film berikutnya" onClick={() => change(1)} disabled={movies.length < 2}><Icon name="chevron" size={17}/></button>
    </div><ReplayCurtain/></div>
  </section>;
}
