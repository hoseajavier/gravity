import { createTestFilm } from "./helpers/film";
import { test, expect } from "@playwright/test";
import { createTestAccount } from "./helpers/account";
let film: Awaited<ReturnType<typeof createTestFilm>>;
test.beforeEach(async()=>{film=await createTestFilm();});
test.afterEach(async()=>{await film.cleanup();});
let account: Awaited<ReturnType<typeof createTestAccount>> | undefined;
test.afterEach(async () => { if (account) await account.cleanup(); });

test("all page layouts remain readable across desktop, tablet and phone", async ({ page }) => {
  test.setTimeout(120000);
  account = await createTestAccount(page.context());
  await page.addInitScript(() => sessionStorage.setItem("gravity-curtain", "1"));
  const routes = ["/", "/films", `/films/${film.slug}`, "/cinemas", "/tickets", "/profile", "/about", "/privacy"];
  for (const width of [1440, 768, 375, 320]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status(), `${route} at ${width}px`).toBe(200);
      await page.evaluate(() => document.fonts.ready);
      const geometry = await page.evaluate(() => {
        const header = document.querySelector("header")!.getBoundingClientRect();
        const main = document.querySelector("main")!.getBoundingClientRect();
        return { overflow: document.documentElement.scrollWidth > window.innerWidth, headerBottom: header.bottom, mainTop: main.top, font: getComputedStyle(document.body).fontFamily, fontsLoaded: document.fonts.check('16px "Manrope Variable"') && document.fonts.check('32px "Oswald Variable"') };
      });
      expect(geometry.overflow, `${route} overflows at ${width}px`).toBe(false);
      expect(geometry.mainTop, `${route} overlaps header at ${width}px`).toBeGreaterThanOrEqual(geometry.headerBottom - 1);
      expect(geometry.font).toContain("Manrope");
      expect(geometry.fontsLoaded).toBe(true);
      if (width === 1440 || width === 375) {
        await page.screenshot({ path: `.local/redesign-${route.replaceAll("/", "_") || "home"}-${width}.png`, fullPage: true, animations: "disabled" });
      }
    }
  }
});

