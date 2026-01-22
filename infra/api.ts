import { db } from "./db";

const vpc = new sst.aws.Vpc("ApiVpc");
const cluster = new sst.aws.Cluster("ApiCluster", { vpc });

export const api = new sst.aws.Service("Api", {
  cluster,
  link: [db],
  dev: {
    command: "bun run --watch src/api.ts",
    directory: "packages/backend",
    url: "http://localhost:3000/",
  },
  loadBalancer: {
    ports: [{ listen: "80/http", forward: "3000/http" }],
  },
  environment: {
    PORT: "3000",
  },
});
