"use client";
import Link from "./app-link";
import { usePathname } from "next/navigation";
import { adminMenu } from "@/lib/admin-menu";
import { Icon } from "./icon";

export function AdminContext({ role }: { role: string }) {
  const pathname = usePathname();
  const current = adminMenu.find(item=>item.href === pathname || (item.href !== "/admin" && pathname.startsWith(`${item.href}/`)));
  return <div className="admin-context"><nav aria-label="Lokasi halaman"><Link href="/admin">Admin</Link><Icon name="chevron" size={13}/><span aria-current="page">{current?.label ?? "Halaman admin"}</span></nav><span className="admin-context-role">Akses: {role === "SUPER_ADMIN" ? "Super admin" : "Administrator"}</span></div>;
}
