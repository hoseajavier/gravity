import { ADMIN_ENABLED } from "@/lib/features";
export async function POST() {
  if (!ADMIN_ENABLED) return Response.json({ error: "Halaman tidak ditemukan." }, { status: 404 });
  return Response.json({ error: "Katalog TMDB diperbarui otomatis. Penambahan film manual sudah dinonaktifkan." }, { status: 410 });
}
