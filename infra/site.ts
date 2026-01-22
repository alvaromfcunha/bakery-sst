import { api } from "./api";

export const site = new sst.aws.StaticSite("Site", {
  path: "packages/frontend",
  build: {
    command: "npm run build",
    output: "dist",
  },
  dev: {
    url: "http://localhost:5173"
  },
  environment: {
    VITE_API_URL: api.url,
  },
})
