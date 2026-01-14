import { RDSDataClient } from "@aws-sdk/client-rds-data";
import { drizzle } from "drizzle-orm/aws-data-api/pg";
import { Resource } from "sst";

export const db = drizzle(new RDSDataClient({}), {
  // @ts-expect-error
  database: Resource.DB.database,
  // @ts-expect-error
  secretArn: Resource.DB.secretArn,
  // @ts-expect-error
  resourceArn: Resource.DB.clusterArn,
});
