# syntax=docker/dockerfile:1.7-labs

# core builder
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS core-builder

WORKDIR /src

RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

COPY [".config", ".config"]
COPY ["Directory.Build.props", "."]
COPY ["IrisVault.Core/IrisVault.Core.csproj", "IrisVault.Core/"]

RUN dotnet restore "IrisVault.Core/IrisVault.Core.csproj"

COPY ./IrisVault.Core ./IrisVault.Core

RUN dotnet build "IrisVault.Core/IrisVault.Core.csproj"

# backend builder
FROM core-builder AS backend-builder

WORKDIR /src

COPY ["IrisVault.Backend/IrisVault.Backend.csproj", "IrisVault.Backend/"]

RUN dotnet restore "IrisVault.Backend/IrisVault.Backend.csproj"

COPY ./IrisVault.Backend ./IrisVault.Backend

RUN dotnet build "IrisVault.Backend/IrisVault.Backend.csproj"

# core test
FROM core-builder AS core-test

COPY ["IrisVault.Core.Tests/IrisVault.Core.Tests.csproj", "IrisVault.Core.Tests/"]

RUN dotnet restore "IrisVault.Core.Tests/IrisVault.Core.Tests.csproj"

COPY ./global.json ./global.json
COPY ./IrisVault.Core.Tests ./IrisVault.Core.Tests

RUN dotnet build "IrisVault.Core.Tests/IrisVault.Core.Tests.csproj"

# tests
RUN dotnet test --project "./IrisVault.Core.Tests/IrisVault.Core.Tests.csproj" --no-restore --no-build

# backend publish
FROM backend-builder AS backend-publish

RUN dotnet publish "IrisVault.Backend/IrisVault.Backend.csproj" -c Release -o /app/publish

# frontend builder
FROM node:22-alpine AS frontend-builder

WORKDIR /app

# pinned version required
# https://github.com/npm/cli/issues/9151
RUN npm i -g npm@11.10.0

COPY frontend/package.json frontend/package-lock.json ./

RUN npm ci

COPY frontend .

RUN npm run gen:routes

COPY IrisVault.Core/swagger.json .

# generate SDK
ARG VITE_OPENAPI_PATH=swagger.json
ENV VITE_OPENAPI_PATH=$VITE_OPENAPI_PATH

RUN npm run gen:sdk:basic

RUN npm run gen:css:dts

COPY ./docs/functional ./_docs

ENV DOCS_PATH=./_docs

RUN npm run gen:docs

# frontend check
FROM frontend-builder AS frontend-check

RUN npm run c:type

RUN npm run test

RUN npm run c:lint

RUN npm run c:translate

# frontend publish
FROM frontend-builder AS frontend-publish

# build
RUN npm run build

# desktop builder
FROM core-builder AS desktop-builder

WORKDIR /src

COPY ["IrisVault.Desktop/IrisVault.Desktop.csproj", "IrisVault.Desktop/"]

RUN dotnet restore "IrisVault.Desktop/IrisVault.Desktop.csproj"

COPY --exclude=publishers ./IrisVault.Desktop ./IrisVault.Desktop
COPY --from=frontend-publish /app/dist ./IrisVault.Desktop/Resources/wwwroot

RUN dotnet build "IrisVault.Desktop/IrisVault.Desktop.csproj"

# desktop publish
FROM desktop-builder AS desktop-publish

ARG RID
ENV RID=${RID:-linux-x64}

RUN dotnet publish "IrisVault.Desktop/IrisVault.Desktop.csproj" -c Release -o /app/publish -r ${RID}

RUN ls -la /app/publish

RUN if [ "$(echo $RID | grep -o 'win-')" ]; then \
  cp -r /app/publish /app/publish-final && \
  echo "=== Skip AppImage (non-linux: $RID) ==="; \
  fi

# desktop macOS - .app bundle (dotnet cross-compiles, no real Mac required)
FROM desktop-publish AS desktop-publish-macos-app

ARG VERSION
ENV VERSION=${VERSION}

COPY ./IrisVault.Desktop/publishers/common ./IrisVault.Desktop/publishers/common
COPY ./IrisVault.Desktop/publishers/macos ./IrisVault.Desktop/publishers/macos

RUN apt-get update && \
  apt-get install -y --no-install-recommends \
  python3 python3-pip zip curl && \
  pip3 install --break-system-packages icnsutil && \
  apt-get clean && rm -rf /var/lib/apt/lists/* /var/cache/apt/*

# rcodesign: cross-platform codesign, required for ad-hoc signing on Apple Silicon
# https://github.com/indygreg/apple-platform-rs
ARG APPLE_CODESIGN_VERSION=0.29.0
RUN ARCH=$(dpkg --print-architecture) && \
  case "$ARCH" in \
  amd64) RCODESIGN_TARGET=x86_64-unknown-linux-musl ;; \
  arm64) RCODESIGN_TARGET=aarch64-unknown-linux-musl ;; \
  *) echo "Unsupported architecture: $ARCH" && exit 1 ;; \
  esac && \
  curl -sL -o /tmp/apple-codesign.tar.gz \
  https://github.com/indygreg/apple-platform-rs/releases/download/apple-codesign/${APPLE_CODESIGN_VERSION}/apple-codesign-${APPLE_CODESIGN_VERSION}-${RCODESIGN_TARGET}.tar.gz && \
  tar -xzf /tmp/apple-codesign.tar.gz -C /tmp && \
  mv /tmp/apple-codesign-${APPLE_CODESIGN_VERSION}-${RCODESIGN_TARGET}/rcodesign /usr/local/bin/rcodesign && \
  rm -rf /tmp/apple-codesign.tar.gz /tmp/apple-codesign-${APPLE_CODESIGN_VERSION}-${RCODESIGN_TARGET} && \
  rcodesign --version

RUN mkdir -p /app/publish-final

WORKDIR /src/IrisVault.Desktop/publishers/macos

RUN chmod +x build-app.sh && \
  ./build-app.sh ${RID} ${VERSION} /app/publish /app/publish-final-app && \
  cd /app/publish-final-app && \
  zip -r -y /app/publish-final/irisvault-${VERSION}-${RID}.app.zip IrisVault.app

FROM desktop-publish AS desktop-publish-linux-base

COPY ./IrisVault.Desktop/publishers/common ./IrisVault.Desktop/publishers/common

RUN apt-get update && \
  apt-get install -y --no-install-recommends \
  wget binutils file \
  lintian && \
  apt-get clean && rm -rf /var/lib/apt/lists/* /var/cache/apt/*

RUN mkdir -p /app/publish-final

# desktop linux - AppImage
FROM desktop-publish-linux-base AS desktop-publish-linux-appimage

ARG VERSION
ENV VERSION=${VERSION}

COPY ./IrisVault.Desktop/publishers/AppImage ./IrisVault.Desktop/publishers/AppImage

WORKDIR /src/IrisVault.Desktop/publishers/AppImage

RUN chmod +x build-appimage.sh && \
  sh build-appimage.sh

# desktop linux - deb  
FROM desktop-publish-linux-base AS desktop-publish-linux-deb

ARG VERSION
ENV VERSION=${VERSION}

COPY ./IrisVault.Desktop/publishers/deb ./IrisVault.Desktop/publishers/deb

WORKDIR /src/IrisVault.Desktop/publishers/deb

RUN chmod +x build-deb.sh && \
  sh build-deb.sh

# desktop linux - flatpak
FROM ghcr.io/flathub-infra/flatpak-github-actions:gnome-50 AS desktop-publish-linux-flatpak

COPY ./IrisVault.Desktop/publishers/flatpak .
COPY ./IrisVault.Desktop/publishers/common ../common
COPY --from=desktop-publish /app/publish/IrisVault /app/publish/IrisVault

ARG VERSION
ENV VERSION=${VERSION}

ARG BUILD_DATE
ENV BUILD_DATE=${BUILD_DATE}

RUN chmod +x build-flatpak.sh && \
  sh build-flatpak.sh

FROM alpine:latest AS desktop

COPY --from=desktop-publish /app/publish-final /app

RUN ls -la /app

FROM alpine:latest AS desktop-macos

COPY --from=desktop-publish-macos-app /app/publish-final /app

RUN ls -la /app

FROM alpine:latest AS desktop-linux

COPY --from=desktop-publish /app/publish/IrisVault /tmp/raw/IrisVault
COPY --from=desktop-publish-linux-appimage /app/publish-final/ /tmp/appimage/
COPY --from=desktop-publish-linux-deb /app/publish-final/ /tmp/deb/
COPY --from=desktop-publish-linux-flatpak /app/publish-final/ /tmp/flatpak/

RUN mkdir -p /app && \
  cp /tmp/raw/* /tmp/appimage/* /tmp/deb/* /tmp/flatpak/* /app/ && \
  ls -la /app/

# mobile builder
FROM core-builder AS mobile-builder

WORKDIR /src

# COPY ["IrisVault.Mobile/IrisVault.Mobile.csproj", "IrisVault.Mobile/"]

COPY ./IrisVault.Mobile ./IrisVault.Mobile
COPY --from=frontend-publish /app/dist ./IrisVault.Mobile/Resources/Raw/wwwroot

# mobile publish android
FROM mobile-builder AS mobile-publish-android

RUN apt-get update && apt-get install -y wget tar && rm -rf /var/lib/apt/lists/*

ARG ANDROID_KEYSTORE_BASE64
ARG ANDROID_KEYSTORE_PASSWORD
ARG ANDROID_KEYSTORE_ALIAS

ENV ANDROID_HOME=/tmp/android-sdk
ENV JAVA_HOME=/tmp/microsoft-jdk

RUN mkdir -p $JAVA_HOME && \
    wget -qO- https://aka.ms/download-jdk/microsoft-jdk-21.0.12.1-linux-x64.tar.gz | \
    tar -xzf - -C $JAVA_HOME --strip-components=1

RUN dotnet workload install maui-android

RUN dotnet tool restore

RUN USER=root USERNAME=root dotnet build "IrisVault.Mobile/IrisVault.Mobile.csproj" -t:InstallAndroidDependencies -f net10.0-android \
    -p:JavaSdkDirectory=$JAVA_HOME \
    -p:AndroidSdkDirectory=$ANDROID_HOME

RUN echo "$ANDROID_KEYSTORE_BASE64" | base64 -d > /src/irisvault-android-keystore.jks

RUN USER=root USERNAME=root dotnet publish "IrisVault.Mobile/IrisVault.Mobile.csproj" -f net10.0-android -c Release -o /app/publish \
    -p:JavaSdkDirectory=$JAVA_HOME \
    -p:AndroidSdkDirectory=$ANDROID_HOME \
    -p:AndroidKeyStore=true \
    -p:AndroidSigningKeyStore=/src/irisvault-android-keystore.jks \
    -p:AndroidSigningStorePass="${ANDROID_KEYSTORE_PASSWORD}" \
    -p:AndroidSigningKeyAlias="${ANDROID_KEYSTORE_ALIAS}" \
    -p:AndroidSigningKeyPass="${ANDROID_KEYSTORE_PASSWORD}"

RUN ls -la /app/publish

FROM alpine:latest AS mobile-android

COPY --from=mobile-publish-android /app/publish/io.github.kaoresactra.irisvault-Signed.apk /app/irisvault.apk

RUN ls -la /app

# monolith: backend & frontend
FROM mcr.microsoft.com/dotnet/aspnet:10.0-alpine AS monolith

ARG VERSION
ARG VCS_REF
ARG BUILD_DATE

LABEL org.opencontainers.image.title="IrisVault" \
  org.opencontainers.image.description="Pokemon storage and save manipulation tool based on PKHeX." \
  org.opencontainers.image.url="https://github.com/KaoreSactra/Iris-Vault" \
  org.opencontainers.image.source="https://github.com/KaoreSactra/Iris-Vault" \
  org.opencontainers.image.version="${VERSION}" \
  org.opencontainers.image.revision="${VCS_REF}" \
  org.opencontainers.image.created="${BUILD_DATE}" \
  org.opencontainers.image.licenses="GPLv3" \
  org.opencontainers.image.vendor="IrisVault" \
  org.opencontainers.image.authors="Richard Haddad" \
  org.opencontainers.image.base.name="mcr.microsoft.com/dotnet/aspnet:10.0-alpine"

RUN apk add --no-cache \
  nginx \
  supervisor \
  curl \
  # icu libs required for backend date manipulation non-utc
  icu-libs \
  # complete cultures (en/fr/...)
  icu-data-full \
  # timezones
  tzdata \
  && rm -rf /var/cache/apk/*
WORKDIR /app

# setup logs folders
RUN mkdir -p /var/log/supervisord /var/log/nginx /var/run/nginx \
  && chown -R 755 /var/log/nginx /var/run/nginx \
  && chmod -R 755 /var/log/supervisord

ENV IRISVAULT_PATH=/irisvault

COPY --from=backend-publish /app/publish /app/backend
COPY --from=frontend-publish /app/dist /app/frontend

COPY nginx.conf /etc/nginx/nginx.conf
COPY supervisord.conf /etc/supervisor/conf.d/supervisord.conf

VOLUME [ "/irisvault" ]

EXPOSE 3000

CMD ["/usr/bin/supervisord", "-c", "/etc/supervisor/conf.d/supervisord.conf"]

# convert-view builder
FROM core-builder AS convert-view-builder

WORKDIR /src

COPY Scripts/Scripts.csproj Scripts/

RUN dotnet restore "Scripts/Scripts.csproj"

COPY frontend/public/imgs/sheets frontend/public/imgs/sheets
COPY Scripts Scripts

RUN curl -fsSL https://deb.nodesource.com/setup_22.x | bash - && apt-get install -y nodejs

RUN dotnet run --project "Scripts/Scripts.csproj" -c Release gen-convert

RUN npx typescript -p Scripts/generate-convert-view/frontend/tsconfig.release.json

RUN mkdir /app \
  && mv Scripts/bin/Release/net10.0/generate-convert-view/frontend /app/publish
