# IrisVault.Desktop

Desktop package for Windows/Linux/macOS app, including all variants (x64/arm64, flatpak, appimage, etc).

All Iris Vault logic is in [IrisVault.Core](../IrisVault.Core/README.md), which is used by desktop.
Checkout Core documentation before working on desktop.

Dependencies & versions can be found in [IrisVault.Desktop.csproj](./IrisVault.Desktop.csproj).

## Dev

```sh
dotnet run --project IrisVault.Desktop
# or
make desktop-run
```
