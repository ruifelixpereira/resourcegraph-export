import { app, InvocationContext, Timer } from "@azure/functions";
import { queryResourceGraph } from "../services/resourceGraphClient";
import { uploadJsonToBlob } from "../services/blobStorageClient";

const RESOURCE_GRAPH_QUERY =
  process.env["RESOURCE_GRAPH_QUERY"] ??
  "Resources | project id, name, type, location, resourceGroup, subscriptionId, tags";

const STORAGE_ACCOUNT_URL = process.env["STORAGE_ACCOUNT_URL"] ?? "";
const CONTAINER_NAME = process.env["BLOB_CONTAINER_NAME"] ?? "resource-graph-exports";
const SUBSCRIPTIONS = process.env["SUBSCRIPTION_IDS"]
  ? process.env["SUBSCRIPTION_IDS"].split(",").map((s) => s.trim())
  : undefined;

export async function resourceGraphExport(
  _timer: Timer,
  context: InvocationContext
): Promise<void> {
  const runTimestamp = new Date().toISOString();
  context.log(`Resource Graph export started at ${runTimestamp}`);

  if (!STORAGE_ACCOUNT_URL) {
    throw new Error(
      "STORAGE_ACCOUNT_URL app setting is required (e.g. https://<account>.blob.core.windows.net)"
    );
  }

  // 1. Query Azure Resource Graph
  context.log(`Executing query: ${RESOURCE_GRAPH_QUERY}`);
  const result = await queryResourceGraph(RESOURCE_GRAPH_QUERY, SUBSCRIPTIONS);
  context.log(`Query returned ${result.totalRecords} records`);

  // 2. Build blob name with date partition: YYYY/MM/DD/export-<timestamp>.json
  const now = new Date();
  const datePath = [
    now.getUTCFullYear(),
    String(now.getUTCMonth() + 1).padStart(2, "0"),
    String(now.getUTCDate()).padStart(2, "0"),
  ].join("/");
  const blobName = `${datePath}/export-${now.toISOString().replace(/[:.]/g, "-")}.json`;

  // 3. Upload to Blob Storage
  const blobUrl = await uploadJsonToBlob(
    STORAGE_ACCOUNT_URL,
    CONTAINER_NAME,
    blobName,
    {
      exportedAt: runTimestamp,
      query: RESOURCE_GRAPH_QUERY,
      totalRecords: result.totalRecords,
      data: result.data,
    }
  );

  context.log(`Export uploaded to ${blobUrl}`);
}

app.timer("resourceGraphExport", {
  // Every day at 06:00 UTC
  schedule: "0 0 6 * * *",
  runOnStartup: false,
  handler: resourceGraphExport,
});
