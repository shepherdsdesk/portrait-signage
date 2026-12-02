# Signage Studio 3.0
할렐루야교회 세로형 디지털 사이니지.

## 최초 Firebase 설정
1. https://console.firebase.google.com/ 에서 전용 프로젝트를 생성합니다.
2. 웹 앱을 등록하고 공개 클라이언트 설정 객체(apiKey, authDomain, projectId, storageBucket, appId)를 firebase-config.js의 window.SIGNAGE_FIREBASE에 입력합니다. 서비스 계정 키는 절대 넣지 마세요.
3. Authentication에서 이메일/비밀번호 로그인을 활성화합니다. Users에서 sejin@signage.example 및 sangyeol@signage.example 계정을 각각 강력한 고유 비밀번호로 생성합니다. 이 주소들은 내부 로그인 식별자이며 실제 메일 주소가 아닙니다. 비밀번호 재설정 메일은 수신할 수 없으므로 콘솔에서 관리합니다.
4. Firestore 기본 데이터베이스를 생성하고 firestore.rules의 내용을 콘솔 Rules에 게시합니다. admins 컬렉션에 각 계정 UID를 문서 ID로 하는 문서(예: enabled: true)를 생성합니다. 문서 존재 여부가 권한 기준이며 권한 회수 시 해당 문서를 삭제합니다.
5. Storage를 활성화하고 storage.rules를 게시합니다. Firestore 교차 서비스 권한 설정 요청을 승인합니다. Storage 결제 플랜 및 예산을 확인합니다.
6. 필요한 경우 Authentication 승인 도메인에 shepherdsdesk.github.io를 추가합니다.
7. GitHub Pages 배포 후 관리자 로그인, 이미지 업로드, TV에 적용하기, 실제 TV 반영 순으로 검증합니다.

## 운영 주소
- TV: https://shepherdsdesk.github.io/portrait-signage/
- 관리자: https://shepherdsdesk.github.io/portrait-signage/admin.html

Firebase 설정 전에는 관리자 로그인 불가, TV는 기존 playlist.json을 사용합니다. 연결 후에도 공개 홍보 콘텐츠만 등록하세요. 미디어는 공개 읽기이며, 목록에서 삭제해도 Storage 파일은 남습니다. 파일당 50MB, 목록 최대 100개. TV는 30초 간격 REST 조회 방식이며 실제 기기 테스트 필요. 동시 편집은 마지막 저장이 우선합니다. Firebase 설정 및 계정 생성은 아직 완료되지 않았습니다.
