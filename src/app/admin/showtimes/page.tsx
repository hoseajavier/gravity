import { adminPageUser } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { ensureCatalog, catalogWhere } from "@/lib/catalog";
import { AdminPageHeading } from "@/components/admin-page-heading";
import { AdminShowtimeManager } from "@/components/admin-showtime-manager";
export const metadata = { title: "Jadwal tayang | Gravity Admin" };
export default async function AdminShowtimes() {
  if (!await adminPageUser("/admin/showtimes")) return null;
  await ensureCatalog();
  const [movies,studios,shows] = await Promise.all([
    prisma.movie.findMany({where:catalogWhere,orderBy:{title:"asc"},select:{id:true,title:true,releaseDate:true,durationMinutes:true,slug:true}}),
    prisma.auditorium.findMany({where:{cinema:{city:"Jakarta"}},include:{cinema:true},orderBy:{name:"asc"}}),
    prisma.showtime.findMany({where:{startsAt:{gte:new Date()}},orderBy:{startsAt:"asc"},take:120,include:{movie:true,auditorium:{include:{cinema:true}},_count:{select:{bookedSeats:true,bookings:true}}}})
  ]);
  return <main className="page-content section-shell admin-page"><AdminPageHeading title="Jadwal tayang." description="Atur jam tayang, bioskop, studio, dan harga tiket untuk film TMDB."/><AdminShowtimeManager movies={movies} studios={studios.map(studio=>({id:studio.id,name:studio.name,cinemaId:studio.cinemaId,cinema:studio.cinema.name}))} shows={shows.map(show=>({id:show.id,movieId:show.movieId,auditoriumId:show.auditoriumId,startsAt:show.startsAt.toISOString(),price:show.price,title:show.movie.title,cinema:show.auditorium.cinema.name,studio:show.auditorium.name,bookings:show._count.bookings,available:show.auditorium.rows*show.auditorium.columns-show._count.bookedSeats,capacity:show.auditorium.rows*show.auditorium.columns}))}/></main>;
}
