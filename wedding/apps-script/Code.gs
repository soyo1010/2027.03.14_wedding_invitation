/**
 * 모바일 청첩장 ↔ 구글시트 연동 (참석 의사 + 방명록)
 *
 * [설치 방법]
 * 1. 구글시트 새로 만들기 → 메뉴 [확장 프로그램] > [Apps Script]
 * 2. 기본 코드를 지우고 이 파일 내용 전체를 붙여넣고 저장
 * 3. 오른쪽 위 [배포] > [새 배포] > 유형 선택(톱니바퀴) > [웹 앱]
 *    - 다음 사용자 인증 정보로 실행: 나
 *    - 액세스 권한이 있는 사용자: 모든 사용자
 * 4. [배포] → 권한 승인 → 표시되는 "웹 앱 URL"(https://script.google.com/macros/s/.../exec)을 복사
 * 5. js/config.js 의 sheetApiUrl 에 붙여넣기
 *
 * ※ 코드를 수정한 뒤에는 [배포] > [배포 관리] > 연필 아이콘 > 버전 "새 버전"으로 다시 배포해야 반영됩니다.
 */

const SHEETS = {
  rsvp: { name: '참석의사', head: ['접수일시', '구분', '성함', '참석여부', '인원', '식사여부'] },
  guestbook: { name: '방명록', head: ['작성일시', '성함', '메시지', '숨김(Y)'] },
};

function sheet_(key) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const cfg = SHEETS[key];
  let sh = ss.getSheetByName(cfg.name);
  if (!sh) {
    sh = ss.insertSheet(cfg.name);
    sh.appendRow(cfg.head);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, cfg.head.length).setFontWeight('bold');
  }
  return sh;
}

const clean_ = (v, n) => String(v || '').replace(/^[=+\-@]/, "'").slice(0, n); // 수식 주입 방지

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.type === 'rsvp') {
      sheet_('rsvp').appendRow([new Date(), clean_(d.side, 10), clean_(d.name, 20), clean_(d.attend, 10), Number(d.count) || 1, clean_(d.meal, 10)]);
    } else if (d.type === 'guestbook') {
      sheet_('guestbook').appendRow([new Date(), clean_(d.name, 20), clean_(d.message, 120), '']);
    }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// 방명록 목록 조회 (시트의 '숨김(Y)' 칸에 Y를 입력하면 화면에서 숨겨집니다)
function doGet(e) {
  if (e.parameter.type !== 'guestbook') return json_({ ok: true });
  const rows = sheet_('guestbook').getDataRange().getValues().slice(1);
  const items = rows
    .filter((r) => String(r[3]).toUpperCase() !== 'Y')
    .map((r) => ({ date: r[0], name: r[1], message: r[2] }));
  return json_({ ok: true, items });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
