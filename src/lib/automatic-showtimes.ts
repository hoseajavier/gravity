import "server-only";
import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { catalogWhere, ensureCatalog, enrichMovie } from "@/lib/catalog";
import { jakartaDate } from "@/lib/movie-status";

const globalShows = globalThis as unknown as { automaticShows?: Promise<void> };
async function generate() {
  await ensureCatalog();
  const now=new Date(),today=jakartaDate(now);
  let movies=await prisma.movie.findMany({where:{...catalogWhere,releaseDate:{lte:today}},orderBy:{tmdbId:"asc"}});
  if(!movies.length) return;
  const studios=await prisma.auditorium.findMany({where:{cinema:{city:"Jakarta",slug:{in:["grand-indonesia","senayan-city","kelapa-gading"]}}},orderBy:[{cinemaId:"asc"},{name:"asc"}]});
  if(!studios.length) return;
  const hash=createHash("sha256").update(movies.map(movie=>movie.id).join(",")+studios.map(studio=>studio.id).join(",")).digest("hex").slice(0,16);
  const key=`user-showtimes-v1:${today}:${hash}`;
  await prisma.catalogSync.upsert({where:{id:key},create:{id:key},update:{}});
  const claim=await prisma.catalogSync.updateMany({where:{id:key,syncedAt:null,OR:[{leaseUntil:null},{leaseUntil:{lt:now}}]},data:{leaseUntil:new Date(now.getTime()+300000)}});
  if(!claim.count) return;
  try {
    const missing=movies.filter(movie=>!movie.durationMinutes);
    for(let offset=0;offset<missing.length;offset+=4) await Promise.all(missing.slice(offset,offset+4).map(movie=>enrichMovie(movie.id,movie.tmdbId!,null)));
    movies=await prisma.movie.findMany({where:{...catalogWhere,releaseDate:{lte:today},durationMinutes:{gt:0,lte:270}},orderBy:{tmdbId:"asc"}});
    if(!movies.length) throw new Error("No movie durations available");
    const midnight=new Date(`${today}T00:00:00+07:00`).getTime();
    await prisma.$transaction(async tx=>{
      // One generator at a time, even if two app processes open a film together.
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(784216)::text`;
      await tx.showtime.deleteMany({where:{startsAt:{gt:now},movie:{tmdbId:null},bookings:{none:{}}}});
      const existing=await tx.showtime.findMany({where:{auditoriumId:{in:studios.map(studio=>studio.id)},startsAt:{gte:new Date(midnight-86400000),lt:new Date(midnight+8*86400000)}},include:{movie:{select:{durationMinutes:true}}}});
      const blocked=new Map<string,{start:number;end:number}[]>();
      for(const show of existing){const times=blocked.get(show.auditoriumId)??[];times.push({start:show.startsAt.getTime(),end:show.startsAt.getTime()+(show.movie.durationMinutes+30)*60000});blocked.set(show.auditoriumId,times);}
      const data:{movieId:string;auditoriumId:string;startsAt:Date;price:number}[]=[];
      for(let day=0;day<7;day++){
        let position=0;
        for(const studio of studios)for(const hour of [10,15,20]){
          const movie=movies[(day*Math.max(1,Math.ceil(movies.length/3))+position++)%movies.length];
          const start=midnight+day*86400000+hour*3600000,end=start+(movie.durationMinutes+30)*60000;
          if(start<now.getTime()+15*60000) continue;
          const times=blocked.get(studio.id)??[];
          if(times.some(time=>time.start<end&&time.end>start)) continue;
          const weekday=new Date(start+7*3600000).getUTCDay();
          data.push({movieId:movie.id,auditoriumId:studio.id,startsAt:new Date(start),price:weekday===0||weekday===6?65000:50000});
          times.push({start,end});blocked.set(studio.id,times);
        }
      }
      await tx.showtime.createMany({data,skipDuplicates:true});
      await tx.catalogSync.update({where:{id:key},data:{syncedAt:new Date(),leaseUntil:null}});
    },{timeout:60000});
  }catch(error){
    console.error("Automatic showtimes unavailable", error instanceof Error ? error.name : "Unknown error");
    await prisma.catalogSync.update({where:{id:key},data:{leaseUntil:new Date(Date.now()+60000)}});
  }
}
export async function ensureAutomaticShowtimes(){
  if(!globalShows.automaticShows)globalShows.automaticShows=generate().finally(()=>{globalShows.automaticShows=undefined;});
  await globalShows.automaticShows;
}
