#!/bin/sh
# 사용법: ./build.sh main [인증서 프로필 이름]
set -e
CERT="${2:-SignageCert}"
cd "$(dirname "$0")"
rm -rf app && mkdir -p app/assets
cp config.xml ../firebase-config.js ../playlist.json app/
cp ../assets/* app/assets/
cp ../index.html app/index.html
tizen build-web -- "$PWD/app"
tizen package -t wgt -s "$CERT" -- "$PWD/app/.buildResult"
echo "완료: $(ls "$PWD"/app/.buildResult/*.wgt)"
echo "설치: tizen install -n \"$(basename "$PWD"/app/.buildResult/*.wgt)\" -- \"$PWD/app/.buildResult\""
