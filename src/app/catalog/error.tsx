"use client";

export default function CatalogError({ reset }: { reset: () => void }) {
  return <main className="mx-auto max-w-5xl px-6 py-16">
    <h1 className="text-3xl font-black">Katalog belum tersedia</h1>
    <p className="mt-4">Tidak dapat memuat film saat ini. Silakan coba lagi.</p>
    <button onClick={reset} className="mt-6 rounded bg-black px-5 py-3 font-bold text-yellow-300">Coba lagi</button>
  </main>;
}
