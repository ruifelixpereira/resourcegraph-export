#!/usr/bin/env bash

set -euo pipefail
cd "$(dirname "$0")/.." 

# Create resource group
az group create --name rg-arg-export --location swedencentral

# Deploy Function App, Storage, App Insights
az deployment group create \
  --resource-group rg-arg-export \
  --template-file infra/main.bicep \
  --parameters infra/main.bicepparam

# Grant the Function App Reader role at subscription level
PRINCIPAL_ID=$(az deployment group show \
  --resource-group rg-arg-export \
  --name main \
  --query properties.outputs.functionAppPrincipalId.value -o tsv)

az deployment sub create \
  --location swedencentral \
  --template-file infra/roleAssignment.bicep \
  --parameters principalId=$PRINCIPAL_ID