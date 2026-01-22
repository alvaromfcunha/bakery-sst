import { db } from "./db";

export const api = new sst.aws.Function("Api", {
  url: true,
  link: [db],
  handler: "packages/backend/src/api.handler",
});
