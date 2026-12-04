#!/bin/bash
# 사무실 보드 — 맥 캘린더 자동 동기화 설치
# 사용법 (터미널):  curl -fsSL https://shepherdsdesk.github.io/portrait-signage/board/mac/install.sh | bash -s 연결키
# 지우기:          curl -fsSL https://shepherdsdesk.github.io/portrait-signage/board/mac/install.sh | bash -s remove
set -e
KEY="$1"
BASE="https://shepherdsdesk.github.io/portrait-signage"
DIR="$HOME/Library/Application Support/OfficeBoard"
APP="$HOME/Applications/OfficeBoardSync.app"
LABEL="com.mokyang.officeboard"
PL="$HOME/Library/LaunchAgents/$LABEL.plist"
UIDN=$(id -u)

if [ "$KEY" = "remove" ]; then
  launchctl bootout "gui/$UIDN" "$PL" 2>/dev/null || true
  rm -rf "$APP" "$DIR" "$PL"
  echo "사무실 보드 캘린더 동기화를 지웠습니다."
  exit 0
fi
if ! [[ "$KEY" =~ ^[a-z0-9]{20,40}$ ]]; then
  echo "연결 키가 필요합니다. 관리자 페이지의 명령을 그대로 복사해 붙여 넣으세요."; exit 1
fi

echo "1/4 설정 받는 중…"
mkdir -p "$DIR" "$HOME/Applications" "$HOME/Library/LaunchAgents"
CFG=$(curl -fsSL "$BASE/firebase-config.js")
API=$(printf '%s' "$CFG" | sed -n 's/.*"apiKey": *"\([^"]*\)".*/\1/p')
PROJECT=$(printf '%s' "$CFG" | sed -n 's/.*"projectId": *"\([^"]*\)".*/\1/p')
curl -fsSL "$BASE/board/mac/sync.js" | sed -e "s/__KEY__/$KEY/" -e "s/__API__/$API/" -e "s/__PROJECT__/$PROJECT/" > "$DIR/sync.js"

echo "2/4 동기화 앱 만드는 중…"
launchctl bootout "gui/$UIDN" "$PL" 2>/dev/null || true
rm -rf "$APP"
osacompile -l JavaScript -o "$APP" "$DIR/sync.js"
P="$APP/Contents/Info.plist"
pb() { /usr/libexec/PlistBuddy -c "Delete :$1" "$P" 2>/dev/null || true; /usr/libexec/PlistBuddy -c "Add :$1 $2 $3" "$P"; }
pb CFBundleIdentifier string "$LABEL.sync"
pb CFBundleName string "OfficeBoardSync"
pb LSUIElement bool true
pb NSCalendarsUsageDescription string "사무실 보드 TV에 이번 주 일정을 보여 주기 위해 캘린더를 읽습니다."
pb NSCalendarsFullAccessUsageDescription string "사무실 보드 TV에 이번 주 일정을 보여 주기 위해 캘린더를 읽습니다."
codesign --force --deep -s - "$APP" >/dev/null 2>&1 || true

echo "3/4 5분마다 자동 실행 설정 중…"
cat > "$PL" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key><array><string>/usr/bin/open</string><string>-g</string><string>-j</string><string>$APP</string></array>
  <key>StartInterval</key><integer>300</integer>
</dict></plist>
EOF
launchctl bootstrap "gui/$UIDN" "$PL"

echo "4/4 처음 실행 — 캘린더 접근 허용 창이 뜨면 [허용]을 눌러 주세요."
open "$APP"
echo ""
echo "설치 완료. 이제 맥이 켜져 있는 동안 5분마다 캘린더 일정이 사무실 보드로 갑니다."
echo "기록 보기: tail ~/Library/Logs/OfficeBoardSync.log"
