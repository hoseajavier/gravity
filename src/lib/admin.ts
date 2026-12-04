import "server-only";
import { catalogWhere } from "@/lib/catalog";
import { prisma } from "@/lib/prisma";
export async function adminSummary() {
  const [users, movies, cinemas, bookings, latest, nextShows] = await Promise.all([
    prisma.user.count(), prisma.movie.count({where:catalogWhere}), prisma.cinema.count(), prisma.booking.count(),
    prisma.booking.findMany({ orderBy: { createdAt: "desc" }, take: 20, include: { seats: true, showtime: { include: { movie: true, auditorium: { include: { cinema: true } } } } } }),
    prisma.showtime.findMany({ where: { movie: catalogWhere, startsAt: { gt: new Date() } }, orderBy: { startsAt: "asc" }, take: 4, include: { movie: true, auditorium: { include: { cinema: true } } } }),
  ]);
  return { users, movies, cinemas, bookings, latest, nextShows };
}
