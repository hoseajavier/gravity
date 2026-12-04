import { operationsUser, operationFailure, OperationError, text, refreshOperations } from "@/lib/admin-operations";
import { prisma } from "@/lib/prisma";
import { randomUUID } from "node:crypto";
export async function POST(request: Request) {
  const denied=await operationsUser(request); if(denied) return denied;
  try {
    const body=await request.json();
    if(!body || typeof body!=="object") throw new OperationError("Data tidak valid.");
    if(body.kind==="cinema") {
      const name=text(body.name,"Nama bioskop"), address=text(body.address,"Alamat",250);
      if(body.id) await prisma.cinema.update({where:{id:text(body.id,"Bioskop")},data:{name,address,city:"Jakarta"}});
      else await prisma.cinema.create({data:{name,address,city:"Jakarta",slug:`jakarta-${randomUUID()}`}});
    } else if(body.kind==="studio") {
      const name=text(body.name,"Nama studio"), cinemaId=text(body.cinemaId,"Bioskop");
      if(!Number.isInteger(body.rows)||body.rows<1||body.rows>26||!Number.isInteger(body.columns)||body.columns<1||body.columns>30) throw new OperationError("Kapasitas studio: 1–26 baris dan 1–30 kursi per baris.");
      await prisma.$transaction(async tx=>{
        const cinema=await tx.cinema.findUnique({where:{id:cinemaId}});
        if(cinema?.city!=="Jakarta") throw new OperationError("Bioskop harus berada di Jakarta.");
        const data={name,cinemaId,rows:body.rows,columns:body.columns};
        if(body.id) {
          const id=text(body.id,"Studio");
          await tx.$queryRaw`SELECT id FROM auditoriums WHERE id=${id} FOR UPDATE`;
          const current=await tx.auditorium.findUnique({where:{id},include:{_count:{select:{showtimes:true}}}});
          if(!current) throw new OperationError("Studio tidak ditemukan.",404);
          if(current._count.showtimes && (current.cinemaId!==cinemaId||current.rows!==body.rows||current.columns!==body.columns)) throw new OperationError("Studio yang memiliki jadwal tidak dapat dipindahkan atau diubah kapasitasnya.",409);
          await tx.auditorium.update({where:{id},data});
        } else await tx.auditorium.create({data});
      });
    } else throw new OperationError("Jenis perubahan tidak valid.");
    refreshOperations(); return Response.json({ok:true});
  } catch(error) { return operationFailure(error); }
}
