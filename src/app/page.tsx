import { HeroCarousel } from "@/components/hero-carousel";
import Link from "@/components/app-link";
import { catalogMovies } from "@/lib/catalog";
import { MovieBrowser } from "@/components/movie-browser";
import { Curtain } from "@/components/curtain";
import { Icon } from "@/components/icon";

export const dynamic = "force-dynamic";

export default async function Home() {
  const movies = await catalogMovies();
  const heroMovies = movies.filter(movie => movie.featured || !movie.comingSoon).sort((a,b) => Number(Boolean(b.tmdbId)) - Number(Boolean(a.tmdbId))).slice(0, 4);
  return <main>
    <Curtain/>
    <HeroCarousel movies={heroMovies}/>
    <div className="cinema-ribbon"><span><Icon name="screen" size={17}/> Layar lebar. Cerita lebih dekat.</span><i/><span><Icon name="ticket" size={17}/> Pilih film, jadwal, dan kursimu.</span><i/><span><Icon name="pin" size={17}/> Jakarta</span></div>
    <MovieBrowser movies={movies}/>
    <section className="experience-section section-shell">
      <div className="experience-copy"><p className="eyebrow">THE GRAVITY EXPERIENCE</p><h2>Matikan distraksi.<br/><span>Hidupkan imajinasi.</span></h2><p>Ada cerita yang layak dinikmati sepenuhnya. Dengan layar lebar, kursi pilihanmu, dan suasana yang membuat dunia di luar sejenak terlupakan.</p><Link className="text-link" href="/cinemas">Temukan bioskopmu<Icon name="arrow" size={18}/></Link></div>
      <div className="theater-art" role="img" aria-label="Ilustrasi studio bioskop dengan kursi merah dan layar lebar"><div className="theater-screen"><span>FEEL EVERY FRAME.</span><small>GRAVITY CINEMA</small></div><div className="theater-beam"/><div className="theater-seats">{Array.from({length:32},(_,i)=><span key={i}/>)}</div><div className="theater-art-caption">TAKE YOUR SEAT. LEAVE THE ORDINARY.</div></div>
    </section>
    <section className="values-section section-shell"><div className="section-heading"><div><p className="eyebrow">OUR VALUES</p><h2>Untuk cinta pada sinema.</h2></div></div><div className="values-grid"><div><span>01 / IMMERSION</span><h3>Cerita jadi pusatnya.</h3><p>Dari tirai terbuka sampai adegan terakhir. Semua tentang menikmati cerita.</p></div><div><span>02 / YOUR CHOICE</span><h3>Pengalaman pilihanmu.</h3><p>Pilih film, waktu, dan kursi yang paling pas untuk momen menontonmu.</p></div><div><span>03 / CONNECTION</span><h3>Lebih berarti bersama.</h3><p>Karena beberapa cerita terasa lebih besar saat dibagi dengan orang terdekat.</p></div></div></section>
    <section className="closing-cta section-shell"><div><p className="eyebrow">YOUR SEAT IS WAITING</p><h2>Malam ini, kita nonton apa?</h2></div><a className="button button-red" href="#films">Temukan filmmu<Icon name="arrow"/></a></section>
  </main>;
}


