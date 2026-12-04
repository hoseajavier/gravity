"use client";
import { usePathname } from "next/navigation";
import { ADMIN_ENABLED } from "@/lib/features";
import Link from "@/components/app-link";

export function SiteFooter() {
  const pathname = usePathname();
  if (ADMIN_ENABLED && (pathname === "/admin" || pathname.startsWith("/admin/"))) return <footer className="admin-footer"><span>© {new Date().getFullYear()} Gravity Cinema · Admin Console</span><div><Link href="/profile">Profil akun</Link><Link href="/">Lihat website</Link><Link href="/privacy">Privasi</Link></div></footer>;
  return <footer className="site-footer"><div className="footer-inner">
    <div><Link href="/" className="footer-brand">GRAVITY<span>®</span></Link><p>Cerita besar. Layar lebar. Pengalaman yang tinggal.</p></div>
    <div className="footer-links"><Link href="/cinemas">Bioskop kami</Link><Link href="/about">Tentang Gravity</Link><Link href="/privacy">Privasi</Link></div>
  </div><div className="footer-bottom"><span>© {new Date().getFullYear()} Gravity Cinema</span><span>Pengalaman sinema di Jakarta</span><span>MADE FOR THE BIG SCREEN</span></div></footer>;
}


