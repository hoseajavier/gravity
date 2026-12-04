import "server-only";
import { auth } from "@/auth";
import { redirect, notFound } from "next/navigation";
import { ADMIN_ENABLED } from "@/lib/features";
import type { Role } from "@/generated/prisma/client";

export function isAdmin(role?: Role) { return ADMIN_ENABLED && (role === "ADMIN" || role === "SUPER_ADMIN"); }

export async function adminPageUser(returnTo: string) {
  if (!ADMIN_ENABLED) notFound();
  const user = await requireUser(returnTo);
  return isAdmin(user.role) ? user : null;
}

export async function requireUser(returnTo: string) {
  const session = await auth();
  if (!session?.user?.id) redirect(`/signin?callbackUrl=${encodeURIComponent(returnTo)}`);
  return session.user;
}

export function sameOrigin(request: Request) {
  const expectedOrigin = new URL(process.env.AUTH_URL ?? request.url).origin;
  return request.headers.get("origin") === expectedOrigin;
}

export function safeReturnTo(value?: string) {
  if (!ADMIN_ENABLED && (value?.split(/[?#]/)[0] === "/admin" || value?.startsWith("/admin/"))) return "/account";
  if (!value || !value.startsWith("/") || value.startsWith("//") || /[\\\x00-\x20]/.test(value) || value.split(/[?#]/)[0] === "/signin") return "/account";
  return value;
}
