#!/bin/sh

set -e

dpkg --print-architecture

if [ "$(dpkg --print-architecture | grep -o 'arm')" ]; then
  ARCH="aarch64"
else
  ARCH="x86_64"
fi

# Build IrisVault.AppImage in Linux context

echo "=== Building AppImage for Linux $ARCH ==="

# get appimagetool
wget https://github.com/AppImage/appimagetool/releases/download/continuous/appimagetool-$ARCH.AppImage -O /usr/local/bin/appimagetool
chmod +x /usr/local/bin/appimagetool

# copy exe
mkdir -p /app/publish/irisvault.AppDir/usr/bin
cp /app/publish/IrisVault /app/publish/irisvault.AppDir/usr/bin/irisvault

# AppRun
cp ./AppRun /app/publish/irisvault.AppDir/
chmod +x /app/publish/irisvault.AppDir/AppRun

# desktop file
mkdir -p /app/publish/irisvault.AppDir/usr/share/applications
cp ./irisvault.desktop /app/publish/irisvault.AppDir/

# icon file
cp ../common/icons/irisvault_256x256.png /app/publish/irisvault.AppDir/irisvault.png

# build
/usr/local/bin/appimagetool --appimage-extract
./squashfs-root/AppRun /app/publish/irisvault.AppDir /app/publish/IrisVault.AppImage

cp /app/publish/IrisVault.AppImage /app/publish-final/
chmod +x /app/publish-final/IrisVault.AppImage

# clean
rm -rf /usr/local/bin/appimagetool
