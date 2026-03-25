using 'main.bicep'

param baseName = 'arg-export'
param resourceGraphQuery = 'Resources | project id, name, type, location, resourceGroup, subscriptionId, tags'
param subscriptionIds = ''
param blobContainerName = 'resource-graph-exports'
