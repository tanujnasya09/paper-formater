import pg from "pg";
import dotenv from "dotenv";

dotenv.config({ path: "../.env" });
dotenv.config(); // Fallback to current dir

async function wipeDatabase() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("Error: DATABASE_URL is not set in the environment.");
    process.exit(1);
  }

  console.log("Connecting to database to wipe all data...");
  const pool = new pg.Pool({ connectionString });

  try {
    const client = await pool.connect();
    console.log("Connected successfully. Wiping all tables...");

    // Truncate all tables and restart serial sequences
    await client.query(`
      TRUNCATE TABLE 
        users, 
        papers, 
        folders, 
        paper_analytics, 
        batch_ocr_jobs, 
        batch_ocr_files, 
        payments 
      RESTART IDENTITY CASCADE;
    `);

    console.log("Success! All data has been completely removed and sequences reset.");
    client.release();
  } catch (error) {
    console.error("Failed to wipe database:", error);
  } finally {
    await pool.end();
  }
}

wipeDatabase();
