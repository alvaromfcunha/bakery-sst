import { defineConfig } from "drizzle-kit";
import { Resource } from "sst";

export default defineConfig({
  out: "./migrations",
  schema: "./src/db/schema.ts",
  dialect: "postgresql",
  driver: "aws-data-api",
  dbCredentials: {
    database: Resource.DB.database,
    secretArn: Resource.DB.secretArn,
    resourceArn: Resource.DB.clusterArn,
  },
})
