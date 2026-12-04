"use client";
import { ADMIN_ENABLED } from "@/lib/features";
import Link from "./app-link";
import { useEffect, useRef, useState } from "react";

export function AccountMenu({ name, role }: { name: string; role: string }) {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const admin = ADMIN_ENABLED && (role === "ADMIN" || role === "SUPER_ADMIN");
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => { if (!container.current?.contains(event.target as Node)) setOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [open]);
  return <div className="account-menu" ref={container}><button ref={trigger} className="account-link" aria-label="Menu akun" aria-expanded={open} aria-controls="gravity-account-menu" onClick={() => setOpen(value=>!value)}><span>{name.slice(0,1).toUpperCase()}</span></button>{open && <div className="account-dropdown" id="gravity-account-menu"><div className="account-dropdown-identity"><strong>{name}</strong><span>{admin ? role === "SUPER_ADMIN" ? "Super admin" : "Administrator" : "Akun penonton"}</span></div><nav aria-label="Menu akun" onClick={()=>setOpen(false)}><Link href="/profile">Profil saya</Link><Link href="/watchlist">Watchlist</Link><Link href="/tickets">Tiket saya</Link>{admin && <><span className="account-menu-divider"/><Link href="/admin">Dashboard admin</Link><Link href="/admin/bookings">Pemesanan pelanggan</Link></>}</nav></div>}</div>;
}
