"use client";

import { useMemo, useState } from "react";
import { MovieCard, type MovieCardData } from "./movie-card";
import { Icon } from "./icon";

export function MovieBrowser({ movies, full = false }: { movies: MovieCardData[]; full?: boolean }) {
  const [tab, setTab] = useState("now");
  const [genre, setGenre] = useState("Semua genre");
  const [year,setYear]=useState("");
  const [sort,setSort]=useState("default");
  const years=[...new Set(movies.map(movie=>movie.releaseDate?.slice(0,4)).filter(Boolean))].sort().reverse();
  const [search, setSearch] = useState("");
  const genres = ["Semua genre", ...new Set(movies.flatMap((movie) => movie.genre.split(", ")))];
  const visible = useMemo(() => movies.filter(movie => (tab==="all" || movie.comingSoon === (tab === "soon")) && (genre === "Semua genre" || movie.genre.split(", ").includes(genre)) && (!year || movie.releaseDate?.startsWith(year)) && `${movie.title} ${movie.originalTitle??""}`.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())).sort((a,b)=>sort==="title"?a.title.localeCompare(b.title):sort==="oldest"?(a.releaseDate||"9999").localeCompare(b.releaseDate||"9999"):sort==="newest"?(b.releaseDate||"").localeCompare(a.releaseDate||""):0), [movies, genre, tab, search,year,sort]);
  function reset(){setSearch("");setGenre("Semua genre");setYear("");setSort("default");}

  return <section className={`movie-section section-shell ${full ? "full-movie-section" : ""}`} id="films">
    <div className="section-heading"><div><p className="eyebrow">YOUR NEXT GREAT STORY</p><h2>{full ? "Temukan film pilihanmu." : "Lampu padam. Cerita dimulai."}</h2></div><span className="section-note">Pilih cerita. Temukan kursimu.</span></div>
    <div className="movie-toolbar"><div className="movie-tabs" role="tablist" aria-label="Status penayangan">
      <button role="tab" aria-selected={tab === "all"} className={tab === "all" ? "selected" : ""} onClick={() => setTab("all")}>Semua film<span>{movies.length}</span></button>
      <button role="tab" aria-selected={tab === "now"} className={tab === "now" ? "selected" : ""} onClick={() => setTab("now")}>Sedang tayang<span>{movies.filter(m => !m.comingSoon).length.toString().padStart(2, "0")}</span></button>
      <button role="tab" aria-selected={tab === "soon"} className={tab === "soon" ? "selected" : ""} onClick={() => setTab("soon")}>Segera tayang<span>{movies.filter(m => m.comingSoon).length.toString().padStart(2, "0")}</span></button>
    </div><div className="catalog-controls"><label className="search-field"><Icon name="search" size={16}/><input aria-label="Cari judul film" placeholder="Cari film..." value={search} onChange={e => setSearch(e.target.value)}/></label><label className="genre-select"><select aria-label="Filter genre" value={genre} onChange={e => setGenre(e.target.value)}>{genres.map(item => <option key={item}>{item}</option>)}</select></label><label className="genre-select"><select aria-label="Filter tahun rilis" value={year} onChange={e=>setYear(e.target.value)}><option value="">Semua tahun</option>{years.map(value=><option key={value} value={value}>{value}</option>)}</select></label><label className="genre-select"><select aria-label="Urutkan film" value={sort} onChange={e=>setSort(e.target.value)}><option value="default">Pilihan Gravity</option><option value="newest">Rilis terbaru</option><option value="oldest">Rilis terlama</option><option value="title">Judul A-Z</option></select></label></div></div><div className="catalog-results"><p role="status">{visible.length} film ditemukan</p>{(search||genre!=="Semua genre"||year||sort!=="default")&&<button className="text-link" onClick={reset}>Hapus filter</button>}</div>
    <div className="movie-grid" role="tabpanel" aria-label={tab === "all" ? "Semua film" : tab === "now" ? "Sedang tayang" : "Segera tayang"}>{visible.map((movie, index) => <MovieCard key={movie.id} movie={movie} index={index}/>)}</div>
    {!visible.length && <div className="empty-state"><Icon name="search" size={32}/><h3>Belum ada film yang cocok.</h3><p>Coba judul, genre, atau tahun lain.</p><button className="text-link" onClick={reset}>Reset pencarian ↗</button></div>}
    <div className="catalog-footnote"><span className="live-dot"/> Temukan jadwal pilihanmu di bioskop Gravity Jakarta.</div>
  </section>;
}
