#!/usr/bin/env bash

set -euo pipefail
cd "$(dirname "$0")/.." 

npm run build

FUNC_APP_NAME=$(az deployment group show \
  --resource-group rg-arg-export \
  --name main \
  --query properties.outputs.functionAppName.value -o tsv)

func azure functionapp publish $FUNC_APP_NAME