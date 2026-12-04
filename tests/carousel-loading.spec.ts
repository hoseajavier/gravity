import { createTestFilm } from "./helpers/film";
import { test, expect } from "@playwright/test";
import { createTestAccount } from "./helpers/account";
let film: Awaited<ReturnType<typeof createTestFilm>>;
test.beforeEach(async()=>{film=await createTestFilm();});
test.afterEach(async()=>{await film.cleanup();});
let account: Awaited<ReturnType<typeof createTestAccount>> | undefined;
test.afterEach(async () => { if (account) { await account.cleanup(); account = undefined; } });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("gravity-curtain", "1"));
});

test("hero arrows, dots, keyboard and swipe select matching movie links", async ({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/");const hero=page.getByRole("region",{name:"Film unggulan"});const link=hero.locator(".hero-actions a").first();const first=await link.getAttribute("href");
 await hero.getByRole("button",{name:"Film berikutnya"}).click();await expect(link).not.toHaveAttribute("href",first!);
 await hero.getByRole("button",{name:"Film sebelumnya"}).click();await expect(link).toHaveAttribute("href",first!);
 await hero.locator(".carousel-dots button").nth(2).click();await expect(hero.locator(".carousel-dots button").nth(2)).toHaveAttribute("aria-current","true");
 await page.keyboard.press("ArrowRight");await expect(hero.locator(".carousel-dots button").nth(3)).toHaveAttribute("aria-current","true");
 await page.setViewportSize({width:375,height:812});await hero.evaluate(element=>{const start=new Touch({identifier:1,target:element,clientX:290,clientY:300});const end=new Touch({identifier:1,target:element,clientX:80,clientY:300});element.dispatchEvent(new TouchEvent("touchstart",{bubbles:true,touches:[start]}));element.dispatchEvent(new TouchEvent("touchend",{bubbles:true,changedTouches:[end]}));});await expect(link).toHaveAttribute("href",first!);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
});

test("autoplay continues at five seconds while hovered and after interaction",async({page})=>{
 await page.emulateMedia({reducedMotion:"no-preference"});await page.clock.install();await page.goto("/");const hero=page.getByRole("region",{name:"Film unggulan"});const link=hero.locator(".hero-actions a").first();
 await expect(hero.getByRole("button",{name:/Jeda carousel|Putar carousel otomatis/})).toHaveCount(0);await hero.hover();await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now())+100));
 await hero.getByRole("button",{name:"Film berikutnya"}).evaluate(element=>(element as HTMLButtonElement).click());const second=await link.getAttribute("href");
 await hero.getByRole("button",{name:"Film sebelumnya"}).evaluate(element=>(element as HTMLButtonElement).click());const first=await link.getAttribute("href");
 await page.clock.fastForward(4999);await expect(link).toHaveAttribute("href",first!);await page.clock.fastForward(1);await expect(link).toHaveAttribute("href",second!);
 await page.clock.fastForward(5000);await expect(link).not.toHaveAttribute("href",second!);
});

test("navigation and seat requests expose contextual loading until data is ready", async ({ page }) => {
  test.setTimeout(90000);
  account = await createTestAccount(page.context());
  let releaseNavigation!: () => void;
  const navigationGate = new Promise<void>(resolve => { releaseNavigation = resolve; });
  await page.route(`**/films/${film.slug}?*`, async route => {
    await navigationGate;
    await route.continue();
  });
  await page.goto("/films");
  await page.getByRole("textbox", { name: "Cari judul film" }).fill("QA Movie");
  await page.locator(".movie-card").click();
  await expect(page.getByText("Memuat halaman...", { exact: true }).first()).toBeVisible();
  releaseNavigation();
  await expect(page.getByRole("heading", { level: 1, name: "QA Movie" })).toBeVisible({timeout:30000});
  await expect(page.locator(".navigation-loading")).toHaveCount(0);
  let releaseSeats!: () => void;
  const seatsGate = new Promise<void>(resolve => { releaseSeats = resolve; });
  await page.route("**/api/showtimes/*/seats", async route => { await seatsGate; await route.continue(); });
  await page.locator(".time-buttons button").first().click();
  await expect(page.getByRole("group",{name:"Pilihan jadwal dan kursi"}).getByRole("status")).toContainText("Memuat denah kursi...");
  await expect(page.getByRole("button", { name: "Konfirmasi pemesanan" })).toBeDisabled();
  releaseSeats();
  await expect(page.getByRole("button", { name: "Kursi A1", exact: true })).toBeVisible();
  await expect(page.getByText("Memuat denah kursi...", { exact: true })).toHaveCount(0);
});




