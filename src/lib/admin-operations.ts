import "server-only";
import { auth } from "@/auth";
import { isAdmin, sameOrigin } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { revalidatePath } from "next/cache";
import { enrichMovie } from "@/lib/catalog";
import { ADMIN_ENABLED } from "@/lib/features";

export class OperationError extends Error { constructor(message: string, public status = 400) { super(message); } }
export async function operationsUser(request: Request) {
  if (!ADMIN_ENABLED) return Response.json({ error: "Halaman tidak ditemukan." }, { status: 404 });
  const session = await auth();
  if (!session?.user) return Response.json({ error: "Silakan masuk." }, { status: 401 });
  if (!isAdmin(session.user.role) || !sameOrigin(request)) return Response.json({ error: "Akses tidak diizinkan." }, { status: 403 });
  return null;
}
export function operationFailure(error: unknown) {
  if (error instanceof OperationError) return Response.json({ error: error.message }, { status: error.status });
  if (error instanceof Prisma.PrismaClientKnownRequestError && ["P2002","P2034"].includes(error.code)) return Response.json({ error: "Data berubah atau jadwal bertabrakan. Muat ulang dan coba lagi." }, { status: 409 });
  return Response.json({ error: "Perubahan belum berhasil disimpan." }, { status: 503 });
}
export function refreshOperations() { for (const path of ["/","/films","/cinemas","/admin","/admin/showtimes","/admin/cinemas"]) revalidatePath(path); }
export function text(value: unknown, label: string, max = 120) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > max) throw new OperationError(`${label} tidak valid.`);
  return value.trim();
}
export async function saveShowtime(body: Record<string,unknown>) {
  const movieId = text(body.movieId,"Film"), auditoriumId = text(body.auditoriumId,"Studio");
  if (typeof body.startsAt !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(body.startsAt)) throw new OperationError("Tanggal dan jam tidak valid.");
  const startsAt = new Date(`${body.startsAt}:00+07:00`);
  if (!Number.isFinite(startsAt.getTime()) || new Date(startsAt.getTime()+7*3600000).toISOString().slice(0,16)!==body.startsAt || startsAt <= new Date()) throw new OperationError("Pilih jadwal setelah waktu sekarang (WIB).");
  if (!Number.isInteger(body.price) || Number(body.price) < 1000 || Number(body.price)>1000000) throw new OperationError("Harga harus antara Rp1.000 dan Rp1.000.000.");
  const id = body.id ? text(body.id,"Jadwal") : undefined;
  const selectedMovie = await prisma.movie.findUnique({where:{id:movieId},select:{id:true,tmdbId:true,tmdbSyncedAt:true,durationMinutes:true}});
  if(selectedMovie?.tmdbId && !selectedMovie.durationMinutes) await enrichMovie(selectedMovie.id,selectedMovie.tmdbId,null);
  return prisma.$transaction(async tx => {
    // Serialize changes in the same studio, including simultaneous submissions.
    await tx.$queryRaw`SELECT id FROM auditoriums WHERE id=${auditoriumId} FOR UPDATE`;
    if (id) {
      await tx.$queryRaw`SELECT id FROM showtimes WHERE id=${id} FOR UPDATE`;
      const current = await tx.showtime.findUnique({ where: { id }, include: { _count: { select: { bookings: true } } } });
      if (!current) throw new OperationError("Jadwal tidak ditemukan.",404);
      if (current._count.bookings) throw new OperationError("Jadwal sudah memiliki pemesanan dan tidak dapat diubah.",409);
    }
    const [movie,studio] = await Promise.all([tx.movie.findUnique({where:{id:movieId}}),tx.auditorium.findUnique({where:{id:auditoriumId},include:{cinema:true}})]);
    if (!movie?.tmdbId || !movie.catalogActive || !movie.releaseDate) throw new OperationError("Pilih film TMDB dengan tanggal rilis yang tersedia.");
    if (body.startsAt!.toString().slice(0,10)<movie.releaseDate) throw new OperationError("Jadwal tidak boleh sebelum tanggal rilis film.");
    if (!movie.durationMinutes) throw new OperationError("Buka detail film dahulu untuk mengambil durasi dari TMDB, lalu coba lagi.");
    if (!studio || studio.cinema.city!=="Jakarta") throw new OperationError("Pilih studio di Jakarta.");
    const end = new Date(startsAt.getTime()+(movie.durationMinutes+30)*60000);
    const others = await tx.showtime.findMany({where:{auditoriumId,...(id?{id:{not:id}}:{}),startsAt:{lt:end,gte:new Date(startsAt.getTime()-48*3600000)}},include:{movie:{select:{durationMinutes:true}}}});
    if (others.some(show=>show.startsAt.getTime()+(show.movie.durationMinutes+30)*60000>startsAt.getTime())) throw new OperationError("Jadwal bertabrakan di studio ini. Sertakan jeda 30 menit setelah film.",409);
    const data={movieId,auditoriumId,startsAt,price:Number(body.price)};
    return id ? tx.showtime.update({where:{id},data}) : tx.showtime.create({data});
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
}
