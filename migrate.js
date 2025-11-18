import fs from "fs";
import path from "path";
import pkg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Client } = pkg;

async function runMigrations() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  });

  try {
    console.log("📡 Connecting to database...");
    await client.connect();

    const migrationsDir = path.join(process.cwd(), "migrations");
    const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith(".sql"));

    if (files.length === 0) {
      console.log("⚠️ No migration files found.");
      return;
    }

    for (const file of files) {
      const filePath = path.join(migrationsDir, file);
      const sql = fs.readFileSync(filePath, "utf8");

      console.log(`🚀 Running migration: ${file}`);
      await client.query(sql);
      console.log(`✅ Migration complete: ${file}`);
    }
  } catch (error) {
    console.error("❌ Migration failed:", error);
  } finally {
    await client.end();
    console.log("🔌 Database connection closed.");
  }
}

runMigrations();
