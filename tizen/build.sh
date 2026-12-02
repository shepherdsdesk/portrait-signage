#!/bin/sh
# 사용법: ./build.sh [채널: main|prayer] [인증서 프로필 이름]
#   예) ./build.sh main SignageCert      → 교회 홍보 TV용
#       ./build.sh prayer SignageCert    → 중보기도팀 TV용
set -e
CHANNEL="${1:-main}"
CERT="${2:-SignageCert}"
cd "$(dirname "$0")"
rm -rf app && mkdir -p app/assets
cp config.xml ../firebase-config.js ../playlist.json ../prayer-playlist.json app/
cp ../assets/* app/assets/
# 플레이어를 복사하면서 채널을 고정
sed "s/var FORCE_CHANNEL = '';/var FORCE_CHANNEL = '$CHANNEL';/" ../index.html > app/index.html
tizen build-web -- "$PWD/app"
tizen package -t wgt -s "$CERT" -- "$PWD/app/.buildResult"
echo "완료: $(ls "$PWD"/app/.buildResult/*.wgt)"
echo "설치: tizen install -n \"$(basename "$PWD"/app/.buildResult/*.wgt)\" -- \"$PWD/app/.buildResult\""
