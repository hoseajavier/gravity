import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { sameOrigin } from "@/lib/access";
import { HOLD_MS, lockShow, validSeats } from "@/lib/seat-holds";
import { isComingSoon } from "@/lib/movie-status";

export async function PUT(request: Request, {params}: {params: Promise<{id:string}>}) {
 const session=await auth();
 if(!session?.user?.id)return Response.json({error:"Masuk untuk memilih kursi."},{status:401});
 if(!sameOrigin(request))return Response.json({error:"Permintaan tidak diizinkan."},{status:403});
 const body=await request.json().catch(()=>null);
 if(!validSeats(body?.seats))return Response.json({error:"Pilih maksimal 6 kursi yang valid."},{status:400});
 const seats=body.seats as string[], userId=session.user.id, {id}=await params;
 try{return await prisma.$transaction(async tx=>{
  await lockShow(tx,id);
  const show=await tx.showtime.findUnique({where:{id},include:{movie:true,auditorium:true}});
  if(!show||show.startsAt<=new Date()||!show.movie.tmdbId||!show.movie.catalogActive||isComingSoon(show.movie.releaseDate))return Response.json({error:"Jadwal tidak tersedia."},{status:400});
  if(seats.some(seat=>seat.charCodeAt(0)-65>=show.auditorium.rows||Number(seat.slice(1))>show.auditorium.columns))return Response.json({error:"Kursi tidak tersedia di studio ini."},{status:400});
  const booked=await tx.bookedSeat.count({where:{showtimeId:id,seat:{in:seats}}});
  const held=await tx.seatHold.count({where:{showtimeId:id,seat:{in:seats},userId:{not:userId}}});
  if(booked||held)return Response.json({error:"Kursi baru saja dipilih penonton lain. Silakan pilih kursi lain."},{status:409});
  const existing=await tx.seatHold.findFirst({where:{showtimeId:id,userId},orderBy:{expiresAt:"asc"}});
  const expiresAt=existing?.expiresAt??new Date(Date.now()+HOLD_MS);
  await tx.seatHold.deleteMany({where:{showtimeId:id,userId}});
  if(seats.length)await tx.seatHold.createMany({data:seats.map(seat=>({showtimeId:id,userId,seat,expiresAt}))});
  return Response.json({seats,expiresAt:seats.length?expiresAt.toISOString():null},{headers:{"Cache-Control":"no-store"}});
 });}catch{return Response.json({error:"Kursi belum dapat disimpan. Coba lagi."},{status:503});}
}
export async function DELETE(request:Request,{params}:{params:Promise<{id:string}>}) {
 const session=await auth();if(!session?.user?.id)return Response.json({error:"Silakan masuk."},{status:401});
 if(!sameOrigin(request))return Response.json({error:"Permintaan tidak diizinkan."},{status:403});
 const {id}=await params;
 try{await prisma.$transaction(async tx=>{await lockShow(tx,id);await tx.seatHold.deleteMany({where:{showtimeId:id,userId:session.user.id}});});return Response.json({ok:true});}
 catch{return Response.json({error:"Kursi belum dapat dilepas."},{status:503});}
}
