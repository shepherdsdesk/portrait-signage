# 사무실 보드
사무실 TV(가로·세로 모두 가능)에 띄우는 개인 상황판과 아이패드 펜슬 메모입니다.

## 주소
| 용도 | 주소 |
|---|---|
| 사무실 TV | https://shepherdsdesk.github.io/portrait-signage/board/?k=연결키 |
| 아이패드 펜슬 메모 | https://shepherdsdesk.github.io/portrait-signage/board/pad.html?k=연결키 |
| 상황판 편집 | https://shepherdsdesk.github.io/portrait-signage/board/edit.html?k=연결키 |
| 관리자 (숨김) | https://shepherdsdesk.github.io/portrait-signage/board/admin.html?k=연결키 |

- 연결 키를 아는 기기만 보드를 보고 고칠 수 있습니다. 공개 저장소에는 키를 적지 마세요.
- TV에서 키 없이 `board/`를 열면 새 키가 만들어지고, 화면의 QR로 아이패드를 연결할 수 있습니다.

## 화면 구성 (같은 크기 6칸)
| 가로 3칸 × 2줄 | | |
|---|---|---|
| 시계·날씨·오늘의 한 줄·집중 타이머 | 이번 주 일정 | 내 상태·전달 메모 |
| D-day | 업무 보드 (할 일·진행·완료) | 펜슬 메모 + 연결 QR |

세로로 세우면 2칸 × 3줄로 바뀝니다.

## 사용 방법
1. **TV**: 사무실 TV 주소를 브라우저에서 열고 즐겨찾기에 추가합니다.
2. **아이패드**: TV 오른쪽 아래 QR을 카메라로 찍으면 펜슬 메모가 열립니다.
   - 펜슬 필압, 손바닥 무시, 3색·3굵기, 지우개, 되돌리기, 5페이지
   - 펜슬로 쓰기 시작하면 TV가 메모 전체 화면으로 바뀌고, 90초 뒤 상황판으로 돌아옵니다.
3. **상황판 편집**: 펜슬 메모 화면의 [상황판] 버튼
   - TV 방향(가로·세로), 테마 4종(네이비·종이·숲·모노)
   - 알림 배너(10분·30분·계속), 집중 타이머(25·50·90분), 오늘의 한 줄
   - 내 상태와 복귀 시간, 전달 메모, 일정, D-day, 업무 보드
4. **관리자 페이지**: 편집 화면 맨 위 "상황판 편집"을 2초 안에 5번 누릅니다.
   - TV 연결 상태, TV 새로고침·메모 크게 보기 원격 명령
   - 야간 모드 시간, 펜슬 메모 관리, 백업·되살리기
   - 맥 캘린더 설치 명령

## 맥 캘린더 연결 (애플 캘린더·Across)
Mac mini의 터미널에 관리자 페이지에서 복사한 한 줄을 붙여 넣습니다.
```
curl -fsSL https://shepherdsdesk.github.io/portrait-signage/board/mac/install.sh | bash -s 연결키
```
- 캘린더 접근 허용 창이 뜨면 [허용]을 누릅니다.
- 맥이 켜져 있는 동안 5분마다 앞으로 30일 일정을 보냅니다(반복 일정 포함).
- 일정 제목을 `[D] 성탄 행사`처럼 [D]로 시작하면 D-day 칸에 나옵니다.
- 기록 보기: `tail ~/Library/Logs/OfficeBoardSync.log`
- 지우기: 위 명령의 연결키 자리에 `remove`

## 처음 한 번만 (Firebase)
Firestore 규칙에 이 저장소의 `firestore.rules` **전체**를 붙여 넣고 게시합니다. (사이니지 규칙과 사무실 보드 규칙이 함께 들어 있습니다)

## 파일
| 파일 | 역할 |
|---|---|
| index.html | TV 화면 |
| pad.html | 아이패드 펜슬 메모 |
| edit.html | 상황판 편집 |
| admin.html | 숨겨진 관리자 페이지 |
| common.js | 공용 코드 (연결, 그리기, 테마, 캘린더 해석) |
| mac/install.sh, mac/sync.js | 맥 캘린더 동기화 설치 |

만든 사람 촌놈루니
