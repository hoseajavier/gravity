import { test,expect } from "@playwright/test";
import { createTestFilm } from "./helpers/film";
import { createTestAccount } from "./helpers/account";

test("discovery filters, persistent watchlist and ticket history work on mobile",async({page})=>{
 test.setTimeout(120000);
 const film=await createTestFilm(),account=await createTestAccount(page.context());
 try{
  await page.goto("/films");
  await page.getByRole("tab",{name:/Semua film/}).click();
  await page.getByRole("textbox",{name:"Cari judul film"}).fill("Judul Asli QA");
  await page.getByRole("combobox",{name:"Filter tahun rilis"}).selectOption("2000");
  await page.getByRole("combobox",{name:"Filter genre"}).selectOption("Action");
  await page.getByRole("combobox",{name:"Urutkan film"}).selectOption("title");
  await expect(page.locator(".movie-card")).toHaveCount(1);
  await page.setViewportSize({width:320,height:740});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  await page.screenshot({path:".local/discovery-filters-mobile.png",fullPage:true});
  await page.locator(".movie-card").click();
  await page.getByRole("button",{name:"+ Simpan ke watchlist"}).click();
  await expect(page.getByRole("button",{name:"Tersimpan di watchlist"})).toHaveAttribute("aria-pressed","true");
  await page.goto("/watchlist");await expect(page.locator(".movie-card")).toContainText("QA Movie");
  await page.reload();await expect(page.locator(".movie-card")).toHaveCount(1);
  await page.getByRole("button",{name:"Hapus dari watchlist"}).click();
  await expect(page.getByRole("heading",{name:"Watchlist masih kosong."})).toBeVisible();
  await page.goto(`/films/${film.slug}`);
  // Use the fixture's own schedule, independent of automatic schedules.
  await page.request.put(`/api/showtimes/${film.showtimeId}/holds`,{data:{seats:["A1","A2"]}});
  const response=await page.request.post("/api/bookings",{data:{showtimeId:film.showtimeId,seats:["A1","A2"]}});
  expect(response.status()).toBe(201);const {ticket}=await response.json();
  await page.goto("/tickets");await expect(page.locator(".ticket-paper")).toContainText(ticket.code);
  await page.getByRole("link",{name:"Lihat detail tiket"}).click();
  await expect(page.locator(".ticket-full")).toContainText(account.email);
  await expect(page.locator(".ticket-full")).toContainText("A1, A2");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  await page.screenshot({path:".local/ticket-detail-mobile.png",fullPage:true});
  await page.getByRole("button",{name:"Batalkan pemesanan",exact:true}).click();
  await page.getByRole("button",{name:"Tetap simpan tiket"}).click();
  await expect(page.locator(".ticket-status")).toHaveText("Mendatang");
  await page.getByRole("button",{name:"Batalkan pemesanan",exact:true}).click();
  await page.getByRole("button",{name:"Ya, batalkan pemesanan"}).click();
  await expect(page.locator(".ticket-status")).toHaveText("Dibatalkan");
  await expect(page.locator(".ticket-full")).toContainText("A1, A2");
  await page.goto("/tickets");await page.getByRole("tab",{name:/Dibatalkan/}).click();
  await expect(page.locator(".ticket-paper")).toContainText(ticket.code);
  const seats=await page.request.get(`/api/showtimes/${film.showtimeId}/seats`);expect((await seats.json()).seats).not.toContain("A1");
  // A separate past booking verifies the completed history and cancellation cutoff.
  await account.pool.query('UPDATE showtimes SET "startsAt"=$1 WHERE id=$2',[new Date(Date.now()-60000).toISOString(),film.showtimeId]);
  await account.pool.query('UPDATE bookings SET "cancelledAt"=NULL WHERE code=$1',[ticket.code]);
  await page.reload();await page.getByRole("tab",{name:/Selesai/}).click();await expect(page.locator(".ticket-paper")).toContainText(ticket.code);
  expect((await page.request.delete(`/api/bookings/${ticket.code}`)).status()).toBe(409);
 }finally{await account.cleanup();await film.cleanup();}
});

test("holds serialize competing users, expire, release and protect ticket ownership",async({page,browser})=>{
 test.setTimeout(120000);
 const film=await createTestFilm(),first=await createTestAccount(page.context());
 const otherContext=await browser.newContext({baseURL:"http://127.0.0.1:3100"}),other=await createTestAccount(otherContext);
 const guest=await browser.newContext({baseURL:"http://127.0.0.1:3100",extraHTTPHeaders:{Origin:"http://127.0.0.1:3100"}});
 const hold=`/api/showtimes/${film.showtimeId}/holds`,seatsUrl=`/api/showtimes/${film.showtimeId}/seats`;
 try{
  expect((await guest.request.put(hold,{data:{seats:["A1"]}})).status()).toBe(401);
  expect((await guest.request.put(`/api/watchlist/${film.id}`)).status()).toBe(401);
  expect((await page.request.put(hold,{headers:{Origin:"https://bad.example"},data:{seats:["A1"]}})).status()).toBe(403);
  expect((await page.request.put(hold,{data:{seats:["Z99"]}})).status()).toBe(400);
  const race=await Promise.all([page.request.put(hold,{data:{seats:["A1"]}}),otherContext.request.put(hold,{data:{seats:["A1"]}})]);
  expect(race.map(item=>item.status()).sort()).toEqual([200,409]);
  const winner=race[0].status()===200?page.request:otherContext.request,loser=race[0].status()===200?otherContext.request:page.request;
  const initial=await (await winner.get(seatsUrl)).json();expect(initial.ownSeats).toEqual(["A1"]);
  const changed=await winner.put(hold,{data:{seats:["A1","A2"]}});expect((await changed.json()).expiresAt).toBe(initial.expiresAt);
  expect((await (await loser.get(seatsUrl)).json()).heldSeats).toContain("A1");
  expect((await loser.post("/api/bookings",{data:{showtimeId:film.showtimeId,seats:["A1"]}})).status()).toBe(409);
  await first.pool.query('UPDATE seat_holds SET "expiresAt"=$1 WHERE "showtimeId"=$2',[new Date(Date.now()-1000).toISOString(),film.showtimeId]);
  expect((await winner.post("/api/bookings",{data:{showtimeId:film.showtimeId,seats:["A1"]}})).status()).toBe(409);
  expect((await loser.put(hold,{data:{seats:["A1"]}})).status()).toBe(200);
  expect((await loser.delete(hold)).status()).toBe(200);
  expect((await winner.put(hold,{data:{seats:["A1"]}})).status()).toBe(200);
  const response=await winner.post("/api/bookings",{data:{showtimeId:film.showtimeId,seats:["A1"]}});expect(response.status()).toBe(201);
  const {ticket}=await response.json();
  expect((await loser.delete(`/api/bookings/${ticket.code}`)).status()).toBe(404);
  const privatePage=await loser.get(`/tickets/${ticket.code}`);expect(await privatePage.text()).toContain("Adegan ini tidak ditemukan.");expect(await privatePage.text()).not.toContain('class="ticket-paper ticket-full"');
  expect((await winner.delete(`/api/bookings/${ticket.code}`)).status()).toBe(200);
  expect((await winner.delete(`/api/bookings/${ticket.code}`)).status()).toBe(200);
  expect((await loser.put(hold,{data:{seats:["A1"]}})).status()).toBe(200);
  await loser.delete(hold);
  await page.goto(`/films/${film.slug}`);
  await page.locator(".time-buttons button").first().click();
  await expect(page.locator(".seat-map")).toBeVisible();
  await page.locator(".seat:not(:disabled)").first().click();
  await expect(page.locator(".seat-hold-note")).toContainText("Kursimu ditahan");
  await first.pool.query('UPDATE seat_holds SET "expiresAt"=$1 WHERE "userId"=$2',[new Date(Date.now()+2500).toISOString(),first.id]);
  await page.locator(".seat:not(:disabled):not(.selected)").first().click();
  await expect(page.locator(".booking-section").getByRole("alert")).toContainText("Waktu pemilihan kursi habis",{timeout:10000});
  await page.locator(".seat:not(:disabled)").first().click();
  await expect(page.locator(".seat-hold-note")).toContainText("Kursimu ditahan");
  const live=await first.pool.query('SELECT "showtimeId" FROM seat_holds WHERE "userId"=$1',[first.id]);expect(live.rowCount).toBeGreaterThan(0);
  await page.goto("/watchlist");
  await expect.poll(async()=>Number((await first.pool.query('SELECT COUNT(*) FROM seat_holds WHERE "userId"=$1',[first.id])).rows[0].count)).toBe(0);
 }finally{await other.cleanup();await first.cleanup();await otherContext.close();await guest.close();await film.cleanup();}
});
