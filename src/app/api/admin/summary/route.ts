import { auth } from "@/auth";
import { isAdmin } from "@/lib/access";
import { adminSummary } from "@/lib/admin";
import { ADMIN_ENABLED } from "@/lib/features";
export async function GET() {
  if (!ADMIN_ENABLED) return Response.json({ error: "Halaman tidak ditemukan." }, { status: 404 });
  const session = await auth();
  if (!session?.user) return Response.json({ error: "Silakan masuk." }, { status: 401 });
  if (!isAdmin(session.user.role)) return Response.json({ error: "Akses khusus admin." }, { status: 403 });
  const { users, movies, cinemas, bookings } = await adminSummary();
  return Response.json({ users, movies, cinemas, bookings }, { headers: { "Cache-Control": "no-store" } });
}
