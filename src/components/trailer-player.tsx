"use client";
import { useState } from "react";
import Image from "next/image";

function youtubeId(value: string) {
  try {
    const url=new URL(value);
    if(url.protocol!=="https:" || !["youtube.com","www.youtube.com","youtu.be"].includes(url.hostname))return null;
    const id=url.hostname==="youtu.be"?url.pathname.slice(1):url.pathname==="/watch"?url.searchParams.get("v"):null;
    return id&&/^[\w-]{11}$/.test(id)?id:null;
  }catch{return null;}
}
export function TrailerPlayer({url,title,previewUrl}:{url:string;title:string;previewUrl?:string|null}){
  const [playing,setPlaying]=useState(false);
  const [failed,setFailed]=useState(false);
  const id=youtubeId(url);
  if(!id)return null;
  return <div className="trailer-player"><div className="trailer-screen">{playing&&!failed?<iframe key={id} src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`} title={`Trailer ${title}`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen onError={()=>setFailed(true)}/>:<button type="button" className="trailer-preview" onClick={()=>{setFailed(false);setPlaying(true);}} aria-label={`Putar trailer ${title}`}>{previewUrl&&<Image src={previewUrl} alt="" fill sizes="(max-width: 650px) 100vw, 1100px"/>}<span className="trailer-play-icon" aria-hidden="true">▶</span><span>Putar trailer</span></button>}</div><div className="trailer-player-note"><p>{failed?"Trailer belum dapat dimuat. Coba lagi atau buka di YouTube.":"Jika trailer tidak dapat diputar di sini, gunakan tautan YouTube di atas."}</p>{playing&&<button type="button" onClick={()=>{setPlaying(false);setFailed(false);}}>Tutup trailer</button>}</div></div>;
}
