# 성훈 ♥ 소영 모바일 청첩장

2027.03.14 (일) 오후 1:20 · 더링크호텔 서울 3층 베일리홀

## 폴더 구조
```
index.html            페이지 구조
css/style.css         디자인
js/config.js          ★ 이름·날짜·계좌·연락처·키 등 모든 정보 (여기만 수정)
js/main.js            동작 (달력, D-day, 갤러리, 계좌, 방명록, 공유)
images/cover.jpg      표지 사진 (세로 3:4 권장)
images/gallery/*.jpg  갤러리 사진 (파일명은 config.js 의 gallery 목록과 일치)
images/og.jpg         카톡 미리보기 썸네일 (1200×630)
audio/bgm.mp3         배경음악 (현재는 임시 효과음)
apps-script/Code.gs   구글시트 연동 코드 (구글 Apps Script에 붙여넣기용, 배포 불필요)
```

## 배포 (GitHub Pages)
1. GitHub에서 새 저장소 생성 (예: `wedding`)
2. 이 폴더 전체 업로드
3. 저장소 [Settings] > [Pages] > Source: `Deploy from a branch`, Branch: `main` / `(root)` → Save
4. 1~2분 뒤 `https://아이디.github.io/wedding/` 에서 확인
5. 그 주소를 `js/config.js` 의 `siteUrl` 에 입력, 카카오 디벨로퍼스 JavaScript SDK 도메인과 제품 링크 관리(웹 도메인)에 `https://아이디.github.io` 등록, [앱] > [제품 설정] > [카카오맵] 사용 설정 ON (지도 표시용)

## 남은 작업
- [ ] 사진 원본 교체 (cover / gallery / og)
- [ ] 배경음악 교체 (audio/bgm.mp3, 3~4MB 이하 권장)
- [ ] 계좌 실제 정보 입력 (현재 더미)
- [ ] 연락처 실제 번호 입력 또는 `contacts.show: false`
- [ ] 구글시트 웹앱 URL → `sheetApiUrl`
- [ ] 카카오 JavaScript 키 → `kakaoJsKey`
- [ ] 예식 종료 후 저장소 Private 전환

## 수정 후 반영이 안 보일 때
- css·js는 방문할 때마다 최신 파일을 받아오게 되어 있습니다. 다만 GitHub가 index.html을 최대 10분 정도 기억하므로 잠시 기다리세요.
- 사진·음악을 **같은 파일 이름으로 교체**했다면 `js/config.js`의 `assetVersion` 숫자를 1 올리세요.
