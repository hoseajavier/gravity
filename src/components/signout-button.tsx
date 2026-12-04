"use client";
import { useFormStatus } from "react-dom";
import { LoadingIndicator } from "./loading-indicator";
export function SignOutButton() {
  const { pending } = useFormStatus();
  return <button className="button button-outline" type="submit" disabled={pending}>{pending ? <LoadingIndicator message="Mengakhiri sesi..."/> : "Keluar dari akun"}</button>;
}
