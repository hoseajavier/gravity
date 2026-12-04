"use client";

import { ADMIN_ENABLED } from "@/lib/features";
import Link from "@/components/app-link";
import { usePathname } from "next/navigation";
import { Icon } from "./icon";
import { AccountMenu } from "./account-menu";
import { AdminHeader } from "./admin-header";

export function SiteHeader({ user }: { user: { name: string; role: string } | null }) {
  const pathname = usePathname();
  const admin = ADMIN_ENABLED && (user?.role === "ADMIN" || user?.role === "SUPER_ADMIN");
  if (admin && user && (pathname === "/admin" || pathname.startsWith("/admin/"))) return <AdminHeader user={user}/>;
  return <header className="site-header"><div className="header-inner">
    <Link href="/" className="brand" aria-label="Gravity Cinema, beranda"><span className="brand-mark">g<span /></span>GRAVITY<span className="brand-sub">CINEMA</span></Link>
    <nav aria-label="Navigasi utama">
      <Link className={pathname === "/" ? "active" : ""} href="/">Beranda</Link>
      <Link className={pathname.startsWith("/films") ? "active" : ""} href="/films">Film</Link>
      <Link className={pathname === "/cinemas" ? "active" : ""} href="/cinemas">Bioskop</Link>
    </nav>
    <div className="header-actions">{admin ? <Link className="header-dashboard" href="/admin" aria-label="Dashboard admin"><Icon name="screen" size={17}/><span>Dashboard</span></Link> : <Link className="header-ticket" href="/tickets" aria-label="Tiket saya"><Icon name="ticket" size={17}/><span>Tiket saya</span></Link>}{user ? <AccountMenu name={user.name} role={user.role}/> : <Link className="header-signin" href="/signin">Masuk</Link>}</div>
  </div></header>;
}

