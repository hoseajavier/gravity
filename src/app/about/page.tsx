import Image from "next/image";
import Link from "@/components/app-link";
export const metadata = { title: "Tentang Gravity | Gravity Cinema" };
export default function AboutPage() {
  return <main className="page-content section-shell prose-page"><p className="eyebrow">FOR THE LOVE OF CINEMA</p><h1>Cerita besar.<br/>Pengalaman yang tinggal.</h1><p className="page-description">Nikmati pengalaman menonton di Jakarta dengan kemudahan pemesanan tiket dan sentuhan suasana sinema klasik.</p><h2>Selamat datang di Gravity.</h2><p>Kami percaya ada cerita yang layak dinikmati di layar lebar. Dari suasana tirai yang terbuka hingga memilih kursi favorit, Gravity merancang perjalanan menonton yang terasa personal.</p><h2>Dari film pilihan ke kursi pilihan.</h2><p>Jelajahi film, pilih bioskop dan jadwal di Jakarta, lalu tentukan kursi favoritmu. Masuk dengan Google untuk mengonfirmasi pemesanan dan mengakses tiket dari berbagai perangkat.</p><h2>Malam menonton, sesuai pilihanmu.</h2><p>Dari film penuh aksi hingga cerita yang menyentuh, temukan tontonan untuk setiap suasana. Lihat jadwal dan harga sebelum memesan, lalu pilih lokasi Gravity yang paling nyaman untukmu di Jakarta.</p><h2>Data film.</h2><a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer"><Image className="tmdb-logo" src="/images/tmdb-logo.svg" alt="TMDB" width={120} height={16}/></a><p>Informasi dan gambar film bersumber dari <a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer">TMDB</a>.</p><p className="tmdb-attribution">This product uses the TMDB API but is not endorsed or certified by TMDB.</p><Link className="button button-red" href="/films">Temukan cerita berikutnya ↗</Link></main>;
}



