import { RDSDataClient, ExecuteStatementCommand, SqlParameter } from "@aws-sdk/client-rds-data";
import { Resource } from "sst";

let client: RDSDataClient;

export const getClient = () => {
  if (!client) {
    client = new RDSDataClient({
      region: process.env.AWS_REGION || "us-east-1",
    });
  }
  return client;
};

export interface QueryParams {
  sql: string;
  parameters?: SqlParameter[];
}

export const executeQuery = async <T = unknown>(params: QueryParams): Promise<T[]> => {
  const client = getClient();
  
  const command = new ExecuteStatementCommand({
    resourceArn: Resource.DB.clusterArn,
    secretArn: Resource.DB.secretArn,
    database: Resource.DB.database,
    sql: params.sql,
    parameters: params.parameters,
    includeResultMetadata: true,
  });

  const response = await client.send(command);
  
  if (!response.records || !response.columnMetadata) {
    return [];
  }

  const columnNames = response.columnMetadata.map((col) => col.name || "");
  
  return response.records.map((record) => {
    const row: any = {};
    record.forEach((field, index) => {
      const columnName = columnNames[index];
      if (field.stringValue !== undefined) {
        row[columnName] = field.stringValue;
      } else if (field.longValue !== undefined) {
        row[columnName] = field.longValue;
      } else if (field.booleanValue !== undefined) {
        row[columnName] = field.booleanValue;
      } else if (field.isNull) {
        row[columnName] = null;
      }
    });
    return row as T;
  });
};

export const executeStatement = async (params: QueryParams): Promise<void> => {
  const client = getClient();
  
  const command = new ExecuteStatementCommand({
    resourceArn: Resource.DB.clusterArn,
    secretArn: Resource.DB.secretArn,
    database: Resource.DB.database,
    sql: params.sql,
    parameters: params.parameters,
  });

  await client.send(command);
};
