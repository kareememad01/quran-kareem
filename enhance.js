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
  function hideSkeleton() {
    if (skel) { skel.remove(); skel = null; }
    /* purge any skeleton node, incl. one left by a stale cached build */
    document.querySelectorAll('.at-skel').forEach(function (n) { n.remove(); });
    clearTimeout(skelTimer);
  }
  function showSkeleton() {
    return; /* nothing loads lazily anymore: never show a skeleton */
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
  hideSkeleton();
  [300, 1000, 2500, 5000].forEach(function (ms) { setTimeout(hideSkeleton, ms); });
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
    'الأذكار': 'Adhkar', 'المزيد': 'More', 'السبحة': 'Tasbih',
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
          else if (key === 'متبقي') target = orig.replace('متبقي', 'in\u00a0');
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
    if (!grid) return;
    if (grid.dataset.atEnhanced === '1') { grid.style.visibility = ''; return; }
    grid.style.visibility = 'hidden'; /* no flash of the 3-book grid */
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
    renumberLibrary(grid);
    grid.style.visibility = '';
  }
  function renumberLibrary(grid) {
    grid = grid || document.querySelector('.qr-library');
    if (!grid) return;
    grid.querySelectorAll('.qr-book-icon').forEach(function (ic, i) {
      var n = String(i + 1).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
      if (ic.textContent !== n) ic.textContent = n;
    });
  }
  addEventListener('hashchange', function () { setTimeout(enhanceLibrary, 50); });
  setInterval(enhanceLibrary, 300);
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
    'الأجزاء والأحزاب': 'Juz & hizb',
    /* top utility buttons (design.js rewrites these labels on toggle) */
    '☾ ليلي': '☾ Night', '☀ نهاري': '☀ Day', 'ليلي': 'Night',
    '☾ليلي': '☾ Night', '☀نهاري': '☀ Day', 'التركيز': 'Focus', 'الحركة': 'Motion',
    'وضع التركيز': 'Focus mode', 'إنهاء التركيز': 'Exit focus',
    'إيقاف الحركة': 'Turn motion off', 'تشغيل الحركة': 'Turn motion on',
    'مساحة هادئة للقراءة': 'A quiet space for reading',
    'قرآن وذكر · by Kareem Emad': 'Quran & dhikr · by Kareem Emad',
    /* reading-streak card (streak.js) */
    'سلسلة القراءة': 'Reading streak', 'يوم واحد': '1 day', 'يومان': '2 days',
    'لم تُسجَّل قراءة اليوم': "Today's reading is not logged yet",
    'لم تبدأ السلسلة بعد': "The streak has not started yet",
    'سجّلنا قراءتك اليوم. عُد غدًا لتكمل السلسلة.':
      "Today's reading is logged. Come back tomorrow to keep the streak going.",
    'افتح المصحف اليوم لتكمل السلسلة.': 'Open the mushaf today to keep the streak going.',
    'ابدأ سلسلة جديدة اليوم بفتح المصحف.': 'Start a new streak today by opening the mushaf.',
    'افتح المصحف اليوم لتسجيل أول يوم.': 'Open the mushaf today to log your first day.',
    /* gentle reminder card + welcome-back banner (reminder.js, its own English) */
    'تذكير هادئ بالقراءة': 'A gentle reading reminder',
    'إشعار هادئ في الدقيقة التي تختارها إذا غبت عن الموقع نحو يوم، حتى لو كان الموقع مغلقًا. اختياري. إن غبت يصلك تذكير كل يوم لأول ثلاثة أيام، ثم كل 4 أيام، ويتوقف فور عودتك أو عند إيقافه. يُحفظ فقط عنوان الإشعار على جهازك ووقت التذكير الذي اخترته، دون أي بيانات قراءة. الموقع يعمل كاملًا بدونه.':
      'A calm notification at the exact minute you choose if you have been away for about a day, even when the site is closed. Optional. If you stay away you get one every day for the first three days, then one every 4 days, and it stops as soon as you return or turn it off. Only your device notification address and the chosen time are stored, never your reading data. The site works fully without it.',
    'اختياري · اضغط للضبط': 'Optional · tap to set up',
    'وقت التذكير:': 'Reminder time:',
    'تفعيل التذكير': 'Turn reminder on', 'إيقاف التذكير': 'Turn reminder off',
    'جرّب إشعارًا الآن': 'Send a test now',
    'تم تحديث الوقت.': 'Time updated.',
    'تعذر الاتصال الآن. حاول لاحقًا.': 'Could not connect now. Try again later.',
    'تم إيقاف التذكير.': 'Reminder is off.',
    'على الآيفون: أضف الموقع إلى الشاشة الرئيسية ثم افتحه من الأيقونة لتفعيل التذكير.':
      'On iPhone: add the site to your Home Screen, then open it from the icon to turn the reminder on.',
    'هذا المتصفح لا يدعم التذكير. جرّب Chrome.':
      'This browser does not support reminders. Try Chrome.',
    'جارٍ التفعيل…': 'Turning on…',
    'لم يُسمح بالإشعارات. يمكنك السماح بها من إعدادات المتصفح ثم المحاولة مرة أخرى.':
      'Notifications were not allowed. You can allow them in browser settings and try again.',
    'تم تفعيل التذكير.': 'Reminder is on.',
    'تعذر التفعيل الآن. الموقع يعمل كالمعتاد، حاول لاحقًا.':
      'Could not turn it on now. The site works as usual, try again later.',
    'جارٍ الإرسال…': 'Sending…',
    'هذا المتصفح لا يدعم الإشعارات.': 'This browser does not support notifications.',
    'الإشعارات موقوفة لهذا الموقع من إعدادات المتصفح. اسمح بها ثم جرّب مرة أخرى.':
      'Notifications are blocked for this site in your browser settings. Allow them, then try again.',
    'أُرسل الإشعار. سيصل خلال لحظات.': 'Sent. It should arrive in a moment.',
    'تعذر الإرسال الآن. التذكير نفسه ما زال مفعّلًا.':
      'Could not send now. The reminder itself stays on.',
    'تعذر الإرسال الآن.': 'Could not send now.',
    'تذكير يومي بوردك (اختياري)': 'Daily reminder for your wird (optional)',
    'اختر الدقيقة التي تناسبك، ويصلك إشعار هادئ إن غبت نحو يوم، ثم كل 4 أيام إن طالت المدة. هو نفس التذكير الاختياري في أسفل الموقع، ومغلق حتى تفعّله.':
      'Pick the exact minute that suits you and get one calm notification if you have been away for about a day, then one every 4 days if it goes on. It is the same optional reminder as at the bottom of the site, and it stays off until you turn it on.',
    'أهلًا بعودتك': 'Welcome back',
    'مرّ وقت منذ آخر زيارة. لا بأس، المهم أنك رجعت. تابع بهدوء من حيث توقفت.':
      'It has been a while. No worries, what matters is that you are here. Continue gently from where you stopped.',
    'تابع من حيث توقفت': 'Continue where I stopped', 'لاحقًا': 'Later',
    /* resume banner (media.js) + install card/banner/toast (install.js) */
    'كمّل من حيث وقفت': 'Pick up where you left off', 'كمّل': 'Continue',
    'أضف أثر طيّب إلى شاشة هاتفك': 'Add Athar Tayeb to your home screen',
    'يفتح مثل التطبيق، ويعمل بدون إنترنت بعد أول فتح.':
      'Opens like an app and works offline after the first visit.',
    'إضافة إلى الشاشة الرئيسية': 'Add to home screen',
    'أضف الموقع إلى الشاشة الرئيسية كتطبيق': 'Add this site to your home screen as an app',
    'إضافة': 'Add',
    'على الآيفون: افتح الموقع من متصفح Safari، اضغط زر المشاركة (المربع والسهم لأعلى)، ثم اختر «إضافة إلى الشاشة الرئيسية».':
      'On iPhone: open this site in Safari, tap the Share button (square with an arrow), then choose "Add to Home Screen".',
    'اضغط على قائمة المتصفح (⋮ أو ⋯) ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية». إذا لم تجدها افتح الموقع من Chrome.':
      'Open the browser menu (⋮ or ⋯), then choose "Install app" or "Add to Home Screen". If you do not see it, open the site in Chrome.',
    'تم إضافة الموقع إلى الشاشة الرئيسية': 'Added to your home screen',
    /* footer: version/update (extras.js, update.js) */
    'تحديث الموقع الآن': 'Update the site now', 'جارٍ التحديث…': 'Updating…',
    'في تحديث جديد، دوس هنا': 'A new update is ready — tap here',
    'بيتم التحديث…': 'Updating now…'
  };
  /* design.js translates some labels itself (e.g. تواصل معنا -> Contact);
     if our first sight of a node is already English, map it back so Arabic
     mode always restores the Arabic original. */
  var UI_AR = { 'Contact': 'تواصل معنا', 'Contact us': 'تواصل معنا' };
  Object.keys(UI_EN).forEach(function (ar) {
    if (!UI_AR[UI_EN[ar]]) UI_AR[UI_EN[ar]] = ar;
  });
  var uiOriginals = new WeakMap();
  /* dynamic strings (counts, times, version) in both directions, so a node
     first built in either language still restores correctly */
  function arNum(t) { return String(t).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function daysEn(phrase) {
    var m = /^([٠-٩]+) (?:أيام|يومًا)$/.exec(phrase);
    if (m) return arDigits(m[1]) + ' days';
    return UI_EN[phrase] || null;
  }
  function daysAr(phrase) {
    var m = /^(\d+) days$/.exec(phrase);
    if (m) { var n = +m[1]; return n === 1 ? 'يوم واحد' : n === 2 ? 'يومان'
      : arNum(n) + (n <= 10 ? ' أيام' : ' يومًا'); }
    return null;
  }
  function dynEn(key) {
    var m;
    if ((m = /^أطول سلسلة: (.+)$/.exec(key)) && daysEn(m[1]))
      return 'Longest streak: ' + daysEn(m[1]);
    if (daysEn(key)) return daysEn(key);
    if ((m = /^مفعّل · (\d{1,2}:\d{2})$/.exec(key))) return 'On · ' + m[1];
    if ((m = /^✓ التذكير مفعّل الساعة (\d{1,2}:\d{2})\. يصلك تذكير كل يوم لأول ثلاثة أيام غياب، ثم كل 4 أيام، ويتوقف فور عودتك\. يمكنك إيقافه من الزر\.$/.exec(key)))
      return '✓ Reminder is on at ' + m[1] + '. You get one a day for the first three days away, then one every 4 days, and it stops as soon as you return. Turn it off with the button.';
    if ((m = /^مرّت (\d+) أيام منذ آخر زيارة\. لا بأس، المهم أنك رجعت\. تابع بهدوء من حيث توقفت\.$/.exec(key)))
      return 'It has been ' + m[1] + ' days. No worries, what matters is that you are here. Continue gently from where you stopped.';
    if ((m = /^تعذر الإرسال الآن \((.+)\)\. التذكير نفسه ما زال مفعّلًا\.$/.exec(key)))
      return 'Could not send now (' + m[1] + '). The reminder itself stays on.';
    if ((m = /^الإصدار (\S+) ·$/.exec(key))) return 'Version ' + m[1] + ' ·';
    return null;
  }
  function dynAr(key) {
    var m;
    if ((m = /^Longest streak: (.+)$/.exec(key)) && daysAr(m[1]))
      return 'أطول سلسلة: ' + daysAr(m[1]);
    if (/^\d+ days$/.test(key) && daysAr(key)) return daysAr(key);
    if ((m = /^On · (\d{1,2}:\d{2})$/.exec(key))) return 'مفعّل · ' + m[1];
    if ((m = /^✓ Reminder is on at (\d{1,2}:\d{2})\. You get one a day for the first three days away, then one every 4 days, and it stops as soon as you return\. Turn it off with the button\.$/.exec(key)))
      return '✓ التذكير مفعّل الساعة ' + m[1] + '. يصلك تذكير كل يوم لأول ثلاثة أيام غياب، ثم كل 4 أيام، ويتوقف فور عودتك. يمكنك إيقافه من الزر.';
    if ((m = /^It has been (\d+) days\. No worries, what matters is that you are here\. Continue gently from where you stopped\.$/.exec(key)))
      return 'مرّت ' + m[1] + ' أيام منذ آخر زيارة. لا بأس، المهم أنك رجعت. تابع بهدوء من حيث توقفت.';
    if ((m = /^Could not send now \((.+)\)\. The reminder itself stays on\.$/.exec(key)))
      return 'تعذر الإرسال الآن (' + m[1] + '). التذكير نفسه ما زال مفعّلًا.';
    if ((m = /^Version (\S+) ·$/.exec(key))) return 'الإصدار ' + m[1] + ' ·';
    return null;
  }
  var UI_ROOTS = '.set-sheet, #platform-navigation, .platform-top, .platform-tools,' +
    ' .ah-tools, #at-home .ah-tools, .streak-card,' +
    ' #at-rem, #at-rem-panel, .at-plan-rem, #at-wb, #at-install,' +
    ' #at-install-float, .at-inst-toast, #at-resume, .site-footer, #at-update-bar';
  function applyUiLang() {
    var en = curLang() === 'en';
    document.querySelectorAll(UI_ROOTS).forEach(function (root) {
      var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      var node;
      while (node = walker.nextNode()) {
        var orig = uiOriginals.get(node);
        if (orig === undefined) {
          orig = node.nodeValue;
          var seen = (orig || '').trim();
          var back = UI_AR[seen] || dynAr(seen);
          if (back) orig = orig.replace(seen, back);
          uiOriginals.set(node, orig);
        }
        var key = (orig || '').trim();
        if (!key || key === 'عربي' || key === 'English') continue;
        var enText = UI_EN[key] || dynEn(key);
        if (!enText) { /* e.g. "☾ ليلي" / "ليلي ☾" / "⚙ الإعدادات" */
          var bare = key.replace(/^[\s☾☀✦⚙☰◐●○]+|[\s☾☀✦⚙☰◐●○]+$/g, '');
          if (bare && bare !== key && UI_EN[bare])
            enText = key.replace(bare, UI_EN[bare]);
        }
        /* streak number: Arabic-Indic digits become Western in English */
        if (!enText && /^[٠-٩]+$/.test(key) && node.parentElement &&
            node.parentElement.classList.contains('streak-num'))
          enText = arDigits(key);
        var target = (en && enText) ? orig.replace(key, enText) : orig;
        if (node.nodeValue !== target) node.nodeValue = target;
      }
    });
    var sheet = document.querySelector('.set-sheet');
    if (sheet) {
      sheet.setAttribute('aria-label', en ? 'Settings' : 'الإعدادات');
      var x = sheet.querySelector('.set-x');
      if (x) x.setAttribute('aria-label', en ? 'Close' : 'إغلاق');
    }
    var themeBtn = document.querySelector('.platform-theme');
    if (themeBtn) themeBtn.setAttribute('aria-label', en ? 'Toggle appearance' : 'تبديل المظهر');
    var pill = document.querySelector('.ah-theme-pill');
    if (pill) pill.setAttribute('aria-label', en ? 'Change appearance' : 'تغيير المظهر');
    var streak = document.querySelector('.streak-card');
    if (streak) streak.setAttribute('aria-label', en ? 'Reading streak' : 'سلسلة القراءة');
  }
  /* design.js / streak.js / reminder.js repaint their labels in Arabic on
     toggle and click; re-apply right after so English mode never lingers */
  var uiClickTimer = null;
  document.addEventListener('click', function () {
    clearTimeout(uiClickTimer);
    uiClickTimer = setTimeout(applyUiLang, 150);
  }, true);
  new MutationObserver(function () { applyUiLang(); counterNote(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  var uiBusy = false, uiTimer = null;
  new MutationObserver(function () {
    if (uiBusy || curLang() !== 'en') return; /* Arabic needs no re-translation */
    clearTimeout(uiTimer);
    uiTimer = setTimeout(function () {
      uiBusy = true;
      try { applyUiLang(); applyHomeLang(); } finally { uiBusy = false; }
    }, 120);
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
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
    if (typeof atTyping === "function" && atTyping()) return;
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
        ? 'Verses ' + nums[0] + ' – ' + nums[1] + ' of ' + nums[2]
        : 'الآيات ' + nums[0] + ' – ' + nums[1] + ' من ' + nums[2];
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
    if (typeof atTyping === "function" && atTyping()) return;
    var onStories = /^#\/[a-z]/.test(location.hash || ''); /* every inner route */
    var candidates = document.querySelectorAll(
      '.platform-dashboard, #daily-card, #streak-card, .ah-card');
    candidates.forEach(function (c) {
      if (c.closest('#px-stories,#px-ruqyah,#px-listen')) return;
      c.classList.toggle('at-hide-stories', onStories);
    });
    if (onStories) {
      document.querySelectorAll('main.site-card section, main.site-card article').forEach(function (c) {
        if (c.closest('#px-stories,#px-ruqyah,#px-listen') || c.id === 'px-stories' || c.id === 'px-ruqyah' || c.id === 'px-listen') return;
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
    if (typeof atTyping === "function" && atTyping()) return;
    var f = document.querySelector('.site-footer');
    if (!f) return;
    var p = document.getElementById('at-vc');
    if (!p) {
      p = document.createElement('p');
      p.id = 'at-vc';
      p.style.cssText = 'margin:10px 0;font-size:.9rem;line-height:1.8;opacity:.9';
      f.appendChild(p);
    }
    /* keep the note in the current language even after switching */
    var txt = curLang() === 'en'
      ? 'Anonymous visit counter: we only count visitors, day by day. We store no name, no IP address, nothing you read and no cookies.'
      : 'عدّاد زيارات مجهول: نحسب عدد الزوار فقط، يومًا بيوم. لا نحفظ اسمًا ولا عنوان IP ولا ما تقرؤه ولا أي ملفات تعريف ارتباط.';
    if (p.textContent !== txt) p.textContent = txt;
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


  /* ---------- full-audit fixes: routes, banners, footer, labels ---------- */
  var KNOWN_ROUTES = { '':1, listen:1, 'hadith-books':1, adhkar:1, khatma:1,
    prayer:1, tasbih:1, library:1, stories:1, radio:1, prophets:1, zakat:1,
    names:1, series:1, videos:1, watch:1, pages:1, theme:1, elder:1, share:1,
    mushaf:1, reader:1, juz:1, ajza:1, divisions:1, hadith:1, ruqyah:1,
    calendar:1, hijri:1, favorites:1, favourites:1, notes:1, settings:1,
    search:1, surah:1, tafsir:1, wird:1, daily:1, install:1, privacy:1,
    about:1, contact:1, video:1, story:1, memorization:1 };
  function routeName() {
    var m = /^#\/([a-z][a-z-]*)/.exec(location.hash || '');
    return m ? m[1] : '';
  }
  function auditTick() {
    if (typeof atTyping === "function" && atTyping()) return;
    var route = routeName();
    /* contact: settings.js sets #site-contact{display:none!important}
       unconditionally; design.js only toggles data-section-hidden, so the
       section stayed invisible on #/contact (empty card). Show it there. */
    var contact = document.getElementById('site-contact');
    if (contact && route === 'contact') {
      if (contact.dataset.sectionHidden !== 'false') contact.dataset.sectionHidden = 'false';
      contact.classList.add('at-contact-on');
    } else if (contact) {
      contact.classList.remove('at-contact-on');
    }
    hideSkeleton();
    var home = route === '';
    document.documentElement.classList.toggle('at-inner', !home);
    /* footer always last, above the fixed bottom nav */
    var footer = document.querySelector('.site-footer');
    var nav = document.querySelector('.ah-bottom');
    if (footer && nav && footer.nextElementSibling !== nav)
      document.body.insertBefore(footer, nav);
    else if (footer && !nav && footer.parentElement !== document.body)
      document.body.appendChild(footer);
    /* unknown hash route: friendly not-found with a way home */
    var nf = document.getElementById('at-notfound');
    if (!KNOWN_ROUTES[route]) {
      if (!nf) {
        nf = document.createElement('section');
        nf.id = 'at-notfound'; nf.className = 'at-notfound';
        var en = curLang() === 'en';
        nf.innerHTML = '<h2></h2><p></p><a href="#/"></a>';
        nf.querySelector('h2').textContent = en ? 'Page not found' : 'الصفحة غير موجودة';
        nf.querySelector('p').textContent = en
          ? 'This link does not lead to a section of Athar Tayeb.'
          : 'الرابط ده مش بيودي لقسم موجود في أثر طيّب.';
        nf.querySelector('a').textContent = en ? 'Back to home' : 'العودة للرئيسية';
        var host = document.querySelector('main.site-card') ||
          document.querySelector('.platform-shell') || document.body;
        host.prepend(nf);
      }
    } else if (nf) nf.remove();
    /* library: enhance as soon as the grid exists, keep numbering unified */
    if (route === 'library') { enhanceLibrary(); renumberLibrary(); }
    /* UI-label count plurals only, never verse/hadith body text.
       Arabic grammar: 3-10 take the plural (آيات/أحاديث/حلقات/قنوات),
       11+ keep the singular (١٠٠ آية / ١١ حلقة), 1-2 stay as they are. */
    if (['series','videos','watch','hadith-books','library','stories',
         'prophets','names',''].indexOf(route) !== -1) {
      var plural = function (t) {
        return t.replace(/([0-9٠-٩]+)(\s*)(آية|حديث|حلقة|قناة)(?![\u0600-\u06FF])/g,
          function (m, num, sp, word) {
            var n = parseInt(arDigits(num), 10);
            if (!(n >= 3 && n <= 10)) return m;
            var pl = { 'آية': 'آيات', 'حديث': 'أحاديث',
                       'حلقة': 'حلقات', 'قناة': 'قنوات' }[word];
            return num + ' ' + pl;
          })
          /* countdown / verse-strip spacing: متبقي ٠١:٢٧:٥٩, الآيات ١ – ٧ */
          .replace(/(متبقي)(?=[0-9٠-٩])/g, '$1 ')
          .replace(/\b(in)(?=[0-9٠-٩])/g, '$1 ')
          .replace(/(الآيات)(?=[0-9٠-٩])/g, '$1 ')
          .replace(/([0-9٠-٩])(من)(?=[0-9٠-٩])/g, '$1 $2 ');
      };
      document.querySelectorAll(
        '.at-meta,.site-caption,.ah-feature small,.ah-next,.reading-progress-text,' +
        '#px-series .at-card,#px-videos .at-card,#px-hadith-books .at-card,' +
        '#px-library .at-card,.qr-library .qr-book p').forEach(function (root) {
        if (root.closest('.qr-verse,.ah-verse-text,.daily-verse,.px-dhikr')) return;
        var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        var node;
        while (node = walker.nextNode()) {
          var fixed = plural(node.nodeValue);
          if (fixed !== node.nodeValue) node.nodeValue = fixed;
        }
      });
    }
  }
  addEventListener('hashchange', function () { setTimeout(auditTick, 60); });
  setInterval(auditTick, 700);
  setTimeout(auditTick, 400);
  var auditQueued = false;
  new MutationObserver(function () {
    if (auditQueued) return; auditQueued = true;
    requestAnimationFrame(function () { auditQueued = false; auditTick(); });
  }).observe(document.body, { childList: true, subtree: true });



  /* ---------- final polish: spacing observer + nav subtitles ---------- */
  /* 4) countdown / verse-strip spacing, applied the moment those nodes
     change (design.js rewrites the strip without spaces between our
     interval ticks). Scoped to countdown + pager nodes only — verse and
     hadith body text is never touched. */
  var SPACING_SEL = '.ah-next, .reading-progress-text, .reading-pager .site-caption';
  function fixSpacingText(t) {
    return String(t)
      .replace(/(متبقي)(?=[0-9٠-٩])/g, '$1 ')
      .replace(/\b(in)(?=[0-9٠-٩])/g, '$1 ')
      .replace(/(الآيات)(?=[0-9٠-٩])/g, '$1 ')
      .replace(/([0-9٠-٩])\s*[-–—]\s*(?=[0-9٠-٩])/g, '$1 – ')
      .replace(/([0-9٠-٩])(إلى|من)(?=[0-9٠-٩])/g, '$1 $2 ')
      .replace(/([0-9٠-٩])(آية|آيات)(?![\u0600-\u06FF])/g, '$1 $2');
  }
  var spacingBusy = false;
  function fixSpacing(root) {
    if (spacingBusy) return;
    spacingBusy = true;
    try {
      var roots = [];
      if (root && root.nodeType === 1) {
        if (root.matches && root.matches(SPACING_SEL)) roots.push(root);
        if (root.querySelectorAll) root.querySelectorAll(SPACING_SEL)
          .forEach(function (r) { roots.push(r); });
      } else {
        document.querySelectorAll(SPACING_SEL)
          .forEach(function (r) { roots.push(r); });
      }
      roots.forEach(function (r) {
        var walker = document.createTreeWalker(r, NodeFilter.SHOW_TEXT);
        var node;
        while (node = walker.nextNode()) {
          var fixed = fixSpacingText(node.nodeValue);
          if (fixed !== node.nodeValue) node.nodeValue = fixed;
        }
      });
    } finally { spacingBusy = false; }
  }
  new MutationObserver(function (muts) {
    if (spacingBusy) return;
    for (var i = 0; i < muts.length; i++) {
      var t = muts[i].target;
      var el = t.nodeType === 3 ? t.parentElement : t;
      if (el && el.closest && el.closest(SPACING_SEL)) { fixSpacing(el.closest(SPACING_SEL)); return; }
      if (muts[i].type === 'childList' && el && el.querySelector &&
          el.querySelector(SPACING_SEL)) fixSpacing(el);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
  setInterval(function () { fixSpacing(document.body); }, 1000);
  setTimeout(function () { fixSpacing(document.body); }, 500);

  /* 7) Khatma / Favorites / Notes nav cards ship without a subtitle
     (design.js builds them label-only); add one, in the current language,
     and keep the centre bottom-nav label + aria-label translated. */
  var NAV_SUBS = {
    '#/khatma': ['خطة ختمة وورد يومي', 'Khatmah plan & daily wird'],
    '#/favorites': ['آياتك المحفوظة على جهازك', 'Verses saved on your device'],
    '#/notes': ['ملاحظاتك على الآيات', 'Your notes on verses']
  };
  function navSubtitles() {
    if (typeof atTyping === "function" && atTyping()) return;
    var en = curLang() === 'en';
    Object.keys(NAV_SUBS).forEach(function (href) {
      document.querySelectorAll('#platform-navigation a[href="' + href + '"]')
        .forEach(function (a) {
          var label = a.querySelector('.platform-nav-label') || a;
          var sub = label.querySelector('small.at-nav-sub') ||
            label.querySelector('small');
          if (!sub) {
            sub = document.createElement('small');
            sub.className = 'at-nav-sub';
            label.appendChild(sub);
          }
          var txt = en ? NAV_SUBS[href][1] : NAV_SUBS[href][0];
          if (sub.textContent !== txt) sub.textContent = txt;
        });
    });
    var center = document.querySelector('.ah-bottom .ah-center');
    if (center) {
      center.setAttribute('aria-label', en ? 'Tasbih and dhikr' : 'السبحة والذكر');
      var span = center.querySelector('span');
      if (span) {
        var lbl = en ? 'Tasbih' : 'السبحة';
        if (span.textContent !== lbl) span.textContent = lbl;
      }
    }
  }
  addEventListener('hashchange', function () { setTimeout(navSubtitles, 120); });
  new MutationObserver(function () { navSubtitles(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  setInterval(navSubtitles, 1500);
  setTimeout(navSubtitles, 600);

  /* ---------- streamed audio cards: Ruqyah + Surah Yusuf ----------
     Streamed from their sources, never bundled or precached (playback
     needs internet); the written ruqyah/adhkar text stays offline.
     Yusuf reciters reuse the site's existing listening pattern verbatim
     (extras.js RECS: base + '012.mp3' from mp3quran.net), with
     Muhammad Al-Barrak featured first from archive.org. */
  var YUSUF_RECS = [
    ['basit', 'عبد الباسط عبد الصمد (مرتل)', 'Abdul Basit Abdus-Samad (Murattal)', 'https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r3/'],
    ['maher', 'ماهر المعيقلي', 'Maher Al-Muaiqly', 'https://cdn.mp3quran.net/audio/maher-muaiqly/r1/'],
    ['husary', 'محمود خليل الحصري', 'Mahmoud Khalil Al-Husary', 'https://cdn.mp3quran.net/audio/mahmoud-husary/r1/'],
    ['dosari', 'ياسر الدوسري', 'Yasser Ad-Dossari', 'https://cdn.mp3quran.net/audio/yasser-dosari/r1/'],
    ['jalil', 'خالد الجليل', 'Khalid Al-Jalil', 'https://cdn.mp3quran.net/audio/khalid-jalil/r1/'],
    ['alafasy', 'مشاري العفاسي', 'Mishary Alafasy', 'https://cdn.mp3quran.net/audio/mishary-alafasy/r1/'],
    ['salimi', 'منصور السالمي', 'Mansour Al-Salimi', 'https://cdn.mp3quran.net/audio/mansour-salimi/r1/'],
    ['minshawi', 'محمد صديق المنشاوي (مرتل)', 'Muhammad Siddiq Al-Minshawi (Murattal)', 'https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/'],
    ['ghamdi', 'سعد الغامدي', 'Saad Al-Ghamdi', 'https://cdn.mp3quran.net/audio/saad-ghamdi/r1/'],
    ['sudais', 'عبد الرحمن السديس', 'Abdul Rahman Al-Sudais', 'https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/'],
    ['shuraim', 'سعود الشريم', 'Saud Al-Shuraim', 'https://cdn.mp3quran.net/audio/saud-shuraim/r1/'],
    ['ajmi', 'أحمد بن علي العجمي', 'Ahmed ibn Ali Al-Ajmi', 'https://cdn.mp3quran.net/audio/ahmad-ajmi/r1/'],
    ['qatami', 'ناصر القطامي', 'Nasser Al-Qatami', 'https://cdn.mp3quran.net/audio/nasser-qatami/r1/'],
    ['shatri', 'شيخ أبو بكر الشاطري', 'Abu Bakr Al-Shatri', 'https://cdn.mp3quran.net/audio/abubakr-shatri/r1/'],
    ['basfar', 'عبدالله بصفر', 'Abdullah Basfar', 'https://cdn.mp3quran.net/audio/abdullah-basfar/r1/'],
    ['fares', 'فارس عباد', 'Fares Abbad', 'https://cdn.mp3quran.net/audio/fares-abbad/r1/'],
    ['ayyub', 'محمد أيوب', 'Muhammad Ayyub', 'https://cdn.mp3quran.net/audio/muhammad-ayyub/r1/'],
    ['yamani', 'وديع اليمني', 'Wadee Al-Yamani', 'https://cdn.mp3quran.net/audio/wadee-yamani/r1/'],
    ['baleela', 'بندر بليله', 'Bandar Baleela', 'https://cdn.mp3quran.net/audio/bandar-baleela/r1/']
  ];
  var AUDIO_CARDS = [
    { id: 'at-ruqyah-audio', route: 'ruqyah', hostId: 'px-ruqyah',
      src: 'https://www.ashefaa.com/ruqia/Alroqyah_Mshary.mp3',
      titleAr: 'الرقية الشرعية كاملة بصوت مشاري راشد العفاسي',
      titleEn: 'Full Ruqyah — Mishary Rashid Alafasy',
      subAr: 'استمع للرقية الشرعية كاملة، وفعّل التكرار لو حابب تفضل شغالة.',
      subEn: 'Listen to the full Ruqyah; turn on repeat to keep it playing.',
      creditAr: 'المصدر: ashefaa.com', creditEn: 'Source: ashefaa.com',
      creditHref: 'https://www.ashefaa.com/',
      noteAr: 'التشغيل بث مباشر ويحتاج إنترنت، ونص الرقية تحت يفضل متاح أوفلاين.',
      noteEn: 'Playback streams and needs internet; the written Ruqyah below stays available offline.' },
    { id: 'at-yusuf-audio', route: 'listen', hostId: 'px-listen', yusuf: true,
      src: 'https://ia902801.us.archive.org/2/items/www.elahmad.com_19/012.mp3',
      titleAr: 'سورة يوسف كاملة بصوت محمد البراك',
      titleEn: 'Surah Yusuf in full — Muhammad Al-Barrak',
      subAr: 'سورة يوسف كاملة، ومتاحة كمان بكل قرّاء الموقع من القائمة.',
      subEn: 'Surah Yusuf in full, also available with every site reciter from the list.',
      creditAr: 'المصدر: archive.org', creditEn: 'Source: archive.org',
      creditHref: 'https://archive.org/',
      noteAr: 'التشغيل بث مباشر ويحتاج إنترنت.',
      noteEn: 'Playback streams and needs internet.' }
  ];
  function fmtAudioTime(sec, en) {
    if (!isFinite(sec) || sec < 0) return '--:--';
    sec = Math.floor(sec);
    var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
    var t = (h ? h + ':' + String(m).padStart(2, '0') : String(m)) +
      ':' + String(s).padStart(2, '0');
    return en ? t : t.replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
  }
  function audioStatusText(cfg, en) {
    var map = {
      ready: ['جاهز للتشغيل', 'Ready to play'],
      loading: ['جارٍ التحميل…', 'Loading…'],
      playing: ['يعمل الآن', 'Playing'],
      paused: ['متوقف مؤقتًا', 'Paused'],
      ended: ['انتهى التشغيل', 'Finished'],
      error: ['تعذر التشغيل، تأكد من الإنترنت وحاول تاني', 'Could not play — check your internet and try again']
    };
    var pair = map[cfg._state] || map.ready;
    return en ? pair[1] : pair[0];
  }
  function syncAudioCard(cfg) {
    if (!cfg._card) return;
    var en = curLang() === 'en', u = cfg._ui, audio = cfg._audio;
    var title = en ? cfg.titleEn : cfg.titleAr;
    if (cfg.yusuf && cfg._rec && cfg._rec !== 'barrak') {
      var r = YUSUF_RECS.filter(function (x) { return x[0] === cfg._rec; })[0];
      if (r) title = en ? 'Surah Yusuf in full — ' + r[2]
                        : 'سورة يوسف كاملة بصوت ' + r[1];
    }
    if (u.title.textContent !== title) u.title.textContent = title;
    var sub = en ? cfg.subEn : cfg.subAr;
    if (u.sub.textContent !== sub) u.sub.textContent = sub;
    var playing = audio && !audio.paused && !audio.ended;
    var icon = playing ? '❚❚' : '▶';
    if (u.play.textContent !== icon) u.play.textContent = icon;
    u.play.setAttribute('aria-label', en
      ? (playing ? 'Pause' : 'Play') + ' — ' + cfg.titleEn
      : (playing ? 'إيقاف مؤقت' : 'تشغيل') + ' — ' + cfg.titleAr);
    var rep = en ? '↻ Repeat' : '↻ تكرار';
    if (u.repeat.textContent !== rep) u.repeat.textContent = rep;
    u.repeat.classList.toggle('on', !!(audio && audio.loop));
    u.repeat.setAttribute('aria-pressed', audio && audio.loop ? 'true' : 'false');
    u.range.setAttribute('aria-label', en ? 'Playback progress' : 'تقدم التشغيل');
    var st = audioStatusText(cfg, en);
    if (u.status.textContent !== st) u.status.textContent = st;
    var note = en ? cfg.noteEn : cfg.noteAr;
    if (u.note.textContent !== note) u.note.textContent = note;
    var credit = (cfg.yusuf && cfg._rec && cfg._rec !== 'barrak')
      ? (en ? 'Source: mp3quran.net' : 'المصدر: mp3quran.net')
      : (en ? cfg.creditEn : cfg.creditAr);
    if (u.credit.textContent !== credit) u.credit.textContent = credit;
    u.credit.href = (cfg.yusuf && cfg._rec && cfg._rec !== 'barrak')
      ? 'https://www.mp3quran.net/' : cfg.creditHref;
    if (u.select) {
      u.select.setAttribute('aria-label', en ? 'Reciter' : 'القارئ');
      var want = cfg._rec || 'barrak';
      var sig = (en ? 'en' : 'ar') + ':' + want;
      if (u.select.dataset.sig !== sig) {
        u.select.dataset.sig = sig;
        u.select.textContent = '';
        var first = document.createElement('option');
        first.value = 'barrak';
        first.textContent = en ? 'Muhammad Al-Barrak (featured)'
                               : 'محمد البراك (مميز)';
        u.select.appendChild(first);
        YUSUF_RECS.forEach(function (r) {
          var o = document.createElement('option');
          o.value = r[0]; o.textContent = en ? r[2] : r[1];
          u.select.appendChild(o);
        });
        u.select.value = want;
      }
    }
    updateAudioProgress(cfg);
  }
  function updateAudioProgress(cfg) {
    if (!cfg._ui || cfg._seeking) return;
    var en = curLang() === 'en', audio = cfg._audio, u = cfg._ui;
    var dur = audio && isFinite(audio.duration) ? audio.duration : 0;
    u.range.value = dur ? Math.round(audio.currentTime / dur * 1000) : 0;
    var cur = fmtAudioTime(audio ? audio.currentTime : 0, en);
    var tot = fmtAudioTime(dur, en);
    if (u.cur.textContent !== cur) u.cur.textContent = cur;
    if (u.dur.textContent !== tot) u.dur.textContent = tot;
  }
  function buildAudioCard(cfg) {
    var card = document.createElement('section');
    card.id = cfg.id; card.className = 'at-audio-card';
    card.setAttribute('aria-label', cfg.titleAr);
    var head = document.createElement('div'); head.className = 'at-audio-head';
    var badge = document.createElement('span');
    badge.className = 'at-audio-badge'; badge.setAttribute('aria-hidden', 'true');
    badge.textContent = '✦';
    var tx = document.createElement('div'); tx.className = 'at-audio-tx';
    var title = document.createElement('h3'); title.className = 'at-audio-title';
    var sub = document.createElement('p'); sub.className = 'at-audio-sub';
    tx.append(title, sub); head.append(badge, tx);
    var controls = document.createElement('div'); controls.className = 'at-audio-controls';
    var play = document.createElement('button');
    play.type = 'button'; play.className = 'at-audio-play';
    var repeat = document.createElement('button');
    repeat.type = 'button'; repeat.className = 'at-audio-repeat';
    var select = null;
    if (cfg.yusuf) {
      select = document.createElement('select');
      select.className = 'at-audio-reciter';
    }
    var status = document.createElement('span');
    status.className = 'at-audio-status'; status.setAttribute('role', 'status');
    if (select) controls.append(play, select, repeat, status);
    else controls.append(play, repeat, status);
    var prog = document.createElement('div'); prog.className = 'at-audio-prog';
    var cur = document.createElement('span'); cur.className = 'at-audio-time';
    var range = document.createElement('input');
    range.type = 'range'; range.min = '0'; range.max = '1000'; range.value = '0';
    range.className = 'at-audio-range';
    var dur = document.createElement('span'); dur.className = 'at-audio-time';
    prog.append(cur, range, dur);
    var foot = document.createElement('div'); foot.className = 'at-audio-foot';
    var note = document.createElement('span'); note.className = 'at-audio-note';
    var credit = document.createElement('a');
    credit.className = 'at-audio-credit';
    credit.target = '_blank'; credit.rel = 'noopener noreferrer';
    foot.append(note, credit);
    var audio = document.createElement('audio');
    audio.preload = 'none'; audio.src = cfg.src;
    audio.setAttribute('aria-hidden', 'true');
    card.append(head, controls, prog, foot, audio);
    cfg._card = card; cfg._audio = audio; cfg._state = 'ready';
    cfg._rec = cfg.yusuf ? 'barrak' : null; cfg._seeking = false;
    cfg._ui = { title: title, sub: sub, play: play, repeat: repeat,
      select: select, status: status, range: range, cur: cur, dur: dur,
      note: note, credit: credit };
    play.addEventListener('click', function () {
      if (audio.paused || audio.ended) {
        cfg._state = 'loading'; syncAudioCard(cfg);
        var p = audio.play();
        if (p && p.catch) p.catch(function () {
          cfg._state = 'error'; syncAudioCard(cfg);
        });
      } else audio.pause();
    });
    repeat.addEventListener('click', function () {
      audio.loop = !audio.loop; syncAudioCard(cfg);
    });
    if (select) select.addEventListener('change', function () {
      cfg._rec = select.value;
      audio.pause();
      if (cfg._rec === 'barrak') audio.src = cfg.src;
      else {
        var r = YUSUF_RECS.filter(function (x) { return x[0] === cfg._rec; })[0];
        if (r) audio.src = r[3] + '012.mp3';
      }
      cfg._state = 'ready';
      try { audio.currentTime = 0; } catch (e) {}
      syncAudioCard(cfg);
    });
    range.addEventListener('input', function () {
      cfg._seeking = true;
      if (isFinite(audio.duration) && audio.duration > 0)
        cur.textContent = fmtAudioTime(range.value / 1000 * audio.duration,
          curLang() === 'en');
    });
    range.addEventListener('change', function () {
      if (isFinite(audio.duration) && audio.duration > 0)
        audio.currentTime = range.value / 1000 * audio.duration;
      cfg._seeking = false; updateAudioProgress(cfg);
    });
    audio.addEventListener('play', function () {
      cfg._state = 'playing'; syncAudioCard(cfg);
    });
    audio.addEventListener('playing', function () {
      cfg._state = 'playing'; syncAudioCard(cfg);
    });
    audio.addEventListener('waiting', function () {
      if (!audio.paused) { cfg._state = 'loading'; syncAudioCard(cfg); }
    });
    audio.addEventListener('pause', function () {
      if (!audio.ended && cfg._state !== 'error') cfg._state = 'paused';
      syncAudioCard(cfg);
    });
    audio.addEventListener('ended', function () {
      cfg._state = 'ended'; syncAudioCard(cfg);
    });
    audio.addEventListener('error', function () {
      if (audio.getAttribute('src')) { cfg._state = 'error'; syncAudioCard(cfg); }
    });
    ['loadedmetadata', 'durationchange', 'timeupdate'].forEach(function (t) {
      audio.addEventListener(t, function () { updateAudioProgress(cfg); });
    });
    syncAudioCard(cfg);
    return card;
  }
  function insertCardTop(host, card) {
    var anchor = host.querySelector(':scope > .site-caption') ||
      host.querySelector(':scope > .px-head') ||
      host.querySelector(':scope > h2, :scope > h3');
    if (card.parentNode === host) {
      if (anchor && card.previousElementSibling !== anchor)
        host.insertBefore(card, anchor.nextSibling);
      return;
    }
    if (anchor) host.insertBefore(card, anchor.nextSibling);
    else host.prepend(card);
  }

  /* ---------- dua for the deceased (Muhammad Al-Barrak), adhkar area ---------- */
  var duaCard = null;
  function buildDuaCard() {
    var card = document.createElement('section');
    card.id = 'at-dua-deceased'; card.className = 'at-audio-card at-dua-card';
    card.setAttribute('aria-label', 'دعاء للمتوفى بصوت محمد البراك');
    var head = document.createElement('div'); head.className = 'at-audio-head';
    var badge = document.createElement('span');
    badge.className = 'at-audio-badge'; badge.setAttribute('aria-hidden', 'true');
    badge.textContent = '✦';
    var tx = document.createElement('div'); tx.className = 'at-audio-tx';
    var title = document.createElement('h3'); title.className = 'at-audio-title';
    var sub = document.createElement('p'); sub.className = 'at-audio-sub';
    tx.append(title, sub); head.append(badge, tx);
    var row = document.createElement('div'); row.className = 'at-audio-controls';
    var link = document.createElement('a');
    link.className = 'at-dua-link';
    link.href = 'https://www.youtube.com/shorts/6uF8Uj7HaTc';
    link.target = '_blank'; link.rel = 'noopener noreferrer';
    row.appendChild(link);
    var foot = document.createElement('div'); foot.className = 'at-audio-foot';
    var note = document.createElement('span'); note.className = 'at-audio-note';
    var credit = document.createElement('a');
    credit.className = 'at-audio-credit';
    credit.href = 'https://www.youtube.com/shorts/6uF8Uj7HaTc';
    credit.target = '_blank'; credit.rel = 'noopener noreferrer';
    foot.append(note, credit);
    card.append(head, row, foot);
    card._ui = { title: title, sub: sub, link: link, note: note, credit: credit };
    return card;
  }
  function syncDuaCard() {
    if (!duaCard) return;
    var en = curLang() === 'en', u = duaCard._ui;
    var title = en ? 'Dua for the deceased — Muhammad Al-Barrak'
                   : 'دعاء للمتوفى بصوت محمد البراك';
    if (u.title.textContent !== title) u.title.textContent = title;
    var sub = en ? '“O Allah, have mercy on our dead” — a short dua for our departed loved ones.'
                 : '«اللهم ارحم موتانا» — دعاء قصير لأحبابنا اللي سبقونا.';
    if (u.sub.textContent !== sub) u.sub.textContent = sub;
    var link = en ? '▶ Listen on YouTube' : '▶ استمع على يوتيوب';
    if (u.link.textContent !== link) u.link.textContent = link;
    var note = en ? 'Opens YouTube and needs internet.'
                  : 'بيفتح يوتيوب ويحتاج إنترنت.';
    if (u.note.textContent !== note) u.note.textContent = note;
    var credit = en ? 'Source: YouTube' : 'المصدر: YouTube';
    if (u.credit.textContent !== credit) u.credit.textContent = credit;
  }
  function extraCardsTick() {
    if (typeof atTyping === "function" && atTyping()) return;
    var route = routeName();
    AUDIO_CARDS.forEach(function (cfg) {
      if (route !== cfg.route) return;
      var host = document.getElementById(cfg.hostId);
      if (!host) return;
      if (!cfg._card) buildAudioCard(cfg);
      insertCardTop(host, cfg._card);
      syncAudioCard(cfg);
    });
    if (route === 'ruqyah') ruqyahFilterTick();
    if (route === 'adhkar') {
      var host = document.getElementById('px-adhkar');
      if (host) {
        /* index view only: never push into a chapter being read */
        var indexView = host.querySelector('.hisn-chapters, .px-adhkar-list');
        if (indexView) {
          if (!duaCard) duaCard = buildDuaCard();
          insertCardTop(host, duaCard);
          syncDuaCard();
        } else if (duaCard && duaCard.parentNode) duaCard.remove();
      }
    }
  }
  addEventListener('hashchange', function () {
    setTimeout(extraCardsTick, 60); setTimeout(extraCardsTick, 450);
  });
  setInterval(extraCardsTick, 800);
  setTimeout(extraCardsTick, 600);

  /* ---------- ruqyah: search + category chips ----------
     Navigation filter over the existing cards only; content untouched,
     no medical claims (healing is from Allah; see section intro). */
  var RUQ_CATS = [
    ['all', 'الكل', 'All', []],
    ['hasad', 'الحسد', 'Envy', ['حاسد', 'حسد']],
    ['mass', 'المس', 'Al-Mass', ['شيطان', 'الوسواس']],
    ['sihr', 'السحر', 'Magic', ['سحر', 'النفاثات', 'العقد']],
    ['ayn', 'العين', 'Evil eye', ['عين حاسد', 'العين']],
    ['shifa', 'الشفاء', 'Healing', ['يشفيك', 'اشفه', 'الشافي', 'شفاء', 'سقم', 'لديغ']],
    ['hifz', 'الحفظ/التحصين', 'Protection', ['حافظ', 'كفتاه', 'أعوذ', 'تحصين']],
    ['qalaq', 'القلق/النوم', 'Anxiety / Sleep', ['النوم', 'ليلة', 'يصبح', 'قلق']]
  ];
  var ruqFilter = null, ruqQuery = '', ruqCat = 'all';
  function buildRuqFilter() {
    var wrap = document.createElement('section');
    wrap.id = 'at-ruq-filter'; wrap.className = 'at-ruq-filter';
    wrap.setAttribute('aria-label', 'بحث وتصنيف الرقية الشرعية');
    var row = document.createElement('div'); row.className = 'at-ruq-search-row';
    var input = document.createElement('input');
    input.type = 'search'; input.className = 'at-ruq-search';
    var clear = document.createElement('button');
    clear.type = 'button'; clear.className = 'at-ruq-clear';
    row.append(input, clear);
    var chips = document.createElement('div'); chips.className = 'at-ruq-chips';
    chips.setAttribute('role', 'group');
    var chipBtns = {};
    RUQ_CATS.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'at-ruq-chip'; b.dataset.cat = c[0];
      b.addEventListener('click', function () {
        ruqCat = c[0]; applyRuqFilter();
      });
      chipBtns[c[0]] = b; chips.appendChild(b);
    });
    var meta = document.createElement('div'); meta.className = 'at-ruq-meta';
    var count = document.createElement('span'); count.className = 'at-ruq-count';
    count.setAttribute('aria-live', 'polite');
    var note = document.createElement('span'); note.className = 'at-ruq-note';
    meta.append(count, note);
    var empty = document.createElement('div'); empty.className = 'at-ruq-empty';
    empty.hidden = true;
    var emptyText = document.createElement('p');
    var emptyClear = document.createElement('button');
    emptyClear.type = 'button'; emptyClear.className = 'at-ruq-clear';
    empty.append(emptyText, emptyClear);
    wrap.append(row, chips, meta, empty);
    wrap._ui = { input: input, clear: clear, chips: chips, chipBtns: chipBtns,
      count: count, note: note, empty: empty, emptyText: emptyText,
      emptyClear: emptyClear };
    input.addEventListener('input', function () {
      ruqQuery = input.value; applyRuqFilter();
    });
    function clearAll() {
      ruqQuery = ''; ruqCat = 'all'; input.value = ''; applyRuqFilter();
      input.focus();
    }
    clear.addEventListener('click', clearAll);
    emptyClear.addEventListener('click', clearAll);
    return wrap;
  }
  function applyRuqFilter() {
    var host = document.getElementById('px-ruqyah');
    if (!host || !ruqFilter) return;
    var en = curLang() === 'en', u = ruqFilter._ui;
    u.input.placeholder = en ? 'Search the Ruqyah…' : 'ابحث في الرقية…';
    u.input.setAttribute('aria-label', u.input.placeholder);
    u.chips.setAttribute('aria-label', en ? 'Ruqyah categories' : 'تصنيفات الرقية');
    var clearTxt = en ? 'Clear' : 'مسح';
    if (u.clear.textContent !== clearTxt) u.clear.textContent = clearTxt;
    if (u.emptyClear.textContent !== clearTxt) u.emptyClear.textContent = clearTxt;
    RUQ_CATS.forEach(function (c) {
      var b = u.chipBtns[c[0]];
      var label = en ? c[2] : c[1];
      if (b.textContent !== label) b.textContent = label;
      b.classList.toggle('on', ruqCat === c[0]);
      b.setAttribute('aria-pressed', ruqCat === c[0] ? 'true' : 'false');
    });
    var note = en
      ? 'Categories are only for quick navigation; healing is from Allah.'
      : 'التصنيفات للوصول السريع للنصوص فقط، والشفاء بيد الله.';
    if (u.note.textContent !== note) u.note.textContent = note;
    var cat = RUQ_CATS.filter(function (c) { return c[0] === ruqCat; })[0] ||
      RUQ_CATS[0];
    var keys = cat[3].map(normAr);
    var q = normAr(ruqQuery);
    var cards = host.querySelectorAll(':scope > .at-ruq-card');
    var shown = 0;
    cards.forEach(function (card) {
      var text = normAr(card.textContent);
      var catHit = !keys.length ||
        keys.some(function (k) { return text.indexOf(k) !== -1; });
      var qHit = !q || text.indexOf(q) !== -1;
      var hit = catHit && qHit;
      card.style.display = hit ? '' : 'none';
      if (hit) shown++;
    });
    /* hide the supplications heading when none of its cards show */
    var heads = host.querySelectorAll(':scope > h3.platform-section-heading');
    heads.forEach(function (h) {
      var any = false, n = h.nextElementSibling;
      while (n && !(n.tagName === 'H3' &&
             n.classList.contains('platform-section-heading'))) {
        if (n.classList && n.classList.contains('at-ruq-card') &&
            n.style.display !== 'none') any = true;
        n = n.nextElementSibling;
      }
      h.style.display = any ? '' : 'none';
    });
    var countTxt = en
      ? 'Showing ' + shown + ' of ' + cards.length
      : 'عرض ' + String(shown).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }) +
        ' من ' + String(cards.length).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
    if (u.count.textContent !== countTxt) u.count.textContent = countTxt;
    u.empty.hidden = shown > 0;
    var emptyTxt = en
      ? 'No Ruqyah text matches your search or category.'
      : 'لا توجد نصوص مطابقة لبحثك أو التصنيف المختار.';
    if (u.emptyText.textContent !== emptyTxt) u.emptyText.textContent = emptyTxt;
    u.clear.hidden = !(ruqQuery || ruqCat !== 'all');
  }
  function ruqyahFilterTick() {
    var host = document.getElementById('px-ruqyah');
    if (!host) return;
    if (!ruqFilter) ruqFilter = buildRuqFilter();
    var audioCard = document.getElementById('at-ruqyah-audio');
    if (ruqFilter.parentNode !== host) {
      if (audioCard && audioCard.parentNode === host)
        host.insertBefore(ruqFilter, audioCard.nextSibling);
      else insertCardTop(host, ruqFilter);
    } else if (audioCard && audioCard.parentNode === host &&
               ruqFilter.previousElementSibling !== audioCard) {
      host.insertBefore(ruqFilter, audioCard.nextSibling);
    }
    if (ruqFilter._ui.input.value !== ruqQuery &&
        document.activeElement !== ruqFilter._ui.input)
      ruqFilter._ui.input.value = ruqQuery;
    applyRuqFilter();
  }

  /* ---------- search stability: stop flicker while typing ----------
     Cause: several interval/observer ticks (audit, spacing, nav, cards,
     language) mutate the DOM every 0.7-1.5s; while the app re-renders
     search results on each keystroke those mutations fight the render,
     dropping focus/caret and repainting (بيرعش). Fix: while a search
     field is focused/recently typed in, pause non-essential ticks and
     restore focus, caret, value and scroll if a re-render drops them. */
  var typingUntil = 0, searchState = null;
  function isSearchField(el) {
    return el && el.tagName === 'INPUT' &&
      (el.type === 'search' || /search|بحث/i.test(
        (el.placeholder || '') + ' ' + (el.className || '') + ' ' +
        (el.getAttribute('aria-label') || '')));
  }
  function atTyping() { return Date.now() < typingUntil; }
  document.addEventListener('focusin', function (e) {
    if (isSearchField(e.target)) typingUntil = Date.now() + 2500;
  }, true);
  document.addEventListener('input', function (e) {
    if (!isSearchField(e.target)) return;
    typingUntil = Date.now() + 2500; /* debounce window for background ticks */
    searchState = { el: e.target, value: e.target.value,
      start: e.target.selectionStart, end: e.target.selectionEnd,
      x: scrollX, y: scrollY };
  }, true);
  document.addEventListener('focusout', function (e) {
    if (isSearchField(e.target)) typingUntil = Date.now() + 400;
  }, true);
  setInterval(function () {
    if (!searchState || !atTyping()) return;
    var el = searchState.el;
    if (!document.contains(el)) {
      /* re-render replaced the node: refocus its successor, same value */
      var next = document.querySelector(
        'input[type=search],.qr-site-search input,.at-search input');
      if (next && next !== el) {
        if (next.value !== searchState.value) {
          next.value = searchState.value;
          next.dispatchEvent(new Event('input', { bubbles: true }));
        }
        searchState.el = el = next;
      } else return;
    }
    if (document.activeElement !== el) {
      el.focus({ preventScroll: true });
      try { el.setSelectionRange(searchState.start, searchState.end); } catch (err) {}
      scrollTo(searchState.x, searchState.y);
    }
  }, 250);

  /* ---------- Midad-style mushaf reader chrome ---------- */
  var mushafChrome = null;
  function readerHost() {
    return document.querySelector('.qr-enter.platform-mushaf') ||
      document.querySelector('.qr-quran');
  }
  function buildMushafChrome() {
    var wrap = document.createElement('div');
    wrap.id = 'at-mushaf-chrome';
    wrap.innerHTML =
      '<div class="at-mushaf-bar">' +
      '<button type="button" class="at-mushaf-circle" data-act="dark" aria-label="الوضع الليلي">☾</button>' +
      '<a class="at-mushaf-circle" href="#/search" aria-label="بحث">⌕</a>' +
      '<a class="at-mushaf-circle" href="#/favorites" aria-label="المفضلة">♡</a>' +
      '<span class="at-mushaf-brand">أثر طيّب <small>ATHAR</small></span></div>' +
      '<nav class="at-mushaf-tabs" aria-label="أقسام الموقع">' +
      '<a href="#/">الرئيسية</a><a href="#/hadith-books">الأحاديث</a>' +
      '<a href="#/adhkar">الأدعية</a><a href="#/adhkar">الأذكار</a>' +
      '<a class="on" aria-current="page" href="#/mushaf">المصحف</a></nav>' +
      '<p class="at-mushaf-meta" role="status"></p>';
    wrap.querySelector('[data-act=dark]').addEventListener('click', function () {
      var root = document.documentElement;
      var dark = root.getAttribute('data-theme') === 'dark';
      if (dark) root.removeAttribute('data-theme');
      else root.setAttribute('data-theme', 'dark');
      try { localStorage.setItem('at.theme.dark', dark ? '0' : '1'); } catch (e) {}
    });
    var foot = document.createElement('div');
    foot.className = 'at-mushaf-foot'; foot.id = 'at-mushaf-foot';
    foot.innerHTML = '<span class="at-mushaf-hint">اضغط على الآية تنسخها</span>' +
      '<span class="at-mushaf-font" role="group" aria-label="حجم خط المصحف">' +
      '<button type="button" data-size="1.55rem">أ</button>' +
      '<button type="button" data-size="1.9rem">أ+</button>' +
      '<button type="button" data-size="2.3rem">أ++</button></span>';
    foot.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation(); /* font buttons must never tap-copy a verse */
        setMushafSize(b.dataset.size);
      });
    });
    return { wrap: wrap, foot: foot };
  }
  function setMushafSize(size) {
    document.documentElement.style.setProperty('--at-mushaf-size', size);
    try { localStorage.setItem('at.mushaf.size', size); } catch (e) {}
    document.querySelectorAll('.at-mushaf-font button').forEach(function (b) {
      b.classList.toggle('on', b.dataset.size === size);
      b.setAttribute('aria-pressed', b.dataset.size === size ? 'true' : 'false');
    });
  }
  function mushafTick() {
    if (atTyping()) return;
    /* gold-circled numbers: drop the ﴿﴾ ornaments inside the circle */
    document.querySelectorAll('.qr-ayah-number').forEach(function (n) {
      var t = (n.textContent || '').replace(/[﴿﴾]/g, '').trim();
      if (t && n.textContent !== t) n.textContent = t;
    });
    var host = readerHost();
    /* foot/chrome anchor to the panel, never inside a verse (where the
       verse font-size and tap-copy would swallow them) */
    if (host) host = host.closest('.qr-enter') || host.closest('.qr-verses') || host;
    var inReader = !!host &&
      (document.documentElement.dataset.atReader === '1' ||
       !!document.querySelector('.qr-reader-head,.qr-verse'));
    if (!inReader) {
      if (mushafChrome) { mushafChrome.wrap.remove(); mushafChrome.foot.remove(); }
      return;
    }
    if (!mushafChrome) {
      mushafChrome = buildMushafChrome();
      var saved = null;
      try { saved = localStorage.getItem('at.mushaf.size'); } catch (e) {}
      setMushafSize(saved || '1.9rem');
    }
    var anchor = document.querySelector('.qr-reader-head') || host;
    if (mushafChrome.wrap.nextElementSibling !== anchor &&
        anchor.parentNode)
      anchor.parentNode.insertBefore(mushafChrome.wrap, anchor);
    if (host.parentNode && mushafChrome.foot.previousElementSibling !== host)
      host.parentNode.insertBefore(mushafChrome.foot, host.nextSibling);
    /* meta line from live caption only — never invent revelation type */
    var meta = mushafChrome.wrap.querySelector('.at-mushaf-meta');
    var text = (host.textContent || '') + ' ' +
      ((document.querySelector('.qr-reader-head') || {}).textContent || '');
    var parts = [];
    var rev = /(مكية|مدنية)/.exec(text);
    if (rev) parts.push(rev[1]);
    var cap = /الآيات\s*[0-9٠-٩]+\s*[–—-]\s*[0-9٠-٩]+\s*من\s*([0-9٠-٩]+)/.exec(text);
    if (cap) parts.push(cap[1] + ' آية');
    parts.push(curLang() === 'en' ? 'Uthmani script' : 'الرسم العثماني');
    var label = parts.join(' · ');
    if (meta.textContent !== label) meta.textContent = label;
  }
  /* tap a verse to copy it (existing verse actions still run) */
  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    /* controls (font size, verse actions, links, fields) never copy */
    if (e.target.closest('button,a,input,select,textarea,label,' +
        '.at-mushaf-foot,.at-mushaf-font,#at-mushaf-chrome,.qr-verse-controls'))
      return;
    var verse = e.target.closest('.qr-verse');
    if (!verse) return;
    var clone = verse.cloneNode(true);
    clone.querySelectorAll('.ayah-num,.qr-ayah-number,button')
      .forEach(function (n) { n.remove(); });
    var text = (clone.textContent || '').replace(/\s+/g, ' ').trim();
    if (!text) return;
    var hint = document.querySelector('.at-mushaf-hint');
    function done() {
      if (hint) {
        hint.textContent = curLang() === 'en' ? 'Verse copied ✓' : 'اتنسخت الآية ✓';
        setTimeout(function () {
          hint.textContent = curLang() === 'en'
            ? 'Tap a verse to copy it' : 'اضغط على الآية تنسخها';
        }, 1800);
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText)
      navigator.clipboard.writeText(text).then(done).catch(function () {});
  });
  addEventListener('hashchange', function () { setTimeout(mushafTick, 120); });
  setInterval(mushafTick, 900);
  setTimeout(mushafTick, 600);

  /* ---------- #/search: restore the working site search ----------
     library.js hides #at-search on every inner page and hard-hides the
     app's .qr-site-search, so #/search was a blank white card with no
     input. On that route only, show the existing search (its own
     handlers/results stay untouched) and focus it once per entry. */
  var searchFocusedFor = '';
  function searchTick() {
    var on = routeName() === 'search';
    document.documentElement.classList.toggle('at-search-route', on);
    if (!on) { searchFocusedFor = ''; return; }
    var box = document.getElementById('at-search');
    if (!box) {
      box = document.querySelector('.qr-site-search');
      if (box) box.classList.add('at-search-on');
    }
    if (!box) return;
    if (box.dataset.sectionHidden === 'true')
      delete box.dataset.sectionHidden;
    if (box.style.display === 'none') box.style.display = '';
    var input = box.querySelector('input');
    if (input && searchFocusedFor !== location.hash) {
      searchFocusedFor = location.hash;
      setTimeout(function () {
        if (routeName() === 'search') input.focus({ preventScroll: true });
      }, 150);
    }
  }
  addEventListener('hashchange', function () { setTimeout(searchTick, 80); });
  setInterval(searchTick, 500);
  setTimeout(searchTick, 400);


  watchSheet();
})();

/* ===== Athar Tayeb — four upgrades =====
   1) working site search on the home screen
   2) «المزيد» opens a real sections sheet
   3) next-prayer card on the prayer page
   4) save a surah for listening offline
   Additive only: no Quran text, no existing section is changed. */
(function () {
  'use strict';
  var CACHE = 'at-audio-v1', LS = 'at-audio-saved-v1';
  function route() { var m = /^#\/([a-z][a-z-]*)/.exec(location.hash || ''); return m ? m[1] : ''; }
  function el(t, c, txt) { var e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
  function mb(n) { return (n / 1048576).toFixed(1) + ' ميجا'; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------------- 1. search on the home screen ---------------- */
  var placedFor = '#init';
  function placeSearch() {
    var box = document.getElementById('at-search');
    if (!box) return;
    var r = route();
    if (r !== '' && r !== 'search') return;
    if (placedFor === r) return;
    if (r === '') {
      var home = document.getElementById('at-home');
      if (!home || !home.parentNode) return;
      var greet = home.querySelector('.ah-greet') || home.querySelector('.ah-top');
      if (greet && greet.parentNode === home) home.insertBefore(box, greet.nextSibling);
      else home.insertBefore(box, home.firstChild);
      placedFor = r;
    } else {
      var main = document.querySelector('main.site-card');
      if (!main) return;
      var grid = main.querySelector('.qr-nav');
      if (grid && grid.parentNode === main) main.insertBefore(box, grid);
      else main.appendChild(box);
      placedFor = r;
    }
  }
  function dressSearch() {
    var box = document.getElementById('at-search');
    if (!box || box.classList.contains('at-search-dressed')) return;
    box.classList.add('at-search-dressed');
  }

  /* ---------------- 2. «المزيد» sheet ---------------- */
  var sheet = null;
  function buildSheet() {
    if (sheet) return sheet;
    var wrap = el('div', 'at-sheet-wrap'); wrap.hidden = true;
    var back = el('div', 'at-sheet-back');
    var panel = el('section', 'at-sheet');
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', 'كل الأقسام');
    var head = el('header', 'at-sheet-head');
    head.append(el('h2', null, 'كل الأقسام'), (function () {
      var x = el('button', 'at-sheet-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'إغلاق'); x.addEventListener('click', closeSheet); return x;
    })());
    var body = el('div', 'at-sheet-body');
    panel.append(head, body); wrap.append(back, panel); document.body.appendChild(wrap);
    back.addEventListener('click', closeSheet);
    addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
    sheet = wrap;
    return wrap;
  }
  function fillSheet() {
    var body = sheet.querySelector('.at-sheet-body');
    if (body.dataset.filled === '1') return;
    var grid = document.getElementById('platform-navigation');
    var rows = [];
    var seen = {};
    rows.push({ href: '#/search', ico: '⌕', label: 'بحث في الموقع', sub: 'سورة، آية، قصة، إذاعة' });
    seen['#/search'] = 1;
    if (grid) {
      Array.prototype.forEach.call(grid.querySelectorAll('a[href^="#/"]'), function (a) {
        var href = a.getAttribute('href') || '';
        if (!href || href === '#/' || seen[href]) return;
        var icon = a.querySelector('.platform-nav-icon');
        var lab = a.querySelector('.platform-nav-label');
        var title = '', sub = '';
        if (lab) {
          title = (lab.firstChild && lab.firstChild.textContent || lab.textContent || '').trim();
          var sm = lab.querySelector('small'); sub = sm ? sm.textContent.trim() : '';
        } else { title = (a.textContent || '').trim().slice(0, 30); }
        if (!title) return;
        seen[href] = 1;
        rows.push({ href: href, ico: icon ? icon.textContent.trim() : '•', label: title, sub: sub });
      });
    }
    var list = el('div', 'at-sheet-grid');
    rows.forEach(function (r) {
      var a = el('a', 'at-sheet-row'); a.href = r.href;
      var ic = el('span', 'at-sheet-ico', r.ico);
      var tx = el('span', 'at-sheet-tx');
      tx.append(el('b', null, r.label));
      if (r.sub) tx.append(el('small', null, r.sub));
      a.append(ic, tx);
      a.addEventListener('click', function () { closeSheet(); });
      list.appendChild(a);
    });
    body.appendChild(list);
    body.dataset.filled = '1';
  }
  function openSheet() {
    buildSheet(); fillSheet();
    sheet.hidden = false;
    document.documentElement.classList.add('at-sheet-on');
    var first = sheet.querySelector('.at-sheet-row');
    if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 60);
  }
  function closeSheet() {
    if (!sheet || sheet.hidden) return;
    sheet.hidden = true;
    document.documentElement.classList.remove('at-sheet-on');
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var a = t.closest('a');
    if (!a) return;
    var label = (a.textContent || '').replace(/\s+/g, '');
    if (label !== 'المزيد') return;
    if (!a.closest('nav')) return;
    e.preventDefault(); e.stopPropagation();
    openSheet();
  }, true);

  /* ---------------- 3. next prayer ---------------- */
  var prayCard = null;
  function prayerTick() {
    if (route() !== 'prayer') {
      if (prayCard && prayCard.parentNode) prayCard.remove();
      prayCard = null;
      return;
    }
    var cells = [].slice.call(document.querySelectorAll('.at-prayer-cell'));
    if (!cells.length) return;
    var now = new Date(), list = [];
    cells.forEach(function (c) {
      var b = c.querySelector('b'), t = c.querySelector('time');
      if (!b || !t) return;
      var m = /^(\d{1,2}):(\d{2})$/.exec((t.textContent || '').trim());
      if (!m) return;
      list.push({ node: c, name: b.textContent.trim(), raw: t.textContent.trim(),
        at: new Date(now.getFullYear(), now.getMonth(), now.getDate(), +m[1], +m[2], 0, 0) });
    });
    if (!list.length) return;
    var next = null;
    list.forEach(function (p) { if (p.at > now && (!next || p.at < next.at)) next = p; });
    var tomorrow = false;
    if (!next) {
      var f = list[0]; tomorrow = true;
      next = { node: f.node, name: f.name, raw: f.raw,
        at: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, f.at.getHours(), f.at.getMinutes(), 0, 0) };
    }
    list.forEach(function (p) { p.node.classList.toggle('at-np-next', p.node === next.node); });
    var left = Math.max(0, Math.round((next.at - now) / 60000));
    var hh = Math.floor(left / 60), mm = left % 60;
    var leftTxt = hh > 0 ? ('باقي ' + hh + ' س و ' + mm + ' د') : ('باقي ' + mm + ' دقيقة');
    if (!prayCard || !prayCard.parentNode) {
      prayCard = el('div', 'at-np-card');
      prayCard.innerHTML = '<div class="at-np-side"><span class="at-np-kicker">الصلاة القادمة</span><b class="at-np-name"></b></div>' +
        '<div class="at-np-clock"><time></time><span class="at-np-left"></span></div>';
      var host = cells[0].parentNode;
      host.parentNode.insertBefore(prayCard, host);
    }
    prayCard.querySelector('.at-np-name').textContent = next.name;
    prayCard.querySelector('time').textContent = next.raw;
    prayCard.querySelector('.at-np-left').textContent = (tomorrow ? 'غدًا · ' : '') + leftTxt;
  }

  /* ---------------- 4. offline surah ---------------- */
  var CACHE2 = CACHE, offPanel = null, offUrl = '', offBusy = false, offAbort = null, offSize = {};
  function audioEl() { return document.querySelector('audio'); }
  function curAudioUrl() {
    var au = audioEl(); if (!au) return '';
    var s = au.getAttribute('src') || au.currentSrc || au.src || '';
    if (s.indexOf('blob:') === 0) return au.dataset.atOrigSrc || '';
    return s;
  }
  function offState(txt, kind) {
    if (!offPanel) return;
    var p = offPanel.querySelector('.at-off-state');
    p.textContent = txt;
    p.className = 'at-off-state' + (kind ? ' at-off-' + kind : '');
  }
  function buildPanel() {
    var card = document.querySelector('.at-audio-card');
    if (!card || !card.querySelector('.at-audio-controls')) return null;
    if (offPanel && offPanel.parentNode) return offPanel;
    var box = el('div', 'at-off');
    var row = el('div', 'at-off-row');
    var save = el('button', 'at-off-save', 'حفظ السورة للاستماع بدون نت'); save.type = 'button';
    var cancel = el('button', 'at-off-cancel', 'إلغاء'); cancel.type = 'button'; cancel.hidden = true;
    var del = el('button', 'at-off-del', 'حذف المحفوظة'); del.type = 'button'; del.hidden = true;
    row.append(save, cancel, del);
    var st = el('p', 'at-off-state', 'التشغيل محتاج إنترنت. احفظ السورة مرة واحدة واسمعها بعد كده من غير نت.');
    box.append(row, st);
    card.appendChild(box);
    save.addEventListener('click', doSave);
    cancel.addEventListener('click', function () {
      if (offAbort) { try { offAbort.abort(); } catch (e) {} }
      offBusy = false;
      cancel.hidden = true; save.hidden = false; save.disabled = false;
      offState('اتلغى الحفظ. السورة لسه محتاجة نت للتشغيل.');
    });
    del.addEventListener('click', doDelete);
    offPanel = box;
    return box;
  }
  async function probeSize(url) {
    if (offSize[url] !== undefined) return offSize[url];
    offSize[url] = null;
    try {
      var r = await fetch(url, { method: 'HEAD' });
      var n = +(r.headers.get('content-length') || 0);
      if (n) offSize[url] = n;
    } catch (e) {}
    return offSize[url];
  }
  async function refreshOff() {
    if (route() !== 'listen') { if (offPanel) { offPanel.remove(); offPanel = null; offUrl = ''; } return; }
    if (!buildPanel()) return;
    var url = curAudioUrl();
    if (!url) return;
    if (offBusy) return;
    if (url !== offUrl) {
      offUrl = url;
      var save = offPanel.querySelector('.at-off-save'), del = offPanel.querySelector('.at-off-del');
      save.hidden = false; del.hidden = true;
      offState('بنجهّز الحجم…');
      var hit = null;
      try { var c = await caches.open(CACHE2); hit = await c.match(url); } catch (e) {}
      if (offUrl !== url) return;
      if (hit) {
        save.hidden = true; del.hidden = false;
        if (!blobMap[url]) hit.clone().blob().then(function (b) { try { blobMap[url] = URL.createObjectURL(b); } catch (e) {} }).catch(function () {});
        var sz = +(hit.headers.get('content-length') || 0);
        offState('محفوظة على جهازك ✓' + (sz ? ' (' + mb(sz) + ')' : '') + ' — بتشتغل من غير نت.', 'ok');
      } else {
        var n = await probeSize(url);
        if (offUrl !== url) return;
        offState(n ? ('حجم السورة ' + mb(n) + '. احفظها مرة واحدة على النت واسمعها بعد كده من غير نت.')
                   : 'التشغيل محتاج إنترنت. احفظ السورة مرة واحدة واسمعها بعد كده من غير نت.');
      }
    }
  }
  async function doSave() {
    if (offBusy) return;
    var url = curAudioUrl();
    if (!url) { offState('اختر السورة الأول.', 'warn'); return; }
    offBusy = true;
    var save = offPanel.querySelector('.at-off-save'), cancel = offPanel.querySelector('.at-off-cancel');
    save.disabled = true; save.hidden = true; cancel.hidden = false;
    offAbort = ('AbortController' in window) ? new AbortController() : null;
    offState('جارٍ الحفظ… 0%');
    try {
      var res = await fetch(url, offAbort ? { signal: offAbort.signal } : undefined);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var total = +(res.headers.get('content-length') || 0), chunks = [], got = 0;
      if (res.body && res.body.getReader) {
        var rd = res.body.getReader();
        for (;;) {
          var step = await rd.read();
          if (step.done) break;
          chunks.push(step.value); got += step.value.length;
          if (total) offState('جارٍ الحفظ… ' + Math.min(99, Math.round(got / total * 100)) + '% من ' + mb(total));
        }
      } else { var ab = await res.arrayBuffer(); chunks.push(new Uint8Array(ab)); got = ab.byteLength; }
      var blob = new Blob(chunks, { type: 'audio/mpeg' });
      var c = await caches.open(CACHE2);
      await c.put(url, new Response(blob, { headers: { 'Content-Type': 'audio/mpeg', 'Content-Length': String(blob.size) } }));
      save.hidden = true; cancel.hidden = true; offPanel.querySelector('.at-off-del').hidden = false;
      offState('محفوظة على جهازك ✓ (' + mb(blob.size) + ') — بتشتغل من غير نت.', 'ok');
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      save.hidden = false; cancel.hidden = true;
      offState('الحفظ فشل (' + (e && e.message ? e.message : 'خطأ') + '). جرّب تاني والنت شغال.', 'warn');
    } finally {
      offBusy = false; offAbort = null;
      if (save) save.disabled = false;
    }
  }
  async function doDelete() {
    var url = curAudioUrl(); if (!url) return;
    try {
      var c = await caches.open(CACHE2);
      await c.delete(url);
      offUrl = '';
      if (offPanel) {
        offPanel.querySelector('.at-off-save').hidden = false;
        offPanel.querySelector('.at-off-del').hidden = true;
        offState('اتمسحت النسخة المحفوظة. التشغيل رجع محتاج إنترنت.');
      }
    } catch (e) {}
  }
  var blobMap = {};
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var b = t.closest('.at-audio-play');
    if (!b) return;
    var au = audioEl(); if (!au) return;
    var u = curAudioUrl(); if (!u || !blobMap[u]) return;
    if ((au.getAttribute('src') || '') === blobMap[u]) return;
    au.dataset.atOrigSrc = u;
    au.src = blobMap[u];
    try { au.load(); } catch (err) {}
  }, true);
  function hookAudio() {
    var au = audioEl();
    if (!au || au.dataset.atOff === '1') return;
    au.dataset.atOff = '1';
    au.addEventListener('loadstart', function () { offUrl = ''; delete au.dataset.atCached; });
    au.addEventListener('error', tryCached);
    au.addEventListener('stalled', function () { setTimeout(tryCached, 3500); });
  }
  async function tryCached() {
    var au = audioEl(); if (!au || au.dataset.atCached === '1') return;
    var url = curAudioUrl(); if (!url) return;
    try {
      var c = await caches.open(CACHE2);
      var hit = await c.match(url);
      if (!hit) return;
      var blob = await hit.blob();
      au.dataset.atCached = '1'; au.dataset.atOrigSrc = url;
      au.src = URL.createObjectURL(blob);
      au.load();
      au.play().catch(function () {});
      if (offPanel) offState('بيتشغّل من النسخة المحفوظة على جهازك.', 'ok');
    } catch (e) {}
  }

  /* ---------------- loop ---------------- */
  function tick() {
    placeSearch(); dressSearch();
    prayerTick();
    hookAudio(); refreshOff();
  }
  addEventListener('hashchange', function () { closeSheet(); setTimeout(tick, 120); });
  document.addEventListener('DOMContentLoaded', tick);
  setInterval(tick, 700);
  setTimeout(tick, 300);
})();
