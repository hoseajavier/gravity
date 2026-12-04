import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { auth } from "@/auth";
import { SiteFooter } from "@/components/site-footer";
import "./globals.css";
import "@fontsource-variable/manrope";
import "@fontsource-variable/oswald";
export const metadata: Metadata = { title: "Gravity Cinema | Feel Every Frame", description: "Pilih film, jadwal, dan kursi favoritmu. Temukan film pilihan dan pesan tiket bioskop Gravity di Jakarta." };
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  return <html lang="id"><body><a className="skip-content" href="#main-content">Lewati navigasi</a><SiteHeader user={session?.user ? { name: session.user.name ?? session.user.email ?? "Akun", role: session.user.role } : null}/><div id="main-content">{children}</div><SiteFooter/></body></html>;
}
