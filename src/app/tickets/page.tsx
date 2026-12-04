import { requireUser } from "@/lib/access";
import { getUserTickets } from "@/lib/tickets";
import { TicketList } from "@/components/ticket-list";
import { AccountNavigation } from "@/components/account-navigation";
export const metadata = { title: "Tiket saya | Gravity Cinema" };
export default async function TicketsPage() {
  const user = await requireUser("/tickets");
  const tickets = await getUserTickets(user.id);
  return <main className="page-content section-shell tickets-page"><AccountNavigation/><p className="eyebrow">YOUR NEXT MOVIE NIGHT</p><h1>Tiket saya.</h1><p className="page-description">Semua pemesanan pada akun {user.email}, tersimpan dan dapat dibuka dari perangkat lain.</p><TicketList tickets={tickets}/><p className="ticket-storage-note">Tiket terhubung ke akunmu. Masuk dengan akun Google yang sama untuk membuka tiket di perangkat lain.</p></main>;
}

