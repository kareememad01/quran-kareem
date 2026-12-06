/* أثر طيّب — المصحف المطبوع، صفحة صفحة
   The page layout is bundled with the site as a compressed payload (mushaf-b64-1.js, -2.js).
   The Quran text is never typed or edited here; it is rendered exactly as delivered. */
(function(){
'use strict';
var PAGES = null, FIRST = null, PAGE_SURAH = null;
var NAMES = ['الفاتحة','البقرة','آل عمران','النساء','المائدة','الأنعام','الأعراف','الأنفال','التوبة','يونس','هود','يوسف','الرعد','إبراهيم','الحجر','النحل','الإسراء','الكهف','مريم','طه','الأنبياء','الحج','المؤمنون','النور','الفرقان','الشعراء','النمل','القصص','العنكبوت','الروم','لقمان','السجدة','الأحزاب','سبأ','فاطر','يس','الصافات','ص','الزمر','غافر','فصلت','الشورى','الزخرف','الدخان','الجاثية','الأحقاف','محمد','الفتح','الحجرات','ق','الذاريات','الطور','النجم','القمر','الرحمن','الواقعة','الحديد','المجادلة','الحشر','الممتحنة','الصف','الجمعة','المنافقون','التغابن','الطلاق','التحريم','الملك','القلم','الحاقة','المعارج','نوح','الجن','المزمل','المدثر','القيامة','الإنسان','المرسلات','النبأ','النازعات','عبس','التكوير','الانفطار','المطففين','الانشقاق','البروج','الطارق','الأعلى','الغاشية','الفجر','البلد','الشمس','الليل','الضحى','الشرح','التين','العلق','القدر','البينة','الزلزلة','العاديات','القارعة','التكاثر','العصر','الهمزة','الفيل','قريش','الماعون','الكوثر','الكافرون','النصر','المسد','الإخلاص','الفلق','الناس'];
var AR = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
var K_PAGE = 'at_mushaf_page';
var MAX = 604;
var BOX_W = 600, BOX_H = Math.round(600 / 0.686);

function ar(n){ return String(n).split('').map(function(d){ return AR[+d] || d; }).join(''); }
function el(tag, cls, txt){
  var e = document.createElement(tag);
  if(cls) e.className = cls;
  if(txt !== undefined && txt !== null) e.textContent = txt;
  return e;
}
function isEn(){ return (document.documentElement.lang||'').indexOf('en') === 0 || (document.body.dataset.lang === 'en'); }
function L(a, b){ return isEn() ? b : a; }

function buildIndex(){
  FIRST = {};
  PAGE_SURAH = {};
  var cur = 1;
  for(var p = 1; p <= MAX; p++){
    var pg = PAGES[p]; if(!pg) continue;
    for(var i = 0; i < pg.s.length; i++){
      var sid = pg.s[i][0];
      if(!FIRST[sid]) FIRST[sid] = p;
    }
    if(pg.s && pg.s.length) cur = pg.s[0][0];
    PAGE_SURAH[p] = cur;
  }
}

/* the layout payload is gzip + base64, split over two files to keep each one small */
function loadData(){
  if(PAGES) return Promise.resolve(PAGES);
  var b64 = (window.AT_MUSHAF_B64_1 || '') + (window.AT_MUSHAF_B64_2 || '');
  if(!b64) return Promise.reject(new Error('no payload'));
  var bin = atob(b64);
  var bytes = new Uint8Array(bin.length);
  for(var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  var stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).text().then(function(txt){
    var raw = JSON.parse(txt);
    var out = {};
    for(var k in raw) out[k] = raw[k];
    PAGES = out;
    buildIndex();
    return PAGES;
  });
}

function css(){
  if(document.getElementById('at-mp-css')) return;
  var s = document.createElement('style');
  s.id = 'at-mp-css';
  s.textContent = [
    '@import url("https://fonts.googleapis.com/css2?family=Amiri+Quran&family=Amiri:wght@400;700&display=swap");',
    '.at-mp-wrap{display:flex;flex-direction:column;gap:10px;align-items:center;width:100%}',
    '.at-mp-scale{width:100%;display:flex;justify-content:center;overflow:hidden}',
    '.at-mp-page{position:relative;flex:0 0 auto;background:#fbf5e6;border:2px solid #a8863f;outline:1px solid #cdb684;outline-offset:3px;padding:8px 10px 7px;display:flex;flex-direction:column;box-shadow:0 6px 22px rgba(0,0,0,.28);border-radius:2px;transform-origin:top center}',
    '.at-mp-page::before,.at-mp-page::after{content:"";position:absolute;width:14px;height:14px;border:1px solid #a8863f;pointer-events:none}',
    '.at-mp-page::before{top:3px;left:3px;border-right:0;border-bottom:0}',
    '.at-mp-page::after{top:3px;right:3px;border-left:0;border-bottom:0}',
    '.at-mp-frame{flex:1;display:flex;flex-direction:column;border:1px solid #cdb684;padding:4px 7px 3px;min-height:0;overflow:hidden}',
    '.at-mp-line{flex:1 1 0;display:flex;align-items:center;justify-content:space-between;gap:2px;min-height:0;overflow:hidden}',
    '.at-mp-line.is-center{justify-content:center;gap:.32em}',
    '.at-mp-line.is-empty{visibility:hidden}',
    '.at-mp-w{font-family:"Amiri Quran","Traditional Arabic",serif;font-size:25px;line-height:1.25;color:#1d1a14;white-space:nowrap}',
    '.at-mp-mark{display:inline-flex;align-items:center;justify-content:center;min-width:26px;height:26px;border-radius:50%;border:1px solid #a8863f;background:radial-gradient(circle at 50% 45%,#fff8e4,#f2e6c6);font-family:"Amiri Quran",serif;font-size:15px;color:#7d6326;flex:0 0 auto}',
    '.at-mp-band{flex:0 0 auto;display:flex;align-items:center;justify-content:center;gap:10px;margin:2px 0 3px;padding:4px 8px;background:linear-gradient(90deg,transparent,#f0e4c4 12%,#f0e4c4 88%,transparent);border-top:1px solid #cdb684;border-bottom:1px solid #cdb684}',
    '.at-mp-band b{font-family:"Amiri",serif;font-size:21px;color:#5c4a1e;font-weight:700}',
    '.at-mp-band i{color:#a8863f;font-size:15px;font-style:normal;letter-spacing:3px}',
    '.at-mp-basmala{font-family:"Amiri Quran",serif;font-size:22px;color:#3d3319}',
    '.at-mp-juz{position:absolute;top:6px;left:7px;font-size:12px;color:#6d5a28;background:#f0e4c4;border:1px solid #cdb684;border-radius:10px;padding:1px 8px;font-family:"Amiri",serif}',
    '.at-mp-foot{flex:0 0 auto;display:flex;align-items:center;justify-content:center;gap:10px;margin-top:3px}',
    '.at-mp-foot span{font-family:"Amiri Quran",serif;font-size:15px;color:#5c4a1e;border:1px solid #a8863f;border-radius:999px;padding:1px 12px;background:#f7efd9}',
    '.at-mp-sajda{font-family:"Amiri",serif;font-size:12px;color:#7a2b2b;border:1px solid #c9a3a3;border-radius:10px;padding:1px 8px;background:#fbeeee}',
    '.at-mp-bar{display:flex;align-items:center;gap:8px;width:100%;max-width:420px}',
    '.at-mp-bar button{flex:0 0 auto;display:inline-flex;align-items:center;gap:3px;font-family:inherit;font-size:12.5px;font-weight:600;padding:9px 9px;border-radius:12px;border:1px solid #cbb489;background:linear-gradient(#fffdf6,#f3e9d2);color:#4a3a17;box-shadow:0 1px 2px rgba(0,0,0,.12);cursor:pointer}',
    '.at-mp-bar button:disabled{opacity:.42;box-shadow:none;cursor:default}',
    '.at-mp-pill{flex:1 1 auto;min-width:0;display:flex;flex-wrap:nowrap;align-items:center;justify-content:center;gap:7px;padding:6px 8px;border-radius:12px;border:1px solid #cbb489;background:linear-gradient(#fffdf6,#f7efdc);color:#4a3a17;box-shadow:inset 0 1px 2px rgba(0,0,0,.05)}',
    '.at-mp-pill span{font-size:11px;color:#7a6532;white-space:nowrap;line-height:1}',
    '.at-mp-pill input{width:56px;flex:0 0 auto;border:0;border-bottom:1px solid #d9c69b;background:transparent;text-align:center;font-family:inherit;font-size:16px;font-weight:700;color:#3d3113;padding:1px 0;letter-spacing:.5px;-moz-appearance:textfield}',
    '.at-mp-pill input::-webkit-outer-spin-button,.at-mp-pill input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}',
    '.at-mp-surahrow{width:100%;max-width:420px;display:flex;align-items:center;gap:8px}',
    '.at-mp-surahrow select{flex:1 1 auto;min-width:0;font-family:inherit;font-size:12.5px;padding:7px 10px;border-radius:10px;border:1px solid #cbb489;background:linear-gradient(#fffdf6,#f7efdc);color:#4a3a17}',
    '.at-mp-hint{font-size:11px;opacity:.7;text-align:center;margin:0}'
  ].join('\n');
  document.head.appendChild(s);
}

function readPage(){
  var h = location.hash || '';
  var m = h.match(/^#\/pages\/(\d+)/);
  if(m){ var n = parseInt(m[1], 10); if(n >= 1 && n <= MAX) return n; }
  try{ var s = parseInt(localStorage.getItem(K_PAGE) || '0', 10); if(s >= 1 && s <= MAX) return s; }catch(e){}
  return 1;
}
function sidHereOf(n){
  return (PAGE_SURAH && PAGE_SURAH[n]) || 1;
}

function fitPage(){
  var host = document.getElementById('at-mp-page');
  if(!host) return;
  var box = host.parentElement;
  var avail = (box && box.clientWidth) || host.parentElement.offsetWidth || 360;
  var scale = Math.min(1, avail / BOX_W);
  host.style.transform = 'scale(' + scale + ')';
  if(box) box.style.height = Math.round(BOX_H * scale) + 'px';
  var rows = host.querySelectorAll('.at-mp-line');
  for(var i = 0; i < rows.length; i++){
    var r = rows[i];
    var words = r.querySelectorAll('.at-mp-w');
    if(!words.length) continue;
    var size = 25, guard = 0;
    while(r.scrollWidth > r.clientWidth + 1 && guard < 18){
      size -= 1;
      for(var j = 0; j < words.length; j++) words[j].style.fontSize = size + 'px';
      guard++;
    }
  }
}

function renderPage(n){
  var host = document.getElementById('at-mp-page');
  if(!host) return;
  if(!PAGES){
    host.textContent = '';
    host.append(el('p','site-caption', L('جارٍ تجهيز صفحات المصحف…','Preparing the mushaf pages…')));
    return;
  }
  var pg = PAGES[n];
  host.textContent = '';
  if(!pg){
    host.append(el('p','site-caption', L('الصفحة غير موجودة.','Page not found.')));
    return;
  }
  host.append(el('div','at-mp-juz', L('الجزء ' + ar(pg.j), 'Juz ' + pg.j)));
  var frame = el('div','at-mp-frame');
  var starts = pg.s || [];
  var startAt = {};
  for(var i = 0; i < starts.length; i++) startAt[starts[i][1]] = starts[i][0];

  for(var ln = 1; ln <= 15; ln++){
    var text = pg.l[ln];
    if(text){
      var row = el('div','at-mp-line');
      var toks = text.split(' ');
      for(var t = 0; t < toks.length; t++){
        var w = toks[t];
        if(!w) continue;
        if(w.charAt(0) === '\u06DD') row.append(el('span','at-mp-mark', w.slice(1)));
        else row.append(el('span','at-mp-w', w));
      }
      frame.append(row);
      continue;
    }
    var sid = startAt[ln + 2];
    if(sid){
      var band = el('div','at-mp-band');
      band.append(el('i',null,'\u2741'));
      band.append(el('b',null,L('سُورَةُ ' + (NAMES[sid-1]||''), 'Surah ' + (NAMES[sid-1]||''))));
      band.append(el('i',null,'\u2741'));
      frame.append(band);
      continue;
    }
    var sid2 = startAt[ln + 1];
    if(sid2 && sid2 !== 1 && sid2 !== 9){
      var bm = el('div','at-mp-line is-center');
      bm.append(el('span','at-mp-basmala','بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ'));
      frame.append(bm);
      continue;
    }
    frame.append(el('div','at-mp-line is-empty'));
  }

  var foot = el('div','at-mp-foot');
  if(pg.sd && pg.sd.length) foot.append(el('span','at-mp-sajda', L('موضع سجدة','Sajda')));
  foot.append(el('span',null, ar(n)));
  host.append(frame);
  host.append(foot);

  var prev = document.getElementById('at-mp-prev'), next = document.getElementById('at-mp-next');
  if(prev) prev.disabled = n <= 1;
  if(next) next.disabled = n >= MAX;
  var inp = document.getElementById('at-mp-input');
  if(inp && document.activeElement !== inp) inp.value = String(n);
  var sel = document.getElementById('at-mp-surah');
  if(sel){
    var sidHere = (starts[0] && starts[0][0]) || sidHereOf(n);
    if(sel.value !== String(sidHere)) sel.value = String(sidHere);
  }
  try{ fitPage(); }catch(e){}
  var where = document.getElementById('at-mp-where');
  if(where){
    var names = (starts.length ? starts.map(function(s){ return s[0]; }) : [sidHereOf(n)]).map(function(s){ return NAMES[s-1] || ''; });
    where.textContent = L(names.join(' · ') + ' · صفحة ' + ar(n) + ' من ' + ar(MAX), names.join(' · ') + ' · page ' + n + ' of ' + MAX);
  }
}

function goPage(n){
  if(n < 1 || n > MAX) return;
  try{ localStorage.setItem(K_PAGE, String(n)); }catch(e){}
  if(location.hash.indexOf('#/pages') === 0){
    try{ history.replaceState(null, '', '#/pages/' + n); }catch(e){}
    renderPage(n);
  }else{
    location.hash = '#/pages/' + n;
  }
}

function pagesSection(){
  css();
  var sec = el('section','platform-contact at-lib');
  sec.id = 'px-pages';
  sec.dataset.sectionHidden = 'true';
  sec.append(el('h2','platform-section-heading', L('المصحف المطبوع','The printed mushaf')));
  sec.append(el('p','site-caption', L('صفحة صفحة زي مصحف المدينة المطبوع: نفس تقسيم السطور، اسم السورة والجزء فوق، ورقم الصفحة تحت. النص العثماني وتقسيم الصفحات من بيانات مصحف المدينة (quran.com)، ومحفوظة على جهازك وتشتغل من غير إنترنت.','Page by page as in the printed Madina mushaf: the same line breaks, surah name and juz on top, page number at the bottom. Uthmani text and page layout from the Madina mushaf data (quran.com), stored on your device and readable offline.')));

  var wrap = el('div','at-mp-wrap');
  var scaleBox = el('div','at-mp-scale');
  var host = el('div','at-mp-page');
  host.id = 'at-mp-page';
  host.style.width = BOX_W + 'px';
  host.style.height = BOX_H + 'px';
  scaleBox.append(host);
  wrap.append(scaleBox);

  var bar = el('div','at-mp-bar');
  var prev = el('button',null,'\u2039 ' + L('السابق','Prev')); prev.type = 'button'; prev.id = 'at-mp-prev';
  var next = el('button',null, L('التالي','Next') + ' \u203A'); next.type = 'button'; next.id = 'at-mp-next';
  var pill = el('label','at-mp-pill');
  var inp = el('input'); inp.id = 'at-mp-input'; inp.type = 'number'; inp.min = 1; inp.max = MAX;
  inp.setAttribute('inputmode','numeric'); inp.setAttribute('aria-label', L('رقم الصفحة','Page number'));
  pill.append(inp);
  pill.append(el('span',null, '/ ' + ar(MAX)));
  bar.append(prev, pill, next);

  var surahRow = el('div','at-mp-surahrow');
  var sel = el('select'); sel.id = 'at-mp-surah';
  sel.setAttribute('aria-label', L('اذهب لسورة','Go to a surah'));
  surahRow.append(sel);

  prev.addEventListener('click', function(){ goPage(readPage() - 1); });
  next.addEventListener('click', function(){ goPage(readPage() + 1); });
  function jump(){
    var v = parseInt(inp.value, 10);
    if(!v || v < 1) { inp.value = readPage(); return; }
    if(v > MAX) v = MAX;
    if(v !== readPage()) goPage(v);
    else inp.value = v;
  }
  inp.addEventListener('change', jump);
  inp.addEventListener('keydown', function(ev){ if(ev.key === 'Enter'){ ev.preventDefault(); inp.blur(); jump(); } });
  sel.addEventListener('change', function(){
    var sid = parseInt(sel.value, 10);
    if(FIRST && FIRST[sid]) goPage(FIRST[sid]);
  });

  wrap.append(bar);
  var where = el('p','at-mp-hint'); where.id = 'at-mp-where';
  wrap.append(where);
  wrap.append(surahRow);
  sec.append(wrap);

  var sx = 0, sy = 0, tracking = false;
  host.addEventListener('touchstart', function(ev){
    if(!ev.touches || !ev.touches.length) return;
    sx = ev.touches[0].clientX; sy = ev.touches[0].clientY; tracking = true;
  }, {passive:true});
  host.addEventListener('touchend', function(ev){
    if(!tracking) return; tracking = false;
    var t = ev.changedTouches && ev.changedTouches[0]; if(!t) return;
    var dx = t.clientX - sx, dy = t.clientY - sy;
    if(Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
    goPage(readPage() + (dx > 0 ? -1 : 1));
  }, {passive:true});

  loadData().then(function(){
    for(var i = 1; i <= 114; i++){
      var o = el('option', null, ar(i) + ' · ' + NAMES[i-1]);
      o.value = String(i);
      sel.append(o);
    }
    renderPage(readPage());
  }).catch(function(){
    host.textContent = '';
    host.append(el('p','site-caption', L('تعذر تجهيز صفحات المصحف.','The mushaf pages could not be prepared.')));
  });
  return sec;
}

window.AT_PAGES_SECTION = pagesSection;
window.AT_PAGES_RENDER = function(){
  if(document.getElementById('at-mp-page')) renderPage(readPage());
};
try{ if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ try{ fitPage(); }catch(e){} }); }catch(e){}
window.addEventListener('resize', function(){ try{ fitPage(); }catch(e){} });
window.addEventListener('hashchange', function(){
  if((location.hash||'').indexOf('#/pages') === 0 && document.getElementById('at-mp-page')) renderPage(readPage());
});
})();
