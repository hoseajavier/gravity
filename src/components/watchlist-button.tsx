"use client";
import { useState } from "react";
import Link from "./app-link";
export function WatchlistButton({movieId,slug,saved,loggedIn}:{movieId:string;slug:string;saved:boolean;loggedIn:boolean}) {
 const [active,setActive]=useState(saved),[busy,setBusy]=useState(false),[error,setError]=useState("");
 async function toggle(){setBusy(true);setError("");try{
  const response=await fetch(`/api/watchlist/${movieId}`,{method:active?"DELETE":"PUT"});const data=await response.json();if(!response.ok)throw new Error(data.error);setActive(data.saved);
 }catch(reason){setError(reason instanceof Error?reason.message:"Gagal menyimpan film.");}finally{setBusy(false);}}
 return <div className="watchlist-action">{loggedIn?<button className="button button-outline" onClick={toggle} disabled={busy} aria-pressed={active}>{busy?"Menyimpan...":active?"Tersimpan di watchlist":"+ Simpan ke watchlist"}</button>:<Link className="button button-outline" href={`/signin?callbackUrl=${encodeURIComponent(`/films/${slug}`)}`}>Masuk untuk menyimpan film</Link>}{error&&<p role="alert" className="form-error">{error}</p>}</div>;
}
