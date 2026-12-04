import Link from "@/components/app-link";
import { requireUser, isAdmin } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { ProfileForm } from "@/components/profile-form";
import { SignOutButton } from "@/components/signout-button";
import { signOut } from "@/auth";
import { AccountNavigation } from "@/components/account-navigation";

export const metadata = { title: "Profil saya | Gravity Cinema" };

export default async function ProfilePage() {
  const sessionUser = await requireUser("/profile");
  const user = await prisma.user.findUniqueOrThrow({ where: { id: sessionUser.id }, select: { name: true, email: true, phone: true, city: true, role: true, createdAt: true, _count: { select: { bookings: true } } } });
  async function logout() { "use server"; await signOut({ redirectTo: "/" }); }
  return <main className="page-content section-shell profile-page"><AccountNavigation/><p className="eyebrow">YOUR GRAVITY ACCOUNT</p><h1>Ruang untuk ceritamu.</h1><p className="page-description">Kelola profil dan identitas pemesanan dalam satu tempat.</p><div className="profile-layout"><aside className="profile-account"><span className="profile-avatar">{(user.name ?? user.email).slice(0,1).toUpperCase()}</span><h2>{user.name || "Penonton Gravity"}</h2><p>{user.email}</p><span className="demo-pill">Akun penonton</span><div className="profile-stat"><strong>{user._count.bookings}</strong><span>Pemesanan tersimpan</span></div><Link className="text-link" href="/tickets">Lihat tiket saya ↗</Link>{isAdmin(user.role) && <Link className="text-link" href="/admin">Buka dashboard admin ↗</Link>}<form action={logout}><SignOutButton/></form></aside><ProfileForm user={user}/></div></main>;
}

