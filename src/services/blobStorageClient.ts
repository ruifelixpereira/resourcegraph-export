import {
  BlobServiceClient,
  ContainerClient,
} from "@azure/storage-blob";
import { DefaultAzureCredential } from "@azure/identity";

/**
 * Uploads JSON data to Azure Blob Storage.
 * Creates the container if it doesn't exist.
 */
export async function uploadJsonToBlob(
  storageAccountUrl: string,
  containerName: string,
  blobName: string,
  data: unknown
): Promise<string> {
  const credential = new DefaultAzureCredential();
  const blobServiceClient = new BlobServiceClient(
    storageAccountUrl,
    credential
  );

  const containerClient: ContainerClient =
    blobServiceClient.getContainerClient(containerName);
  await containerClient.createIfNotExists();

  const blockBlobClient = containerClient.getBlockBlobClient(blobName);

  const content = JSON.stringify(data, null, 2);
  const buffer = Buffer.from(content, "utf-8");

  await blockBlobClient.upload(buffer, buffer.length, {
    blobHTTPHeaders: { blobContentType: "application/json" },
  });

  return blockBlobClient.url;
}
