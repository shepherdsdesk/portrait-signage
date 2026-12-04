# Signage Studio 4.0 (무료 버전)
할렐루야교회 홍보와 중보기도팀 콘텐츠를 함께 재생하는 TV

사진은 관리자 화면에서 TV 크기로 자동으로 줄인 뒤 **Firestore에 직접 저장**합니다.
Firebase Storage와 Blaze(유료) 요금제가 필요 없고, **무료 Spark 요금제**로 운영할 수 있습니다.

## 접속 주소
| 용도 | 주소 |
|---|---|
| 통합 TV | https://shepherdsdesk.github.io/portrait-signage/ |
| 관리자 | https://shepherdsdesk.github.io/portrait-signage/admin.html |

## 처음 한 번만 할 일 (Firebase 콘솔, hcc-signage 프로젝트)
1. **Firestore Database → 규칙** 탭에 이 저장소의 `firestore.rules` 내용을 전부 붙여 넣고 **게시**합니다.
2. **Authentication**에서 최종관리자 계정(`sejin@signage.example` 등)이 있는지 확인합니다.
3. **Firestore → admins** 컬렉션에 각 최종관리자의 UID를 문서 ID로 하는 문서를 만듭니다.
   필드: `role: owner`, `name: 이름`, `channel: both`, `loginId: sejin`
4. Storage는 켜지 않아도 됩니다.

## 사용 방법
1. 관리자 화면에 로그인합니다. 아이디만 입력해도 되고, 이메일 전체를 입력해도 됩니다.
2. 기존 교회 홍보와 중보기도팀 항목을 한 목록에서 편집합니다. 두 채널 권한이 있는 관리자가 처음 변경 사항을 저장하면 두 목록이 하나로 저장됩니다.
3. 사진을 끌어다 놓거나 눌러서 고르면 자동으로 줄여서 올리고, 바로 저장합니다.
4. 사진은 기본 7초씩 표시됩니다. 새 사진에 적용할 시간을 지정하거나 **모든 사진에 적용**을 누르세요. 사진 카드마다 1~3,600초로 따로 지정할 수도 있습니다. 순서, 시간, 예약, 삭제는 자동 저장됩니다.
5. TV는 30초마다 재생목록을 확인해서 반영합니다.

## TV 리모컨
- ◀ ▶ : 이전·다음
- 확인 : 일시정지·재생
- (PC 브라우저) F 키 또는 화면 클릭 : 전체화면

## TV에서 띄우는 방법
### 방법 1. TV 웹 브라우저 (가장 간단)
TV 인터넷 브라우저에서 TV 주소를 열고 전체화면으로 둡니다.

### 방법 2. Tizen 앱으로 설치 (화면보호기 자동 끄기, 커서 숨김 완전 지원)
Tizen Studio(TV Extension, Samsung Certificate Extension)를 설치하고 Samsung TV 인증서를 만듭니다.
TV에서 개발자 모드를 켜고(앱 화면에서 리모컨으로 12345 입력) Mac IP를 등록한 뒤 다음을 실행합니다.
```sh
export PATH="$PATH:$HOME/tizen-studio/tools:$HOME/tizen-studio/tools/ide/bin"
sdb connect <TV IP>:26101
cd tizen
./build.sh main SignageCert
tizen install -n "<생성된 파일>.wgt" -- "$PWD/app/.buildResult"
```
앱은 재생 엔진만 TV에 설치하고, 사진과 재생목록은 인터넷에서 가져옵니다. 그래서 콘텐츠를 바꿀 때 앱을 다시 설치할 필요가 없습니다. 단, 기존 두 채널 버전의 Tizen 앱은 통합 재생을 위해 한 번 업데이트해야 합니다.
BE43FX-H 같은 비즈니스 TV는 펌웨어에 따라 개발자 모드가 막혀 있을 수 있으니, 이때는 방법 1을 쓰세요.

## 무료 한도와 제한
- Firestore 무료 저장 공간은 1GB(사진 약 2,000장)이고, 통합 재생목록은 사진과 영상을 합쳐 최대 100개입니다. 여러 사진을 남은 자리만큼 한 번에 선택할 수 있습니다.
- 사진 한 장은 긴 변 최대 1920px의 JPEG로 저장됩니다(약 0.2~0.7MB).
- 재생목록에서 삭제한 사진은 데이터베이스에서도 함께 지워집니다.
- 영상은 직접 올릴 수 없습니다. 인터넷에 공개된 MP4 주소(https)로 추가하세요.
- TV가 공개로 읽는 자료입니다. 개인 기도제목, 이름, 건강 정보는 올리지 마세요.

---

# 사무실 보드 (board/)
사무실 옆 TV에 띄우는 개인 상황판과 아이패드 펜슬 메모입니다. 위의 사이니지와는 화면·데이터가 따로 움직입니다.
자세한 사용법은 [board/README.md](board/README.md)를 보세요.

| 용도 | 주소 |
|---|---|
| 사무실 TV | https://shepherdsdesk.github.io/portrait-signage/board/?k=연결키 |
| 아이패드 펜슬 메모 | https://shepherdsdesk.github.io/portrait-signage/board/pad.html?k=연결키 (TV의 QR로 열기) |
| 상황판 편집 | https://shepherdsdesk.github.io/portrait-signage/board/edit.html?k=연결키 |
| 관리자 (숨김) | https://shepherdsdesk.github.io/portrait-signage/board/admin.html?k=연결키 |

연결 키는 공개 저장소에 적지 않습니다. 관리자 페이지의 "연결 정보"에서 확인하세요.
