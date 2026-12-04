import { redirect } from "next/navigation";
import { requireUser, isAdmin } from "@/lib/access";
export default async function AccountHome() {
  const user = await requireUser("/account");
  redirect(isAdmin(user.role) ? "/admin" : "/profile");
}
