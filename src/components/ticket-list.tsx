"use client";
import { useState } from "react";
import Link from "./app-link";
import { rupiah,showDate,showTime } from "@/lib/format";
import type { UserTicket } from "@/lib/tickets";
export function ticketStatus(ticket:UserTicket){return ticket.cancelledAt?"cancelled":new Date(ticket.startsAt).getTime()>Date.now()?"upcoming":"past";}
export const statusLabel={upcoming:"Mendatang",past:"Selesai",cancelled:"Dibatalkan"};
export function TicketList({tickets}:{tickets:UserTicket[]}){
 const [tab,setTab]=useState<keyof typeof statusLabel>("upcoming");const visible=tickets.filter(ticket=>ticketStatus(ticket)===tab);
 return <><div className="movie-tabs ticket-tabs" role="tablist" aria-label="Riwayat pemesanan">{(Object.keys(statusLabel) as (keyof typeof statusLabel)[]).map(key=><button key={key} role="tab" aria-selected={tab===key} className={tab===key?"selected":""} onClick={()=>setTab(key)}>{statusLabel[key]}<span>{tickets.filter(ticket=>ticketStatus(ticket)===key).length}</span></button>)}</div>{visible.length?<div className="ticket-grid">{visible.map(ticket=><article key={ticket.code} className="ticket-paper"><span className="ticket-paper-brand">GRAVITY CINEMA / {statusLabel[ticketStatus(ticket)]}</span><h2>{ticket.title}</h2><div className="ticket-details"><div><small>BIOSKOP</small><strong>{ticket.cinema}</strong></div><div><small>JADWAL</small><strong>{showDate(ticket.startsAt)} / {showTime(ticket.startsAt)} WIB</strong></div><div><small>STUDIO / KURSI</small><strong>{ticket.auditorium} / {ticket.seats.join(", ")}</strong></div><div><small>TOTAL</small><strong>{rupiah(ticket.total)}</strong></div></div><div className="ticket-code">{ticket.code}</div><Link className="button button-outline" href={`/tickets/${ticket.code}`}>Lihat detail tiket</Link></article>)}</div>:<div className="empty-state ticket-empty"><h2>{tab==="upcoming"?"Belum ada tiket mendatang.":tab==="past"?"Belum ada riwayat tontonan.":"Belum ada tiket yang dibatalkan."}</h2><p>Semua pemesananmu tersimpan di akun ini.</p><Link className="button button-red" href="/films">Jelajahi film</Link></div>}</>;
}
