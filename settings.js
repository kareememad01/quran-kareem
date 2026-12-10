/* Gear in the header: المظهر، وضع كبار السن، شارك الموقع، تواصل معنا in one place.
   The panel does not reimplement anything: each row clicks the control that already exists
   on the page (#px-theme cards, #at-elder-btn, #px-share buttons, the contact link), so the
   behaviour and the saved settings stay exactly as they were. */
(() => {
  'use strict';
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const AR = '٠١٢٣٤٥٦٧٨٩';

  const style = document.createElement('style');
  style.textContent = `
  .at-bar{display:none!important}
  #px-theme,#px-elder,#px-share,#site-contact{display:none!important}
  #nav-theme,#nav-elder,#nav-share,main.site-card a[href="#/contact"]{display:none!important}
  @media (max-width:760px){
    .platform-top{flex-wrap:wrap!important;row-gap:10px;padding-top:calc(env(safe-area-inset-top,0px) + 18px)!important;padding-bottom:12px!important}
    .platform-brand{line-height:1.5!important}
    .platform-brand{order:1;flex:1 1 100%;justify-content:center}
    .platform-tools{order:2;flex:1 1 100%!important}
  /* one tidy grid for every header control, the gear included */
  .platform-tools{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:8px!important;
    align-items:stretch;justify-items:stretch;max-width:none!important;width:100%!important;margin:0!important;padding:0!important}
  .platform-tools .platform-button,.platform-tools .set-gear{box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;
    width:100%!important;min-width:0!important;height:48px!important;min-height:48px!important;max-width:none!important;margin:0!important;padding:0 6px!important;
    border-radius:12px!important;font-size:.86rem!important;line-height:1.1;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .platform-tools .set-gear{font-size:1.5rem!important}
  }
  .set-back{position:fixed;inset:0;background:rgba(8,24,18,.42);display:none;z-index:9998}
  .set-back.on{display:block}
  .set-sheet{position:fixed;left:0;right:0;bottom:0;z-index:9999;display:none;direction:rtl;text-align:right;
    background:#fffdf6;border-radius:20px 20px 0 0;box-shadow:0 -8px 30px rgba(0,0,0,.18);
    max-height:82vh;overflow:auto;padding:14px 16px 22px;max-width:640px;margin:0 auto}
  .set-sheet.on{display:block}
  .set-grab{width:44px;height:4px;border-radius:2px;background:rgba(20,90,70,.25);margin:2px auto 12px}
  .set-h{display:flex;align-items:center;justify-content:space-between;margin:0 0 10px}
  .set-h h3{margin:0;font-size:1.02rem;color:#0d6b52}
  .set-x{border:0;background:transparent;font-size:1.1rem;color:#6b7a74;cursor:pointer;padding:6px 8px}
  .set-row{border-top:1px solid rgba(20,90,70,.12);padding:12px 0}
  .set-row:first-of-type{border-top:0}
  .set-lbl{font-size:.9rem;font-weight:700;color:#12281f;margin:0 0 4px}
  .set-sub{font-size:.76rem;color:#6b7a74;margin:0 0 8px;line-height:1.6}
  .set-opts{display:flex;flex-wrap:wrap;gap:8px}
  .set-opt{border:1px solid rgba(20,90,70,.22);background:#fff;color:#12281f;border-radius:999px;
    padding:8px 12px;font-size:.82rem;cursor:pointer}
  .set-opt.on{background:#0d6b52;color:#fff;border-color:#0d6b52}
  .set-btn{border:1px solid rgba(20,90,70,.22);background:#fff;color:#12281f;border-radius:12px;
    padding:10px 14px;font-size:.86rem;cursor:pointer;text-decoration:none;display:inline-block}
  .set-btn.on{background:#0d6b52;color:#fff;border-color:#0d6b52}
  .set-qr{width:168px;height:168px;border-radius:12px;background:#fff;border:1px solid rgba(20,90,70,.18);margin:10px 0 0}
  `;
  document.head.append(style);

  const back = el('div', 'set-back');
  const sheet = el('div', 'set-sheet');
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-label', 'الإعدادات');
  back.append(sheet);
  document.body.append(back);

  const close = () => { back.classList.remove('on'); sheet.classList.remove('on'); };
  back.addEventListener('click', e => { if (e.target === back) close(); });

  function themeRow() {
    const row = el('div', 'set-row');
    row.append(el('p', 'set-lbl', 'المظهر'));
    row.append(el('p', 'set-sub', 'اختَر شكل الموقع. الاختيار بيتحفظ على جهازك زي ما هو.'));
    const opts = el('div', 'set-opts');
    const cards = [...document.querySelectorAll('#px-theme .at-card')];
    cards.forEach(c => {
      const name = (c.textContent || '').replace('مختار دلوقتي ✓', '').trim();
      const b = el('button', 'set-opt' + (c.classList.contains('at-card-on') ? ' on' : ''), name);
      b.type = 'button';
      b.addEventListener('click', () => {
        c.click();
        setTimeout(() => {
          [...opts.children].forEach(x => x.classList.remove('on'));
          b.classList.add('on');
        }, 120);
      });
      opts.append(b);
    });
    row.append(opts);
    return row;
  }

  function elderRow() {
    const row = el('div', 'set-row');
    row.append(el('p', 'set-lbl', 'وضع كبار السن'));
    row.append(el('p', 'set-sub', 'بيكبّر الخط والأزرار. تقدر تقفله من هنا في أي وقت.'));
    const src = document.getElementById('at-elder-btn') || document.getElementById('at-elder-page-btn');
    const b = el('button', 'set-btn', 'تشغيل / إيقاف وضع كبار السن');
    b.type = 'button';
    if (src && src.classList.contains('on')) b.classList.add('on');
    b.addEventListener('click', () => {
      if (src) src.click();
      setTimeout(() => {
        const on = document.documentElement.hasAttribute('data-at-elder') || (src && src.classList.contains('on'));
        b.classList.toggle('on', !!on);
      }, 150);
    });
    row.append(b);
    return row;
  }

  function langRow() {
    const row = el('div', 'set-row');
    row.append(el('p', 'set-lbl', 'اللغة'));
    const cur = (document.documentElement.lang || 'ar').toLowerCase();
    const isAr = cur.indexOf('ar') === 0;
    row.append(el('p', 'set-sub', isAr ? 'الموقع دلوقتي بالعربي.' : 'The site is in English now.'));
    const opts = el('div', 'set-opts');
    const src = document.querySelector('.platform-language');
    const mk2 = (label, active) => {
      const b = el('button', 'set-opt' + (active ? ' on' : ''), label);
      b.type = 'button';
      b.addEventListener('click', () => { if (src && !active) src.click(); });
      return b;
    };
    opts.append(mk2('عربي', isAr), mk2('English', !isAr));
    row.append(opts);
    return row;
  }

  function shareRow() {
    const row = el('div', 'set-row');
    row.append(el('p', 'set-lbl', 'شارك الموقع'));
    row.append(el('p', 'set-sub', 'ابعت رابط أثر طيّب لأي حد.'));
    const opts = el('div', 'set-opts');
    const sec = document.getElementById('px-share');
    const srcs = sec ? [...sec.querySelectorAll('button')] : [];
    const wanted = ['شارك', 'انسخ الرابط'];
    wanted.forEach(label => {
      const src = srcs.find(x => (x.textContent || '').trim() === label);
      const b = el('button', 'set-btn', label);
      b.type = 'button';
      b.addEventListener('click', () => { if (src) src.click(); });
      opts.append(b);
    });
    row.append(opts);
    const srcCanvas = document.querySelector('#px-share canvas');
    if (srcCanvas) {
      const cv = document.createElement('canvas');
      cv.width = srcCanvas.width; cv.height = srcCanvas.height;
      try { cv.getContext('2d').drawImage(srcCanvas, 0, 0); } catch (e) {}
      cv.className = 'set-qr';
      cv.setAttribute('aria-label', 'كود الموقع');
      row.append(cv);
      row.append(el('p', 'set-sub', 'امسح الكود بالموبايل يفتح أثر طيّب على طول.'));
    }
    return row;
  }

  function contactRow() {
    const row = el('div', 'set-row');
    row.append(el('p', 'set-lbl', 'تواصل معنا'));
    row.append(el('p', 'set-sub', 'لأي ملاحظة أو اقتراح على الموقع.'));
    const a = document.querySelector('a[href^="mailto"]') ||
      [...document.querySelectorAll('a[href*="wa.me"],a[href*="t.me"]')].find(x => /واتساب|تواصل|راسل/.test(x.textContent || ''));
    if (a) {
      const l = el('a', 'set-btn', 'راسلنا على واتساب');
      l.href = a.getAttribute('href');
      l.target = '_blank';
      l.rel = 'noopener noreferrer';
      row.append(l);
    } else {
      row.append(el('p', 'set-sub', 'الرابط مش ظاهر حاليًا.'));
    }
    return row;
  }

  function buildSheet() {
    sheet.textContent = '';
    sheet.append(el('div', 'set-grab'));
    const h = el('div', 'set-h');
    h.append(el('h3', null, 'الإعدادات'));
    const x = el('button', 'set-x', '✕');
    x.type = 'button';
    x.setAttribute('aria-label', 'إغلاق');
    x.addEventListener('click', close);
    h.append(x);
    sheet.append(h);
    sheet.append(themeRow());
    sheet.append(langRow());
    sheet.append(elderRow());
    sheet.append(shareRow());
    sheet.append(contactRow());
  }

  function open() { buildSheet(); back.classList.add('on'); sheet.classList.add('on'); }

  function mountGear() {
    const tools = document.querySelector('.platform-tools');
    if (!tools || tools.querySelector('.set-gear')) return;
    const b = el('button', 'platform-button set-gear', '⚙');
    b.type = 'button';
    b.setAttribute('aria-label', 'الإعدادات');
    b.title = 'الإعدادات';
    b.addEventListener('click', open);
    tools.append(b);
  }

  mountGear();
  setInterval(mountGear, 3000);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();
  .set-row{border-top:1px solid rgba(20,90,70,.12);padding:12px 0}
  .set-row:first-of-type{border-top:0}
  .set-lbl{font-size:.9rem;font-weight:700;color:#12281f;margin:0 0 4px}
  .set-sub{font-size:.76rem;color:#6b7a74;margin:0 0 8px;line-height:1.6}
  .set-opts{display:flex;flex-wrap:wrap;gap:8px}
  .set-opt{border:1px solid rgba(20,90,70,.22);background:#fff;color:#12281f;border-radius:999px;
    padding:8px 12px;font-size:.82rem;cursor:pointer}
  .set-opt.on{background:#0d6b52;color:#fff;border-color:#0d6b52}
  .set-btn{border:1px solid rgba(20,90,70,.22);background:#fff;color:#12281f;border-radius:12px;
    padding:10px 14px;font-size:.86rem;cursor:pointer;text-decoration:none;display:inline-block}
  .set-btn.on{background:#0d6b52;color:#fff;border-color:#0d6b52}
  .set-qr{width:168px;height:168px;border-radius:12px;background:#fff;border:1px solid rgba(20,90,70,.18);margin:10px 0 0}
  `;
  document.head.append(style);

  const back = el('div', 'set-back');
  const sheet = el('div', 'set-sheet');
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-label', 'الإعدادات');
  back.append(sheet);
  document.body.append(back);

  const close = () => { back.classList.remove('on'); sheet.classList.remove('on'); };
  back.addEventListener('click', e => { if (e.target === back) close(); });

  function themeRow() {
    const row = el('div', 'set-row');
    row.append(el('p', 'set-lbl', 'المظهر'));
    row.append(el('p', 'set-sub', 'اختَر شكل الموقع. الاختيار بيتحفظ على جهازك زي ما هو.'));
    const opts = el('div', 'set-opts');
    const cards = [...document.querySelectorAll('#px-theme .at-card')];
    cards.forEach(c => {
      const name = (c.textContent || '').replace('مختار دلوقتي ✓', '').trim();
      const b = el('button', 'set-opt' + (c.classList.contains('at-card-on') ? ' on' : ''), name);
      b.type = 'button';
      b.addEventListener('click', () => {
        c.click();
        setTimeout(() => {
          [...opts.children].forEach(x => x.classList.remove('on'));
          b.classList.add('on');
        }, 120);
      });
      opts.append(b);
    });
    row.append(opts);
    return row;
  }

  function elderRow() {
    const row = el('div', 'set-row');
    row.append(el('p', 'set-lbl', 'وضع كبار السن'));
    row.append(el('p', 'set-sub', 'بيكبّر الخط والأزرار. تقدر تقفله من هنا في أي وقت.'));
    const src = document.getElementById('at-elder-btn') || document.getElementById('at-elder-page-btn');
    const b = el('button', 'set-btn', 'تشغيل / إيقاف وضع كبار السن');
    b.type = 'button';
    if (src && src.classList.contains('on')) b.classList.add('on');
    b.addEventListener('click', () => {
      if (src) src.click();
      setTimeout(() => {
        const on = document.documentElement.hasAttribute('data-at-elder') || (src && src.classList.contains('on'));
        b.classList.toggle('on', !!on);
      }, 150);
    });
    row.append(b);
    return row;
  }

  function langRow() {
    const row = el('div', 'set-row');
    row.append(el('p', 'set-lbl', 'اللغة'));
    const cur = (document.documentElement.lang || 'ar').toLowerCase();
    const isAr = cur.indexOf('ar') === 0;
    row.append(el('p', 'set-sub', isAr ? 'الموقع دلوقتي بالعربي.' : 'The site is in English now.'));
    const opts = el('div', 'set-opts');
    const src = document.querySelector('.platform-language');
    const mk2 = (label, active) => {
      const b = el('button', 'set-opt' + (active ? ' on' : ''), label);
      b.type = 'button';
      b.addEventListener('click', () => { if (src && !active) src.click(); });
      return b;
    };
    opts.append(mk2('عربي', isAr), mk2('English', !isAr));
    row.append(opts);
    return row;
  }

  function shareRow() {
    const row = el('div', 'set-row');
    row.append(el('p', 'set-lbl', 'شارك الموقع'));
    row.append(el('p', 'set-sub', 'ابعت رابط أثر طيّب لأي حد.'));
    const opts = el('div', 'set-opts');
    const sec = document.getElementById('px-share');
    const srcs = sec ? [...sec.querySelectorAll('button')] : [];
    const wanted = ['شارك', 'انسخ الرابط'];
    wanted.forEach(label => {
      const src = srcs.find(x => (x.textContent || '').trim() === label);
      const b = el('button', 'set-btn', label);
      b.type = 'button';
      b.addEventListener('click', () => { if (src) src.click(); });
      opts.append(b);
    });
    row.append(opts);
    const srcCanvas = document.querySelector('#px-share canvas');
    if (srcCanvas) {
      const cv = document.createElement('canvas');
      cv.width = srcCanvas.width; cv.height = srcCanvas.height;
      try { cv.getContext('2d').drawImage(srcCanvas, 0, 0); } catch (e) {}
      cv.className = 'set-qr';
      cv.setAttribute('aria-label', 'كود الموقع');
      row.append(cv);
      row.append(el('p', 'set-sub', 'امسح الكود بالموبايل يفتح أثر طيّب على طول.'));
    }
    return row;
  }

  function contactRow() {
    const row = el('div', 'set-row');
    row.append(el('p', 'set-lbl', 'تواصل معنا'));
    row.append(el('p', 'set-sub', 'لأي ملاحظة أو اقتراح على الموقع.'));
    const a = document.querySelector('a[href^="mailto"]') ||
      [...document.querySelectorAll('a[href*="wa.me"],a[href*="t.me"]')].find(x => /واتساب|تواصل|راسل/.test(x.textContent || ''));
    if (a) {
      const l = el('a', 'set-btn', 'راسلنا على واتساب');
      l.href = a.getAttribute('href');
      l.target = '_blank';
      l.rel = 'noopener noreferrer';
      row.append(l);
    } else {
      row.append(el('p', 'set-sub', 'الرابط مش ظاهر حاليًا.'));
    }
    return row;
  }

  function buildSheet() {
    sheet.textContent = '';
    sheet.append(el('div', 'set-grab'));
    const h = el('div', 'set-h');
    h.append(el('h3', null, 'الإعدادات'));
    const x = el('button', 'set-x', '✕');
    x.type = 'button';
    x.setAttribute('aria-label', 'إغلاق');
    x.addEventListener('click', close);
    h.append(x);
    sheet.append(h);
    sheet.append(themeRow());
    sheet.append(langRow());
    sheet.append(elderRow());
    sheet.append(shareRow());
    sheet.append(contactRow());
  }

  function open() { buildSheet(); back.classList.add('on'); sheet.classList.add('on'); }

  function mountGear() {
    const tools = document.querySelector('.platform-tools');
    if (!tools || tools.querySelector('.set-gear')) return;
    const b = el('button', 'platform-button set-gear', '⚙');
    b.type = 'button';
    b.setAttribute('aria-label', 'الإعدادات');
    b.title = 'الإعدادات';
    b.addEventListener('click', open);
    tools.append(b);
  }

  mountGear();
  setInterval(mountGear, 3000);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();
