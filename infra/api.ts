export const myApi = new sst.aws.Function("MyApi", {
  url: true,
  link: [],
  handler: "packages/backend/src/api.handler",
});
