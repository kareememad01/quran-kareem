/* سلسلة القراءة — how many days in a row the reader was opened.
   Everything stays on the device: one small record in localStorage, no server, no account.
   A day counts only when the mushaf is actually opened, not when the site is visited. */
(() => {
  'use strict';
  const KEY = 'at.streak.v1';
  const AR = '٠١٢٣٤٥٦٧٨٩';
  const num = n => String(n).replace(/\d/g, d => AR[d]);
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };

  const dayKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const today = () => dayKey(new Date());
  const dayNo = k => { const p = String(k).split('-'); return Math.floor(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000); };

  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); return s && typeof s === 'object' ? s : {}; }
    catch (e) { return {}; }
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

  function markToday() {
    const t = today();
    const s = load();
    if (s.last === t) { paint(); return; }
    let cur = 1;
    if (s.last) { const gap = dayNo(t) - dayNo(s.last); if (gap === 1) cur = (parseInt(s.cur, 10) || 0) + 1; }
    s.last = t;
    s.cur = cur;
    s.best = Math.max(parseInt(s.best, 10) || 0, cur);
    s.total = (parseInt(s.total, 10) || 0) + 1;
    save(s);
    paint();
  }

  /* Arabic counts read wrong if the number is simply dropped next to a plural noun. */
  function days(n) {
    if (n === 1) return 'يوم واحد';
    if (n === 2) return 'يومان';
    if (n >= 3 && n <= 10) return num(n) + ' أيام';
    return num(n) + ' يومًا';
  }

  let card = null;
  function build() {
    const sec = el('section', 'streak-card');
    sec.id = 'at-streak';
    sec.setAttribute('aria-label', 'سلسلة القراءة');
    sec.append(el('span', 'streak-kicker', 'سلسلة القراءة'));
    sec.append(el('span', 'streak-num', ''));
    sec.append(el('span', 'streak-unit', ''));
    sec.append(el('p', 'streak-note', ''));
    sec.append(el('p', 'streak-best', ''));
    return sec;
  }

  const set = (e, v) => { if (e && e.textContent !== v) e.textContent = v; };

  function paint() {
    if (!card || !card.isConnected) return;
    const s = load();
    const t = today();
    const cur = s.last === t ? (parseInt(s.cur, 10) || 1) : 0;
    const best = Math.max(parseInt(s.best, 10) || 0, cur);
    const numEl = card.querySelector('.streak-num');
    const unitEl = card.querySelector('.streak-unit');
    const noteEl = card.querySelector('.streak-note');
    const bestEl = card.querySelector('.streak-best');
    if (cur > 0) {
      set(numEl, num(cur));
      set(unitEl, days(cur));
      set(noteEl, 'سجّلنا قراءتك اليوم. عُد غدًا لتكمل السلسلة.');
    } else if (s.last) {
      const gap = dayNo(t) - dayNo(s.last);
      set(numEl, '٠');
      set(unitEl, 'لم تُسجَّل قراءة اليوم');
      set(noteEl, gap === 1 ? 'افتح المصحف اليوم لتكمل السلسلة.' : 'ابدأ سلسلة جديدة اليوم بفتح المصحف.');
    } else {
      set(numEl, '٠');
      set(unitEl, 'لم تبدأ السلسلة بعد');
      set(noteEl, 'افتح المصحف اليوم لتسجيل أول يوم.');
    }
    set(bestEl, best > 0 ? 'أطول سلسلة: ' + days(best) : '');
    bestEl.style.display = best > 0 ? '' : 'none';
  }

  function mount() {
    const home = document.documentElement.getAttribute('data-at-home') === '1';
    if (!home) { if (card && card.isConnected) card.remove(); return; }
    if (card && card.isConnected) { paint(); return; }
    card = build();
    const anchor = document.querySelector('.platform-shell .memorial-strip')
      || document.querySelector('.platform-shell .platform-hero')
      || document.querySelector('.platform-shell .daily-card');
    if (anchor && anchor.parentNode) { anchor.parentNode.insertBefore(card, anchor); }
    else {
      const main = document.querySelector('main.site-card');
      if (main && main.parentNode) main.parentNode.insertBefore(card, main);
    }
    paint();
  }

  const style = document.createElement('style');
  style.textContent = `
  .streak-card{display:none}
  html[data-at-home="1"] .streak-card{display:flex!important;flex-wrap:wrap;align-items:baseline;gap:6px 10px;
    max-width:640px;margin:6px auto 10px;padding:12px 16px;border-radius:16px;
    border:1px solid rgba(20,90,70,.14);background:rgba(13,107,82,.06);text-align:right;direction:rtl}
  .streak-kicker{font-size:.8rem;font-weight:700;color:#0d6b52;letter-spacing:.2px}
  .streak-num{font-size:1.5rem;font-weight:800;color:#0d6b52;line-height:1.2}
  .streak-unit{font-size:.86rem;color:#12281f}
  .streak-note{margin:0;flex:1 1 100%;font-size:.8rem;line-height:1.7;color:#4a5c55}
  .streak-best{margin:0;flex:1 1 100%;font-size:.76rem;color:#6b7a74}
  [data-theme="dark"] .streak-card,html[data-theme="dark"] .streak-card{background:rgba(120,200,170,.10);border-color:rgba(120,200,170,.22)}
  [data-theme="dark"] .streak-kicker,html[data-theme="dark"] .streak-kicker,
  [data-theme="dark"] .streak-num,html[data-theme="dark"] .streak-num{color:#8fd9bd}
  [data-theme="dark"] .streak-unit,html[data-theme="dark"] .streak-unit{color:#e8f3ee}
  [data-theme="dark"] .streak-note,html[data-theme="dark"] .streak-note{color:#b9cbc3}
  [data-theme="dark"] .streak-best,html[data-theme="dark"] .streak-best{color:#9fb3aa}
  `;
  (document.head || document.documentElement).append(style);

  /* The reader is a state of the home page, so watch that flag instead of a route.
     No body-wide observer: paint() writes text, and a body observer would feed itself. */
  let raf = 0;
  const soon = () => { if (raf) return; raf = setTimeout(() => { raf = 0; if (document.documentElement.dataset.atReader === '1') markToday(); mount(); }, 120); };
  new MutationObserver(soon).observe(document.documentElement, { attributes: true, attributeFilter: ['data-at-reader', 'data-at-home'] });
  addEventListener('hashchange', soon);
  addEventListener('popstate', soon);
  document.addEventListener('click', soon, true);
  if (document.documentElement.dataset.atReader === '1') markToday();
  const tick = setInterval(() => {
    if (document.querySelector('.platform-shell')) { mount(); clearInterval(tick); }
  }, 300);
  setTimeout(() => clearInterval(tick), 20000);
  addEventListener('DOMContentLoaded', mount);
  mount();
})();
