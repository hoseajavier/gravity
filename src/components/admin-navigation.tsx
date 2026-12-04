"use client";
import Link from "./app-link";
import { usePathname } from "next/navigation";
import { adminMenu } from "@/lib/admin-menu";
import { Icon } from "./icon";

export function AdminNavigation({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
  const pathname = usePathname();
  return <nav id="admin-primary-navigation" className={`admin-top-navigation ${open ? "is-open" : ""}`} aria-label="Navigasi admin">{adminMenu.map(item=><Link key={item.href} href={item.href} aria-current={(pathname === item.href || (item.href !== "/admin" && pathname.startsWith(`${item.href}/`))) ? "page" : undefined} onClick={onNavigate}><Icon name={item.icon} size={18}/><span>{item.label}<small>{item.description}</small></span></Link>)}</nav>;
}
