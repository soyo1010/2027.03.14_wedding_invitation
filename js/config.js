/* =========================================================
   모바일 청첩장 설정 파일
   → 이름·날짜·계좌·연락처 등은 모두 이 파일에서만 수정하세요.
   ========================================================= */
window.WEDDING = {
  // ── 기본 정보 ─────────────────────────────
  groom: { name: "정성훈", short: "성훈", en: "Sunghoon", father: "정동용", mother: "조분자", rel: "장남" },
  bride: { name: "김소영", short: "소영", en: "Soyoung", father: "김한수", mother: "신정희", rel: "장녀" },

  // 예식 일시 (한국시간)
  date: "2027-03-14T13:20:00+09:00",

  // ── 예식장 ────────────────────────────────
  venue: {
    name: "더링크호텔 서울",
    hall: "3층 베일리홀",
    en: "THE LINK HOTEL, SEOUL",
    address: "서울특별시 구로구 경인로 610",
    tel: "02-852-5000",
    mapQuery: "더링크호텔 서울",   // 지도앱 검색어
    // 지도 핀 좌표. 비워두면 위 주소로 자동 검색합니다.
    // 핀 위치가 어긋나면 카카오맵에서 호텔을 찾아 좌표를 넣어주세요.
    lat: null,
    lng: null,
  },

  transport: [
    { label: "지하철", lines: ["1·2호선 신도림역 1번 출구 도보 10분", "1호선 구로역 3번 출구 도보 5분"] },
    { label: "버스", lines: ["160, 503, 600, 660번", "신도림동·구로역 하차"] },
    { label: "셔틀버스", lines: ["신도림역 1번 출구 맞은편 (안내요원 배치)"],
      link: { text: "셔틀 타는 곳 영상 보기 ▸", url: "https://youtu.be/I5oNxPbXw3I?si=aSiTwfQmpM-HXTe4" } },
    { label: "주차", lines: ["더링크호텔 지하 주차장 및 외부 주차장", "90분 무료 주차"] },
  ],
  transportNote: "당일 교통상황이 혼잡할 수 있으니 대중교통 이용을 권장드립니다.",

  // ── 연락처 (show: false 로 바꾸면 섹션 전체가 숨겨집니다) ──
  contacts: {
    show: true,
    list: [
      { side: "신랑", name: "정성훈", tel: "010-9999-0253" },
      { side: "신부", name: "김소영", tel: "010-7997-4509" },
    ],
  },

  // ── 마음 전하실 곳 (혼주만, 현재 더미 데이터) ──
  accounts: {
    groom: [
      { rel: "아버지", name: "정동용", bank: "OO은행", number: "000-0000-0000-00", kakaopay: "" },
      { rel: "어머니", name: "조분자", bank: "OO은행", number: "000-0000-0000-00", kakaopay: "" },
    ],
    bride: [
      { rel: "아버지", name: "김한수", bank: "OO은행", number: "000-0000-0000-00", kakaopay: "" },
      { rel: "어머니", name: "신정희", bank: "OO은행", number: "000-0000-0000-00", kakaopay: "" },
    ],
  },

  // ── 사진 ──────────────────────────────────
  // 사진·음악을 같은 파일 이름으로 교체했을 때 이 숫자를 1씩 올리면 하객 휴대폰에도 바로 새 파일이 보입니다.
  assetVersion: 4,
  petals: true,        // 표지에 꽃잎 날리는 효과 (false = 끄기)
  photoTone: "color",   // "bw" = 흑백, "color" = 원본 컬러
  collage: ["images/duo-2.jpg", "images/duo-1.jpg"],   // 혼주 성함 아래 나란히 붙는 사진 2장 (왼쪽, 오른쪽)
  gallery: ["01.jpg", "02.jpg", "03.jpg", "04.jpg", "05.jpg", "06.jpg", "07.jpg", "08.jpg", "09.jpg", "10.jpg", "11.jpg", "12.jpg", "13.jpg", "14.jpg", "15.jpg", "16.jpg", "17.jpg", "18.jpg", "19.jpg", "20.jpg"],   // 파일명 순서 = 갤러리 순서 (표지·본문 사진은 제외)

  // ── 배경음악 ──────────────────────────────
  // audio 폴더에 mp3를 넣고 파일명을 적으세요. 비워두면 음악 버튼이 숨겨집니다.
  bgm: "audio/bgm.mp3",
  bgmLoop: false,      // true = 반복 재생, false = 한 번만 재생 후 종료
  bgmVolume: 0.6,      // 0~1 (아이폰은 이 값이 무시돼서 음원 자체를 작게 만들어 둠)
  bgmAutoStart: true,   // 열자마자 재생 시도, 막히면 첫 터치 때 재생

  // ── 맺음말 ────────────────────────────────
  closing: "서로의 계절이 되어 준 네 번의 겨울처럼\n앞으로의 모든 계절도\n함께 따뜻하게 걸어가겠습니다.",

  // ── 연동 키 ───────────────────────────────
  sheetApiUrl: "https://script.google.com/macros/s/AKfycbwvWdR3gByX2m54zjFv3wMbg8q38xXrvA_syPI904xnPWlmLK7Nb5REiD8Vcfl1LtZb4A/exec",   // 구글시트 웹앱 URL (비우면 미리보기 모드)
  kakaoJsKey: "8d9d3159c16cff48241932ce5f8d301e",    // 카카오 JavaScript 키 (공유 + 지도 공용)
  siteUrl: "https://soyo1010.github.io/2027.03.14_wedding_invitation/",
  shareTitle: "성훈 ♥ 소영 결혼합니다",
  shareDesc: "2027년 3월 14일 일요일 오후 1시 20분\n더링크호텔 서울 3층 베일리홀",
};
