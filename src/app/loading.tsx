import { LoadingIndicator } from "@/components/loading-indicator";

export default function Loading() {
  return <main className="page-content section-shell page-loading" aria-busy="true"><LoadingIndicator message="Memuat halaman..." detail="Menyiapkan film, jadwal, dan pengalaman menontonmu."/><div className="page-skeleton" aria-hidden="true"><span className="skeleton-heading"/><span className="skeleton-description"/><div>{Array.from({length:4},(_,index)=><span key={index}/>)}</div></div></main>;
}
