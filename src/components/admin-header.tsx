"use client";
import Link from "./app-link";
import { useEffect, useRef, useState } from "react";
import { AdminNavigation } from "./admin-navigation";
import { AccountMenu } from "./account-menu";
import { Icon } from "./icon";

export function AdminHeader({ user }: { user: { name: string; role: string } }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); toggle.current?.focus(); } };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [open]);
  return <header className="admin-site-header"><div className="admin-topbar"><Link href="/admin" className="admin-brand" aria-label="Dashboard admin"><span className="admin-brand-mark">g</span><span>GRAVITY<small>ADMIN CONSOLE</small></span></Link><span className="admin-header-role"><span className="live-dot"/>{user.role === "SUPER_ADMIN" ? "Super admin" : "Administrator"}</span><div className="admin-header-actions"><Link className="admin-view-site" href="/" aria-label="Lihat website bioskop"><Icon name="screen" size={17}/><span>Lihat website</span><Icon name="arrow" size={15}/></Link><AccountMenu name={user.name} role={user.role}/><button ref={toggle} className="admin-menu-toggle" aria-label={open ? "Tutup menu admin" : "Buka menu admin"} aria-expanded={open} aria-controls="admin-primary-navigation" onClick={()=>setOpen(value=>!value)}>{open ? <Icon name="close"/> : <svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" fill="none" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>}</button></div></div><AdminNavigation open={open} onNavigate={()=>setOpen(false)}/></header>;
}
