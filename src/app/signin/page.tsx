import Link from "@/components/app-link";
import { auth, googleConfigured, signIn } from "@/auth";
import { safeReturnTo } from "@/lib/access";
import { redirect } from "next/navigation";
import { GoogleSignInButton } from "@/components/google-signin-button";

export const metadata = { title: "Masuk dengan Google | Gravity Cinema" };

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string; error?: string }> }) {
  const params = await searchParams;
  const returnTo = safeReturnTo(params.callbackUrl);
  const session = await auth();
  if (session?.user) redirect(returnTo);
  async function googleSignIn() {
    "use server";
    if (!googleConfigured) return;
    await signIn("google", { redirectTo: returnTo });
  }
  return <main className="page-content section-shell auth-page"><section className="auth-card"><span className="auth-monogram">g</span><p className="eyebrow">YOUR MOVIE NIGHT STARTS HERE</p><h1>Satu akun.<br/>Banyak cerita.</h1><p>Masuk dengan Google untuk memesan kursi, menyimpan tiket, dan melanjutkan pengalamanmu dari perangkat lain.</p>
    {params.error && <div className="form-error" role="alert">Login belum berhasil. Pastikan akun Google memiliki email terverifikasi, lalu coba lagi.</div>}
    <form action={googleSignIn}><GoogleSignInButton disabled={!googleConfigured}/></form>
    {!googleConfigured && <div className="auth-setup-note" role="status">Login Google belum diaktifkan. Pengelola perlu melengkapi konfigurasi Google OAuth terlebih dahulu.</div>}
    <p className="auth-small">Dengan masuk, kamu menyetujui penggunaan data akun sesuai <Link href="/privacy">kebijakan privasi</Link>.</p><Link className="text-link" href="/films">Tetap jelajahi film tanpa masuk ↗</Link>
  </section><aside className="auth-aside"><p className="eyebrow">FEEL EVERY FRAME</p><h2>Kursi favoritmu.<br/>Cerita pilihanmu.</h2><p>Tiket tersimpan di akun. Tidak perlu lagi mengisi identitas setiap kali memesan.</p></aside></main>;
}
