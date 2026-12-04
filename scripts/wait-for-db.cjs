const { Pool } = require("pg");
async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 3000 });
  try {
    for (let attempt = 1; attempt <= 60; attempt++) {
      try { await pool.query("SELECT 1"); console.log("PostgreSQL is ready."); return; }
      catch { console.log(`Waiting for PostgreSQL (${attempt}/60)...`); await new Promise(resolve => setTimeout(resolve, 2000)); }
    }
    throw new Error("PostgreSQL did not become ready. Check DATABASE_URL and database service logs.");
  } finally { await pool.end(); }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
