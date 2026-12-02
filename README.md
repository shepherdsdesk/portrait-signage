# Signage Studio 2.0

할렐루야교회 세로형 디지털 사이니지.

## 배포
Settings → Pages → Deploy from a branch → main → /(root) → Save.

- TV: https://shepherdsdesk.github.io/portrait-signage/
- 관리자: https://shepherdsdesk.github.io/portrait-signage/admin.html

## 관리
GitHub fine-grained personal access token을 생성하고 이 저장소에만 Contents read/write 권한을 부여합니다. 관리자 화면에서 토큰을 입력하고 연결 확인을 누릅니다. JPG/PNG/MP4 파일(각 20MB 이하) 또는 공개 HTTPS 미디어 주소를 추가하고, 순서 및 시간을 조정한 뒤 TV에 적용하기를 누릅니다. 토큰은 저장하지 않습니다. 공개 저장소이므로 개인정보 자료를 올리지 마세요. 목록에서 삭제해도 저장소 파일은 남습니다. 각 관리자에게 별도의 GitHub 권한과 토큰이 필요합니다. Firebase 및 별도 로그인은 아직 연동하지 않았습니다.

## TV
90/270도 세로 회전, 0도 가로. Enter 첫 입력 또는 F 키로 전체 화면 시도, 이후 Enter 재생/정지, 좌우 방향키로 이동. 브라우저 자체의 전체 화면 정책을 따릅니다. 30초마다 목록을 조회하며 Pages 배포 지연이 있을 수 있습니다. 네트워크 실패 시 마지막 메모리 내 목록을 유지합니다. 실제 TV 호환성은 테스트가 필요합니다.
