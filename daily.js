/* آية اليوم وحكمة اليوم — card at the top of the home page.
   The verse and the wisdom are picked at random on each load, never repeating the previous
   one, from the local data only: nothing is fetched at runtime and it works offline. */
(() => {
  'use strict';
  const D = window.AT_DAILY;
  if (!D || !D.v || !D.v.length) return;
  const AR = '٠١٢٣٤٥٦٧٨٩';
  const num = n => String(n).replace(/\d/g, d => AR[d]);
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };

  const dayNumber = () => {
    const d = new Date();
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  };

  /* A fresh pick on every load, never the one shown last time (remembered on this device). */
  function pick(key, len) {
    let last = -1;
    try { last = parseInt(localStorage.getItem(key), 10); } catch (e) { last = -1; }
    let i = Math.floor(Math.random() * len);
    if (len > 1 && i === last) i = (i + 1 + Math.floor(Math.random() * (len - 1))) % len;
    try { localStorage.setItem(key, String(i)); } catch (e) {}
    return i;
  }

  function build() {
    const n = dayNumber();
    const v = D.v[pick('athar-daily-verse', D.v.length)];
    const h = D.h[pick('athar-daily-wisdom', D.h.length)];
    const sec = el('section', 'daily-card');
    sec.id = 'daily-card';
    sec.setAttribute('aria-label', 'آية اليوم وحكمة اليوم');

    const head = el('div', 'daily-head');
    head.append(el('span', 'daily-kicker', 'آية اليوم'));
    const sur = (D.names && D.names[v.s - 1]) || '';
    head.append(el('span', 'daily-ref', sur + ' · ' + num(v.a)));
    sec.append(head);

    const vt = el('p', 'daily-verse', v.t);
    vt.setAttribute('dir', 'rtl');
    sec.append(vt);

    const sep = el('div', 'daily-sep');
    sep.setAttribute('aria-hidden', 'true');
    sec.append(sep);

    const hh = el('div', 'daily-head');
    hh.append(el('span', 'daily-kicker', 'حكمة اليوم'));
    hh.append(el('span', 'daily-ref', h.b + ' · ' + num(String(h.n).replace(/[a-z]+$/i, ''))));
    sec.append(hh);
    sec.append(el('p', 'daily-wisdom', '«' + h.t + '»'));

    sec.append(el('p', 'daily-note', 'الآية من نص المصحف في الموقع، والحكمة حديث من صحيح البخاري ومسلم برقمه في سنّة.'));
    return sec;
  }

  let card = null;
  function mount() {
    const home = document.documentElement.getAttribute('data-at-home') === '1';
    if (!home) { if (card && card.isConnected) card.remove(); return; }
    if (card && card.isConnected) return;
    card = build();
    const anchor = document.querySelector('.platform-shell .memorial-strip') || document.querySelector('.platform-shell .platform-hero');
    if (anchor && anchor.parentNode) { anchor.parentNode.insertBefore(card, anchor); return; }
    const main = document.querySelector('main.site-card');
    if (main && main.parentNode) main.parentNode.insertBefore(card, main);
    else document.body.insertBefore(card, document.body.firstChild);
  }

  const style = document.createElement('style');
  style.textContent = `
  .daily-card{display:none}
  html[data-at-home="1"] .daily-card{display:block!important;max-width:640px;margin:14px auto 6px;padding:16px 16px 12px;
    border-radius:18px;border:1px solid rgba(20,90,70,.16);background:#fffdf6;
    box-shadow:0 1px 2px rgba(0,0,0,.04);text-align:right;direction:rtl}
  .daily-head{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:0 0 6px}
  .daily-kicker{font-size:.82rem;font-weight:700;color:#0d6b52;letter-spacing:.2px}
  .daily-ref{font-size:.74rem;color:#6b7a74}
  .daily-verse{margin:0 0 4px;font-size:1.32rem;line-height:2.05;color:#12281f;font-family:"Amiri Quran","Amiri",serif}
  .daily-wisdom{margin:0;font-size:1.02rem;line-height:1.95;color:#1d332b}
  .daily-sep{height:1px;margin:12px 0;background:linear-gradient(90deg,transparent,rgba(20,90,70,.22),transparent)}
  .daily-note{margin:10px 0 0;font-size:.68rem;color:#7d8a84;line-height:1.7}
  html[data-at-reader="1"] .daily-card{display:none!important}
  `;
  document.head.append(style);

  mount();
  let last = document.documentElement.getAttribute('data-at-home');
  new MutationObserver(() => {
    const now = document.documentElement.getAttribute('data-at-home');
    if (now !== last) { last = now; mount(); }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-at-home'] });
  window.addEventListener('hashchange', () => setTimeout(mount, 60));
  setInterval(mount, 4000);
})();
