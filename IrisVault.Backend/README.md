# IrisVault.Backend

Backend used by Docker export (x64/arm64).

All Iris Vault logic is in [IrisVault.Core](../IrisVault.Core/README.md), which is used by backend.
Checkout Core documentation before working on backend.

Dependencies & versions can be found in [IrisVault.Backend.csproj](./IrisVault.Backend.csproj).

## Dev

```sh
dotnet run --project IrisVault.Backend
# or
make backend-run
```
