"use client";
import Link from "./app-link";
import { usePathname } from "next/navigation";
import { Icon } from "./icon";

export function AccountNavigation() {
  const pathname = usePathname();
  return <nav className="account-navigation" aria-label="Navigasi akun"><Link href="/profile" aria-current={pathname === "/profile" ? "page" : undefined}>Profil saya</Link><Link href="/watchlist" aria-current={pathname === "/watchlist" ? "page" : undefined}>Watchlist</Link><Link href="/tickets" aria-current={pathname.startsWith("/tickets") ? "page" : undefined}><Icon name="ticket" size={17}/>Tiket saya</Link><Link href="/films">Cari film<Icon name="arrow" size={16}/></Link></nav>;
}
