import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { sameOrigin } from "@/lib/access";
import { lockShow } from "@/lib/seat-holds";
export async function DELETE(request:Request,{params}:{params:Promise<{code:string}>}){
 const session=await auth();if(!session?.user?.id)return Response.json({error:"Silakan masuk."},{status:401});
 if(!sameOrigin(request))return Response.json({error:"Permintaan tidak diizinkan."},{status:403});
 const {code}=await params,userId=session.user.id;
 try{
  const initial=await prisma.booking.findFirst({where:{code,userId}});if(!initial)return Response.json({error:"Tiket tidak ditemukan."},{status:404});
  return await prisma.$transaction(async tx=>{
   await lockShow(tx,initial.showtimeId);
   const booking=await tx.booking.findFirst({where:{code,userId},include:{showtime:true,seats:true}});
   if(!booking)return Response.json({error:"Tiket tidak ditemukan."},{status:404});
   if(booking.cancelledAt)return Response.json({ok:true});
   if(booking.showtime.startsAt<=new Date())return Response.json({error:"Jadwal sudah dimulai. Pemesanan tidak dapat dibatalkan."},{status:409});
   await tx.booking.update({where:{id:booking.id},data:{cancelledAt:new Date(),seatSnapshot:booking.seatSnapshot.length?booking.seatSnapshot:booking.seats.map(item=>item.seat)}});
   await tx.bookedSeat.deleteMany({where:{bookingId:booking.id}});
   return Response.json({ok:true});
  });
 }catch{return Response.json({error:"Pemesanan belum dapat dibatalkan. Coba lagi."},{status:503});}
}
