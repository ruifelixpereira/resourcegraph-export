I want to export data from Azure Resource Graph to a Storage account blob storage. I want to do this on a regular basis, say every day.

Create me a solution that uses Azure Functions (code-based) implemented in TypeScript with:
- Timer trigger (cron expression) to run daily.
- Use the Azure Resource Graph SDK (@azure/arm-resourcegraph for JS/TS, azure-mgmt-resourcegraph for Python) to query.
- Use the Azure Storage SDK (@azure/storage-blob for JS/TS) to write results to a blob.
- More control over pagination, retries, and output format.
- For Azure Functions use Flex Consumption sku.