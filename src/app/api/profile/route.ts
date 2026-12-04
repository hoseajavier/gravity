import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { sameOrigin } from "@/lib/access";

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  if (!sameOrigin(request)) return Response.json({ error: "Permintaan tidak diizinkan." }, { status: 403 });
  let body;
  try { body = await request.json(); } catch { return Response.json({ error: "Data profil tidak valid." }, { status: 400 }); }
  if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).some(key => !["name", "phone", "city"].includes(key))) return Response.json({ error: "Hanya nama, telepon, dan kota yang dapat diubah." }, { status: 400 });
  const { name, phone, city } = body;
  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 80 || typeof phone !== "string" || phone.length > 25 || (phone.trim() && !/^[+\d\s().-]{6,25}$/.test(phone.trim())) || typeof city !== "string" || city.trim().length > 80) return Response.json({ error: "Isi nama 2–80 karakter, nomor telepon yang valid, dan kota maksimal 80 karakter." }, { status: 400 });
  const user = await prisma.user.update({ where: { id: session.user.id }, data: { name: name.trim(), phone: phone.trim() || null, city: city.trim() || null }, select: { name: true, email: true, phone: true, city: true } });
  return Response.json({ user });
}
