const vpc = new sst.aws.Vpc("DBVpc");
export const db = new sst.aws.Aurora("DB", {
  engine: "postgres",
  dataApi: true,
  scaling: {
    min: "0.5 ACU",
    max: "1 ACU",
  },
  vpc,
  version: "17.4"
});
