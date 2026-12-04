"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "@/components/app-link";
import { usePathname } from "next/navigation";
import { Icon } from "./icon";
import { LoadingIndicator } from "./loading-indicator";
import { rupiah, showDate, showTime } from "@/lib/format";

export type ShowData = { id: string; startsAt: string; price: number; auditorium: string; rows: number; columns: number; cinema: string; city: string; address: string };
export type TicketData = { code: string; title: string; cinema: string; auditorium: string; startsAt: string; seats: string[]; total: number; isDemo: boolean };
const dateKey = (value: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(value));

export function BookingFlow({ movieTitle, shows, customer }: { movieTitle: string; shows: ShowData[]; customer: { name: string; email: string } | null }) {
  const pathname = usePathname();
  const cities = [...new Set(shows.map(show => show.city))];
  const [city, setCity] = useState(cities[0] ?? "Jakarta");
  const dates = [...new Map(shows.filter(show => show.city === city).map(show => [dateKey(show.startsAt), show.startsAt])).values()];
  const [date, setDate] = useState(dates[0] ? dateKey(dates[0]) : "");
  const [selectedShow, setSelectedShow] = useState<ShowData | null>(null);
  const [seats, setSeats] = useState<string[]>([]);
  const [occupied, setOccupied] = useState<string[]>([]);
  const [held,setHeld]=useState<string[]>([]);
  const [savingSeats,setSavingSeats]=useState(false);
  const [expiresAt,setExpiresAt]=useState<string|null>(null);
  const [seconds,setSeconds]=useState(0);
  const changing=useRef(false);
  const selectionVersion=useRef(0);
  const [loadingSeats, setLoadingSeats] = useState(false);
  const [seatError, setSeatError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [ticket, setTicket] = useState<TicketData | null>(null);

  const [reload, setReload] = useState(0);
  const visible = useMemo(() => shows.filter(show => show.city === city && dateKey(show.startsAt) === date), [shows, city, date]);
  const cinemas = [...new Set(visible.map(show => show.cinema))];

  const loggedIn=!!customer;
  useEffect(() => {
    if (!selectedShow || !loggedIn || ticket) return;
    const controller = new AbortController();
    let initial=true;
    function refresh(){
      const version=selectionVersion.current;
      fetch(`/api/showtimes/${selectedShow!.id}/seats`, { signal: controller.signal, cache: "no-store" })
        .then(async response => { if (!response.ok) throw new Error("Gagal memuat kursi. Silakan coba lagi."); return response.json(); })
        .then(data => {
          if(controller.signal.aborted||changing.current||version!==selectionVersion.current)return;
          setOccupied(data.seats);setHeld(data.heldSeats);setSeats(data.ownSeats);setExpiresAt(data.expiresAt);
          if(data.expiresAt)setSeconds(Math.max(0,Math.ceil((new Date(data.expiresAt).getTime()-Date.now())/1000)));
          setSeatError("");
        })
        .catch(reason => { if (reason.name !== "AbortError") setSeatError(reason.message); })
        .finally(() => { if (!controller.signal.aborted&&initial){setLoadingSeats(false);initial=false;} });
    }
    refresh();const timer=setInterval(refresh,5000);
    return () => {controller.abort();clearInterval(timer);};
  }, [selectedShow, reload, loggedIn,ticket]);
  useEffect(()=>{
    if(!selectedShow||!loggedIn)return;
    const id=selectedShow.id;
    const release=()=>{void fetch(`/api/showtimes/${id}/holds`,{method:"DELETE",keepalive:true}).catch(()=>{});};
    window.addEventListener("pagehide",release);
    return ()=>{window.removeEventListener("pagehide",release);release();};
  },[selectedShow,loggedIn]);
  useEffect(()=>{
    if(!expiresAt||ticket)return;
    const timer=setInterval(()=>{
      const remaining=Math.max(0,Math.ceil((new Date(expiresAt).getTime()-Date.now())/1000));setSeconds(remaining);
      if(!remaining){setSeats([]);setExpiresAt(null);setError("Waktu pemilihan kursi habis. Silakan pilih kursi kembali.");setReload(value=>value+1);}
    },1000);
    return ()=>clearInterval(timer);
  },[expiresAt,ticket]);
  function resetShow() { setSelectedShow(null); setSeats([]);setExpiresAt(null);setHeld([]); setError(""); setTicket(null); }
  async function toggleSeat(seat: string) {
    if(!selectedShow||changing.current)return;
    const next=seats.includes(seat)?seats.filter(item=>item!==seat):seats.length<6?[...seats,seat].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})):seats;
    selectionVersion.current++;changing.current=true;setSavingSeats(true);setError("");
    try {
      const response=await fetch(`/api/showtimes/${selectedShow.id}/holds`,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({seats:next})});
      const data=await response.json();if(!response.ok)throw new Error(data.error??"Kursi belum dapat dipilih.");
      setSeats(data.seats);setExpiresAt(data.expiresAt);setSeconds(data.expiresAt?Math.max(0,Math.ceil((new Date(data.expiresAt).getTime()-Date.now())/1000)):0);
    }catch(reason){setError(reason instanceof Error?reason.message:"Kursi belum dapat dipilih.");setReload(value=>value+1);}
    finally{changing.current=false;setSavingSeats(false);}
  }
  async function confirm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedShow || !seats.length || submitting || !customer) return;
    setSubmitting(true); setError("");
    try {
      const response = await fetch("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ showtimeId: selectedShow.id, seats }) });
      const data = await response.json();
      if (!response.ok) { if (response.status === 409) setReload(value => value + 1); throw new Error(data.error ?? "Pemesanan belum berhasil."); }
      setTicket(data.ticket);

    } catch (reason) { setError(reason instanceof Error ? reason.message : "Pemesanan gagal. Coba lagi."); }
    finally { setSubmitting(false); }
  }

  if (ticket) return <section className="section-shell booking-section"><div className="booking-success" role="status"><span className="success-icon"><Icon name="check" size={30}/></span><p className="eyebrow">YOU’RE IN. ENJOY THE SHOW.</p><h2>Kursimu sudah menunggu.</h2><p>Pemesanan berhasil dikonfirmasi. Detail tiket tersimpan di akunmu.</p><div className="ticket-paper"><span className="ticket-paper-brand">GRAVITY CINEMA / E-TICKET</span><h3>{ticket.title}</h3><div className="ticket-details"><div><small>BIOSKOP</small><strong>{ticket.cinema}</strong></div><div><small>JADWAL</small><strong>{showDate(ticket.startsAt)} · {showTime(ticket.startsAt)} WIB</strong></div><div><small>STUDIO / KURSI</small><strong>{ticket.auditorium} / {ticket.seats.join(", ")}</strong></div><div><small>TOTAL PEMESANAN</small><strong>{rupiah(ticket.total)}</strong></div></div><div className="ticket-code">{ticket.code}</div><small>Simpan kode pemesanan dan periksa kembali jadwal serta kursimu.</small></div><Link className="button button-red" href="/tickets">Lihat tiket saya<Icon name="arrow"/></Link></div></section>;

  return <section className="section-shell booking-section" id="booking" aria-busy={submitting}>
    <fieldset className="booking-controls" disabled={submitting || savingSeats} aria-label="Pilihan jadwal dan kursi">
    <div className="section-heading"><div><p className="eyebrow">MAKE IT A MOVIE NIGHT</p><h2>Pilih waktu. Ambil tempat.</h2></div><span className="demo-pill">Pemesanan tiket</span></div>
    <ol className="booking-steps"><li className="done"><span>01</span>Jadwal</li><li className={selectedShow ? "done" : ""}><span>02</span>Kursi</li><li className={seats.length ? "done" : ""}><span>03</span>Konfirmasi</li></ol>
    {!shows.length ? <div className="empty-state"><h3>Jadwal belum tersedia.</h3><p>Silakan kembali lagi untuk jadwal penayangan berikutnya.</p></div> : <>
    <div className="showtime-heading"><label className="city-select"><Icon name="pin" size={17}/><select aria-label="Pilih kota bioskop" value={city} onChange={event => { const nextCity = event.target.value; setCity(nextCity); const first = shows.find(show => show.city === nextCity); setDate(first ? dateKey(first.startsAt) : ""); resetShow(); }}>{cities.map(item => <option key={item}>{item}</option>)}</select></label><span>Semua waktu dalam WIB</span></div>
    <div className="date-picker">{dates.map(value => <button key={dateKey(value)} className={dateKey(value) === date ? "selected" : ""} aria-pressed={dateKey(value) === date} onClick={() => { setDate(dateKey(value)); resetShow(); }}><span>{showDate(value, { weekday: "short", day: undefined, month: undefined })}</span><strong>{showDate(value, { day: "2-digit", month: undefined })}</strong><small>{showDate(value, { day: undefined, month: "short" })}</small></button>)}</div>
    <div className="showtime-list">{cinemas.map(cinema => { const cinemaShows = visible.filter(show => show.cinema === cinema); return <article key={cinema} className="cinema-show"><div className="cinema-show-info"><span className="cinema-icon"><Icon name="screen" size={22}/></span><div><h3>{cinema}</h3><p>{cinemaShows[0].address}</p><span>REGULAR 2D <i/> {rupiah(cinemaShows[0].price)} / tiket</span></div></div><div className="time-buttons">{cinemaShows.map(show => <button key={show.id} aria-pressed={selectedShow?.id === show.id} className={selectedShow?.id === show.id ? "selected" : ""} onClick={() => { setSelectedShow(show); setExpiresAt(null);setHeld([]); setSeats([]); setError(""); setLoadingSeats(true); }}>{showTime(show.startsAt)}</button>)}</div></article>; })}</div>
    {selectedShow && !customer && <div className="booking-signin-gate"><Icon name="ticket" size={30}/><h3>Masuk untuk memilih kursimu.</h3><p>Jadwal tetap bisa dilihat tanpa login. Masuk dengan Google untuk melanjutkan pemesanan dengan identitas akunmu.</p><Link className="button button-red" href={`/signin?callbackUrl=${encodeURIComponent(pathname + "#booking")}`}>Masuk dengan Google</Link></div>}
    {selectedShow && customer && <div className="seat-booking-layout"><div className="seat-picker"><p className="eyebrow">YOUR BEST SEAT IN THE HOUSE</p><h3>Pilih kursimu.</h3><p className="seat-help">Maksimal 6 kursi per pemesanan.</p><div className="screen-line"><span>LAYAR BIOSKOP</span></div>{loadingSeats ? <div className="seat-loading"><LoadingIndicator message="Memuat denah kursi..." detail="Mengecek ketersediaan kursi untuk jadwal pilihanmu."/></div> : seatError ? <div role="alert" className="form-error">{seatError}<button className="text-link" onClick={() => setReload(value => value + 1)}>Coba lagi</button></div> : <div className="seat-map" aria-label="Denah kursi bioskop">{Array.from({ length: selectedShow.rows }, (_, row) => <div className="seat-row" key={row}><span className="seat-row-label">{String.fromCharCode(65 + row)}</span>{Array.from({ length: selectedShow.columns }, (_, column) => { const seat = `${String.fromCharCode(65 + row)}${column + 1}`; return <button key={seat} className={`seat ${seats.includes(seat) ? "selected" : ""} ${occupied.includes(seat) ? "occupied" : held.includes(seat)?"held":""} ${column === 5 ? "aisle" : ""}`} disabled={occupied.includes(seat) || held.includes(seat) || (seats.length >= 6 && !seats.includes(seat))} aria-label={`Kursi ${seat}${occupied.includes(seat) ? ", sudah dipesan" : held.includes(seat)?", sedang dipilih penonton lain":""}`} aria-pressed={seats.includes(seat)} onClick={() => toggleSeat(seat)}>{column + 1}</button>; })}<span className="seat-row-label">{String.fromCharCode(65 + row)}</span></div>)}</div>}<div className="seat-legend"><span><i/>Tersedia</span><span><i className="legend-selected"/>Pilihanmu</span><span><i className="legend-occupied"/>Terisi</span><span><i className="legend-held"/>Ditahan sementara</span></div></div>
    <form className="booking-summary" onSubmit={confirm}><p className="eyebrow">YOUR MOVIE NIGHT</p><h3>{movieTitle}</h3><p>{selectedShow.cinema}<br/>{selectedShow.auditorium} · {showDate(selectedShow.startsAt)}<br/>{showTime(selectedShow.startsAt)} WIB</p><p className="seat-hold-note">{savingSeats?"Mengamankan kursi...":expiresAt?`Kursimu ditahan ${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,"0")}`:"Pilih kursi untuk menahannya selama 5 menit."}</p><div className="summary-line"><span>Kursi</span><strong>{seats.join(", ") || "Belum dipilih"}</strong></div><div className="summary-line"><span>Harga tiket</span><span>{rupiah(selectedShow.price)}</span></div><div className="booking-identity"><span>IDENTITAS PEMESAN</span><label>Nama pemesan<input value={customer?.name ?? ""} readOnly/></label><label>Email pemesan<input type="email" value={customer?.email ?? ""} readOnly/></label><small>Otomatis dari akun yang masuk. <Link href="/profile">Kelola profil ↗</Link></small></div><div className="summary-total"><span>Total pemesanan<small>{seats.length} tiket · Tanpa biaya tambahan</small></span><strong>{rupiah(seats.length * selectedShow.price)}</strong></div>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-red" type="submit" disabled={!seats.length || !expiresAt || seconds<=0 || savingSeats || submitting || loadingSeats || !!seatError}>{submitting ? <LoadingIndicator message="Mengonfirmasi tiket..."/> : "Konfirmasi pemesanan"}<Icon name="ticket" size={18}/></button><small className="payment-note">Periksa film, jadwal, dan kursi sebelum mengonfirmasi pemesanan.</small></form></div>}
    </>}
    </fieldset>
  </section>;
}



