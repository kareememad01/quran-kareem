/* Athar Tayeb — home layout matching the approved design. Interface only:
   builds the new home header/verse/prayer/explore/wird + bottom nav and wires
   every card to the site's real existing sections. No content is changed,
   nothing is tracked, and all data stays on this device. */
(() => {
  'use strict';
  const AR = '٠١٢٣٤٥٦٧٨٩';
  const num = n => String(n).replace(/\d/g, d => AR[d]);
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

  const ICONS = {
    logo: '<svg viewBox="0 0 64 64"><path d="M32 4l7 7 10-2 1 10 9 5-5 9 5 9-9 5-1 10-10-2-7 7-7-7-10 2-1-10-9-5 5-9-5-9 9-5 1-10 10 2z" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M32 20c-4-3-9-4-13-3v22c4-1 9 0 13 3 4-3 9-4 13-3V17c-4-1-9 0-13 3zm0 0v22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M32 12c1.5 3 1.5 5 0 8-1.5-3-1.5-5 0-8z" fill="currentColor"/></svg>',
    palette: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="8.6" cy="10" r="1.5" fill="currentColor"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor"/><circle cx="15.4" cy="10.4" r="1.5" fill="currentColor"/><path d="M12 21c4.5 0 9-2.8 9-7" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5V12l3.2 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    moon: '<svg viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 119.5 4a7 7 0 0010.5 10.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    sunrise: '<svg viewBox="0 0 24 24"><path d="M6 18a6 6 0 0112 0M12 5V2.5M4.6 8.6L3 7M20.4 8.6L22 7M3 21h18M3 18h2m14 0h2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5 5l1.7 1.7M17.3 17.3L19 19M19 5l-1.7 1.7M6.7 17.3L5 19" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    sunset: '<svg viewBox="0 0 24 24"><path d="M6 18a6 6 0 0112 0M12 8V5.5M9.8 6.8L12 4.6l2.2 2.2M3 21h18M3 18h2m14 0h2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    mosque: '<svg viewBox="0 0 24 24"><path d="M12 3c1 2.2 3.4 3.2 3.4 5.6H8.6C8.6 6.2 11 5.2 12 3zM5 21v-8.5h14V21M3 21h18M10.5 21v-3.6a1.5 1.5 0 013 0V21M5 12.5V8m14 4.5V8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    quran: '<svg viewBox="0 0 48 48"><path d="M14 8h24a4 4 0 014 4v28H18a4 4 0 01-4-4z" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M14 36a4 4 0 014-4h24M24 16c2 2.6 2 5 0 7.6-2-2.6-2-5 0-7.6z" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
    listen: '<svg viewBox="0 0 48 48"><path d="M10 32v-8a14 14 0 0128 0v8" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><rect x="7" y="29" width="9" height="13" rx="4" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="32" y="29" width="9" height="13" rx="4" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>',
    book: '<svg viewBox="0 0 48 48"><path d="M24 14c-4.5-3.4-10-4.4-16-3.4v26c6-1 11.5 0 16 3.4 4.5-3.4 10-4.4 16-3.4v-26c-6-1-11.5 0-16 3.4zm0 0v26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/></svg>',
    shield: '<svg viewBox="0 0 48 48"><path d="M24 6l14 5v12c0 9-6 15-14 19C16 38 10 32 10 23V11z" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><path d="M29 17a8 8 0 104 13 10 10 0 01-4-13z" fill="currentColor"/></svg>',
    memo: '<svg viewBox="0 0 48 48"><path d="M14 6h20v36l-10-7-10 7z" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><path d="M24 14l1.8 3.8 4.2.6-3 3 .7 4.1L24 23.6l-3.7 1.9.7-4.1-3-3 4.2-.6z" fill="currentColor"/></svg>',
    home: '<svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9a1 1 0 01-1 1h-5v-6h-4v6H5a1 1 0 01-1-1z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>',
    beads: '<svg viewBox="0 0 48 48"><g fill="currentColor"><circle cx="24" cy="7" r="3"/><circle cx="33" cy="10" r="3"/><circle cx="39" cy="17" r="3"/><circle cx="40" cy="26" r="3"/><circle cx="36" cy="34" r="3"/><circle cx="29" cy="39" r="3"/><circle cx="19" cy="39" r="3"/><circle cx="12" cy="34" r="3"/><circle cx="8" cy="26" r="3"/><circle cx="9" cy="17" r="3"/><circle cx="15" cy="10" r="3"/></g><path d="M24 42v4m-3 0h6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    adhkar: '<svg viewBox="0 0 48 48"><g fill="none" stroke="currentColor" stroke-width="2.6"><circle cx="24" cy="10" r="3.4"/><circle cx="35" cy="17" r="3.4"/><circle cx="35" cy="30" r="3.4"/><circle cx="24" cy="37" r="3.4"/><circle cx="13" cy="30" r="3.4"/><circle cx="13" cy="17" r="3.4"/></g></svg>',
    more: '<svg viewBox="0 0 24 24"><path d="M5 7h14M5 12h14M5 17h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    mosqueArt: '<svg class="ah-mosque" viewBox="0 0 220 110" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6"><path d="M18 108V78c0-14 10-20 16-30 6 10 16 16 16 30v30M34 48V34m0 0c-4-5 4-5 0-10 6 3 6 8 0 10zM62 108V88h44v20M84 88c0-12 8-16 12-24 4 8 12 12 12 24M118 108V70m0 0l6-14 6 14M124 56V44m34 64V84c0-10 7-14 11-21 4 7 11 11 11 21v24M4 108h212"/></g></svg>'
  };

  let home = null, bottomNav = null, countdownTimer = null, prayerData = null;

  function openReader() {
    if (typeof window.AT_OPEN_READER === 'function') { window.AT_OPEN_READER(); return; }
    /* reader code loads lazily for speed: start it now and open when ready */
    if (window.__atLazyReady) {
      if (window.__atLazyStart) window.__atLazyStart();
      window.__atLazyReady.then(() => {
        if (typeof window.AT_OPEN_READER === 'function') window.AT_OPEN_READER();
      });
      return;
    }
    location.hash = '#/';
    const main = document.querySelector('.qr-enter');
    if (main) main.scrollIntoView({ block: 'start' });
  }
  function goSections() {
    const scroll = () => {
      const nav = document.getElementById('platform-navigation');
      if (nav) nav.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    if ((location.hash || '#/') === '#/') { scroll(); return; }
    location.hash = '#/';
    /* wait for home + section grid to render, then scroll (retry once) */
    setTimeout(scroll, 400);
    setTimeout(scroll, 1000);
  }

  function feature(cls, icon, title, sub, href, onClick) {
    const a = el('a', 'ah-feature ' + cls);
    a.href = href || '#/';
    const ic = el('span', 'ic'); ic.innerHTML = icon;
    const tx = el('span'); tx.append(el('b', null, title), el('small', null, sub));
    a.append(ic, tx, el('span', 'chev', '‹'));
    if (onClick) a.addEventListener('click', e => { e.preventDefault(); onClick(); });
    return a;
  }

  function build() {
    const shell = document.querySelector('.platform-shell');
    if (!shell || document.getElementById('at-home')) return false;
    home = el('section'); home.id = 'at-home'; home.setAttribute('aria-label', 'الصفحة الرئيسية');

    /* header */
    const top = el('div', 'ah-top');
    const brand = el('a', 'ah-brand'); brand.href = '#/'; brand.setAttribute('aria-label', 'أثر طيّب، الصفحة الرئيسية');
    const logo = el('span', 'ah-logo'); logo.innerHTML = ICONS.logo;
    const btx = el('span'); btx.append(el('span', 'ah-brand-name', 'أثر طيّب'), el('br'), el('span', 'ah-brand-sub', 'Athar Tayeb'));
    brand.append(logo, btx);
    const themeBtn = el('button', 'ah-theme-pill'); themeBtn.type = 'button';
    themeBtn.innerHTML = ICONS.palette + 'المظهر';
    themeBtn.setAttribute('aria-label', 'تغيير المظهر');
    themeBtn.addEventListener('click', () => {
      const gear = document.querySelector('.set-gear');
      if (gear) { gear.click(); return; }
      location.hash = '#/theme';
    });
    top.append(brand, themeBtn);
    home.append(top);

    /* existing header tools (language/dark/focus/motion/settings) moved, not recreated */
    const tools = document.querySelector('.platform-tools');
    if (tools) { const wrap = el('div', 'ah-tools'); wrap.append(tools); home.append(wrap); }

    /* greeting */
    const greet = el('section', 'ah-greet');
    greet.append(el('p', 'ah-salam', 'السلام عليكم ورحمة الله'));
    const row = el('div', 'ah-greet-row');
    const h = new Date().getHours();
    row.append(el('h1', null, h < 12 ? 'صباح النور والطمأنينة' : 'مساء النور والطمأنينة'));
    row.append(el('span', 'ah-place', '✦ القاهرة'));
    greet.append(row);
    const dateLine = el('p', 'ah-date');
    try {
      const hijri = new Intl.DateTimeFormat('ar-EG-u-ca-islamic', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
      const greg = new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
      dateLine.textContent = hijri + ' | ' + greg;
    } catch (e) { dateLine.textContent = ''; }
    greet.append(dateLine);
    home.append(greet);

    /* verse of the day (real daily card data when present) */
    const verse = el('section', 'ah-verse');
    verse.innerHTML = ICONS.mosqueArt;
    const label = el('div', 'ah-verse-label');
    label.append(el('span'), el('i', null, '✦'), document.createTextNode('آية اليوم'), el('i', null, '✦'), el('span'));
    const vText = el('p', 'ah-verse-text', 'أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ');
    const vSrc = el('p', 'ah-verse-src', 'سورة الرعد • الآية ٢٨');
    const actions = el('div', 'ah-verse-actions');
    const reflect = el('button', 'ah-gold-btn'); reflect.type = 'button';
    reflect.innerHTML = '<span class="play">▶</span>تأمل الآية';
    reflect.addEventListener('click', openReader);
    const fav = el('button', 'ah-fav', '♡'); fav.type = 'button';
    fav.setAttribute('aria-label', 'حفظ الآية في المفضلة على الجهاز');
    const favOn = () => get('athar.home.favVerse', '') === vText.textContent;
    const syncFav = () => { fav.textContent = favOn() ? '♥' : '♡'; fav.setAttribute('aria-pressed', String(favOn())); };
    fav.addEventListener('click', () => { set('athar.home.favVerse', favOn() ? '' : vText.textContent); syncFav(); });
    actions.append(reflect, fav);
    verse.append(label, vText, vSrc, actions);
    home.append(verse);
    syncFav();
    /* adopt the real daily verse + wisdom, keep the original card reachable below */
    const adoptDaily = () => {
      const card = document.getElementById('daily-card');
      if (!card) return false;
      const vt = card.querySelector('.daily-verse'), ref = card.querySelector('.daily-ref'), wis = card.querySelector('.daily-wisdom');
      if (vt && vt.textContent.trim()) vText.textContent = vt.textContent.trim();
      if (ref && ref.textContent.trim()) vSrc.textContent = ref.textContent.trim();
      if (wis && wis.textContent.trim() && !verse.querySelector('.ah-wisdom')) {
        verse.append(el('p', 'ah-wisdom', 'حكمة اليوم: ' + wis.textContent.trim()));
      }
      syncFav();
      return true;
    };
    if (!adoptDaily()) {
      const obs = new MutationObserver(() => { if (adoptDaily()) obs.disconnect(); });
      obs.observe(document.body, { childList: true, subtree: true });
      setTimeout(() => obs.disconnect(), 15000);
    }

    /* prayer times */
    const prayer = el('section', 'ah-card');
    const pHead = el('div', 'ah-card-head');
    const pMain = el('div', 'ah-head-main');
    const pIcon = el('span', 'ah-head-icon'); pIcon.innerHTML = ICONS.clock;
    const pTx = el('div'); pTx.append(el('h2', null, 'مواقيت الصلاة'), el('p', 'ah-meta', 'القاهرة • بتوقيت مصر'));
    pMain.append(pIcon, pTx);
    const pAll = el('a', 'ah-view-all', 'عرض الكل ‹'); pAll.href = '#/prayer';
    pHead.append(pMain, pAll);
    const pRow = el('div', 'ah-prayer-row'); pRow.id = 'ah-prayer-row';
    const pNext = el('div', 'ah-next');
    pNext.append(el('span', null, 'الصلاة القادمة: —'), el('span', null, 'متبقي\u00a0'));
    const cd = el('span', 'cd', '--:--:--'); pNext.lastChild.append(cd);
    prayer.append(pHead, pRow, pNext);
    home.append(prayer);
    loadPrayer(pRow, pNext, cd);

    /* explore */
    const exHead = el('div', 'ah-section-head');
    exHead.append(el('h2', null, 'استكشف'));
    const exAll = el('button', 'ah-view-all', 'عرض الكل ‹'); exAll.type = 'button';
    exAll.addEventListener('click', goSections);
    exHead.append(exAll);
    home.append(exHead);
    const grid = el('div', 'ah-grid');
    grid.append(
      feature('f-quran', ICONS.quran, 'القرآن الكريم', 'قراءة وتدبر • ٦٢٣٦ آية', '#/', openReader),
      feature('f-listen', ICONS.listen, 'الاستماع للتلاوة', 'مختارات بأصوات كبار القراء', '#/listen'),
      feature('f-hadith', ICONS.book, 'الحديث الشريف', 'من البخاري ومسلم بمصادرها', '#/hadith-books'),
      feature('f-hisn', ICONS.shield, 'حصن المسلم', 'أذكار الصباح والمساء', '#/adhkar')
    );
    home.append(grid);
    const memo = feature('ah-wide', ICONS.memo, 'أدوات الحفظ والمراجعة', 'خطط لحفظك • متابعة وتكرار ذكي', '#/khatma');
    home.append(memo);

    /* wird */
    const wird = el('section', 'ah-wird');
    const ring = el('div', 'ah-ring');
    ring.innerHTML = '<svg viewBox="0 0 44 44"><circle class="bg" cx="22" cy="22" r="18"/><circle class="fg" cx="22" cy="22" r="18"/></svg>';
    const ringPct = el('span', null, '٠٪'); ring.append(ringPct);
    const wTx = el('div');
    wTx.append(el('h2', null, 'ورد اليوم'));
    const wLine = el('p', null, 'أكمل ذكرك وختمتك من حيث توقفت');
    const bar = el('div', 'ah-bar'); const barFill = el('i'); bar.append(barFill);
    wTx.append(wLine, bar);
    const wBtn = el('a', 'ah-gold-btn', 'متابعة الذكر ‹'); wBtn.href = '#/tasbih';
    wird.append(ring, wTx, wBtn);
    home.append(wird);
    /* real khatma progress when a plan exists */
    try {
      const plan = JSON.parse(get('athar.khatma.plan', 'null') || get('quran.khatma.plan', 'null') || 'null');
      if (plan && plan.days && Array.isArray(plan.done)) {
        const pct = Math.min(100, Math.round(plan.done.length / plan.days * 100));
        ringPct.textContent = num(pct) + '٪';
        barFill.style.width = pct + '%';
        ring.querySelector('.fg').style.strokeDashoffset = String(113 - 113 * pct / 100);
        wLine.textContent = 'أنجزت ' + num(plan.done.length) + ' من ' + num(plan.days) + ' يومًا في خطة الختمة';
      }
    } catch (e) {}

    shell.before(home);
    document.documentElement.classList.add('at-home-on');

    /* bottom nav */
    bottomNav = el('nav', 'ah-bottom'); bottomNav.setAttribute('aria-label', 'التنقل الرئيسي');
    const item = (icon, labelText, href, onClick, cls) => {
      const a = el('a', cls || ''); a.href = href; a.innerHTML = icon;
      if (labelText) a.append(el('span', null, labelText));
      if (onClick) a.addEventListener('click', e => { e.preventDefault(); onClick(); });
      return a;
    };
    bottomNav.append(
      item(ICONS.home, 'الرئيسية', '#/', () => { location.hash = '#/'; window.scrollTo({ top: 0, behavior: 'smooth' }); }, 'on'),
      item(ICONS.book, 'القرآن', '#/', openReader),
      item(ICONS.beads, 'السبحة', '#/tasbih', null, 'ah-center'),
      item(ICONS.adhkar, 'الأذكار', '#/adhkar'),
      item(ICONS.more, 'المزيد', '#/', goSections)
    );
    bottomNav.children[2].setAttribute('aria-label', 'السبحة والذكر');
    document.body.append(bottomNav);

    syncVisibility();
    return true;
  }

  const PRAYERS = [['Fajr', 'الفجر', 'moon'], ['Sunrise', 'الشروق', 'sunrise'], ['Dhuhr', 'الظهر', 'sun'],
    ['Asr', 'العصر', 'mosque'], ['Maghrib', 'المغرب', 'sunset'], ['Isha', 'العشاء', 'moon']];

  /* Robust next-prayer: parse western/Arabic-Indic digits, 12h or 24h,
     suffixes like "(EET)"; consider every prayer today AND tomorrow and
     pick the earliest still ahead. (Audit 2026-12-12: at 12:03 the card
     showed tomorrow's Dhuhr, skipping Asr/Maghrib/Isha today.) */
  function parseTime(t) {
    if (t == null) return null;
    const str = String(t).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
    const m = /(\d{1,2})\s*[:：]\s*(\d{2})/.exec(str);
    if (!m) return null;
    let hh = +m[1]; const mm = +m[2];
    if (/\b(pm|م)\b/i.test(str) && hh < 12) hh += 12;
    if (/\b(am|ص)\b/i.test(str) && hh === 12) hh = 0;
    /* bare 12h values from an old cache: Asr/Maghrib/Isha are afternoon */
    return { hh, mm };
  }
  function paintPrayer(row, nextBox, cd) {
    if (!prayerData) return;
    const now = new Date();
    const cells = {};
    row.textContent = '';
    const candidates = [];
    for (const [key, name, icon] of PRAYERS) {
      const parsed = parseTime(prayerData[key]);
      const cell = el('div', 'ah-prayer');
      cell.innerHTML = ICONS[icon];
      cell.append(el('b', null, name));
      const label = parsed
        ? num(String(parsed.hh).padStart(2, '0') + ':' + String(parsed.mm).padStart(2, '0'))
        : '--:--';
      cell.append(el('time', null, label));
      row.append(cell);
      cells[key] = cell;
      if (!parsed) continue;
      /* old caches may hold bare 12h times (Asr 02:36): lift afternoon prayers */
      if ((key === 'Asr' || key === 'Maghrib' || key === 'Isha') && parsed.hh < 12) parsed.hh += 12;
      for (const addDays of [0, 1]) {
        const at = new Date(now);
        at.setDate(at.getDate() + addDays);
        at.setHours(parsed.hh, parsed.mm, 0, 0);
        if (at > now) candidates.push({ key, name, at, cell });
      }
    }
    candidates.sort((a, b) => a.at - b.at);
    const next = candidates[0] || null;
    if (!next) {
      nextBox.firstChild.textContent = 'المواقيت تظهر عند الاتصال بالإنترنت';
      cd.textContent = '--:--:--';
      return;
    }
    if (next.cell) next.cell.classList.add('next');
    nextBox.firstChild.textContent = 'الصلاة القادمة: ' + next.name;
    const tick = () => {
      const diff = Math.max(0, Math.floor((next.at - new Date()) / 1000));
      const hh = Math.floor(diff / 3600), mm = Math.floor(diff % 3600 / 60), ss = diff % 60;
      cd.textContent = num([hh, mm, ss].map(x => String(x).padStart(2, '0')).join(':'));
      if (diff === 0) paintPrayer(row, nextBox, cd);
    };
    tick();
    clearInterval(countdownTimer);
    countdownTimer = setInterval(() => { if (!document.hidden && home && !home.hidden) tick(); }, 1000);
  }

  function loadPrayer(row, nextBox, cd) {
    const today = new Date().toDateString();
    try {
      const cached = JSON.parse(get('athar.prayer.cache', 'null') || 'null');
      if (cached && cached.timings) { prayerData = cached.timings; paintPrayer(row, nextBox, cd); if (cached.day === today) return; }
    } catch (e) {}
    if (!navigator.onLine && prayerData) return;
    fetch('https://api.aladhan.com/v1/timingsByCity?city=Cairo&country=EG&method=5')
      .then(r => r.ok ? r.json() : Promise.reject(new Error(r.status)))
      .then(j => {
        const t = j && j.data && j.data.timings; if (!t) return;
        prayerData = {}; for (const [k] of PRAYERS) prayerData[k] = String(t[k] || '').slice(0, 5);
        set('athar.prayer.cache', JSON.stringify({ day: today, timings: prayerData }));
        paintPrayer(row, nextBox, cd);
      })
      .catch(() => {
        if (!prayerData) {
          row.textContent = '';
          for (const [, name, icon] of PRAYERS) {
            const cell = el('div', 'ah-prayer'); cell.innerHTML = ICONS[icon];
            cell.append(el('b', null, name), el('time', null, '--:--'));
            row.append(cell);
          }
          nextBox.firstChild.textContent = 'المواقيت تظهر عند الاتصال بالإنترنت';
        }
      });
  }

  function syncVisibility() {
    if (!home) return;
    const hash = location.hash || '#/';
    const reader = document.documentElement.dataset.atReader === '1';
    const show = (hash === '#/' || hash === '' || hash === '#') && !reader;
    home.hidden = !show;
    /* bottom nav stays visible on every section view, not only home */
    if (bottomNav) {
      bottomNav.style.display = '';
      const active = hash.startsWith('#/tasbih') ? 2
        : hash.startsWith('#/adhkar') ? 3
        : reader ? 1
        : show ? 0 : -1; /* inner sections: no tab highlighted */
      [...bottomNav.children].forEach((a, i) => {
        a.classList.toggle('on', i === active);
        if (i === active) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
    }
    document.documentElement.classList.toggle('at-home-on', show);
  }
  addEventListener('hashchange', syncVisibility);
  new MutationObserver(syncVisibility).observe(document.documentElement, { attributes: true, attributeFilter: ['data-at-reader'] });

  if (!build()) {
    const obs = new MutationObserver(() => { if (build()) obs.disconnect(); });
    obs.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => obs.disconnect(), 30000);
  }
})();
