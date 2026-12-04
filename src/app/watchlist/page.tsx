import { requireUser } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { isComingSoon } from "@/lib/movie-status";
import { AccountNavigation } from "@/components/account-navigation";
import { WatchlistCollection } from "@/components/watchlist-collection";
export const metadata={title:"Watchlist | Gravity Cinema"};
export default async function WatchlistPage(){
 const user=await requireUser("/watchlist");
 const entries=await prisma.watchlist.findMany({where:{userId:user.id},include:{movie:true},orderBy:{createdAt:"desc"}});
 return <main className="page-content section-shell tickets-page"><AccountNavigation/><p className="eyebrow">SAVED FOR YOUR NEXT MOVIE NIGHT</p><h1>Watchlist saya.</h1><p className="page-description">Simpan cerita yang ingin kamu tonton, lalu kembali saat waktunya tepat.</p><WatchlistCollection movies={entries.map(({movie})=>({...movie,comingSoon:isComingSoon(movie.releaseDate)}))}/></main>;
}
