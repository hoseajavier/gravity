import "server-only";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
export const ticketInclude={seats:true,showtime:{include:{movie:true,auditorium:{include:{cinema:true}}}}} satisfies Prisma.BookingInclude;
export function serializeTicket(booking:Prisma.BookingGetPayload<{include:typeof ticketInclude}>){
 return {code:booking.code,title:booking.showtime.movie.title,cinema:booking.showtime.auditorium.cinema.name,address:booking.showtime.auditorium.cinema.address,auditorium:booking.showtime.auditorium.name,startsAt:booking.showtime.startsAt.toISOString(),seats:(booking.seatSnapshot.length?booking.seatSnapshot:booking.seats.map(item=>item.seat)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})),total:booking.total,isDemo:booking.isDemo,customerName:booking.customerName,customerEmail:booking.customerEmail,createdAt:booking.createdAt.toISOString(),cancelledAt:booking.cancelledAt?.toISOString()??null,movieSlug:booking.showtime.movie.slug};
}
export type UserTicket=ReturnType<typeof serializeTicket>;
export async function getUserTickets(userId:string){
 const bookings=await prisma.booking.findMany({where:{userId},orderBy:{createdAt:"desc"},include:ticketInclude});return bookings.map(serializeTicket);
}
