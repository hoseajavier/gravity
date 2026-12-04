import { test, expect } from "@playwright/test";
import { createTestAccount } from "./helpers/account";

let account: Awaited<ReturnType<typeof createTestAccount>> | undefined;
test.afterEach(async () => { if (account) { await account.cleanup(); account = undefined; } });

test("users navigate between profile and tickets through account menus", async ({ page }) => {
  account = await createTestAccount(page.context());
  await page.goto("/account");
  await expect(page).toHaveURL("/profile");
  await expect(page.getByRole("link", { name: "Dashboard admin", exact: true })).toHaveCount(0);
  await page.getByRole("navigation", { name: "Navigasi akun" }).getByRole("link", { name: "Tiket saya" }).click();
  await expect(page).toHaveURL("/tickets");
  await page.getByRole("button", { name: "Menu akun" }).click();
  const menu = page.getByRole("navigation", { name: "Menu akun" });
  await expect(menu.getByRole("link", { name: "Dashboard admin" })).toHaveCount(0);
  await menu.getByRole("link", { name: "Profil saya" }).click();
  await expect(page).toHaveURL("/profile");
  await expect(page.locator(".account-dropdown")).toHaveCount(0);
  await page.getByRole("button", { name: "Menu akun" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Menu akun" })).toBeFocused();
  await page.setViewportSize({ width: 320, height: 800 });
  await page.getByRole("button", { name: "Menu akun" }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
});

test("all roles use viewer navigation while admin pages are disabled",async({page})=>{
 account=await createTestAccount(page.context());
 for(const role of ["USER","ADMIN","SUPER_ADMIN"]){await account.pool.query('UPDATE users SET role=$1 WHERE id=$2',[role,account.id]);await page.goto("/account");await expect(page).toHaveURL("/profile");await expect(page.getByRole("link",{name:"Dashboard admin",exact:true})).toHaveCount(0);await page.getByRole("button",{name:"Menu akun"}).click();await expect(page.getByRole("navigation",{name:"Menu akun"}).getByRole("link")).toHaveCount(2);await page.keyboard.press("Escape");for(const route of ["/admin","/admin/films","/admin/showtimes","/admin/cinemas","/admin/bookings","/admin/users","/admin/films/tmdb"]){await page.goto(route);await expect(page.getByRole("heading",{name:"Adegan ini tidak ditemukan."})).toBeVisible();await expect(page.getByRole("navigation",{name:"Navigasi admin"})).toHaveCount(0);}}
});
