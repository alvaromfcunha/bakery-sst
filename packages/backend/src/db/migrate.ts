import { readdir, readFile } from "fs/promises";
import { join } from "path";
import { executeStatement } from "./client";

export const runMigrations = async () => {
  const migrationsDir = join(process.cwd(), "src/db/migrations");
  
  try {
    const files = await readdir(migrationsDir);
    const sqlFiles = files.filter((file) => file.endsWith(".sql")).sort();

    console.log(`Found ${sqlFiles.length} migration files`);

    for (const file of sqlFiles) {
      console.log(`Running migration: ${file}`);
      const filePath = join(migrationsDir, file);
      const sql = await readFile(filePath, "utf-8");
      
      await executeStatement({ sql });
      console.log(`✓ Completed: ${file}`);
    }

    console.log("All migrations completed successfully");
  } catch (error) {
    console.error("Migration failed:", error);
    throw error;
  }
};

// If running directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runMigrations()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}
