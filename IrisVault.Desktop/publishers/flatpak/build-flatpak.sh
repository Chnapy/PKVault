#!/bin/sh

set -e

uname -m

ARCH="$(uname -m)"

# Build IrisVault.flatpak in Linux context

# Note: sandboxing cannot work in Docker build context,
# so build is done without sandbox.

# copy exe
mkdir -p ./build
cp /app/publish/IrisVault ./build/irisvault
chmod +x ./build/irisvault

mkdir -p ./build/files/bin
cp ./build/irisvault ./build/files/bin/IrisVault
chmod +x ./build/files/bin/IrisVault

# desktop file
mkdir -p ./build/files/share/applications/
cp ./io.github.kaoresactra.irisvault.desktop ./build/files/share/applications/

mkdir -p ./build/files/share/icons/hicolor/128x128/apps/
cp ../common/icons/irisvault_128x128.png ./build/files/share/icons/hicolor/128x128/apps/io.github.kaoresactra.irisvault.png

mkdir -p ./build/files/share/icons/hicolor/256x256/apps/
cp ../common/icons/irisvault_256x256.png ./build/files/share/icons/hicolor/256x256/apps/io.github.kaoresactra.irisvault.png

# metainfo file
mkdir -p ./build/files/share/metainfo/
cp ./io.github.kaoresactra.irisvault.metainfo.xml ./build/files/share/metainfo/io.github.kaoresactra.irisvault.metainfo.xml

# metadata file
cat > ./build/metadata<< EOF
[Application]
name=io.github.kaoresactra.irisvault
arch=$ARCH
runtime=org.gnome.Platform/$ARCH/50
sdk=org.gnome.Sdk/$ARCH/50
command=IrisVault

[Context]
shared=ipc;network;
sockets=fallback-x11;wayland;
devices=all;
filesystems=~/.var/app/org.chnapy.pkvault:ro;
env=__NV_DISABLE_EXPLICIT_SYNC=1;

EOF

cat ./build/metadata

# generate AppStream compiled metadata (share/app-info)
mkdir -p ./build/files/share/app-info
# workaround symlink for appstreamcli
mkdir -p ./build/files/usr
ln -sf "$(pwd)/build/files/share" "./build/files/usr/share"

# do not validate since some links depends of future release
# appstreamcli validate "./build/files/share/metainfo/io.github.kaoresactra.irisvault.metainfo.xml"

appstreamcli compose --no-net --prefix=/ --origin=local \
    --components=io.github.kaoresactra.irisvault \
    --result-root=./build/files/share/app-info/xmls \
    --data-dir=./build/files/share/app-info/xmls \
    "./build/files"

# find ./build -name "*.gz"

flatpak build-finish \
    --socket=fallback-x11 --socket=wayland --share=ipc \
    --share=network --device=all \
    --env=__NV_DISABLE_EXPLICIT_SYNC=1 \
	--filesystem=~/.var/app/org.chnapy.pkvault:ro --command=IrisVault ./build

cp ./build/files/share/app-info/xmls/local.xml.gz ./build/files/share/app-info/xmls/io.github.kaoresactra.irisvault.xml.gz

rm -rf ./repo

ostree --repo=./repo init --mode=archive

flatpak build-export --disable-sandbox --arch=$ARCH ./repo ./build master

flatpak build-update-repo --generate-static-deltas ./repo

flatpak build-bundle --arch=$ARCH ./repo ./IrisVault.flatpak io.github.kaoresactra.irisvault master

mkdir -p /app/publish-final
cp ./IrisVault.flatpak /app/publish-final/

# check install success
flatpak --user install --noninteractive /app/publish-final/IrisVault.flatpak
flatpak info io.github.kaoresactra.irisvault

# clean
flatpak --user uninstall --noninteractive io.github.kaoresactra.irisvault
flatpak uninstall -y --unused
rm -rf "${FLATPAK_USER_DIR}" ./repo ./build ./.cache
