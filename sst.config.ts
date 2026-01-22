/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  app(input) {
    return {
      name: "bakery-sst",
      removal: input?.stage === "production" ? "retain" : "remove",
      protect: ["production"].includes(input?.stage),
      home: "aws",
    };
  },
  async run() {
    await import("./infra/db");
    const api = await import("./infra/api");
    const site = await import("./infra/site");

    return {
      API_URL: api.api.url,
      SITE_URL: site.site.url,
    }
  },
});
