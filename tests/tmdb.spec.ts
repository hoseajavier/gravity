import {test,expect} from "@playwright/test";
import {createTestFilm} from "./helpers/film";
test("catalog is TMDB only and release dates drive tabs; media scroll stays inside the detail page",async({page})=>{
 const film=await createTestFilm();try{
 const response=await page.request.get("/api/movies");const {data}=await response.json();
 expect(data.length).toBeGreaterThan(0);expect(data.every((movie:{tmdbId:number|null})=>movie.tmdbId!==null)).toBeTruthy();
 for(const movie of data){const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Jakarta",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());expect(movie.comingSoon).toBe(!movie.releaseDate||movie.releaseDate>today);}
 expect((await page.request.post("/api/admin/tmdb",{data:{tmdbId:42,featured:true}})).status()).toBe(404);
 expect((await page.goto('/films/'+film.slug))?.status()).toBe(200);
 await expect(page.getByText("Original title: Judul Asli QA",{exact:true})).toBeVisible();
 await expect(page.getByRole("link",{name:"Tonton trailer di YouTube"})).toBeVisible();
 let playerRequests=0;await page.route("https://www.youtube-nocookie.com/**",async route=>{playerRequests++;await route.fulfill({status:200,contentType:"text/html",body:"<html><body>Trailer fixture</body></html>"});});
 await expect(page.locator(".trailer-screen iframe")).toHaveCount(0);expect(playerRequests).toBe(0);
 await page.getByRole("button",{name:"Putar trailer QA Movie"}).click();
 await expect(page.getByTitle("Trailer QA Movie",{exact:true})).toHaveAttribute("src",/youtube-nocookie\.com\/embed\/abcdefghijk/);
 for(const width of [1440,768,375,320]){await page.setViewportSize({width,height:900});for(const name of ["Daftar pemeran","Galeri adegan"]){const region=page.getByRole("region",{name});const result=await region.evaluate(element=>{element.scrollLeft=300;return {scrolls:element.scrollWidth>element.clientWidth,moved:element.scrollLeft>0};});expect(result.scrolls).toBeTruthy();expect(result.moved).toBeTruthy();}expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.screenshot({path:".local/tmdb-detail-scroll-mobile.png",fullPage:true});
 await page.getByRole("button",{name:"Tutup trailer"}).click();await expect(page.locator(".trailer-screen iframe")).toHaveCount(0);await expect(page.getByRole("button",{name:"Putar trailer QA Movie"})).toBeVisible();
 }finally{await film.cleanup();}
});
