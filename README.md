# Azure Resource Graph Exporter

An Azure Function (TypeScript, timer-triggered) that queries Azure Resource Graph daily and writes the results as JSON to Azure Blob Storage.

## Architecture

```
Timer Trigger (daily 06:00 UTC)
  → Azure Resource Graph SDK (paginated query)
  → Azure Blob Storage (JSON, date-partitioned)
```

Blobs are stored as: `YYYY/MM/DD/export-<timestamp>.json`

The Function App uses a **system-assigned managed identity** to authenticate to both Azure Blob Storage (Storage Blob Data Owner) and Azure Resource Graph (Reader) — no connection strings or keys required.

## Project structure

```
src/
  functions/
    resourceGraphExport.ts   # Timer-triggered function
  services/
    resourceGraphClient.ts   # ARG query with pagination
    blobStorageClient.ts     # Blob upload helper
infra/
  main.bicep               # Function App + Storage + App Insights
  main.bicepparam           # Parameter file
  roleAssignment.bicep      # Subscription-level Reader role
```

## Prerequisites

- [Node.js 20+](https://nodejs.org/)
- [Azure Functions Core Tools v4](https://learn.microsoft.com/azure/azure-functions/functions-run-local)
- [Azure CLI](https://learn.microsoft.com/cli/azure/install-azure-cli)

## Local development

```bash
npm install
cp local.settings.json local.settings.json  # edit with your values
npm start
```

Edit `local.settings.json` and set:
- `STORAGE_ACCOUNT_URL` — your storage account blob endpoint
- `RESOURCE_GRAPH_QUERY` — the ARG query to run
- `SUBSCRIPTION_IDS` — comma-separated subscription IDs (optional)

## Deploy infrastructure

```bash
./scripts/infra-deploy.sh
```

## Deploy function code

```bash
./scripts/app-deploy.sh
```

## Configuration (App Settings)

| Setting | Description | Default |
|---|---|---|
| `STORAGE_ACCOUNT_URL` | Blob endpoint URL (`https://<account>.blob.core.windows.net`) | *required* |
| `BLOB_CONTAINER_NAME` | Container for exports | `resource-graph-exports` |
| `RESOURCE_GRAPH_QUERY` | ARG query to execute | `Resources \| project id, name, type, ...` |
| `SUBSCRIPTION_IDS` | Comma-separated subscription IDs to scope query | all accessible |
