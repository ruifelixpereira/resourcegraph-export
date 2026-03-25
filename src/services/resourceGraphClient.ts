import { ResourceGraphClient, ResourceGraphModels } from "@azure/arm-resourcegraph";
import { DefaultAzureCredential } from "@azure/identity";

const PAGE_SIZE = 1000;

export interface ResourceGraphResult {
  data: Record<string, unknown>[];
  totalRecords: number;
}

/**
 * Executes an Azure Resource Graph query with automatic pagination.
 * Returns all rows across all pages.
 */
export async function queryResourceGraph(
  query: string,
  subscriptions?: string[]
): Promise<ResourceGraphResult> {
  const credential = new DefaultAzureCredential();
  const client = new ResourceGraphClient(credential);

  const allRows: Record<string, unknown>[] = [];
  let skipToken: string | undefined;

  do {
    const options: ResourceGraphModels.QueryRequestOptions = {
      resultFormat: "objectArray",
      top: PAGE_SIZE,
    };
    if (skipToken) {
      options.skipToken = skipToken;
    }

    const response = await client.resources({
      query,
      subscriptions: subscriptions ?? [],
      options,
    });

    const rows = response.data as Record<string, unknown>[];
    allRows.push(...rows);

    skipToken = response.skipToken ?? undefined;
  } while (skipToken);

  return {
    data: allRows,
    totalRecords: allRows.length,
  };
}
