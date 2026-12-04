import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
export const dynamic = "force-dynamic";
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}) {
 const {id}=await params;
 try {
  const session=await auth(),now=new Date();
  const show=await prisma.showtime.findUnique({where:{id},include:{bookedSeats:{select:{seat:true}},holds:{where:{expiresAt:{gt:now}}}}});
  if(!show||show.startsAt<=now)return Response.json({error:"Jadwal tidak tersedia."},{status:404});
  const own=show.holds.filter(hold=>hold.userId===session?.user?.id);
  return Response.json({seats:show.bookedSeats.map(item=>item.seat),heldSeats:show.holds.filter(hold=>hold.userId!==session?.user?.id).map(hold=>hold.seat),ownSeats:own.map(hold=>hold.seat),expiresAt:own[0]?.expiresAt.toISOString()??null},{headers:{"Cache-Control":"no-store"}});
 }catch{return Response.json({error:"Gagal memuat kursi."},{status:503});}
}
