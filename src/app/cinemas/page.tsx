import Link from "@/components/app-link";
import { prisma } from "@/lib/prisma";
import { Icon } from "@/components/icon";

export const dynamic = "force-dynamic";
export const metadata = { title: "Bioskop | Gravity Cinema" };

export default async function CinemasPage() {
  const cinemas = await prisma.cinema.findMany({ orderBy: [{ city: "desc" }, { name: "asc" }], include: { _count: { select: { auditoriums: true } } } });
  return <main className="page-content section-shell cinemas-page"><p className="eyebrow">FIND YOUR ESCAPE</p><h1>Layar besar.<br/><span>Lebih dekat denganmu.</span></h1><p className="page-description">Temukan bioskop Gravity di Jakarta, pilih lokasi terdekat, dan rencanakan waktu menontonmu.</p><div className="cinema-grid">{cinemas.map((cinema, i) => <article className="cinema-location" key={cinema.id}><div className="cinema-location-art"><span className="cinema-number">0{i + 1}</span><Icon name="screen" size={70}/><span className="location-city">{cinema.city}</span></div><div className="cinema-location-copy"><span className="eyebrow">{cinema.city.toUpperCase()}</span><h2>{cinema.name}</h2><p><Icon name="pin" size={16}/>{cinema.address}</p><div className="location-features"><span>{cinema._count.auditoriums} studio</span><span>Regular 2D</span><span>Kursi pilihan</span></div><Link className="text-link" href="/films">Lihat film & jadwal<Icon name="arrow" size={18}/></Link></div></article>)}</div></main>;
}

