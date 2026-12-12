/* Athar Tayeb — enhance: install prompt, lazy-section skeletons,
   prefetch on intent. Interface/performance only. No data leaves device. */
(function () {
  'use strict';
  var LAZY = /^#\/(library|stories|prophets|series|videos|names|radio|mushaf|pages|watch|knowledge|elder)(\/|$)/;
  var deferred = null, lazyDone = false;
  if (window.__atLazyReady) window.__atLazyReady.then(function () { lazyDone = true; hideSkeleton(); });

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
    skelTimer = setTimeout(hideSkeleton, 20000); /* never trap the user */
  }
  function onHash() { if (LAZY.test(location.hash || '') && !lazyDone) showSkeleton(); else hideSkeleton(); }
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
    'مريح للقراءة': 'readable', 'تباين عالٍ': 'contrast', 'ليلي': 'night' };
  function syncSheet(sheet) {
    if (!sheet) return;
    var lang = curLang(), theme = curTheme();
    var elderOn = document.documentElement.hasAttribute('data-at-elder');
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
      } else if (name === 'المظهر' || name === 'Theme') {
        btns.forEach(function (b) {
          var t = (b.textContent || '').trim().replace(' (الأساسي)', '');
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
      if ((name === 'المظهر' || name === 'Theme') && opts && !opts.children.length) {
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
        row.querySelectorAll('.set-opt').forEach(function (x) { mark(x, x === b); });
      }
      setTimeout(function () { syncSheet(sheet); }, 180);
      setTimeout(function () { syncSheet(sheet); }, 600);
    });
    fillSheet(sheet);
  }
  watchSheet();
})();
