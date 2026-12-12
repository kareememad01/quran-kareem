/* Athar Tayeb — enhance: install prompt, lazy-section skeletons,
   prefetch on intent. Interface/performance only. No data leaves device. */
(function () {
  'use strict';
  var LAZY = /$^/; /* nothing is lazy anymore: mushaf payload + library stack load eagerly with defer, in original order (lazy broke #/pages) */
  var deferred = null, lazyDone = false;
  if (window.__atLazyReady) window.__atLazyReady.then(function () {
    lazyDone = true; hideSkeleton();
    if (/^#\/(pages|mushaf)(\/|$)/.test(location.hash || '') &&
        typeof window.AT_PAGES_RENDER === 'function') { try { window.AT_PAGES_RENDER(); } catch (e) {} }
  });

  /* ---------- watchdog: library sections must exist ----------
     library.js mounts its sections once (internal flag). If the app's first
     render wiped them, or it executed before its data, stories/library look
     empty forever. Rescue once: clear any hollow sections and reload it. */
  var rescued = false;
  function libraryWatchdog() {
    if (rescued) return;
    var sec = document.getElementById('px-stories');
    var cards = sec ? sec.querySelectorAll('#at-story-list article.at-card').length : 0;
    var haveData = !!(window.AT_LIB && window.AT_LIB.stories && window.AT_LIB.stories.length);
    if (sec && (!haveData || cards > 0)) return; /* healthy */
    if (!document.getElementById('platform-navigation')) return; /* app not up yet */
    rescued = true;
    ['px-stories','px-radio','px-prophets','px-zakat','px-names','px-theme','px-elder','px-share','px-series','px-pages','px-videos','px-watch'].forEach(function (id) {
      var e = document.getElementById(id); if (e) e.remove();
    });
    ['nav-stories','nav-radio','nav-prophets','nav-zakat','nav-names','nav-theme','nav-elder','nav-share','nav-series','nav-pages','nav-videos'].forEach(function (id) {
      var e = document.getElementById(id); if (e) e.remove();
    });
    var s = document.createElement('script');
    s.src = './library.js?v=74&rescue=1';
    document.head.appendChild(s);
  }
  setTimeout(libraryWatchdog, 3000);
  setTimeout(libraryWatchdog, 7000);

  /* ---------- prefetch heavy sections on intent ---------- */
  function intent(e) {
    var a = e.target && e.target.closest && e.target.closest('a[href^="#/"]');
    if (a && LAZY.test(a.getAttribute('href') || '') && window.__atLazyStart) window.__atLazyStart();
  }
  ['pointerover', 'focusin', 'touchstart'].forEach(function (t) {
    addEventListener(t, intent, { passive: true, capture: true });
  });

  /* ---------- skeleton while a heavy section loads ---------- */
  var skel = null, skelTimer = null;
  function hideSkeleton() { if (skel) { skel.remove(); skel = null; } clearTimeout(skelTimer); }
  function showSkeleton() {
    if (lazyDone || skel) return;
    skel = document.createElement('div');
    skel.className = 'at-skel'; skel.setAttribute('role', 'status');
    skel.innerHTML = '<div class="bar"><i></i></div><div class="card"></div><div class="card"></div><div class="card"></div><p>جارٍ تجهيز القسم…</p>';
    var host = document.querySelector('.platform-shell') || document.body;
    host.appendChild(skel);
    skelTimer = setTimeout(hideSkeleton, 7000); /* never trap the user */
  }
  var ROUTE_ID = { stories: 'px-stories', radio: 'px-radio', prophets: 'px-prophets',
    zakat: 'px-zakat', names: 'px-names', series: 'px-series', videos: 'px-videos',
    watch: 'px-watch', pages: 'px-pages', theme: 'px-theme', elder: 'px-elder', share: 'px-share' };
  function ensureSection() {
    var m = /^#\/([a-z]+)/.exec(location.hash || '');
    if (!m) return;
    var id = ROUTE_ID[m[1]];
    if (id) {
      var sec = document.getElementById(id);
      /* library.js route() owns visibility; only rescue a section that is
         built with content but stuck hidden (e.g. after a re-render) */
      if (sec && sec.dataset.sectionHidden === 'true' && sec.children.length > 1 &&
          (sec.textContent || '').trim().length > 40)
        sec.dataset.sectionHidden = 'false';
      if (sec && sec.dataset.sectionHidden !== 'true') hideSkeleton();
    } else if (m[1] === 'library') {
      var enter = document.querySelector('.qr-enter');
      if (enter && (enter.querySelectorAll('a').length >= 3 ||
          (enter.textContent || '').trim().length > 300)) hideSkeleton();
    }
  }
  setInterval(function () {
    if (skel || LAZY.test(location.hash || '')) ensureSection();
  }, 600);
  function onHash() {
    if (LAZY.test(location.hash || '') && !lazyDone) { showSkeleton(); ensureSection(); }
    else { hideSkeleton(); ensureSection(); }
  }
  addEventListener('hashchange', onHash);
  if (LAZY.test(location.hash || '')) setTimeout(onHash, 300);

  /* ---------- install to home screen ---------- */
  var standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; maybeShow(); });
  addEventListener('appinstalled', function () { hideCard(); try { localStorage.setItem('athar.install.done', '1'); } catch (err) {} });

  function dismissed() {
    try {
      if (localStorage.getItem('athar.install.done')) return true;
      var t = +localStorage.getItem('athar.install.dismissed') || 0;
      return Date.now() - t < 14 * 24 * 3600 * 1000;
    } catch (e) { return false; }
  }
  var card = null;
  function hideCard() { if (card) { card.remove(); card = null; } }
  function isIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent); }
  function maybeShow() {
    if (standalone || dismissed() || card || document.querySelector('.at-install')) return;
    if (!deferred && !isIOS()) return;
    var home = document.getElementById('at-home');
    if (!home) { setTimeout(maybeShow, 800); return; }
    card = document.createElement('section');
    card.className = 'at-install'; card.setAttribute('aria-label', 'تثبيت أثر طيّب على الشاشة الرئيسية');
    var img = document.createElement('img'); img.src = './icon-192.png'; img.alt = '';
    var tx = document.createElement('div'); tx.className = 'tx';
    var b = document.createElement('b'); b.textContent = 'ثبّت «أثر طيّب» على شاشتك';
    var sm = document.createElement('small');
    sm.textContent = deferred
      ? 'افتحه كتطبيق من الشاشة الرئيسية، ويشتغل من غير نت بعد أول فتح.'
      : 'من زر المشاركة في المتصفح اختر «إضافة إلى الشاشة الرئيسية»، ويشتغل من غير نت بعد أول فتح.';
    tx.append(b, sm);
    card.append(img, tx);
    if (deferred) {
      var go = document.createElement('button'); go.className = 'go'; go.type = 'button'; go.textContent = 'تثبيت التطبيق';
      go.addEventListener('click', function () {
        deferred.prompt();
        deferred.userChoice.then(function (r) {
          if (r && r.outcome === 'accepted') hideCard();
          deferred = null;
        });
      });
      card.appendChild(go);
    }
    var x = document.createElement('button'); x.className = 'x'; x.type = 'button';
    x.textContent = '✕'; x.setAttribute('aria-label', 'إغلاق');
    x.addEventListener('click', function () {
      try { localStorage.setItem('athar.install.dismissed', String(Date.now())); } catch (e) {}
      hideCard();
    });
    card.appendChild(x);
    var greet = home.querySelector('.ah-greet');
    if (greet && greet.nextSibling) home.insertBefore(card, greet.nextSibling); else home.appendChild(card);
  }
  setTimeout(maybeShow, 1500);

  /* ---------- restored: theme choices + site QR in appearance sheet ----------
     The original #px-theme / #px-share sections are built by library.js, which
     now loads lazily, so the sheet could open before they exist and showed no
     themes and no QR. Render both here instantly (same theme ids, same saved
     key 'athar.theme.v1', same precomputed QR matrix — fully offline), and
     still trigger the lazy load so the original sections stay in sync. */
  var THEMES = [
    { id: 'default', ar: 'نهاري (الأساسي)', en: 'Light (default)', sw: '#f7f2e7' },
    { id: 'calm', ar: 'هادئ', en: 'Calm', sw: '#f6f0e6' },
    { id: 'warm', ar: 'دافئ', en: 'Warm', sw: '#fbf3e6' },
    { id: 'green', ar: 'أخضر', en: 'Green', sw: '#eef4ee' },
    { id: 'readable', ar: 'مريح للقراءة', en: 'Easy reading', sw: '#fbfbf9' },
    { id: 'contrast', ar: 'تباين عالٍ', en: 'High contrast', sw: '#ffffff' },
    { id: 'night', ar: 'ليلي', en: 'Night', sw: '#101c19' }
  ];
  var K_THEME = 'athar.theme.v1';
  function curTheme() {
    try { var t = localStorage.getItem(K_THEME); } catch (e) { t = null; }
    return THEMES.some(function (x) { return x.id === t; }) ? t : 'default';
  }
  function applyTheme(id) {
    var ok = THEMES.some(function (x) { return x.id === id; }) ? id : 'default';
    if (ok === 'default') delete document.documentElement.dataset.atTheme;
    else document.documentElement.dataset.atTheme = ok;
    try { localStorage.setItem(K_THEME, ok); } catch (e) {}
    var sel = document.getElementById('at-theme');
    if (sel && sel.value !== ok) sel.value = ok;
    /* keep original theme cards (once library.js loads) in sync */
    var cards = document.querySelectorAll('#px-theme .at-card');
    cards.forEach(function (c, i) {
      c.classList.toggle('at-card-on', !!(THEMES[i] && THEMES[i].id === ok));
    });
  }
  applyTheme(curTheme()); /* restore saved theme immediately, before lazy load */

  var QR_ROWS = ["111111101111001000100010001111111", "100000101010000011011110001000001", "101110101110100111101010001011101", "101110100101100100010000101011101", "101110101100011101101001101011101", "100000100100011000001001001000001", "111111101010101010101010101111111", "000000000010110000011011000000000", "100111111101000111010001110010111", "011101000111001100111011000011110", "100001100100101101100101001011111", "100111001010001101000001010100110", "010110100100111011111111101100001", "101110010110000011010011100100100", "001100110101000010100100001000000", "110111001010110100010000010001101", "110010100011110000010010111111000", "001110000111011110010110001010111", "100111111101011110011001111101101", "010011011000110101111101110011101", "010011101010000100011100100101010", "111101001001110010101111000110100", "101111110011010111000111000000111", "100001010111101011100001011100100", "110000101001011110010001111111000", "000000001001000110101001100010100", "111111101010001100110111101010100", "100000101000011000000001100011110", "101110101100110101101101111110010", "101110101110101000001000110100001", "101110100101011011101111110111011", "100000100011111110100010001110111", "111111101000100001000001100110000"];
  function qrCanvas(px) {
    var N = QR_ROWS.length, quiet = 4, total = N + quiet * 2;
    var dpr = Math.min(3, window.devicePixelRatio || 1);
    var scale = Math.max(1, Math.round(px * dpr / total)), side = total * scale;
    var c = document.createElement('canvas');
    c.width = side; c.height = side;
    c.style.width = px + 'px'; c.style.height = px + 'px';
    var g = null; try { g = c.getContext('2d'); } catch (e) {}
    if (!g) return c;
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, side, side);
    g.fillStyle = '#000000';
    for (var r = 0; r < N; r++) for (var col = 0; col < N; col++)
      if (QR_ROWS[r][col] === '1') g.fillRect((col + quiet) * scale, (r + quiet) * scale, scale, scale);
    return c;
  }


  /* ---- selected-state sync: language / elder / themes always show state ---- */
  function curLang() {
    var v = null;
    try { v = localStorage.getItem('quran.ui.language'); } catch (e) {}
    if (v !== 'ar' && v !== 'en')
      v = (document.documentElement.lang || 'ar').toLowerCase().indexOf('en') === 0 ? 'en' : 'ar';
    return v;
  }
  function mark(btn, on) {
    btn.classList.toggle('on', !!on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
  var THEME_NAMES = { 'نهاري': 'default', 'هادئ': 'calm', 'دافئ': 'warm', 'أخضر': 'green',
    'مريح للقراءة': 'readable', 'تباين عالٍ': 'contrast', 'ليلي': 'night',
    'Light': 'default', 'Light (default)': 'default', 'Calm': 'calm', 'Warm': 'warm',
    'Green': 'green', 'Easy reading': 'readable', 'High contrast': 'contrast', 'Night': 'night' };
  function syncSheet(sheet) {
    if (!sheet) return;
    var lang = curLang(), theme = curTheme();
    var elderOn = elderState();
    sheet.querySelectorAll('.set-row').forEach(function (row) {
      var lbl = row.querySelector('.set-lbl');
      var name = lbl ? (lbl.textContent || '').trim() : '';
      var btns = row.querySelectorAll('.set-opt,.set-btn');
      if (name === 'اللغة' || name === 'Language') {
        btns.forEach(function (b) {
          var t = (b.textContent || '').trim();
          if (t === 'عربي') mark(b, lang === 'ar');
          else if (t === 'English') mark(b, lang === 'en');
        });
        var sub = row.querySelector('.set-sub');
        if (sub) sub.textContent = lang === 'ar' ? 'الموقع دلوقتي بالعربي.' : 'The site is in English now.';
      } else if (name === 'وضع كبار السن' || name === 'Elderly mode') {
        btns.forEach(function (b) { mark(b, elderOn); });
      } else if (name === 'المظهر' || name === 'Theme' || name === 'Appearance') {
        btns.forEach(function (b) {
          var t = (b.textContent || '').trim().replace(' (الأساسي)', '').replace(' (default)', '');
          if (THEME_NAMES[t]) mark(b, THEME_NAMES[t] === theme);
        });
      }
      /* duplicate QR guard: keep only the first canvas in the share row */
      if (name === 'شارك الموقع' || name === 'Share the site') {
        var canvases = row.querySelectorAll('canvas');
        canvases.forEach(function (c, i) {
          if (i > 0) { var w = c.closest('.set-qr-wrap'); if (w) w.remove(); else c.remove(); }
        });
      }
    });
  }

  function fillSheet(sheet) {
    if (!sheet || !sheet.classList.contains('on')) return;
    if (window.__atLazyStart) window.__atLazyStart();
    var en = (document.documentElement.lang || 'ar').toLowerCase().indexOf('en') === 0;
    var rows = sheet.querySelectorAll('.set-row');
    rows.forEach(function (row) {
      var lbl = row.querySelector('.set-lbl');
      var name = lbl ? (lbl.textContent || '').trim() : '';
      /* themes: first row (المظهر / Theme) with an empty options box */
      var opts = row.querySelector('.set-opts');
      if ((name === 'المظهر' || name === 'Theme' || name === 'Appearance') && opts && !opts.children.length) {
        var cur = curTheme();
        THEMES.forEach(function (t) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'set-opt' + (t.id === cur ? ' on' : '');
          b.setAttribute('aria-pressed', t.id === cur ? 'true' : 'false');
          var sw = document.createElement('span');
          sw.className = 'at-swatch'; sw.style.background = t.sw;
          b.append(sw, document.createTextNode(en ? t.en : t.ar));
          b.addEventListener('click', function () {
            applyTheme(t.id);
            [...opts.children].forEach(function (x) {
              x.classList.remove('on'); x.setAttribute('aria-pressed', 'false');
            });
            b.classList.add('on'); b.setAttribute('aria-pressed', 'true');
          });
          opts.appendChild(b);
        });
      }
      /* QR: share row without a canvas */
      if ((name === 'شارك الموقع' || name === 'Share the site') && !row.querySelector('canvas')) {
        var wrap = document.createElement('div');
        wrap.className = 'set-qr-wrap';
        var cv = qrCanvas(168);
        cv.setAttribute('role', 'img');
        cv.setAttribute('aria-label', en ? 'QR code for the Athar Tayeb site' : 'كود QR لموقع أثر طيّب');
        var cap = document.createElement('p');
        cap.className = 'set-sub';
        cap.textContent = en
          ? 'Scan with your phone — it opens Athar Tayeb straight away.'
          : 'امسح الكود بالموبايل يفتح أثر طيّب على طول.';
        var addr = document.createElement('p');
        addr.className = 'set-sub'; addr.dir = 'ltr';
        addr.textContent = 'kareememad01.github.io/quran-kareem';
        wrap.append(cv, cap, addr);
        row.appendChild(wrap);
      }
    });
    syncSheet(sheet);
  }
  function watchSheet() {
    var sheet = document.querySelector('.set-sheet');
    if (!sheet) { setTimeout(watchSheet, 600); return; }
    var wasOn = false;
    new MutationObserver(function () {
      var on = sheet.classList.contains('on');
      if (on && !wasOn) sheet.scrollTop = 0; /* never open mid-scroll / clipped */
      wasOn = on;
      fillSheet(sheet);
    }).observe(sheet, { childList: true, attributes: true, attributeFilter: ['class'] });
    /* language/elder buttons are built by settings.js without updating their
       own selected state; reflect the choice immediately + after it applies */
    sheet.addEventListener('click', function (e) {
      var b = e.target && e.target.closest && e.target.closest('.set-opt,.set-btn');
      if (!b) return;
      var row = b.closest('.set-row');
      var lbl = row && row.querySelector('.set-lbl');
      var name = lbl ? (lbl.textContent || '').trim() : '';
      var t = (b.textContent || '').trim();
      if ((name === 'اللغة' || name === 'Language') && (t === 'عربي' || t === 'English')) {
        e.preventDefault(); e.stopPropagation();
        var want = t === 'English' ? 'en' : 'ar';
        row.querySelectorAll('.set-opt').forEach(function (x) { mark(x, x === b); });
        if (curLang() !== want) {
          var src = document.querySelector('.platform-language');
          if (src) src.click(); /* fresh lookup: toggles either way */
        }
      } else if (name === 'وضع كبار السن' || name === 'Elderly mode') {
        e.preventDefault(); e.stopPropagation();
        applyElder(!elderState());
        mark(b, elderState());
      }
      setTimeout(function () { syncSheet(sheet); applyHomeLang(); }, 180);
      setTimeout(function () { syncSheet(sheet); applyHomeLang(); }, 700);
    }, true);
    fillSheet(sheet);
  }

  /* ---------- elder mode: works before lazy library.js, state always shown ---------- */
  var K_ELDER = 'athar.elder.v1';
  function elderState() {
    if (document.documentElement.dataset.atElder === '1') return true;
    try { return localStorage.getItem(K_ELDER) === '1'; } catch (err) { return false; }
  }
  function applyElder(on) {
    if (on) document.documentElement.dataset.atElder = '1';
    else delete document.documentElement.dataset.atElder;
    try { localStorage.setItem(K_ELDER, on ? '1' : '0'); } catch (err) {}
    var src = document.getElementById('at-elder-btn');
    if (src) src.setAttribute('aria-pressed', on ? 'true' : 'false');
    var sheet = document.querySelector('.set-sheet');
    if (sheet) syncSheet(sheet);
  }
  if (elderState()) document.documentElement.dataset.atElder = '1'; /* restore after reload */

  /* ---------- home strings in English mode (religious text untouched) ---------- */
  var HOME_EN = {
    'المظهر': 'Appearance', 'السلام عليكم ورحمة الله': 'Peace be upon you',
    'صباح النور والطمأنينة': 'A morning of light and calm',
    'مساء النور والطمأنينة': 'An evening of light and calm',
    '✦ القاهرة': '✦ Cairo', 'آية اليوم': 'Verse of the day',
    'تأمل الآية': 'Reflect on the verse', 'مواقيت الصلاة': 'Prayer times',
    'القاهرة • بتوقيت مصر': 'Cairo • Egypt time', 'عرض الكل ‹': 'View all ›',
    'استكشف': 'Explore', 'القرآن الكريم': 'The Holy Quran',
    'قراءة وتدبر • ٦٢٣٦ آية': 'Read & reflect • 6,236 verses',
    'الاستماع للتلاوة': 'Listen to recitation',
    'مختارات بأصوات كبار القراء': 'Selections by renowned reciters',
    'الحديث الشريف': 'Hadith', 'من البخاري ومسلم بمصادرها': 'From Bukhari & Muslim, sourced',
    'حصن المسلم': 'Hisn al-Muslim', 'أذكار الصباح والمساء': 'Morning & evening adhkar',
    'أدوات الحفظ والمراجعة': 'Memorization & review',
    'خطط لحفظك • متابعة وتكرار ذكي': 'Plan, track & smart repetition',
    'ورد اليوم': "Today's wird", 'أكمل ذكرك وختمتك من حيث توقفت': 'Continue your dhikr and khatmah',
    'متابعة الذكر ‹': 'Continue dhikr ›', 'الرئيسية': 'Home', 'القرآن': 'Quran',
    'الأذكار': 'Adhkar', 'المزيد': 'More',
    'ثبّت «أثر طيّب» على شاشتك': 'Install Athar Tayeb on your home screen',
    'تثبيت التطبيق': 'Install the app',
    'افتحه كتطبيق من الشاشة الرئيسية، ويشتغل من غير نت بعد أول فتح.':
      'Open it as an app from your home screen; works offline after first open.',
    'من زر المشاركة في المتصفح اختر «إضافة إلى الشاشة الرئيسية»، ويشتغل من غير نت بعد أول فتح.':
      'From the browser share button choose "Add to Home Screen"; works offline after first open.',
    'المواقيت تظهر عند الاتصال بالإنترنت': 'Times appear when you are online',
    'الفجر': 'Fajr', 'الشروق': 'Sunrise', 'الظهر': 'Dhuhr',
    'العصر': 'Asr', 'المغرب': 'Maghrib', 'العشاء': 'Isha'
  };
  var homeOriginals = new WeakMap();
  function applyHomeLang() {
    var en = curLang() === 'en';
    document.querySelectorAll('#at-home, .ah-bottom').forEach(function (root) {
      var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      var node;
      while (node = walker.nextNode()) {
        var p = node.parentElement;
        if (!p || p.closest('.ah-verse-text,.ah-verse-src,.ah-wisdom,.ah-date,.ah-brand-name')) continue;
        var orig = homeOriginals.get(node);
        if (orig === undefined) { orig = node.nodeValue; homeOriginals.set(node, orig); }
        var key = (orig || '').trim();
        var target = orig;
        if (en) {
          if (HOME_EN[key]) target = orig.replace(key, HOME_EN[key]);
          else if (key.indexOf('الصلاة القادمة:') === 0)
            target = orig.replace('الصلاة القادمة:', 'Next prayer:')
              .replace(/الفجر|الشروق|الظهر|العصر|المغرب|العشاء/,
                function (m) { return HOME_EN[m] || m; });
          else if (key === 'متبقي') target = orig.replace('متبقي', 'in');
          else if (key.indexOf('حكمة اليوم:') === 0) continue; /* wisdom text stays Arabic */
        }
        if (node.nodeValue !== target) node.nodeValue = target;
      }
    });
  }
  new MutationObserver(function () { applyHomeLang(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  setTimeout(applyHomeLang, 600); setTimeout(applyHomeLang, 2000);

  /* ---------- prayer section: Cairo by default until a city is chosen ---------- */
  var PRAYER_NAMES = [['Fajr', 'الفجر'], ['Sunrise', 'الشروق'], ['Dhuhr', 'الظهر'],
    ['Asr', 'العصر'], ['Maghrib', 'المغرب'], ['Isha', 'العشاء']];
  var prayerCard = null, prayerFetchTried = false;
  function originalPrayerTimesShown() {
    var main = document.querySelector('main.site-card') || document.body;
    var cloneText = '';
    main.querySelectorAll('.qr-enter').forEach(function (s) { cloneText += ' ' + (s.textContent || ''); });
    return /(الفجر|Fajr)[^0-9٠-٩]{0,40}[0-9٠-٩]{1,2}[:：][0-9٠-٩]{2}/.test(cloneText);
  }
  function renderPrayerCard(timings) {
    if (!prayerCard || !timings) return;
    var en = curLang() === 'en';
    var grid = prayerCard.querySelector('.at-prayer-grid');
    grid.textContent = '';
    PRAYER_NAMES.forEach(function (pair) {
      var cell = document.createElement('div'); cell.className = 'at-prayer-cell';
      var b = document.createElement('b'); b.textContent = en ? pair[0] : pair[1];
      var t = document.createElement('time'); t.textContent = timings[pair[0]] || '--:--';
      cell.append(b, t); grid.appendChild(cell);
    });
    prayerCard.querySelector('.at-prayer-note').textContent = en
      ? 'Cairo — the default city. Choose another city below any time.'
      : 'القاهرة — المدينة الافتراضية، وتقدر تغيّر المدينة من تحت في أي وقت.';
    prayerCard.querySelector('h2').textContent = en ? 'Prayer times — Cairo' : 'مواقيت الصلاة — القاهرة';
  }
  function prayerDefault() {
    var onPrayer = (location.hash || '') === '#/prayer';
    if (!onPrayer) { if (prayerCard) { prayerCard.remove(); prayerCard = null; } return; }
    if (originalPrayerTimesShown()) {
      if (prayerCard) { prayerCard.remove(); prayerCard = null; }
      return;
    }
    var main = document.querySelector('main.site-card');
    if (!main) return;
    if (!prayerCard) {
      prayerCard = document.createElement('section');
      prayerCard.className = 'at-prayer-default';
      prayerCard.innerHTML = '<h2></h2><div class="at-prayer-grid"></div><p class="at-prayer-note"></p>';
      var enter = main.querySelector('.qr-enter');
      if (enter) main.insertBefore(prayerCard, enter); else main.prepend(prayerCard);
    }
    var cached = null;
    try { cached = JSON.parse(localStorage.getItem('athar.prayer.cache') || 'null'); } catch (err) {}
    if (cached && cached.timings) renderPrayerCard(cached.timings);
    if ((!cached || cached.day !== new Date().toDateString()) && !prayerFetchTried && navigator.onLine) {
      prayerFetchTried = true;
      fetch('https://api.aladhan.com/v1/timingsByCity?city=Cairo&country=EG&method=5')
        .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error(r.status)); })
        .then(function (j) {
          var t = j && j.data && j.data.timings; if (!t) return;
          var timings = {};
          PRAYER_NAMES.forEach(function (p) { timings[p[0]] = String(t[p[0]] || '').slice(0, 5); });
          try {
            localStorage.setItem('athar.prayer.cache',
              JSON.stringify({ day: new Date().toDateString(), timings: timings }));
          } catch (err) {}
          renderPrayerCard(timings);
        }).catch(function () {});
    }
  }
  addEventListener('hashchange', function () { setTimeout(prayerDefault, 350); });
  setInterval(function () { if ((location.hash || '') === '#/prayer') prayerDefault(); }, 1500);
  setTimeout(prayerDefault, 600);

  /* ---------- library: full book list + search ----------
     The app payload ships only 3 books and no search. Restore the fuller
     list (same trusted source, sunnah.com) and an in-section search that
     filters every card, originals included. Interface layer only. */
  var EXTRA_BOOKS = [
    ['صحيح البخاري', 'الإمام البخاري', 'أصح كتب الحديث، بأبوابه وأحاديثه مع ترجمة إنجليزية على Sunnah.com.', 'https://sunnah.com/bukhari', 'كتاب حديث'],
    ['صحيح مسلم', 'الإمام مسلم', 'ثاني الصحيحين، بأبوابه وأحاديثه مع ترجمة إنجليزية على Sunnah.com.', 'https://sunnah.com/muslim', 'كتاب حديث'],
    ['سنن أبي داود', 'الإمام أبو داود', 'أحاديث الأحكام مرتبة بالأبواب على Sunnah.com.', 'https://sunnah.com/abudawud', 'كتاب حديث'],
    ['جامع الترمذي', 'الإمام الترمذي', 'السنن مع بيان درجة الحديث على Sunnah.com.', 'https://sunnah.com/tirmidhi', 'كتاب حديث'],
    ['سنن النسائي', 'الإمام النسائي', 'المجتبى من السنن مرتبًا بالأبواب على Sunnah.com.', 'https://sunnah.com/nasai', 'كتاب حديث'],
    ['سنن ابن ماجه', 'الإمام ابن ماجه', 'أحد الكتب الستة، بأبوابه وأحاديثه على Sunnah.com.', 'https://sunnah.com/ibnmajah', 'كتاب حديث'],
    ['موطأ مالك', 'الإمام مالك بن أنس', 'أقدم كتب الحديث والفقه المصنفة على Sunnah.com.', 'https://sunnah.com/malik', 'كتاب حديث'],
    ['الأدب المفرد', 'الإمام البخاري', 'أحاديث الأدب والأخلاق وصلة الرحم على Sunnah.com.', 'https://sunnah.com/adab', 'كتاب أدب وأخلاق']
  ];
  function normAr(s) {
    return String(s || '').replace(/[ً-ٰٟۖ-ۭـ]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ').trim().toLowerCase();
  }
  function enhanceLibrary() {
    if ((location.hash || '') !== '#/library') return;
    var grid = document.querySelector('.qr-library');
    if (!grid || grid.dataset.atEnhanced === '1') return;
    grid.dataset.atEnhanced = '1';
    var en = document.documentElement.lang === 'en';
    EXTRA_BOOKS.forEach(function (b, i) {
      var art = document.createElement('article');
      art.className = 'qr-book at-lib-extra';
      var icon = document.createElement('div');
      icon.className = 'qr-book-icon'; icon.setAttribute('aria-hidden', 'true');
      icon.textContent = String(grid.children.length + 1);
      var kind = document.createElement('p'); kind.textContent = b[4];
      var h = document.createElement('h2'); h.textContent = b[0];
      var au = document.createElement('p'); au.textContent = b[1];
      var de = document.createElement('p'); de.textContent = b[2];
      var a = document.createElement('a');
      a.href = b[3]; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.textContent = en ? 'Open the book at its source' : 'فتح الكتاب في مصدره';
      art.append(icon, kind, h, au, de, a);
      grid.appendChild(art);
    });
    var wrap = document.createElement('div');
    wrap.className = 'at-lib-search';
    var input = document.createElement('input');
    input.type = 'search';
    input.placeholder = en ? 'Search the library…' : 'ابحث في المكتبة…';
    input.setAttribute('aria-label', input.placeholder);
    var empty = document.createElement('p');
    empty.className = 'at-lib-empty'; empty.hidden = true;
    empty.textContent = en ? 'No book matches your search.' : 'لا يوجد كتاب مطابق لبحثك.';
    wrap.appendChild(input);
    grid.parentNode.insertBefore(wrap, grid);
    grid.parentNode.insertBefore(empty, grid.nextSibling);
    input.addEventListener('input', function () {
      var q = normAr(input.value), shown = 0;
      Array.prototype.forEach.call(grid.children, function (card) {
        var hit = !q || normAr(card.textContent).indexOf(q) !== -1;
        card.style.display = hit ? '' : 'none';
        if (hit) shown++;
      });
      empty.hidden = shown > 0;
    });
  }
  addEventListener('hashchange', function () { setTimeout(enhanceLibrary, 350); });
  setInterval(enhanceLibrary, 1200);
  setTimeout(enhanceLibrary, 600);

  /* ---------- English mode: settings sheet + explore/section cards ----------
     Dictionary translation in our layer only; originals restored in Arabic.
     Religious text (verses, adhkar, story bodies) is never touched: scope is
     the settings sheet and the section-navigation grid only. */
  var UI_EN = {
    'الإعدادات': 'Settings', 'المظهر': 'Appearance',
    'اختَر شكل الموقع. الاختيار بيتحفظ على جهازك زي ما هو.':
      'Choose how the site looks. Your choice is saved on your device.',
    'نهاري (الأساسي)': 'Light (default)', 'نهاري': 'Light', 'هادئ': 'Calm',
    'دافئ': 'Warm', 'أخضر': 'Green', 'مريح للقراءة': 'Easy reading',
    'تباين عالٍ': 'High contrast', 'ليلي': 'Night',
    'اللغة': 'Language', 'وضع كبار السن': 'Elderly mode',
    'بيكبّر الخط والأزرار. تقدر تقفله من هنا في أي وقت.':
      'Enlarges text and buttons. Turn it off here any time.',
    'تشغيل / إيقاف وضع كبار السن': 'Turn elderly mode on / off',
    'شارك الموقع': 'Share the site', 'ابعت رابط أثر طيّب لأي حد.':
      'Send the Athar Tayeb link to anyone.',
    'شارك': 'Share', 'انسخ الرابط': 'Copy link',
    'امسح الكود بالموبايل يفتح أثر طيّب على طول.':
      'Scan with your phone — it opens Athar Tayeb straight away.',
    'امسح لفتح الموقع على هاتفك': 'Scan to open the site on your phone',
    'تواصل معنا': 'Contact us', 'لأي ملاحظة أو اقتراح على الموقع.':
      'For any note or suggestion about the site.',
    'راسلنا على واتساب': 'Message us on WhatsApp',
    'الرابط مش ظاهر حاليًا.': 'The link is not available right now.',
    'سياسة الخصوصية': 'Privacy policy', 'تثبيت التطبيق': 'Install the app',
    /* section / explore cards */
    'المصحف': 'Mushaf', 'المصحف الكامل والتلاوة': 'Full mushaf & recitation',
    'الصلاة': 'Prayer', 'مواقيت الصلاة': 'Prayer times',
    'أحاديث وأدعية': 'Hadith & duas', 'مختارات موثقة': 'Verified selections',
    'المكتبة': 'Library', 'روابط كتب من مصادرها': 'Book links from their sources',
    'الأجزاء': 'Juz', 'الأذكار': 'Adhkar', 'السبحة': 'Tasbih',
    'الرقية': 'Ruqyah', 'الرقية الشرعية': 'Ruqyah',
    'الاستماع': 'Listening', 'الاستماع للتلاوة': 'Listen to recitation',
    'مكتبة الأحاديث': 'Hadith library', 'المكتبة الحديثية': 'Hadith library',
    'التقويم الهجري': 'Hijri calendar', 'قصص': 'Stories',
    'قصص القرآن': 'Quran stories', 'إذاعات': 'Radio', 'إذاعات القرآن': 'Quran radio',
    'الأنبياء': 'Prophets', 'حاسبة الزكاة': 'Zakat calculator',
    'أسماء الله الحسنى': 'Names of Allah', 'سلاسل دينية': 'Religious series',
    'المصحف المطبوع': 'Printed mushaf', 'قصص بالفيديو': 'Video stories',
    'الختمة والورد': 'Khatmah & wird', 'المفضلة': 'Favorites',
    'ملاحظاتي': 'My notes', 'الحديث الشريف': 'Hadith',
    'حصن المسلم': 'Hisn al-Muslim', 'أدوات الحفظ والمراجعة': 'Memorization & review',
    'قارئ وسورة من غير فتح المصحف': 'Reciter and surah, no mushaf page',
    'قرآن وأدعية ثابتة': 'Quran and reported duas',
    /* section-card subtitles (small text under each title) */
    'الفهرس والأحزاب والأرباع': 'Juz, hizb & quarter-hizb index',
    'حصن المسلم كاملًا': 'The full Hisn al-Muslim',
    'عداد التسبيح': 'Dhikr counter',
    'قرآن وأدعية ثابتة بالصوت': 'Quran and reported duas with audio',
    'البخاري ومسلم بالكتب مع PDF': 'Bukhari and Muslim by book, with PDFs',
    'قصص القرآن بالآيات والتفسير': 'Quran stories with verses & tafsir',
    'القرآن من القاهرة والسعودية': 'Quran radio from Cairo & Saudi Arabia',
    'كل آية ذُكر فيها نبي': 'Every verse that names a prophet',
    'احسب زكاة مالك بنفسك': 'Work out the zakat on your wealth',
    'بالمعاني المختصرة': 'With their brief meanings',
    'شكل الموقع والألوان': 'The look and colours',
    'خط وأزرار أكبر': 'Bigger text and buttons',
    'رابط الموقع': 'The site link',
    'سلاسل كاملة من الشيوخ': 'Complete series from the sheikhs',
    'صفحة صفحة زي المصحف': 'Page by page, like the printed mushaf',
    'قصص من قنوات باسم أصحابها': 'Stories from named channels',
    'الإبلاغ عن خطأ أو شكوى': 'Report an error or complaint',
    'الأجزاء والأحزاب': 'Juz & hizb'
  };
  /* design.js translates some labels itself (e.g. تواصل معنا -> Contact);
     if our first sight of a node is already English, map it back so Arabic
     mode always restores the Arabic original. */
  var UI_AR = { 'Contact': 'تواصل معنا', 'Contact us': 'تواصل معنا' };
  Object.keys(UI_EN).forEach(function (ar) {
    if (!UI_AR[UI_EN[ar]]) UI_AR[UI_EN[ar]] = ar;
  });
  var uiOriginals = new WeakMap();
  function applyUiLang() {
    var en = curLang() === 'en';
    document.querySelectorAll('.set-sheet, #platform-navigation').forEach(function (root) {
      var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      var node;
      while (node = walker.nextNode()) {
        var orig = uiOriginals.get(node);
        if (orig === undefined) {
          orig = node.nodeValue;
          var seen = (orig || '').trim();
          if (UI_AR[seen]) orig = orig.replace(seen, UI_AR[seen]);
          uiOriginals.set(node, orig);
        }
        var key = (orig || '').trim();
        if (!key || key === 'عربي' || key === 'English') continue;
        var target = (en && UI_EN[key]) ? orig.replace(key, UI_EN[key]) : orig;
        if (node.nodeValue !== target) node.nodeValue = target;
      }
    });
    var sheet = document.querySelector('.set-sheet');
    if (sheet) {
      sheet.setAttribute('aria-label', en ? 'Settings' : 'الإعدادات');
      var x = sheet.querySelector('.set-x');
      if (x) x.setAttribute('aria-label', en ? 'Close' : 'إغلاق');
    }
  }
  new MutationObserver(function () { applyUiLang(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  setInterval(applyUiLang, 1500);
  setTimeout(applyUiLang, 600);

  /* ---------- reader verse-range strip: never show a stale range ----------
     design.js syncs the pager only on childList changes and keeps the old
     text when the caption has no numbers, so after a surah switch the strip
     can show the previous surah's range. Recompute from the live caption;
     clear the strip when there is no valid caption. */
  function arDigits(t) {
    return String(t || '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
  }
  function syncRangeStrip() {
    var text = document.querySelector('.reading-pager .reading-progress-text');
    if (!text) return;
    var panel = document.querySelector('.qr-enter.platform-mushaf');
    var cap = '';
    if (panel) {
      var caps = panel.querySelectorAll('.site-caption');
      for (var i = 0; i < caps.length; i++)
        if ((caps[i].textContent || '').indexOf('الآيات') !== -1) { cap = caps[i].textContent; break; }
    }
    var nums = (arDigits(cap).match(/\d+/g) || []).map(Number);
    var fill = document.querySelector('.reading-pager .reading-progress i');
    if (nums.length >= 3 && nums[2] > 0) {
      var en = curLang() === 'en';
      var label = en
        ? 'Verses ' + nums[0] + '–' + nums[1] + ' of ' + nums[2]
        : 'الآيات ' + nums[0] + '–' + nums[1] + ' من ' + nums[2];
      /* keep Arabic-Indic digits in Arabic mode like the original */
      if (!en) label = label.replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
      if (text.textContent !== label) text.textContent = label;
      if (fill) fill.style.width = Math.min(100, Math.round(nums[1] / nums[2] * 100)) + '%';
    } else if (text.textContent) {
      text.textContent = ''; /* no valid caption: hide stale range */
      if (fill) fill.style.width = '0%';
    }
  }
  setInterval(syncRangeStrip, 800);

  /* ---------- stories route: prayer card must not push the list down ---------- */
  function storiesPrayerCard() {
    var onStories = /^#\/stories(\/|$)/.test(location.hash || '');
    var candidates = document.querySelectorAll(
      '.platform-dashboard, #daily-card, #streak-card, .ah-card');
    candidates.forEach(function (c) {
      if (c.closest('#px-stories')) return;
      c.classList.toggle('at-hide-stories', onStories);
    });
    if (onStories) {
      document.querySelectorAll('main.site-card section, main.site-card article').forEach(function (c) {
        if (c.closest('#px-stories') || c.id === 'px-stories') return;
        var h = c.querySelector('h1,h2,h3');
        if (h && (h.textContent || '').trim() === 'مواقيت الصلاة')
          c.classList.add('at-hide-stories');
      });
    } else {
      document.querySelectorAll('.at-hide-stories').forEach(function (c) {
        c.classList.remove('at-hide-stories');
      });
    }
  }
  addEventListener('hashchange', function () { setTimeout(storiesPrayerCard, 300); });
  setInterval(storiesPrayerCard, 1500);
  setTimeout(storiesPrayerCard, 600);

  /* ---------- visitor counter: restore display + reliable ping ----------
     counter.js is silent by design (its footer note returns early) and
     counts once per device per day via the existing worker. Restore the
     footer note, and if that ping did not land today (script blocked /
     failed), send exactly the same anonymous ping — same server, same
     payload, same on-device day mark, same Do-Not-Track opt-out. No new
     tracking is added. */
  function counterNote() {
    var f = document.querySelector('.site-footer');
    if (!f || document.getElementById('at-vc')) return;
    var p = document.createElement('p');
    p.id = 'at-vc';
    p.style.cssText = 'margin:10px 0;font-size:.9rem;line-height:1.8;opacity:.9';
    p.textContent = curLang() === 'en'
      ? 'Anonymous visit counter: we only count visitors, day by day. We store no name, no IP address, nothing you read and no cookies.'
      : 'عدّاد زيارات مجهول: نحسب عدد الزوار فقط، يومًا بيوم. لا نحفظ اسمًا ولا عنوان IP ولا ما تقرؤه ولا أي ملفات تعريف ارتباط.';
    f.appendChild(p);
  }
  setInterval(counterNote, 2000);
  setTimeout(counterNote, 800);
  setTimeout(function () {
    if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true) return;
    var KEY = 'at.vc.v1', s = {};
    try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
    var d = new Date();
    var day = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') +
      '-' + String(d.getDate()).padStart(2, '0');
    if (s.day === day) return; /* counter.js already counted today */
    try {
      fetch('https://athar-reminder.kareememad12007925.workers.dev/v', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ n: s.seen ? 0 : 1 }), keepalive: true
      }).then(function (r) {
        if (r.ok) { try { localStorage.setItem(KEY, JSON.stringify({ seen: 1, day: day })); } catch (e) {} }
      }).catch(function () {});
    } catch (e) {}
  }, 9000);


  watchSheet();
})();
