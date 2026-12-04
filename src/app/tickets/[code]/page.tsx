import { notFound } from "next/navigation";
import { requireUser } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { ticketInclude,serializeTicket } from "@/lib/tickets";
import { TicketDetail } from "@/components/ticket-detail";
import { AccountNavigation } from "@/components/account-navigation";
import Link from "@/components/app-link";
export const metadata={title:"Detail tiket | Gravity Cinema"};
export default async function TicketPage({params}:{params:Promise<{code:string}>}){
 const {code}=await params,user=await requireUser(`/tickets/${code}`);
 const booking=await prisma.booking.findFirst({where:{code,userId:user.id},include:ticketInclude});if(!booking)notFound();
 return <main className="page-content section-shell tickets-page"><AccountNavigation/><Link className="back-link" href="/tickets">Kembali ke tiket saya</Link><TicketDetail ticket={serializeTicket(booking)}/></main>;
}
