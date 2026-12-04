import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
async function main() {
  const venues = [
    { slug: "grand-indonesia", name: "Gravity Grand Indonesia", city: "Jakarta", address: "Jl. M.H. Thamrin No. 1, Jakarta Pusat" },
    { slug: "senayan-city", name: "Gravity Senayan City", city: "Jakarta", address: "Jl. Asia Afrika No. 19, Jakarta Pusat" },
    { slug: "kelapa-gading", name: "Gravity Kelapa Gading", city: "Jakarta", address: "Kelapa Gading, Jakarta Utara" },
  ];
  // Preserve studios, schedules, and booking relations when relocating the legacy venue.
  await prisma.cinema.updateMany({ where: { slug: "paris-van-java" }, data: venues[2] });
  for (const venue of venues) {
    const cinema=await prisma.cinema.upsert({where:{slug:venue.slug},update:venue,create:venue});
    for (let number=1;number<=3;number++) {
      const name=`Studio ${number}`;
      await prisma.auditorium.upsert({where:{cinemaId_name:{cinemaId:cinema.id,name}},update:{},create:{name,cinemaId:cinema.id}});
    }
  }
  console.log("Lokasi Jakarta dan studio siap. Katalog film diambil otomatis dari TMDB; jadwal dikelola admin.");
}
main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
