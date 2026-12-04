import { createTestFilm } from "./helpers/film";
import { test, expect } from "@playwright/test";
import { createTestAccount } from "./helpers/account";

let film: Awaited<ReturnType<typeof createTestFilm>>;
test.beforeEach(async()=>{film=await createTestFilm();});
test.afterEach(async()=>{await film.cleanup();});
let account: Awaited<ReturnType<typeof createTestAccount>> | undefined;
test.afterEach(async () => { if (account) { await account.cleanup(); account = undefined; } });

test("guests can browse but cannot book or access account and admin resources", async ({ page }) => {
  await page.goto(`/films/${film.slug}`);
  await expect(page.getByRole("heading", { level: 1, name: "QA Movie" })).toBeVisible();
  await page.locator(".time-buttons button").first().click();
  await expect(page.getByRole("heading", { name: "Masuk untuk memilih kursimu." })).toBeVisible();
  await expect(page.locator(".seat-map")).toHaveCount(0);
  expect((await page.request.post("/api/bookings", { data: {} })).status()).toBe(401);
  expect((await page.request.get("/api/bookings")).status()).toBe(401);
  expect((await page.request.patch("/api/profile", { data: {} })).status()).toBe(401);
  expect((await page.request.get("/api/admin/summary")).status()).toBe(404);
  await page.goto("/tickets");
  await expect(page).toHaveURL(/\/signin\?callbackUrl=%2Ftickets/);
  await expect(page.getByRole("button", { name: "Lanjutkan dengan Google" })).toBeVisible();
  await page.setViewportSize({ width: 320, height: 740 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  await page.screenshot({ path: ".local/google-signin-mobile.png", fullPage: true });
});

test("database sessions enforce default role, profile ownership, and immediate role changes", async ({ page }) => {
  account = await createTestAccount(page.context(), "QA Profile Owner");
  const sessionResponse = await page.request.get("/api/auth/session");
  const session = await sessionResponse.json();
  expect(session.user.role).toBe("USER");
  expect(session.user.id).toBe(account.id);
  expect((await page.request.get("/api/admin/summary")).status()).toBe(404);
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Adegan ini tidak ditemukan." })).toBeVisible();
  expect((await page.request.patch("/api/profile", { data: { name: "Attacker", role: "ADMIN" } })).status()).toBe(400);
  expect((await page.request.patch("/api/profile", { data: { name: "Attacker", email: "changed@example.test" } })).status()).toBe(400);
  expect((await page.request.patch("/api/profile", { headers: { Origin: "https://untrusted.example" }, data: { name: "QA New Name", phone: "", city: "" } })).status()).toBe(403);
  await page.goto("/profile");
  await page.getByLabel("Nama lengkap").fill("QA Updated Name");
  await page.getByLabel("Kota", { exact: false }).fill("Bandung");
  await page.getByRole("button", { name: "Simpan perubahan" }).click();
  await expect(page.getByRole("status")).toContainText("Profil berhasil disimpan");
  await page.reload();
  await expect(page.getByLabel("Nama lengkap")).toHaveValue("QA Updated Name");
  await expect(page.getByLabel("Email Google")).toHaveValue(account.email);
  await expect(page.getByLabel("Email Google")).toHaveAttribute("readonly", "");
  await account.pool.query("UPDATE users SET role='ADMIN' WHERE id=$1", [account.id]);
  expect((await page.request.get("/api/admin/summary")).status()).toBe(404);
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Adegan ini tidak ditemukan." })).toBeVisible();
  await page.screenshot({ path: ".local/admin-desktop.png", fullPage: true });
  await account.pool.query("UPDATE users SET role='USER' WHERE id=$1", [account.id]);
  expect((await page.request.get("/api/admin/summary")).status()).toBe(404);
  await page.goto("/profile");
  await page.getByRole("button", { name: "Keluar dari akun" }).click();
  await expect(page).toHaveURL("/");
  expect((await page.request.get("/api/bookings")).status()).toBe(401);
});

test("booking identity is server controlled and tickets are isolated per account", async ({ page, browser }) => {
  account = await createTestAccount(page.context(), "QA Ticket Owner");
  const showtimeId = film.showtimeId;
  const occupied = await account.pool.query('SELECT seat FROM booked_seats WHERE "showtimeId"=$1',[showtimeId]);
  const seat = ["E10","E9","E8","E7","E6"].find(value => !occupied.rows.some(row => row.seat === value))!;
  expect((await page.request.put(`/api/showtimes/${showtimeId}/holds`,{data:{seats:[seat]}})).status()).toBe(200);
  const response = await page.request.post("/api/bookings", { data: { showtimeId, seats: [seat], customerName: "Forged Name", customerEmail: "forged@example.test", userId: "another-user", total: 1 } });
  expect(response.status()).toBe(201);
  const { ticket } = await response.json();
  const stored = await account.pool.query('SELECT "userId","customerName","customerEmail",total FROM bookings WHERE code=$1',[ticket.code]);
  expect(stored.rows[0]).toMatchObject({ userId: account.id, customerName: account.name, customerEmail: account.email });
  expect(stored.rows[0].total).toBeGreaterThan(1);
  await page.goto("/tickets");
  await expect(page.locator(".ticket-paper")).toContainText(ticket.code);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.locator(".ticket-paper")).toContainText(ticket.code);
  const otherContext = await browser.newContext({ baseURL: "http://127.0.0.1:3100" });
  const other = await createTestAccount(otherContext, "QA Other Viewer");
  try {
    const ownTickets = await otherContext.request.get("/api/bookings");
    expect((await ownTickets.json()).tickets).toEqual([]);
    const otherPage = await otherContext.newPage();
    await otherPage.goto("/tickets");
    await expect(otherPage.locator(".ticket-paper")).toHaveCount(0);
  } finally { await other.cleanup(); await otherContext.close(); }
});

