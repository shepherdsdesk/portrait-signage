# Signage Studio 3.2
할렐루야교회 홍보 및 중보기도팀 전용 채널.

## 접속 주소
- 교회 홍보 TV: https://shepherdsdesk.github.io/portrait-signage/
- 교회 홍보 관리자: https://shepherdsdesk.github.io/portrait-signage/admin.html
- 중보기도팀 TV: https://shepherdsdesk.github.io/portrait-signage/?channel=prayer
- 중보기도팀 관리자: https://shepherdsdesk.github.io/portrait-signage/admin.html?channel=prayer

## 최초 설정
1. 전용 Firebase 프로젝트를 생성하고 웹 앱을 등록합니다. 공개 웹 설정값을 firebase-config.js에 입력합니다. 비밀키는 입력하지 않습니다.
2. Authentication 이메일/비밀번호 인증을 활성화합니다. 콘솔에서 sejin@signage.example, sangyeol@signage.example 계정을 각각 고유한 비밀번호로 생성합니다. 실제 메일 주소가 아닌 내부 로그인 식별자입니다.
3. Firestore 기본 데이터베이스를 생성하고 firestore.rules를 게시합니다. admins 컬렉션에서 각 최종관리자의 Auth UID를 문서 ID로 만들고 role: owner, name: 해당 이름, channel: both, loginId: sejin 또는 sangyeol 값을 설정합니다. 계정과 UID 문서가 모두 필요합니다.
4. Storage 활성화 후 storage.rules를 게시하고 교차 서비스 권한 요청을 승인합니다. 결제 플랜 및 예산을 확인합니다.
5. 필요한 경우 Authentication 승인 도메인에 shepherdsdesk.github.io를 추가합니다.
6. 최종관리자는 sejin 또는 sangyeol 아이디와 자신의 비밀번호로 로그인합니다. 관리자 추가 버튼으로 이름, 아이디, 초기 비밀번호, 담당 채널을 지정합니다. 일반 관리자는 관리자 추가를 할 수 없습니다. 권한 회수는 콘솔에서 admins 문서 삭제 및 계정 비활성화로 수행합니다.
7. 두 채널에서 각각 로그인, 업로드, 저장, TV 반영과 권한 분리를 테스트합니다.

## 주의
Firebase 실제 프로젝트 연결 및 규칙 게시, 최초 계정 발급은 아직 필요합니다. 공개 TV를 위한 읽기 권한이므로 개인정보, 개인 기도제목, 질병 정보는 등록하지 않습니다. 재생목록에서 삭제해도 Storage 파일은 남습니다. 동시 편집은 마지막 저장 우선입니다. 파일당 50MB, 최대 100개. TV는 30초 주기로 확인합니다. 실제 기기 테스트 필요. Firebase 미연결 시 채널별 기본 화면 표시.
