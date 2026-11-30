#!/bin/sh

set -e

# Build IrisVault.deb in Linux context

echo "=== Building .deb for Linux ==="

ls .

# copy exe
mkdir -p /app/publish/irisvault.deb/usr/bin
cp /app/publish/IrisVault /app/publish/irisvault.deb/usr/bin/irisvault

# post-install
mkdir -p /app/publish/irisvault.deb/DEBIAN
cp ./postinst.sh /app/publish/irisvault.deb/DEBIAN/postinst

# control
# copy file injecting app version
mkdir -p /app/publish/irisvault.deb/DEBIAN
sed -e "s/(VERSION)/$VERSION/g" ./control > /app/publish/irisvault.deb/DEBIAN/control

# desktop file
mkdir -p /app/publish/irisvault.deb/usr/share/applications
cp ./irisvault.desktop /app/publish/irisvault.deb/usr/share/applications/

# all icon files
mkdir -p /app/publish/irisvault.deb/usr/share/icons/hicolor/16x16/apps/
cp ../common/icons/irisvault_16x16.png /app/publish/irisvault.deb/usr/share/icons/hicolor/16x16/apps/irisvault.png

mkdir -p /app/publish/irisvault.deb/usr/share/icons/hicolor/32x32/apps/
cp ../common/icons/irisvault_32x32.png /app/publish/irisvault.deb/usr/share/icons/hicolor/32x32/apps/irisvault.png

mkdir -p /app/publish/irisvault.deb/usr/share/icons/hicolor/48x48/apps/
cp ../common/icons/irisvault_48x48.png /app/publish/irisvault.deb/usr/share/icons/hicolor/48x48/apps/irisvault.png

mkdir -p /app/publish/irisvault.deb/usr/share/icons/hicolor/64x64/apps/
cp ../common/icons/irisvault_64x64.png /app/publish/irisvault.deb/usr/share/icons/hicolor/64x64/apps/irisvault.png

mkdir -p /app/publish/irisvault.deb/usr/share/icons/hicolor/128x128/apps/
cp ../common/icons/irisvault_128x128.png /app/publish/irisvault.deb/usr/share/icons/hicolor/128x128/apps/irisvault.png

mkdir -p /app/publish/irisvault.deb/usr/share/icons/hicolor/256x256/apps/
cp ../common/icons/irisvault_256x256.png /app/publish/irisvault.deb/usr/share/icons/hicolor/256x256/apps/irisvault.png

mkdir -p /app/publish/irisvault.deb/usr/share/icons/hicolor/scalable/apps/
cp ../common/icons/irisvault_scalable.svg /app/publish/irisvault.deb/usr/share/icons/hicolor/scalable/apps/irisvault.svg

# copyright
mkdir -p /app/publish/irisvault.deb/usr/share/doc/irisvault
cp ./copyright /app/publish/irisvault.deb/usr/share/doc/irisvault/

chmod 755 /app/publish/irisvault.deb/usr/bin/irisvault
chmod 755 /app/publish/irisvault.deb/DEBIAN/postinst
chmod 644 /app/publish/irisvault.deb/DEBIAN/control
chmod 644 /app/publish/irisvault.deb/usr/share/applications/irisvault.desktop
chmod 644 /app/publish/irisvault.deb/usr/share/doc/irisvault/copyright
chmod 644 /app/publish/irisvault.deb/usr/share/icons/hicolor/*/apps/irisvault.*

# build package
dpkg-deb --build /app/publish/irisvault.deb

lintian /app/publish/irisvault.deb.deb || true

mv /app/publish/irisvault.deb.deb /app/publish-final/IrisVault.deb

# clean
rm -rf /app/publish/irisvault.deb
