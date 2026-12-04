import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { sameOrigin } from "@/lib/access";
async function update(request:Request,params:Promise<{movieId:string}>,save:boolean){
 const session=await auth();if(!session?.user?.id)return Response.json({error:"Masuk untuk menyimpan film."},{status:401});
 if(!sameOrigin(request))return Response.json({error:"Permintaan tidak diizinkan."},{status:403});
 const {movieId}=await params,userId=session.user.id;
 try {
  if(save){
   const movie=await prisma.movie.findUnique({where:{id:movieId},select:{tmdbId:true}});
   if(!movie?.tmdbId)return Response.json({error:"Film tidak ditemukan."},{status:404});
   await prisma.watchlist.upsert({where:{userId_movieId:{userId,movieId}},create:{userId,movieId},update:{}});
  }else await prisma.watchlist.deleteMany({where:{userId,movieId}});
  return Response.json({saved:save},{headers:{"Cache-Control":"no-store"}});
 }catch{return Response.json({error:"Watchlist belum dapat diperbarui."},{status:503});}
}
export function PUT(request:Request,{params}:{params:Promise<{movieId:string}>}){return update(request,params,true);}
export function DELETE(request:Request,{params}:{params:Promise<{movieId:string}>}){return update(request,params,false);}
