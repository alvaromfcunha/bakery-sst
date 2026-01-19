import { RDSDataClient } from "@aws-sdk/client-rds-data";
import { drizzle } from "drizzle-orm/aws-data-api/pg";
import { Resource } from "sst";

export const db = drizzle(new RDSDataClient({}), {
  database: Resource.DB.database,
  secretArn: Resource.DB.secretArn,
  resourceArn: Resource.DB.clusterArn,
});
