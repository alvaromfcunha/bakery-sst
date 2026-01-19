import { db } from "./db";

export const myApi = new sst.aws.Function("MyApi", {
  url: true,
  link: [db],
  handler: "packages/backend/src/api.handler",
});
