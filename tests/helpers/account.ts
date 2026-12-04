import "dotenv/config";
import { randomBytes, randomUUID } from "node:crypto";
import { Pool } from "pg";
import type { BrowserContext } from "@playwright/test";

// Test fixtures create ordinary database sessions. No application auth bypass exists.
export async function createTestAccount(context: BrowserContext, name = "Gravity QA User") {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const id = randomUUID();
  const email = `qa-${id}@example.test`;
  const token = randomBytes(32).toString("hex");
  await pool.query('INSERT INTO users (id,name,email,"emailVerified","updatedAt") VALUES ($1,$2,$3,NOW(),NOW())', [id,name,email]);
  await pool.query('INSERT INTO sessions ("sessionToken","userId",expires) VALUES ($1,$2,NOW()+INTERVAL \'1 hour\')', [token,id]);
  await context.addCookies([{ name: "authjs.session-token", value: token, domain: "127.0.0.1", path: "/", httpOnly: true, sameSite: "Lax", secure: false }]);
  await context.setExtraHTTPHeaders({ Origin: "http://127.0.0.1:3100" });
  return {
    id, email, name, pool,
    async cleanup() {
      await pool.query('DELETE FROM booked_seats WHERE "bookingId" IN (SELECT id FROM bookings WHERE "userId"=$1)',[id]);
      await pool.query('DELETE FROM bookings WHERE "userId"=$1',[id]);
      await pool.query('DELETE FROM users WHERE id=$1',[id]);
      await pool.end();
    },
  };
}
