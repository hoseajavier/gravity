"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoadingIndicator } from "./loading-indicator";

export function ProfileForm({ user }: { user: { name: string | null; email: string; phone: string | null; city: string | null } }) {
  const [name, setName] = useState(user.name ?? "");
  const [phone, setPhone] = useState(user.phone ?? "");
  const [city, setCity] = useState(user.city ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const router = useRouter();
  async function save(event: React.FormEvent) {
    event.preventDefault(); setSaving(true); setError(""); setSaved(false);
    try {
      const response = await fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, phone, city }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Profil belum berhasil disimpan.");
      setSaved(true); router.refresh();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Gagal menyimpan profil."); }
    finally { setSaving(false); }
  }
  return <form onSubmit={save} className="profile-form"><fieldset disabled={saving}><legend>Informasi pribadi</legend><label>Nama lengkap<input autoComplete="name" required minLength={2} maxLength={80} value={name} onChange={event => { setName(event.target.value); setSaved(false); }}/></label><label>Email Google<input type="email" value={user.email} readOnly aria-describedby="google-email-note"/><small id="google-email-note">Email terhubung ke akun Google dan tidak dapat diubah di sini.</small></label><div className="profile-fields"><label>Nomor telepon <span>(opsional)</span><input type="tel" autoComplete="tel" maxLength={25} value={phone} onChange={event => { setPhone(event.target.value); setSaved(false); }}/></label><label>Kota <span>(opsional)</span><input autoComplete="address-level2" maxLength={80} value={city} onChange={event => { setCity(event.target.value); setSaved(false); }}/></label></div>{error && <p className="form-error" role="alert">{error}</p>}{saved && <p className="profile-saved" role="status">Profil berhasil disimpan. Identitas ini akan digunakan untuk pemesanan berikutnya.</p>}<button className="button button-red" type="submit">{saving ? <LoadingIndicator message="Menyimpan profil..."/> : "Simpan perubahan"}</button></fieldset></form>;
}
