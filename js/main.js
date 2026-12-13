{
const W = window.WEDDING;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const get = (path) => path.split('.').reduce((o, k) => (o ? o[k] : undefined), W);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DEMO = !W.sheetApiUrl;
const target = new Date(W.date);
const HEART = '<i class="hrt"></i>';

if (W.photoTone === 'color') document.body.classList.add('tone-color');

/* 사진·음악 주소에 버전 붙이기 (교체 시 config.assetVersion만 올리면 됨) */
const ver = (u) => `${u}${u.includes('?') ? '&' : '?'}v=${encodeURIComponent(W.assetVersion ?? 1)}`;
$$('img[data-src]').forEach((im) => { im.src = ver(im.dataset.src); });

/* 텍스트 바인딩 */
$$('[data-k]').forEach((el) => { el.textContent = get(el.dataset.k) ?? ''; });

/* 토스트 */
const toastEl = $('#toast');
let toastT;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => toastEl.classList.remove('on'), 2000);
}

/* 복사 */
async function copy(text, label = '복사되었습니다') {
  try { await navigator.clipboard.writeText(text); }
  catch (e) {
    const t = document.createElement('textarea');
    t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); } catch (_) {}
    t.remove();
  }
  toast(label);
}
$$('[data-copy]').forEach((b) => b.addEventListener('click', () => copy(get(b.dataset.copy), '주소가 복사되었습니다')));

/* 흐르는 띠 */
const mqItem = `<span>Save the Date ${HEART} 03. 14. 2027 ${HEART} ${esc(W.groom.en)} &amp; ${esc(W.bride.en)} ${HEART}</span>`;
$('#mq').innerHTML = mqItem.repeat(6);

/* 사진 콜라주 */
$('#col-1').src = ver(W.collage[0]);
$('#col-2').src = ver(W.collage[1]);

/* 달력 (월요일 시작) */
const y = target.getFullYear(), m = target.getMonth(), day = target.getDate();
const first = (new Date(y, m, 1).getDay() + 6) % 7;
const last = new Date(y, m + 1, 0).getDate();
const heads = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
let cal = heads.map((h, i) => `<span class="h${i === 6 ? ' sun' : ''}">${h}</span>`).join('');
cal += '<span></span>'.repeat(first);
for (let d = 1; d <= last; d++) {
  const col = (first + d - 1) % 7;
  if (d === day) {
    cal += `<span class="pick">${d}</span>`;
  } else cal += `<span class="d${col === 6 ? ' sun' : ''}">${d}</span>`;
}
$('#calendar').innerHTML = cal;

/* D-day (날짜 기준) */
const now = new Date();
const n = Math.round((new Date(y, m, day) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
const names = `${esc(W.groom.short)} ${HEART} ${esc(W.bride.short)}`;
$('#dd-text').innerHTML = n > 0 ? `<b>D-${n}</b>${names}의 결혼식이 ${n}일 남았습니다.`
  : n === 0 ? `<b>D-Day</b>오늘은 ${names}의 결혼식 날입니다.`
  : `<b>D+${-n}</b>${names}, 결혼한 지 ${-n}일째 되는 날입니다.`;

/* 갤러리: 한 장씩 넘기기 + 확대보기 */
const pics = W.gallery.map((f) => ver(`images/gallery/${f}`));
const slides = $('#slides'), slCount = $('#sl-count'), slProg = $('#sl-prog');
const pad = (x) => String(x).padStart(2, '0');
slides.innerHTML = pics.map((src, i) => `<div class="slide"><img src="${esc(src)}" alt="갤러리 사진 ${i + 1}" draggable="false" ${i > 1 ? 'loading="lazy"' : ''}></div>`).join('');
// 가로 사진은 잘리지 않게 통째로 보여줌
$$('img', slides).forEach((im) => {
  const mark = () => { if (im.naturalWidth > im.naturalHeight) im.parentElement.classList.add('land'); };
  im.complete ? mark() : im.addEventListener('load', mark, { once: true });
});
const slIdx = () => Math.round(slides.scrollLeft / slides.clientWidth);
const slGo = (i) => { i = Math.max(0, Math.min(pics.length - 1, i)); slides.scrollTo({ left: i * slides.clientWidth, behavior: 'smooth' }); };
function slSync() {
  const i = slIdx();
  slCount.textContent = `${pad(i + 1)} / ${pad(pics.length)}`;
  slProg.style.width = `${((i + 1) / pics.length) * 100}%`;
}
slides.addEventListener('scroll', () => { clearTimeout(slides._t); slides._t = setTimeout(slSync, 50); }, { passive: true });
$('#sl-prev').addEventListener('click', () => slGo(slIdx() - 1));
$('#sl-next').addEventListener('click', () => slGo(slIdx() + 1));
slSync();

document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $$('.modal').forEach((md) => (md.hidden = true)); });

/* 지도 앱 링크 */
const q = encodeURIComponent(W.venue.mapQuery);
$('#nav-naver').href = `https://map.naver.com/p/search/${q}`;
$('#nav-kakao').href = `https://map.kakao.com/link/search/${q}`;
$('#transport').innerHTML = W.transport.map((t) => `<div><dt>${esc(t.label)}</dt><dd>${t.lines.map(esc).join('<br>')}${t.link ? `<br><a href="${esc(t.link.url)}" target="_blank" rel="noopener">${esc(t.link.text)}</a>` : ''}</dd></div>`).join('');

/* 카카오맵 */
function loadScript(src) {
  return new Promise((ok, fail) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = fail; document.head.appendChild(s); });
}
function drawMap() {
  const box = $('#map');
  const render = (pos) => {
    box.innerHTML = '';
    const map = new kakao.maps.Map(box, { center: pos, level: 4, draggable: true });
    map.setZoomable(false); // 스크롤 중 지도가 확대되는 것 방지
    map.addControl(new kakao.maps.ZoomControl(), kakao.maps.ControlPosition.RIGHT);
    new kakao.maps.Marker({ map, position: pos });
    new kakao.maps.CustomOverlay({ map, position: pos, yAnchor: 2.5,
      content: `<div style="background:#1f1e1c;color:#fff;font:400 12px/1 Pretendard,sans-serif;padding:8px 12px;white-space:nowrap">${esc(W.venue.name)}</div>` });
  };
  if (W.venue.lat && W.venue.lng) return render(new kakao.maps.LatLng(W.venue.lat, W.venue.lng));
  new kakao.maps.services.Geocoder().addressSearch(W.venue.address, (r, st) => {
    if (st === kakao.maps.services.Status.OK) render(new kakao.maps.LatLng(r[0].y, r[0].x));
    else mapMsg('주소 위치를 찾지 못했어요. 아래 지도앱 버튼을 이용해 주세요.');
  });
}
const mapMsg = (t) => { const p = $('#map .map-ph p'); if (p) p.textContent = t; };
if (W.kakaoJsKey) {
  mapMsg('지도를 불러오는 중…');
  loadScript(`https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(W.kakaoJsKey)}&autoload=false&libraries=services`)
    .then(() => kakao.maps.load(drawMap))
    .catch(() => mapMsg('지도를 불러오지 못했어요. 아래 지도앱 버튼을 이용해 주세요.'));
}

/* 연락처 */
if (W.contacts.show) {
  $('#contacts').innerHTML = W.contacts.list.map((c) => {
    const num = esc(c.tel.replace(/[^0-9]/g, ''));
    return `<div class="person"><p class="side">${esc(c.side === '신랑' ? 'Groom' : 'Bride')}</p><p class="nm">${esc(c.side)} ${esc(c.name)}</p>
      <div class="acts"><a href="sms:${num}">연락하기</a></div></div>`;
  }).join('');
} else $('#contacts').remove();

/* 계좌 (탭해서 보기) */
function accHtml(list, side) {
  return list.map((a, i) => `<div class="acc-item" data-side="${side}" data-i="${i}">
    <div><div class="who"><em>${esc(a.rel)}</em>${esc(a.name)}</div><div class="num masked">${esc(a.bank)} ••••••••</div></div>
    <div class="acts"><button type="button" data-act="show">탭해서 보기</button></div></div>`).join('');
}
$('#acc-groom').innerHTML = accHtml(W.accounts.groom, 'groom');
$('#acc-bride').innerHTML = accHtml(W.accounts.bride, 'bride');
$('.acc').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-act]'); if (!b) return;
  const row = b.closest('.acc-item'); const a = W.accounts[row.dataset.side][+row.dataset.i];
  if (b.dataset.act === 'show') {
    const el = $('.num', row); el.classList.remove('masked'); el.textContent = `${a.bank} ${a.number}`;
    $('.acts', row).innerHTML = `<button type="button" data-act="copy">복사</button>${a.kakaopay ? `<a class="pay" href="${esc(a.kakaopay)}" target="_blank" rel="noopener">pay</a>` : ''}`;
  } else if (b.dataset.act === 'copy') copy(`${a.bank} ${a.number} ${a.name}`, '계좌번호가 복사되었습니다');
});

/* 모달 */
$$('[data-open]').forEach((b) => b.addEventListener('click', () => { const md = $('#' + b.dataset.open); md.hidden = false; $('input:not([type=radio]),textarea', md)?.focus(); }));
$$('.modal').forEach((md) => md.addEventListener('click', (e) => { if (e.target === md || e.target.closest('[data-close]')) md.hidden = true; }));

/* 구글시트 전송 */
async function send(payload) {
  if (DEMO) return new Promise((r) => setTimeout(r, 400));
  await fetch(W.sheetApiUrl, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) });
}
$('#rsvp-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target, btn = $('button:not([type=button])', f);
  btn.disabled = true;
  try {
    await send({ type: 'rsvp', ...Object.fromEntries(new FormData(f)) });
    f.closest('.modal').hidden = true; f.reset();
    toast(DEMO ? '미리보기 모드: 시트 연결 후 저장됩니다' : '참석 의사가 전달되었습니다. 감사합니다!');
  } catch (_) { toast('전송에 실패했어요. 잠시 후 다시 시도해 주세요'); }
  btn.disabled = false;
});

/* 방명록 편지 카드 */
let entries = [];
const sample = [
  { name: '민지', message: '소영아 결혼 정말 축하해. 네가 웃는 얼굴로 입장할 날만 기다리고 있어.', date: '2027-02-21' },
  { name: '성훈 회사 동기', message: '드디어 가는구나. 두 사람 오래오래 지금처럼 다정하게 지내길!', date: '2027-02-20' },
  { name: '이모', message: '두 사람 앞날에 늘 봄날만 가득하길 바란다.', date: '2027-02-18' },
];
function fmt(d) { const t = new Date(d); return isNaN(t) ? '' : `${pad(t.getMonth() + 1)}. ${pad(t.getDate())}`; }
function renderGb() {
  $('#gb-list').innerHTML = entries.slice(0, 50).map((g) => `<article class="letter"><p>${esc(g.message)}</p><div class="from"><b>— ${esc(g.name)}</b><time>${esc(fmt(g.date))}</time></div></article>`).join('')
    || '<article class="letter empty"><p>첫 번째 축하 메시지를 남겨주세요.</p></article>';
  $('#gb-hint').hidden = entries.length < 2;
  $('#gb-list').scrollLeft = 0;
}
async function loadGb() {
  if (DEMO) { entries = sample.slice(); renderGb(); return; }
  try {
    const r = await fetch(`${W.sheetApiUrl}?type=guestbook`);
    entries = ((await r.json()).items || []).reverse();
  } catch (_) { entries = []; }
  renderGb();
}
$('#gb-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target, btn = $('button:not([type=button])', f);
  const data = Object.fromEntries(new FormData(f));
  btn.disabled = true;
  try {
    await send({ type: 'guestbook', ...data });
    entries.unshift({ ...data, date: new Date().toISOString() });
    renderGb(); f.closest('.modal').hidden = true; f.reset();
    toast(DEMO ? '미리보기 모드: 화면에만 표시됩니다' : '축하 메시지가 등록되었습니다');
  } catch (_) { toast('등록에 실패했어요. 잠시 후 다시 시도해 주세요'); }
  btn.disabled = false;
});
loadGb();

/* 공유 */
const pageUrl = W.siteUrl || location.href.split('#')[0];
$('#share-link').addEventListener('click', () => copy(pageUrl, '청첩장 주소가 복사되었습니다'));
function kakaoShare() {
  Kakao.Share.sendDefault({
    objectType: 'feed',
    content: { title: W.shareTitle, description: W.shareDesc, imageUrl: new URL('images/og.jpg', pageUrl).href, link: { mobileWebUrl: pageUrl, webUrl: pageUrl } },
    buttons: [{ title: '청첩장 보기', link: { mobileWebUrl: pageUrl, webUrl: pageUrl } }],
  });
}
// 카카오 SDK는 미리 불러 둠: 클릭 후에 불러오면 브라우저가 카톡 창 열기를 막음
let kakaoReady = false;
if (W.kakaoJsKey) {
  loadScript('https://t1.kakaocdn.net/kakao_js_sdk/2.8.2/kakao.min.js')
    .then(() => { if (!Kakao.isInitialized()) Kakao.init(W.kakaoJsKey); kakaoReady = true; })
    .catch(() => {});
}
$('#share-kakao').addEventListener('click', () => {
  if (!W.kakaoJsKey) { toast('카카오 JavaScript 키 등록 후 사용할 수 있어요'); return; }
  if (!kakaoReady) { toast('카카오톡 공유를 준비 중이에요. 잠시 후 다시 눌러주세요'); return; }
  try { kakaoShare(); } catch (err) { toast('카카오톡 공유 오류: ' + (err && err.message ? err.message : '알 수 없음')); }
});

/* 배경음악 */
if (W.bgm) {
  const btn = $('#bgm'), audio = $('#bgm-audio');
  let wanted = false;
  audio.src = ver(W.bgm); audio.preload = 'auto';
  audio.volume = W.bgmVolume ?? 0.6; audio.loop = !!W.bgmLoop;
  btn.hidden = false;
  const setUi = (on) => { btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on); btn.setAttribute('aria-label', on ? '배경음악 끄기' : '배경음악 켜기'); };
  const play = () => audio.play().then(() => { wanted = true; setUi(true); return true; }).catch(() => { setUi(false); return false; });
  const stop = () => { wanted = false; audio.pause(); setUi(false); };
  audio.addEventListener('ended', () => { wanted = false; setUi(false); });
  audio.addEventListener('error', () => { btn.hidden = true; });
  btn.addEventListener('click', (e) => { e.stopPropagation(); audio.paused ? play() : stop(); });
  if (W.bgmAutoStart) {
    // 1) 페이지가 열리자마자 재생 시도 (카톡 인앱 브라우저·안드로이드 일부는 허용)
    // 2) 브라우저가 막으면, 하객의 첫 터치·클릭 때 바로 재생
    const first = (e) => {
      if (e.target.closest && e.target.closest('#bgm')) return;
      ['pointerdown', 'touchend', 'click', 'keydown'].forEach((t) => document.removeEventListener(t, first, true));
      if (audio.paused && !wanted) play();
    };
    play().then((ok) => {
      if (!ok) ['pointerdown', 'touchend', 'click', 'keydown'].forEach((t) => document.addEventListener(t, first, true));
    });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) audio.pause(); else if (wanted && !audio.ended) audio.play().catch(() => {});
  });
}

/* 표지 꽃잎 날림 */
if (W.petals !== false && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const cv = $('#petals'), cover = $('.cover'), ctx = cv.getContext('2d');
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0, h = 0, running = false, last = 0, raf = 0;
  // 꽃잎 모양을 미리 그려 두고 재사용 (가볍게)
  const sprites = [0, 1, 2].map((k) => {
    const s = document.createElement('canvas'), S = 48 * DPR;
    s.width = s.height = S;
    const g = s.getContext('2d');
    g.translate(S / 2, S / 2); g.scale(DPR, DPR);
    g.shadowColor = 'rgba(60,50,40,.24)'; g.shadowBlur = 5; g.shadowOffsetY = 1.5;
    const grd = g.createLinearGradient(-10, -14, 10, 14);
    grd.addColorStop(0, '#ffffff'); grd.addColorStop(1, ['#f4efe8', '#f7f1ee', '#efeee9'][k]);
    g.fillStyle = grd;
    g.beginPath();
    const r = [1, 0.85, 1.1][k];
    g.moveTo(0, -14 * r);
    g.bezierCurveTo(11 * r, -10 * r, 12 * r, 6 * r, 0, 14 * r);
    g.bezierCurveTo(-12 * r, 6 * r, -11 * r, -10 * r, 0, -14 * r);
    g.fill();
    return s;
  });
  const rand = (a, b) => a + Math.random() * (b - a);
  const make = (top) => ({
    x: rand(0, w), y: top ? rand(-h, h) : rand(-60, -20),
    s: rand(0.5, 0.95), vy: rand(22, 48), sway: rand(14, 38), freq: rand(0.6, 1.4),
    ph: rand(0, Math.PI * 2), rot: rand(0, Math.PI * 2), vr: rand(-1.2, 1.2),
    tumble: rand(1.2, 2.6), img: sprites[(Math.random() * 3) | 0], o: rand(0.75, 1),
  });
  let petals = [];
  function size() {
    const r = cover.getBoundingClientRect();
    w = r.width; h = r.height;
    cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR);
    const n = Math.round(Math.min(44, Math.max(22, w / 10)));
    petals = Array.from({ length: n }, () => make(true));
  }
  function frame(t) {
    const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, w, h);
    for (const p of petals) {
      p.ph += p.freq * dt; p.rot += p.vr * dt;
      p.y += p.vy * dt;
      const x = p.x + Math.sin(p.ph) * p.sway;
      if (p.y > h + 30) Object.assign(p, make(false));
      ctx.save();
      ctx.globalAlpha = p.o;
      ctx.translate(x, p.y); ctx.rotate(p.rot);
      ctx.scale(p.s, p.s * (0.35 + 0.65 * Math.abs(Math.cos(p.ph * p.tumble)))); // 뒤집히며 떨어지는 느낌
      ctx.drawImage(p.img, -24, -24, 48, 48);
      ctx.restore();
    }
    raf = requestAnimationFrame(frame);
  }
  const start = () => { if (!running) { running = true; last = 0; raf = requestAnimationFrame(frame); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  size();
  addEventListener('resize', () => { clearTimeout(cv._t); cv._t = setTimeout(size, 150); });
  // 표지가 화면에 보일 때만 움직임 (배터리 절약)
  const petalIo = new IntersectionObserver(([en]) => (en.isIntersecting && !document.hidden ? start() : stop()));
  petalIo.observe(cover);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
}

/* 큰 글씨 모드 */
{
  const fb = $('#fontbtn'), ft = $('#fontbtn-t'), root = document.documentElement;
  const sync = () => {
    const on = root.classList.contains('big');
    fb.setAttribute('aria-pressed', on);
    fb.setAttribute('aria-label', on ? '글씨 원래대로' : '글씨 크게 보기');
    ft.textContent = on ? '작게' : '크게';
  };
  fb.addEventListener('click', (e) => {
    e.stopPropagation();
    const on = root.classList.toggle('big');
    try { localStorage.setItem('bigText', on ? '1' : '0'); } catch (_) {}
    sync();
    toast(on ? '글씨를 크게 바꿨어요' : '글씨를 원래 크기로 바꿨어요');
  });
  sync();
}

/* 스크롤 페이드인 */
const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('on'); io.unobserve(en.target); } }), { threshold: 0.12 });
$$('.fade').forEach((el) => io.observe(el));
}
