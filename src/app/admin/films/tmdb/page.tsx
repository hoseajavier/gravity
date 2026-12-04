import { redirect } from "next/navigation";
import { adminPageUser } from "@/lib/access";
export default async function LegacyTmdbPage() {
  if (!await adminPageUser("/admin/films")) return null;
  redirect("/admin/films");
}
