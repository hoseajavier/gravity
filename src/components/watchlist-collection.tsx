"use client";
import { useState } from "react";
import { MovieCard,type MovieCardData } from "./movie-card";
import Link from "./app-link";
export function WatchlistCollection({movies}:{movies:MovieCardData[]}){
 const [items,setItems]=useState(movies),[busy,setBusy]=useState<string|null>(null),[error,setError]=useState("");
 async function remove(id:string){setBusy(id);setError("");try{const response=await fetch(`/api/watchlist/${id}`,{method:"DELETE"});if(!response.ok)throw new Error("Film belum dapat dihapus. Coba lagi.");setItems(current=>current.filter(movie=>movie.id!==id));}catch(reason){setError((reason as Error).message);}finally{setBusy(null);}}
 return <>{error&&<p role="alert" className="form-error">{error}</p>}{items.length?<div className="movie-grid">{items.map(movie=><div key={movie.id} className="watchlist-item"><MovieCard movie={movie}/><button className="text-link" disabled={busy!==null} onClick={()=>remove(movie.id)}>{busy===movie.id?"Menghapus...":"Hapus dari watchlist"}</button></div>)}</div>:<div className="empty-state"><h2>Watchlist masih kosong.</h2><p>Simpan film dari halaman detail untuk menemukannya di sini.</p><Link className="button button-red" href="/films">Jelajahi film</Link></div>}</>;
}
