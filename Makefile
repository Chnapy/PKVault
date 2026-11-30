
# IrisVault.Core

core-build:
	dotnet build IrisVault.Core

core-test:
	dotnet run --project IrisVault.Core.Tests

core-test-file:
	dotnet run --project IrisVault.Core.Tests -class $(NAME)

# IrisVault.Backend

backend-build:
	dotnet build IrisVault.Backend

backend-run:
	dotnet run --project IrisVault.Backend

backend-publish:
	dotnet publish IrisVault.Backend

# IrisVault.Desktop

desktop-build:
	dotnet build IrisVault.Desktop

desktop-run:
	dotnet run --project IrisVault.Desktop

desktop-publish:
	dotnet publish IrisVault.Desktop

# IrisVault.Mobile

mobile-build:
	dotnet build IrisVault.Mobile

mobile-run:
	dotnet run --project IrisVault.Mobile

mobile-publish:
	dotnet publish IrisVault.Mobile

# IrisVault.Desktop & IrisVault.Mobile

apps-prepare:
	npm run --prefix frontend build && \
	rm -rf IrisVault.Desktop/Resources/wwwroot && \
	cp -r frontend/dist IrisVault.Desktop/Resources/wwwroot && \
	rm -rf IrisVault.Mobile/Resources/Raw/wwwroot && \
	cp -r frontend/dist IrisVault.Mobile/Resources/Raw/wwwroot

# frontend

front-dev:
	npm run dev

front-build:
	npm run build

# Scripts

pkhex-update:
	dotnet run --project Scripts update-pkhex

static-data-generate:
	dotnet run --project Scripts gen-static-data

migration-generate:
	dotnet run --project Scripts gen-migration $(NAME)
