import { lockShow } from "@/lib/seat-holds";
﻿import { isComingSoon } from "@/lib/movie-status";
import { randomBytes } from "node:crypto";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { sameOrigin } from "@/lib/access";
import { getUserTickets } from "@/lib/tickets";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  return Response.json({ tickets: await getUserTickets(session.user.id) }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Masuk dengan Google untuk memesan tiket." }, { status: 401 });
  if (!sameOrigin(request)) return Response.json({ error: "Permintaan tidak diizinkan." }, { status: 403 });
  let body;
  try { body = await request.json(); } catch { return Response.json({ error: "Data pemesanan tidak valid." }, { status: 400 }); }
  if (!body || typeof body !== "object") return Response.json({ error: "Data pemesanan tidak valid." }, { status: 400 });
  const { showtimeId, seats } = body;
  if (typeof showtimeId !== "string" || !Array.isArray(seats) || seats.length < 1 || seats.length > 6 || new Set(seats).size !== seats.length || seats.some(seat => typeof seat !== "string" || !/^[A-Z][1-9]\d?$/.test(seat))) return Response.json({ error: "Pilih 1–6 kursi yang tersedia." }, { status: 400 });
  try {
    const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { id: true, name: true, email: true } });
    if (!user) return Response.json({ error: "Sesi sudah berakhir. Silakan masuk lagi." }, { status: 401 });
    return await prisma.$transaction(async tx => {
    await lockShow(tx,showtimeId);
    const show = await tx.showtime.findUnique({ where: { id: showtimeId }, include: { movie: true, auditorium: { include: { cinema: true } } } });
    if (!show || show.startsAt <= new Date() || (!show.movie.tmdbId || !show.movie.catalogActive || isComingSoon(show.movie.releaseDate))) return Response.json({ error: "Jadwal sudah tidak tersedia. Pilih jadwal lain." }, { status: 400 });
    if (seats.some((seat: string) => seat.charCodeAt(0) - 65 >= show.auditorium.rows || Number(seat.slice(1)) > show.auditorium.columns)) return Response.json({ error: "Nomor kursi tidak tersedia di studio ini." }, { status: 400 });
    const booked=await tx.bookedSeat.count({where:{showtimeId,seat:{in:seats}}});
    const holds=await tx.seatHold.findMany({where:{showtimeId,userId:user.id,seat:{in:seats},expiresAt:{gt:new Date()}}});
    if(booked||holds.length!==seats.length)return Response.json({error:"Pilihan kursi sudah kedaluwarsa atau tidak tersedia. Pilih kursi kembali."},{status:409});
    const booking = await tx.booking.create({ data: {
      code: `GRV-${randomBytes(6).toString("hex").toUpperCase()}`, userId: user.id,
      customerName: user.name || user.email, customerEmail: user.email,
      showtimeId, seatSnapshot: seats, total: show.price * seats.length,
      seats: { create: seats.map((seat: string) => ({ seat, showtimeId })) },
    } });
    await tx.seatHold.deleteMany({where:{showtimeId,userId:user.id}});
    return Response.json({ ticket: { code: booking.code, title: show.movie.title, cinema: show.auditorium.cinema.name, auditorium: show.auditorium.name, startsAt: show.startsAt.toISOString(), seats, total: booking.total, isDemo: true } }, { status: 201 });
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return Response.json({ error: "Salah satu kursi baru saja dipesan. Pilih kursi lain." }, { status: 409 });
    console.error("Booking failed", error);
    return Response.json({ error: "Pemesanan belum berhasil. Silakan coba lagi." }, { status: 503 });
  }
}
