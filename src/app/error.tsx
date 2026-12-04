"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main className="page-content section-shell empty-state"><p className="eyebrow">A SHORT INTERMISSION</p><h1>Layar sedang beristirahat.</h1><p>Kami belum bisa memuat data. Silakan coba lagi sebentar.</p><button className="button button-red" onClick={reset}>Coba lagi ↗</button></main>;
}
