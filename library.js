/* Athar Tayeb v40: stories library, children's video stories, live Quran radio, five themes, elderly mode,
   share-the-site and "continue where you stopped". Adds behaviour only: the Quran bundle, the existing sections
   and personal data in localStorage are not modified here. Personal choices (theme, elderly mode, last position)
   stay in this browser only. */
(()=>{
'use strict';
const isEn=()=>document.documentElement.lang==='en';
const L=(a,e)=>isEn()?e:a;
const mk=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt!=null)x.textContent=txt;return x};
const AR='٠١٢٣٤٥٦٧٨٩';
const num=n=>String(n).replace(/\d/g,d=>AR[d]);
const dig=s=>Number(String(s).replace(/[٠-٩]/g,d=>AR.indexOf(d)).replace(/\D/g,''))||0;
const norm=s=>String(s||'').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^\p{L}\p{N} ]/gu,' ').replace(/\s+/g,' ').trim().toLowerCase();
const LIB=window.AT_LIB||{stories:[],kids:[],radios:[]};
const K_THEME='athar.theme.v1',K_ELDER='athar.elder.v1',K_RESUME='athar.resume.v1',K_TAF='athar.tafsir.v1';
const get=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}};
const set=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const root=document.documentElement;

/* ---------- themes ---------- */
const THEMES=[
 {id:'default',ar:'نهاري (الأساسي)',en:'Light (default)'},
 {id:'calm',ar:'هادئ',en:'Calm'},
 {id:'warm',ar:'دافئ',en:'Warm'},
 {id:'green',ar:'أخضر',en:'Green'},
 {id:'readable',ar:'مريح للقراءة',en:'Easy reading'},
 {id:'contrast',ar:'تباين عالٍ',en:'High contrast'},
 {id:'night',ar:'ليلي',en:'Night'}
];
const THEME_CSS=`
html[data-at-theme=calm]:not([data-theme=dark]){--platform-bg:#f6f0e6;--platform-panel:#fffdf8;--platform-soft:#f2ebdd;--platform-green:#2f5d4c;--platform-tint:#e6eee7;--site-page:#fffdf8;--site-ink:#2a2620;--site-ink-2:#544d3e;--site-hairline:#d9cdb6;--site-teal:#2f5d4c;--mushaf-paper:#fffdf6;--mushaf-rule:#ddcfb2;--mushaf-muted:#6b5f47}
html[data-at-theme=readable]:not([data-theme=dark]){--platform-bg:#fbfbf9;--platform-panel:#fff;--platform-soft:#f3f5f3;--platform-green:#1f5c48;--platform-tint:#e8f0ec;--site-page:#fff;--site-ink:#1b1f1d;--site-ink-2:#46514c;--site-hairline:#d5dcd8;--site-teal:#1f5c48;--mushaf-paper:#fff;--mushaf-rule:#cfd8d3;--mushaf-muted:#55605c}
html[data-at-theme=readable] .qr-quran{line-height:2.85}
html[data-at-theme=readable] body{line-height:2.15}
html[data-at-theme=contrast]:not([data-theme=dark]){--platform-bg:#fff;--platform-panel:#fff;--platform-soft:#f2f2f2;--platform-green:#00432f;--platform-tint:#e6f0ea;--site-page:#fff;--site-ink:#000;--site-ink-2:#1a1a1a;--site-hairline:#000;--site-teal:#00432f;--mushaf-paper:#fff;--mushaf-rule:#000;--mushaf-muted:#1a1a1a}
html[data-at-theme=contrast] .site-caption,html[data-at-theme=contrast] .platform-nav-label small{color:#1a1a1a;opacity:1}
html[data-at-theme=contrast] .at-card,html[data-at-theme=contrast] .qr-verse{border-color:#000}
html[data-at-theme=night]{--platform-bg:#101c19;--platform-panel:#172923;--platform-soft:#1e342c;--platform-green:#b1dbcb;--platform-tint:#294a3d;--site-page:#172923;--site-ink:#f3f0e9;--site-ink-2:#cfded6;--site-hairline:#355044;--site-teal:#acd6c5;--mushaf-paper:#192921;--mushaf-rule:#4b5a45;--mushaf-muted:#c3cfb4;color-scheme:dark}
html[data-at-theme=night] .site-caption,html[data-at-theme=night] .platform-nav-label small{color:#cfded6;opacity:1}
html[data-at-theme=warm]:not([data-theme=dark]){--platform-bg:#fbf3e6;--platform-panel:#fffdf7;--platform-soft:#f6ecd9;--platform-green:#6b4a1f;--platform-tint:#f3e6cd;--site-page:#fffdf7;--site-ink:#2b2419;--site-ink-2:#574b38;--site-hairline:#e3d3b6;--site-teal:#6b4a1f;--mushaf-paper:#fffaf0;--mushaf-rule:#ddc9a5;--mushaf-muted:#6b5b41}
html[data-at-theme=green]:not([data-theme=dark]){--platform-bg:#eef4ee;--platform-panel:#fff;--platform-soft:#e6efe7;--platform-green:#1f5138;--platform-tint:#dcebe0;--site-page:#fff;--site-ink:#1d2a22;--site-ink-2:#41544a;--site-hairline:#cfe0d3;--site-teal:#1f5138;--mushaf-paper:#fbfdf9;--mushaf-rule:#cfdccf;--mushaf-muted:#4f6156}
html[data-at-elder=1] body{font-size:17.5px;line-height:2.35}
html[data-at-elder=1] .site-caption{font-size:14px;line-height:1.9}
html[data-at-elder=1] .qr-quran{font-size:calc(var(--qr-size,30px) * 1.22)}
html[data-at-elder=1] .qr-verses{line-height:3.2}
html[data-at-elder=1] button,html[data-at-elder=1] .file-button,html[data-at-elder=1] select,html[data-at-elder=1] input{min-height:48px;font-size:15px}
html[data-at-elder=1] .platform-nav-label{font-size:16px}
html[data-at-elder=1] .platform-nav-label small{font-size:12px;opacity:1}
html[data-at-elder=1] .qr-nav a{min-height:96px}
html[data-at-elder=1] .at-card-title{font-size:1.15em}
html[data-at-elder=1] .at-bar{flex-wrap:wrap}
.at-bar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:0 0 18px}
.at-bar button,.at-bar select{min-height:42px;padding:8px 14px;border-radius:12px;border:1px solid color-mix(in srgb,currentColor 35%,transparent);background:var(--platform-panel);color:inherit;font:inherit;font-size:13px;cursor:pointer}
.at-bar button[aria-pressed=true]{background:var(--platform-green);color:var(--platform-panel);border-color:var(--platform-green)}
.at-bar label{display:flex;gap:8px;align-items:center;font-size:13px}
.at-lib{margin:22px 0}
.at-tools{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:10px 0 16px}
.at-tools input[type=search]{flex:1 1 220px;min-height:44px;padding:8px 14px;border-radius:12px;border:1px solid color-mix(in srgb,currentColor 30%,transparent);background:var(--platform-panel);color:inherit;font:inherit}
.at-tools select{min-height:44px;padding:8px 12px;border-radius:12px;border:1px solid color-mix(in srgb,currentColor 30%,transparent);background:var(--platform-panel);color:inherit;font:inherit;max-width:100%}
.at-chips{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}
.at-chip{min-height:40px;padding:6px 14px;border-radius:999px;border:1px solid color-mix(in srgb,currentColor 30%,transparent);background:transparent;color:inherit;font:inherit;font-size:13px;cursor:pointer}
.at-chip[aria-pressed=true]{background:var(--platform-green);color:var(--platform-panel);border-color:var(--platform-green)}
.at-list{display:grid;gap:12px}
.at-card{padding:16px;border:1px solid color-mix(in srgb,currentColor 22%,transparent);border-radius:16px;background:var(--platform-panel)}
.at-card-title{margin:0 0 6px;font-size:1.02em}
.at-card p{margin:0 0 10px}
.at-meta{font-size:11px;opacity:.85}
.at-story-head{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:0 0 12px}
.at-ayah{font-family:Amiri,'Traditional Arabic',serif;font-size:1.55rem;line-height:2.4;direction:rtl;text-align:right;margin:0 0 4px}
.at-ayah-num{color:var(--platform-gold,#b08a2e);font-size:.75em;margin-inline-start:6px;white-space:nowrap}
.at-taf{font-size:.95em;line-height:2;color:var(--site-ink-2);border-inline-start:3px solid var(--platform-tint);padding-inline-start:10px;margin:0 0 18px}
html[data-at-elder=1] .at-ayah{font-size:1.95rem;line-height:2.6}
html[data-at-elder=1] .at-taf{font-size:1.08em;line-height:2.2}
.at-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px}
.at-vid{display:block;width:100%;text-align:start;padding:0;border:1px solid color-mix(in srgb,currentColor 22%,transparent);border-radius:16px;overflow:hidden;background:var(--platform-panel);color:inherit;font:inherit;cursor:pointer}
.at-vid img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;background:#0001}
.at-vid-body{padding:10px 12px 12px}
.at-vid-body b{display:block;font-size:.92em;line-height:1.6;font-weight:600}
.at-vid-body small{display:block;margin-top:6px;font-size:11px;opacity:.85}
.at-player{position:relative;width:100%;aspect-ratio:16/9;background:#000;border-radius:16px;overflow:hidden;margin:0 0 12px}
.at-player iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.at-station{display:flex;gap:12px;align-items:center;justify-content:space-between;padding:12px 16px;border:1px solid color-mix(in srgb,currentColor 22%,transparent);border-radius:14px;background:var(--platform-panel);margin:0 0 10px;flex-wrap:wrap}
.at-station b{font-weight:600;font-size:.98em}
.at-station.on{border-color:var(--platform-green);box-shadow:0 0 0 2px var(--platform-tint) inset}
.at-stop-btn{display:inline-flex;align-items:center;gap:4px;margin-inline-start:8px;padding:2px 10px;min-height:32px;border-radius:10px;border:1px solid color-mix(in srgb,currentColor 28%,transparent);background:transparent;color:inherit;font:inherit;font-size:12px;cursor:pointer;opacity:.85}
.at-stop-btn:hover,.at-stop-btn:focus-visible{opacity:1;border-color:var(--platform-gold)}
.at-stop-btn.is-on,.at-stop-btn.is-marked{background:var(--platform-gold);border-color:var(--platform-gold);color:#1c2b24;font-weight:600;opacity:1}
.at-resume{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:12px 16px;margin:0 0 14px;border-radius:14px;background:var(--platform-tint);border:1px solid color-mix(in srgb,var(--platform-green) 30%,transparent)}
.at-resume b{font-size:.98em}
.at-flash{outline:3px solid var(--platform-gold,#b08a2e);outline-offset:4px;border-radius:12px;transition:outline-color .4s}
.at-empty{padding:14px 0;opacity:.85}
/* home is the card grid only: no Quran text sits on it */
html[data-at-home="1"] .qr-enter,html[data-at-home="1"] .qr-sources,html[data-at-home="1"] .reading-pager,html[data-at-home="1"] .qr-audio{display:none!important}
`;
const style=mk('style');style.textContent=THEME_CSS;document.head.append(style);

function applyTheme(id){
 const ok=THEMES.some(t=>t.id===id)?id:'default';
 if(ok==='default')delete root.dataset.atTheme;else root.dataset.atTheme=ok;
 const sel=document.getElementById('at-theme');
 if(sel&&sel.value!==ok)sel.value=ok;
}
/* The appearance list mixes the two bases with the light palettes. Picking a
   mood has to change the page: night is the dark base, every other palette is a
   light one. The header button is reused so its label and the stored base stay
   in step. */
function setBaseForMood(id){
 const want=id==='night'?'dark':'light';
 if(root.dataset.theme===want)return;
 const btn=document.querySelector('.platform-theme');
 if(btn)btn.click();
 else{root.dataset.theme=want;try{localStorage.setItem('quran.ui.theme',want)}catch(e){}}
}
function applyElder(on){
 if(on)root.dataset.atElder='1';else delete root.dataset.atElder;
 const b=document.getElementById('at-elder-btn');if(b)b.setAttribute('aria-pressed',on?'true':'false');
}
applyTheme(get(K_THEME,'default'));
if(get(K_THEME,'default')==='night'&&root.dataset.theme!=='dark')setBaseForMood('night');
applyElder(get(K_ELDER,'0')==='1');
/* the header light/dark button must always produce a visible change, even when
   a dark palette is the stored mood */
document.addEventListener('click',ev=>{
 const b=ev.target&&ev.target.closest?ev.target.closest('.platform-theme'):null;
 if(!b)return;
 setTimeout(()=>{if(root.dataset.theme!=='dark'&&root.dataset.atTheme==='night'){applyTheme('default');set(K_THEME,'default');try{syncCards()}catch(e){}}},60);
},true);

/* ---------- one search box for the whole site ---------- */
let atVerseIndex=null,atSearchIndex=null;
function atBuildVerses(){
 if(atVerseIndex)return atVerseIndex;
 atVerseIndex=[];
 const d=window.AT_READER_DATA;
 if(d&&d.surahs)for(let si=0;si<d.surahs.length;si++){const vs=d.surahs[si].verses||[];for(let vi=0;vi<vs.length;vi++)atVerseIndex.push({n:norm(vs[vi]),s:si+1,a:vi+1,x:vs[vi]})}
 return atVerseIndex;
}
function atBuildIndex(){
 if(atSearchIndex)return atSearchIndex;
 const out=[];
 document.querySelectorAll('#platform-navigation a,.qr-nav a').forEach(a=>{
  if(/^at-card-/.test(a.id||''))return;
  const t=(a.textContent||'').trim().replace(/\s+/g,' ');
  if(t)out.push({t,k:'section',el:a,sub:L('قسم في الموقع','A section of the site')});
 });
 const d=window.AT_READER_DATA;
 if(d&&d.surahs)for(let i=0;i<d.surahs.length;i++)out.push({t:d.surahs[i].name,k:'surah',s:i+1,sub:L('سورة','Surah')});
 for(const st of (LIB.stories||[]))out.push({t:st.ar,k:'story',id:st.id,sub:L('قصة','Story')});
 for(const r of (LIB.radios||[]))out.push({t:(r.ar||r.name||r.title||''),k:'radio',sub:L('إذاعة','Radio')});
 atSearchIndex=out;
 return out;
}
function atGoMushaf(s,a){
 const link=[...document.querySelectorAll('#platform-navigation a')].find(x=>/المصحف|Mushaf/.test(x.textContent));
 if(link)link.click();else location.hash='#/mushaf';
 let n=0;const t=setInterval(()=>{n++;if(document.querySelectorAll('.qr-directory .qr-surah').length){clearInterval(t);try{jumpTo(s,a)}catch(e){}}else if(n>20)clearInterval(t)},300);
}
function atOpen(r){
 if(r.k==='section'){try{r.el.click()}catch(e){}return}
 if(r.k==='surah'){atGoMushaf(r.s,1);return}
 if(r.k==='verse'){atGoMushaf(r.s,r.a);return}
 if(r.k==='story'){location.hash='#/stories/'+r.id;return}
 if(r.k==='radio'){location.hash='#/radio';return}
}
function atEnsureReader(){
 if(window.AT_READER_DATA)return Promise.resolve(true);
 if(!window.__atReaderLoading){
  window.__atReaderLoading=new Promise(res=>{
   const sc=document.createElement('script');sc.src='./reader-data.js?v=32';
   sc.onload=()=>{const p=window.AT_READER_READY||Promise.resolve();p.then(()=>res(!!window.AT_READER_DATA),()=>res(false))};
   sc.onerror=()=>res(false);
   document.head.append(sc);
  });
 }
 return window.__atReaderLoading;
}
function globalSearch(){
 const main=document.querySelector('main.site-card');if(!main||document.getElementById('at-search'))return;
 const wrap=mk('div','at-search');wrap.id='at-search';
 const inp=mk('input');inp.type='search';inp.id='at-search-input';
 inp.placeholder=L('ابحث في الموقع: سورة، آية، قصة، فيديو، إذاعة…','Search the site: surah, verse, story, video, radio…');
 inp.setAttribute('aria-label',L('بحث في الموقع كله','Search the whole site'));
 const out=mk('div','at-search-results');out.id='at-search-results';out.hidden=true;
 wrap.append(inp,out);
 const grid=document.querySelector('.qr-nav');
 if(grid&&grid.parentNode)grid.parentNode.insertBefore(wrap,grid);else main.prepend(wrap);
 let timer=null;
 const run=()=>{
  const q=norm((inp.value||'').trim());
  out.textContent='';
  if(q.length<2){out.hidden=true;return}
  const res=[];
  const vs=atBuildVerses();
  let vc=0;
  for(let i=0;i<vs.length;i++){if(vs[i].n.indexOf(q)>=0){res.push({t:surahName(vs[i].s)+' · '+num(vs[i].a),k:'verse',s:vs[i].s,a:vs[i].a,sub:L('آية','Verse'),snip:(vs[i].x||'').replace(/\s+/g,' ').trim().slice(0,90)});if(++vc>=6)break}}
  for(const it of atBuildIndex()){if(res.length>=16)break;if(norm(it.t).indexOf(q)>=0)res.push(it)}
  if(!res.length){const p=mk('p','at-empty',L('مفيش نتيجة مطابقة. جرّب كلمة تانية.','Nothing matches. Try another word.'));out.append(p);out.hidden=false;return}
  for(const r of res){
   const b=mk('button','at-search-hit');b.type='button';
   const t=mk('span','at-hit-title',r.t);
   const sm=mk('small',null,(r.sub||''));
   b.append(t,sm);
   if(r.snip)b.append(mk('span','at-hit-snip',r.snip+'…'));
   b.addEventListener('click',()=>{out.hidden=true;inp.value='';atOpen(r)});
   out.append(b);
  }
  out.hidden=false;
 };
 inp.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(run,120)});
 inp.addEventListener('input',()=>{if((inp.value||'').trim().length>1)atEnsureReader().then(ok=>{if(ok){atVerseIndex=null;atSearchIndex=null;run()}})});
 inp.addEventListener('keydown',e=>{if(e.key==='Escape'){out.hidden=true;inp.blur()}});
}
/* ---------- theme, elderly mode, share: cards in the section grid ---------- */
function topBar(){
 const nav=document.getElementById('platform-navigation');
 if(!nav||document.getElementById('at-bar'))return;
 const bar=mk('div','at-bar at-bar-hidden');bar.id='at-bar';
 const lab=mk('label',null,L('المظهر','Theme'));
 const sel=mk('select');sel.id='at-theme';sel.setAttribute('aria-label',L('اختيار المظهر','Choose theme'));
 for(const t of THEMES){const o=mk('option',null,L(t.ar,t.en));o.value=t.id;sel.append(o)}
 sel.value=THEMES.some(t=>t.id===get(K_THEME,'default'))?get(K_THEME,'default'):'default';
 sel.addEventListener('change',()=>{applyTheme(sel.value);set(K_THEME,sel.value);syncCards()});
 lab.append(sel);
 const elder=mk('button',null,L('وضع كبار السن','Elderly mode'));elder.id='at-elder-btn';elder.type='button';
 elder.setAttribute('aria-pressed',get(K_ELDER,'0')==='1'?'true':'false');
 elder.addEventListener('click',()=>{const on=root.dataset.atElder!=='1';applyElder(on);set(K_ELDER,on?'1':'0');syncCards()});
 const share=mk('button',null,L('شارك الموقع','Share the site'));share.type='button';
 share.addEventListener('click',()=>shareSite(share));
 bar.append(lab,elder,share);
 nav.after(bar);
 buildCards();
}
function buildCards(){
 /* the theme / elderly / share cards are real page links now, added with the other sections in mount() */
 syncCards();
}
function syncCards(){
 const th=document.getElementById('at-card-theme'),el=document.getElementById('at-card-elder'),sh=document.getElementById('at-card-share');
 if(th){const cur=get(K_THEME,'default');const t=THEMES.find(x=>x.id===cur);th.querySelector('small').textContent=t?L(t.ar,t.en):''}
 if(el){const on=root.dataset.atElder==='1';el.querySelector('small').textContent=on?L('مفعّل ✓','On ✓'):L('متوقف','Off');el.setAttribute('aria-pressed',on?'true':'false');el.classList.toggle('at-card-on',on)}
 if(sh){sh.querySelector('small').textContent=L('رابط الموقع','The site link')}
 const nt=document.getElementById('nav-theme'),ne=document.getElementById('nav-elder'),ns=document.getElementById('nav-share');
 if(nt){const cur=get(K_THEME,'default');const t=THEMES.find(x=>x.id===cur);const sm=nt.querySelector('small');if(sm)sm.textContent=t?L(t.ar,t.en):L('شكل الموقع والألوان','The look and colours')}
 if(ne){const on=root.dataset.atElder==='1';const sm=ne.querySelector('small');if(sm)sm.textContent=on?L('مفعّل ✓','On ✓'):L('خط وأزرار أكبر','Bigger text and buttons')}
 if(ns){const sm=ns.querySelector('small');if(sm)sm.textContent=L('رابط الموقع','The site link')}
}
function openThemeSheet(){
 let sheet=document.getElementById('at-theme-sheet');
 const sel=document.getElementById('at-theme');
 if(!sheet){
  sheet=mk('div','at-sheet');sheet.id='at-theme-sheet';
  const card=mk('div','at-sheet-card');
  const head=mk('div','at-sheet-head');
  head.append(mk('b','at-sheet-title',L('اختَر المظهر','Choose the theme')));
  const close=mk('button','file-button',L('إغلاق','Close'));close.type='button';
  close.addEventListener('click',()=>{sheet.hidden=true});
  head.append(close);
  const list=mk('div','at-sheet-list');list.id='at-theme-list';
  card.append(head,list);sheet.append(card);
  sheet.addEventListener('click',e=>{if(e.target===sheet)sheet.hidden=true});
  document.body.append(sheet);
 }
 const list=sheet.querySelector('#at-theme-list');list.textContent='';
 const cur=get(K_THEME,'default');
 for(const t of THEMES){
  const b=mk('button','at-sheet-opt',L(t.ar,t.en));b.type='button';
  if(t.id===cur)b.classList.add('on');
  b.addEventListener('click',()=>{
   if(sel){sel.value=t.id;sel.dispatchEvent(new Event('change'))}
   setBaseForMood(t.id);applyTheme(t.id);set(K_THEME,t.id);syncCards();sheet.hidden=true;
  });
  list.append(b);
 }
 sheet.hidden=false;
}
function siteUrl(){return location.origin+location.pathname}
function shareSite(btn){
 const url=siteUrl();
 const data={title:L('أثر طيّب | قرآن وذكر','Athar Tayeb | Quran'),text:L('موقع أثر طيّب: المصحف كاملًا مع التلاوة والاستماع والقصص','Athar Tayeb: the full Quran with recitation, listening and stories'),url};
 if(navigator.share){navigator.share(data).catch(()=>copy(url,btn));return}
 copy(url,btn);
}
function copy(url,btn){
 const done=()=>{if(btn){const t=btn.textContent;btn.textContent=L('تم نسخ الرابط ✓','Link copied ✓');setTimeout(()=>{btn.textContent=t},2200)}};
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(done,()=>fallback())}
 else fallback();
 function fallback(){
  const ta=mk('textarea');ta.value=url;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0';
  document.body.append(ta);ta.select();
  let ok=false;try{ok=document.execCommand('copy')}catch(e){}
  ta.remove();
  if(ok)done();else window.prompt(L('انسخ رابط الموقع:','Copy the site link:'),url);
 }
}

/* ---------- routing ---------- */
const ROUTES=[['#/stories','px-stories','stories'],['#/radio','px-radio','radio'],['#/prophets','px-prophets','prophets'],['#/zakat','px-zakat','zakat'],['#/names','px-names','names'],['#/series','px-series','series'],['#/theme','px-theme','theme'],['#/elder','px-elder','elder'],['#/share','px-share','share'],['#/pages','px-pages','pages'],['#/videos','px-videos','videos'],['#/watch','px-watch','watch']];
/* the reader is a state of the home page: the app only renders the Quran at #/, so opening it keeps that address */
function isReader(){return document.documentElement.dataset.atReader==='1'}
function openReader(){
 document.documentElement.dataset.atReader='1';
 if((location.hash||'#/')!=='#/')location.hash='#/';
 try{route()}catch(e){}
 let n=0;const t=setInterval(()=>{n++;try{route()}catch(e){}if(n>=10)clearInterval(t)},160);
}
function closeReader(){
 document.documentElement.dataset.atReader='0';
 try{route()}catch(e){}
}
addEventListener('popstate',()=>{if((location.hash||'#/')!=='#/')document.documentElement.dataset.atReader='0';try{route()}catch(e){}});
window.AT_OPEN_READER=openReader;window.AT_CLOSE_READER=closeReader;
document.addEventListener('click',ev=>{
 const a=ev.target&&ev.target.closest?ev.target.closest('#platform-navigation a'):null;
 if(!a)return;
 const l=a.querySelector('.platform-nav-label');
 if(!l||String(l.firstChild&&l.firstChild.textContent||'').trim()!=='المصحف')return;
 ev.preventDefault();
 ev.stopPropagation();
 openReader();
},true);
function route(){
 const nav=document.getElementById('platform-navigation'),main=document.querySelector('main.site-card');
 if(!nav||!main||!document.getElementById('site-contact'))return;
 topBar();resumeCard();
 const hash=location.hash||'#/',home=(hash==='#/'||hash==='');
 if(!home)document.documentElement.dataset.atReader='0';
 const reader=home&&document.documentElement.dataset.atReader==='1',onPage=!home||reader;
 const active=ROUTES.find(r=>hash===r[0]||((r[0]==='#/pages'||r[0]==='#/stories'||r[0]==='#/prophets'||r[0]==='#/videos'||r[0]==='#/watch')&&hash.indexOf(r[0]+'/')===0));
 for(const [h,id,page] of ROUTES){
  const sec=document.getElementById(id);
  if(sec)sec.dataset.sectionHidden=String(!active||active[1]!==id);
  const a=document.querySelector('a[href="'+h+'"]');
  if(a)a.setAttribute('aria-current',active&&active[1]===id?'page':'false');
 }
 /* the home page is a card grid only: the Quran opens from its own card, and only when he chooses it */
 const mcard=[...document.querySelectorAll('#platform-navigation a')].find(a=>{const l=a.querySelector('.platform-nav-label');return l&&String(l.firstChild&&l.firstChild.textContent||'').trim()==='المصحف'});
 if(mcard){if(mcard.getAttribute('href')!=='#/')mcard.setAttribute('href','#/');mcard.setAttribute('aria-current',reader?'page':'false')}
 /* atHome is the home grid only; the app pages are not "home" */
 document.documentElement.dataset.atHome=(home&&!reader)?'1':'0';
 document.documentElement.dataset.atReader=reader?'1':'0';
 /* every card opens its own page: on a page the home grid and the site search step aside */
 if(nav.dataset.sectionHidden!==String(onPage))nav.dataset.sectionHidden=String(onPage);
 const hard=(sel,on)=>{const e=document.querySelector(sel);if(e)e.style.display=on?'none':''};
 /* the site search box is built only for its own page: it used to be dead there
    because globalSearch() was never called, and it must never appear on home */
 if(hash==='#/search'||hash==='#/'){try{globalSearch()}catch(e){}}
 hide('.at-search',hash!=='#/search'&&hash!=='#/');
 hard('.qr-site-search',true);hard('.qr-sources',!reader);hard('.platform-hero',onPage);
 /* the app's own pages (prayer, knowledge, library) render inside .qr-enter; the home grid and the custom sections take its place */
 const appPage=reader||hash==='#/prayer'||hash==='#/knowledge'||hash==='#/library';
 document.querySelectorAll('.qr-enter').forEach(e=>{if(e.dataset.sectionHidden!==String(!appPage))e.dataset.sectionHidden=String(!appPage)});
 if(active){
  document.body.dataset.page=active[2];
  if(active[1]==='px-pages'&&typeof window.AT_PAGES_RENDER==='function')try{window.AT_PAGES_RENDER()}catch(e){}
  atDeepLink(active[1]);
  if(active[1]==='px-videos')drawVideos();
  if(active[1]==='px-watch')paintWatch();
  const sec=document.getElementById(active[1]);
  if(sec&&sec.dataset.atScrolled!==hash){sec.dataset.atScrolled=hash;requestAnimationFrame(()=>{try{sec.scrollIntoView({block:'start',behavior:'auto'})}catch(e){try{window.scrollTo(0,sec.offsetTop)}catch(_){}}})}
 }else{
  if(reader)document.body.dataset.page='mushaf';else if(home)document.body.dataset.page='home';
  for(const [,id] of ROUTES){const sec=document.getElementById(id);if(sec)delete sec.dataset.atScrolled}
 }
 backBar(active,onPage);
 /* the floating video shrinks to the corner as soon as you leave its page */
 if(!active||active[1]!=='px-watch')dock.mini();
}

function hide(sel,on){const e=document.querySelector(sel);if(!e)return;if(on){if(e.dataset.sectionHidden!=='true')e.dataset.sectionHidden='true'}else if(e.dataset.sectionHidden==='true')delete e.dataset.sectionHidden}

function navItem(hash,icon,title,sub,id){
 const a=mk('a');a.href=hash;a.id=id;a.setAttribute('aria-current','false');
 a.append(mk('span','platform-nav-icon',icon));
 const l=mk('span','platform-nav-label',title);l.append(mk('small',null,sub));a.append(l);
 return a;
}

/* ---------- stories ---------- */
const CATS=[['all',L('الكل','All')],['p',L('أنبياء ورسل','Prophets')],['q',L('أمم وقرى','Peoples and towns')],['u',L('الغيب','The unseen')]];
let storyCat='all',storyQ='';
function storiesSection(){
 const sec=mk('section','platform-contact at-lib');sec.id='px-stories';sec.dataset.sectionHidden='true';
 sec.append(mk('h2','platform-section-heading',L('قصص القرآن','Stories of the Quran')));
 sec.append(mk('p','site-caption',L('قصص من القرآن الكريم، كل قصة آياتها متتابعة ومعها تفسيرها المختصر. النص القرآني بالرسم العثماني من مشروع تنزيل عبر منصة alquran.cloud، والتفسير المختصر - الميسر، والتلاوة من mp3quran.net.','Stories taken from the Quran itself, each with its verses in order and a short tafsir. Quran text (Uthmani script) from the Tanzil project via alquran.cloud, Al-Mukhtasar tafsir, recitation from mp3quran.net.')));
 const chips=mk('div','at-chips');chips.setAttribute('role','group');chips.setAttribute('aria-label',L('تصنيف القصص','Story categories'));
 for(const [id,label] of CATS){const b=mk('button','at-chip',label);b.type='button';b.dataset.cat=id;b.setAttribute('aria-pressed',id===storyCat?'true':'false');
  b.addEventListener('click',()=>{storyCat=id;chips.querySelectorAll('.at-chip').forEach(x=>x.setAttribute('aria-pressed',x.dataset.cat===id?'true':'false'));drawStoryList()});chips.append(b)}
 const tools=mk('div','at-tools');
 const q=mk('input');q.type='search';q.placeholder=L('ابحث في القصص…','Search the stories…');q.setAttribute('aria-label',L('بحث في القصص','Search stories'));
 q.addEventListener('input',()=>{storyQ=q.value;drawStoryList()});
 const radioLink=mk('a');radioLink.href='#/radio';radioLink.className='file-button';radioLink.textContent=L('استمع لقناة قصص الأنبياء','Listen to the prophets-stories station');radioLink.style.textDecoration='none';radioLink.style.display='inline-flex';radioLink.style.alignItems='center';radioLink.style.padding='0 14px';
 tools.append(q,radioLink);
 const list=mk('div','at-list');list.id='at-story-list';
 const view=mk('div');view.id='at-story-view';view.hidden=true;
 sec.append(tools,chips,list,view);
 return sec;
}
function drawStoryList(){
 const list=document.getElementById('at-story-list');if(!list)return;
 const q=norm(storyQ);
 list.textContent='';
 const items=LIB.stories.filter(s=>(storyCat==='all'||s.cat===storyCat)&&(!q||norm(s.ar+' '+s.en+' '+s.sum).includes(q)));
 if(!items.length){list.append(mk('p','at-empty',L('لا توجد قصة مطابقة. جرّب كلمة أخرى.','No story matches. Try another word.')));return}
 for(const s of items){
  const c=mk('article','at-card');
  c.append(mk('h3','at-card-title',L(s.ar,s.en)));
  c.append(mk('p','site-caption',L(s.sum,s.en)));
  const meta=mk('p','at-meta',L(num(s.n)+' آية',''+s.n+' verses'));
  const open=mk('button','file-button',L('اقرأ القصة','Read the story'));open.type='button';
  open.addEventListener('click',()=>{location.hash='#/stories/'+s.id});
  const play=mk('button','file-button',L('استمع','Listen'));play.type='button';
  play.addEventListener('click',()=>playStory(s.id));
  const row=mk('div','at-tools');row.append(open,play);
  c.append(meta,row);
  c.style.cursor='pointer';
  c.addEventListener('click',e=>{if(e.target.closest('button'))return;location.hash='#/stories/'+s.id});
  list.append(c);
 }
}
const storyCache={};
async function storyData(id){
 if(storyCache[id])return storyCache[id];
 if(window.AT_STORIES&&window.AT_STORIES[id]){storyCache[id]=window.AT_STORIES[id];return storyCache[id];}
 const res=await fetch('./stories/'+encodeURIComponent(id)+'.json',{cache:'force-cache'});
 if(!res.ok)throw new Error('http');
 const j=await res.json();storyCache[id]=j;return j;
}
function playStory(id){
 const d=storyCache[id];
 const run=list=>{if(window.atPlayList)window.atPlayList(list,false);else alert(L('شغّل التلاوة من قسم الاستماع أولًا.','Open the listen section first.'))};
 if(d)return run(d.items.map(it=>({s:it[0],a:it[1]})));
 storyData(id).then(j=>run(j.items.map(it=>({s:it[0],a:it[1]})))).catch(()=>alert(L('تعذر تحميل القصة. تأكد من الإنترنت.','Could not load the story. Check your connection.')));
}
async function openStory(id){
 const s=LIB.stories.find(x=>x.id===id);if(!s)return;
 const list=document.getElementById('at-story-list'),view=document.getElementById('at-story-view');
 if(!list||!view)return;
 list.hidden=true;view.hidden=false;
 view.textContent='';
 const head=mk('div','at-story-head');
 const back=mk('button','file-button',L('رجوع للقصص','Back to stories'));back.type='button';
 back.addEventListener('click',()=>{view.hidden=true;list.hidden=false;view.textContent='';location.hash='#/stories'});
 head.append(back);
 const play=mk('button','file-button',L('استمع للقصة','Listen to the story'));play.type='button';play.addEventListener('click',()=>playStory(id));
 const taf=mk('button','file-button',L('إخفاء التفسير','Hide tafsir'));taf.type='button';
 head.append(play,taf);
 view.append(head);
 view.append(mk('h2','platform-section-heading',L(s.ar,s.en)));
 view.append(mk('p','site-caption',L(s.sum,s.en)));
 const body=mk('div');view.append(body);
 body.append(mk('p','site-caption',L('جارٍ تحميل القصة…','Loading the story…')));
 let showTaf=get(K_TAF,'1')==='1';
 const paint=(d)=>{
  body.textContent='';
  for(const it of d.items){
   const p=mk('p','at-ayah',it[2]);
   p.append(mk('span','at-ayah-num','﴿'+num(it[1])+'﴾'));
   body.append(p);
   if(it[3]){const t=mk('p','at-taf',it[3]);t.hidden=!showTaf;body.append(t)}
  }
  const setTaf=()=>{body.querySelectorAll('.at-taf').forEach(t=>{t.hidden=!showTaf});taf.textContent=showTaf?L('إخفاء التفسير','Hide tafsir'):L('إظهار التفسير','Show tafsir')};
  setTaf();
  taf.onclick=()=>{showTaf=!showTaf;set(K_TAF,showTaf?'1':'0');setTaf()};
 };
 try{const d=await storyData(id);paint(d)}catch(e){body.textContent='';body.append(mk('p','at-empty',L('تعذر تحميل القصة. تأكد من الإنترنت ثم حاول مرة أخرى.','Could not load the story. Check your connection and try again.')))}
}

/* ---------- children's video stories ---------- */
let kidQ='',kidCh='all';
function kidsSection(){
 const sec=mk('section','platform-contact at-lib');sec.id='px-kids';sec.dataset.sectionHidden='true';
 sec.append(mk('h2','platform-section-heading',L('قصص الأطفال بالفيديو','Children’s stories on video')));
 sec.append(mk('p','site-caption',L('فيديوهات قصص دينية للأطفال من قنوات مختارة على يوتيوب، بتتفتح هنا من غير ما تسيب الموقع. المحتوى ملك أصحاب القنوات، والتشغيل يحتاج إنترنت.','Religious story videos for children from selected YouTube channels, played here without leaving the site. The content belongs to its channels; playback needs internet.')));
 const tools=mk('div','at-tools');
 const q=mk('input');q.type='search';q.placeholder=L('ابحث في القصص…','Search the videos…');q.setAttribute('aria-label',L('بحث في فيديوهات الأطفال','Search children videos'));
 q.addEventListener('input',()=>{kidQ=q.value;drawKids()});
 const sel=mk('select');sel.id='at-kid-ch';sel.setAttribute('aria-label',L('القناة','Channel'));
 const all=mk('option',null,L('كل القنوات','All channels'));all.value='all';sel.append(all);
 LIB.kids.forEach((c,i)=>{const o=mk('option',null,c.name);o.value=String(i);sel.append(o)});
 sel.addEventListener('change',()=>{kidCh=sel.value;drawKids()});
 tools.append(q,sel);
 const grid=mk('div','at-grid');grid.id='at-kid-grid';
 const view=mk('div');view.id='at-kid-view';view.hidden=true;
 sec.append(tools,grid,view);
 return sec;
}
function drawKids(){
 const grid=document.getElementById('at-kid-grid');if(!grid)return;
 const q=norm(kidQ);grid.textContent='';
 let n=0;
 LIB.kids.forEach((c,ci)=>{
  if(kidCh!=='all'&&kidCh!==String(ci))return;
  for(const v of c.videos){
   if(q&&!norm(v.t+' '+c.name).includes(q))continue;
   const b=mk('button','at-vid');b.type='button';
   const img=mk('img');img.loading='lazy';img.src='https://i.ytimg.com/vi/'+v.id+'/mqdefault.jpg';img.alt='';
   const body=mk('div','at-vid-body');
   body.append(mk('b',null,v.t));
   body.append(mk('small',null,c.name+(v.d?' · '+v.d:'')));
   b.append(img,body);
   b.addEventListener('click',()=>openVideo(v,c));
   grid.append(b);n++;
  }
 });
 if(!n)grid.append(mk('p','at-empty',L('مفيش فيديو مطابق. جرّب كلمة تانية أو اختَر «كل القنوات».','No video matches. Try another word or choose “All channels”.')));
}
function openVideo(v,c){
 const grid=document.getElementById('at-kid-grid'),view=document.getElementById('at-kid-view');
 if(!grid||!view)return;
 grid.hidden=true;view.hidden=false;view.textContent='';
 const head=mk('div','at-story-head');
 const back=mk('button','file-button',L('رجوع للفيديوهات','Back to videos'));back.type='button';
 back.addEventListener('click',()=>{view.hidden=true;grid.hidden=false;view.textContent=''});
 head.append(back);
 const yt=mk('a','file-button',L('افتح على يوتيوب','Open on YouTube'));yt.href='https://www.youtube.com/watch?v='+v.id;yt.target='_blank';yt.rel='noopener noreferrer';yt.style.textDecoration='none';yt.style.display='inline-flex';yt.style.alignItems='center';yt.style.padding='0 14px';
 head.append(yt);
 view.append(head);
 const box=mk('div','at-player');
 const ifr=mk('iframe');
 ifr.src='https://www.youtube-nocookie.com/embed/'+v.id+'?rel=0&hl=ar&modestbranding=1';
 ifr.title=v.t;ifr.allow='accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen';
 ifr.setAttribute('allowfullscreen','');
 ifr.referrerPolicy='strict-origin-when-cross-origin';
 box.append(ifr);view.append(box);
 view.append(mk('h2','platform-section-heading',v.t));
 view.append(mk('p','site-caption',c.name+(v.d?' · '+v.d:'')));
 view.append(mk('p','site-caption',L('الفيديو من قناة على يوتيوب وملك صاحبها، وبيتعرض من غير ما تسيب الموقع.','The video belongs to its YouTube channel and plays here without leaving the site.')));
 try{view.scrollIntoView({block:'start',behavior:'smooth'});window.scrollBy(0,-64)}catch(e){}
}

/* ---------- radio ---------- */
const RCATS=[['all',L('الكل','All')],['quran',L('قرآن','Quran')],['elm',L('تفسير وعلوم','Tafsir and knowledge')],['seerah',L('سيرة وقصص','Biography and stories')],['athkar',L('أذكار','Remembrance')],['hadith',L('حديث','Hadith')]];
let radioCat='all',radioAudio=null,radioOn=null;
function radioSection(){
 const sec=mk('section','platform-contact at-lib');sec.id='px-radio';sec.dataset.sectionHidden='true';
 sec.append(mk('h2','platform-section-heading',L('إذاعات القرآن','Quran radio')));
 sec.append(mk('p','site-caption',L('بث مباشر: إذاعة القرآن الكريم من القاهرة، وإذاعة القرآن الكريم بالسعودية، ومعاها إذاعات تفسير وسيرة وأذكار وحديث. التشغيل يحتاج إنترنت وبيتوقف لما تقفل الصفحة.','Live streams: Quran Radio from Cairo, Quran Radio from Saudi Arabia, plus tafsir, biography, remembrance and hadith stations. Playback needs internet and stops when you close the page.')));
 const chips=mk('div','at-chips');chips.setAttribute('role','group');chips.setAttribute('aria-label',L('تصنيف الإذاعات','Station categories'));
 for(const [id,label] of RCATS){const b=mk('button','at-chip',label);b.type='button';b.dataset.rcat=id;b.setAttribute('aria-pressed',id===radioCat?'true':'false');
  b.addEventListener('click',()=>{radioCat=id;chips.querySelectorAll('.at-chip').forEach(x=>x.setAttribute('aria-pressed',x.dataset.rcat===id?'true':'false'));drawRadio()});chips.append(b)}
 const list=mk('div');list.id='at-radio-list';
 const st=mk('p','at-status site-caption');st.id='at-radio-status';st.setAttribute('aria-live','polite');
 const cr=mk('p','site-caption',L('البث من mp3quran.net وradiojar.net، والحقوق لأصحابها.','Streams from mp3quran.net and radiojar.net; rights belong to their owners.'));
 sec.append(chips,list,st,cr);
 return sec;
}
function drawRadio(){
 const list=document.getElementById('at-radio-list');if(!list)return;
 list.textContent='';
 const items=LIB.radios.filter(r=>radioCat==='all'||r.cat===radioCat);
 for(const r of items){
  const row=mk('div','at-station');if(radioOn===r.url)row.classList.add('on');
  const info=mk('div');info.append(mk('b',null,L(r.ar,r.en)));
  const b=mk('button','file-button',radioOn===r.url?L('إيقاف','Stop'):L('تشغيل','Play'));b.type='button';
  b.addEventListener('click',()=>toggleRadio(r,b));
  row.append(info,b);list.append(row);
 }
 if(!items.length)list.append(mk('p','at-empty',L('لا توجد إذاعة في هذا التصنيف.','No station in this category.')));
}
function toggleRadio(r,btn){
 const st=document.getElementById('at-radio-status');
 if(!radioAudio){radioAudio=new Audio();radioAudio.preload='none';}
 if(radioOn===r.url){radioAudio.pause();radioAudio.removeAttribute('src');radioAudio.load();radioOn=null;drawRadio();if(st)st.textContent=L('تم إيقاف البث','Stream stopped');return}
 radioOn=r.url;
 radioAudio.src=r.url;
 radioAudio.onerror=()=>{if(st)st.textContent=L('تعذر تشغيل البث. جرّب مرة أخرى أو افتحه من مصدره.','Could not play the stream. Try again or open it from its source.');radioOn=null;drawRadio()};
 radioAudio.play().then(()=>{if(st)st.textContent=L('بيشتغل: ','Playing: ')+L(r.ar,r.en)}).catch(()=>{if(st)st.textContent=L('تعذر تشغيل البث. تأكد من الإنترنت.','Could not play the stream. Check your connection.');radioOn=null;drawRadio()});
 drawRadio();
}

/* ---------- continue where you stopped ---------- */
let resumeTimer=null;
let userTouched=false;
function armTouch(){userTouched=true}
['pointerdown','keydown','wheel','touchstart'].forEach(ev=>document.addEventListener(ev,armTouch,{capture:true,passive:true}));
function saveResume(){
 if(document.body.dataset.page!=='mushaf')return;
 if(!userTouched)return;
 const sel=document.querySelector('.qr-surah.qr-selected .qr-number');
 const verses=document.querySelectorAll('.qr-verses .qr-verse');
 if(!sel||!verses.length)return;
 const s=dig(sel.textContent);if(!s)return;
 let a=0;
 for(let i=0;i<verses.length;i++){const rect=verses[i].getBoundingClientRect();if(rect.bottom>80){const t=(verses[i].querySelector('.qr-ayah-number')||{}).textContent;a=dig(t)||(i+1);break}}
 if(!a)return;
 const prev=readResume();
 if(prev&&prev.marked)return;
 if(prev&&prev.s===s&&prev.a===a)return;
 set(K_RESUME,JSON.stringify({s,a,t:Date.now()}));
}
function readResume(){try{const j=JSON.parse(get(K_RESUME,''));return j&&j.s?j:null}catch(e){return null}}
function resumeCard(){
 const main=document.querySelector('main.site-card');if(!main)return;
 const onMushaf=document.body.dataset.page==='mushaf';
 let card=document.getElementById('at-resume');
 const r=readResume();
 if(!onMushaf||!r){if(card)card.remove();return}
 const where=(r.marked?L('وقفك: سورة ','Your stop: '):L('سورة ','Surah '))+surahName(r.s)+L(' · آية ',' · verse ')+num(r.a);
 if(!card){
  card=mk('div','at-resume');card.id='at-resume';
  const nav=document.getElementById('platform-navigation');
  const box=mk('div');
  const b=mk('b',null,L('أكمل من حيث توقفت','Continue where you stopped'));
  const p=mk('p','site-caption',where);p.id='at-resume-where';
  box.append(b,p);
  const go=mk('button','file-button',L('افتح مكاني','Open my place'));go.type='button';
  go.addEventListener('click',()=>{const cur=readResume();if(cur)jumpTo(cur.s,cur.a)});
  card.append(box,go);
  const after=document.getElementById('at-bar');
  if(after&&after.parentNode)after.after(card);else if(nav&&nav.parentNode)nav.after(card);else main.prepend(card);
 }else{
  const p=document.getElementById('at-resume-where');if(p)p.textContent=where;
 }
}
function surahName(s){
 const names=['الفاتحة','البقرة','آل عمران','النساء','المائدة','الأنعام','الأعراف','الأنفال','التوبة','يونس','هود','يوسف','الرعد','إبراهيم','الحجر','النحل','الإسراء','الكهف','مريم','طه','الأنبياء','الحج','المؤمنون','النور','الفرقان','الشعراء','النمل','القصص','العنكبوت','الروم','لقمان','السجدة','الأحزاب','سبأ','فاطر','يس','الصافات','ص','الزمر','غافر','فصلت','الشورى','الزخرف','الدخان','الجاثية','الأحقاف','محمد','الفتح','الحجرات','ق','الذاريات','الطور','النجم','القمر','الرحمن','الواقعة','الحديد','المجادلة','الحشر','الممتحنة','الصف','الجمعة','المنافقون','التغابن','الطلاق','التحريم','الملك','القلم','الحاقة','المعارج','نوح','الجن','المزمل','المدثر','القيامة','الإنسان','المرسلات','النبأ','النازعات','عبس','التكوير','الانفطار','المطففين','الانشقاق','البروج','الطارق','الأعلى','الغاشية','الفجر','البلد','الشمس','الليل','الضحى','الشرح','التين','العلق','القدر','البينة','الزلزلة','العاديات','القارعة','التكاثر','العصر','الهمزة','الفيل','قريش','الماعون','الكوثر','الكافرون','النصر','المسد','الإخلاص','الفلق','الناس'];
 return isEn()?(L('','')||names[s-1]):names[s-1];
}
function jumpTo(s,a){
 let opened=false,tries=0,done=false;
 const byText=re=>[...document.querySelectorAll('button,a')].find(b=>re.test(b.textContent)&&b.offsetParent!==null&&!b.disabled);
 const step=()=>{
  if(done)return;
  tries++;
  if(!opened){
   const b=[...document.querySelectorAll('.qr-directory .qr-surah')].find(x=>dig(x.querySelector('.qr-number')?x.querySelector('.qr-number').textContent:x.textContent)===s);
   if(b){b.click();opened=true}
   else if(tries>8){const tgl=[...document.querySelectorAll('button,a')].find(x=>/فهرس السور|اختر السورة/.test(x.textContent)&&x.offsetParent!==null);if(tgl)tgl.click()}
  }else{
   const verses=[...document.querySelectorAll('.qr-verses .qr-verse')];
   if(verses.length){
    const nums=verses.map(v=>dig((v.querySelector('.qr-ayah-number')||v).textContent));
    const min=Math.min.apply(null,nums),max=Math.max.apply(null,nums);
    if(a>=min&&a<=max){
     const v=verses[nums.indexOf(a)];
     if(v){done=true;clearInterval(t);v.scrollIntoView({block:'center',behavior:'auto'});v.classList.add('at-flash');setTimeout(()=>v.classList.remove('at-flash'),3200);return}
    }
    const btn=byText(a>max?/الصفحة التالية/:/الصفحة السابقة/);
    if(btn)btn.click();
   }
  }
  if(tries>40)clearInterval(t);
 };
 const t=setInterval(step,250);
 step();
}


/* ---------- prophets named in the Quran ---------- */
const PROPHETS=window.AT_PROPHETS||[];
function prophetsSection(){
 const sec=mk('section','platform-contact at-lib');sec.id='px-prophets';sec.dataset.sectionHidden='true';
 sec.append(mk('h2','platform-section-heading',L('الأنبياء في القرآن','Prophets in the Quran')));
 sec.append(mk('p','site-caption',L('اختَر نبيًّا تشوف كل آية اتذكر فيها اسمه في القرآن، والعدد جنب اسمه هو عدد الآيات اللي هتظهر. اضغط أي آية تفتحها في المصحف. الأسماء والعدد محسوبين من نص المصحف نفسه اللي في الموقع.','Pick a prophet to see every verse that names him, with the count next to each name. Tap a verse to open it in the reader. Names and counts come from the Quran text bundled with this site.')));
 const list=mk('div','at-list');list.id='at-prop-list';
 sec.append(list);
 const view=mk('div');view.id='at-prop-view';view.hidden=true;
 sec.append(view);
 return sec;
}
function drawProphets(){
 const list=document.getElementById('at-prop-list');if(!list||list.children.length)return;
 for(const p of PROPHETS){
  const b=mk('button','at-card');b.type='button';
  b.append(mk('b','at-card-title',L(p.ar,p.en)));
  b.append(mk('p','at-meta',L(num(p.count)+' آية','verses: '+p.count)));
  b.addEventListener('click',()=>{location.hash='#/prophets/'+PROPHETS.indexOf(p)});
  list.append(b);
 }
}
function openProphet(p){
 const list=document.getElementById('at-prop-list'),view=document.getElementById('at-prop-view');
 if(!list||!view)return;
 list.hidden=true;view.hidden=false;view.textContent='';
 const head=mk('div','at-story-head');
 const back=mk('button','file-button',L('رجوع للأنبياء','Back to prophets'));back.type='button';
 back.addEventListener('click',()=>{location.hash='#/prophets'});
 head.append(back);
 view.append(head);
 view.append(mk('h2','platform-section-heading',L(p.ar,p.en)));
 view.append(mk('p','site-caption',L('عدد الآيات: '+num(p.count),'Verses: '+p.count)));
 const box=mk('div','at-chips');
 for(const [sn,an] of p.v){
  const c=mk('button','at-chip');c.type='button';
  c.textContent=surahName(sn)+' · '+num(an);
  c.addEventListener('click',()=>{
   const link=[...document.querySelectorAll('#platform-navigation a')].find(a=>/المصحف|Mushaf/.test(a.textContent));
   if(link)link.click();else location.hash='#/mushaf';
   let tries=0;
   const t=setInterval(()=>{
    tries++;
    if(document.querySelectorAll('.qr-directory .qr-surah').length){clearInterval(t);try{jumpTo(sn,an)}catch(e){}}
    else if(tries>20)clearInterval(t);
   },300);
  });
  box.append(c);
 }
 view.append(box);
 try{view.scrollIntoView({block:'start',behavior:'smooth'});window.scrollBy(0,-64)}catch(e){}
}

/* ---------- one page per card: a back bar and real addresses for every section ---------- */
function backBar(active,onPage){
 const main=document.querySelector('main.site-card');if(!main)return;
 let bar=document.getElementById('at-back');
 if(!bar){
  bar=mk('a','at-back');bar.id='at-back';bar.href='#/';
  bar.addEventListener('click',ev=>{ev.preventDefault();if(isReader())closeReader();else location.hash='#/'});
  main.insertBefore(bar,main.firstChild);
 }
 const hash=location.hash||'#/';
 const on=onPage==null?(!!hash&&hash!=='#/'):!!onPage;
 bar.hidden=!on;
 if(!on)return;
 let name='';
 const sec=active?document.getElementById(active[1]):null;
 const h=sec?sec.querySelector('.platform-section-heading'):null;
 if(h)name=h.textContent.trim();
 if(sec&&sec.dataset.atTitle)name=sec.dataset.atTitle;
 if(!name){
  const a=document.querySelector('#platform-navigation a[href="'+hash+'"]');
  const lab=a?a.querySelector('.platform-nav-label'):null;
  if(lab&&lab.firstChild)name=String(lab.firstChild.textContent||'').trim();
 }
 if(!name){const vh=[...main.querySelectorAll('h1,h2')].find(x=>{const r=x.getBoundingClientRect();return r.width>0&&r.height>0});if(vh)name=vh.textContent.trim()}
 bar.textContent=L('← رجوع للرئيسية','← Back to home')+(name?' · '+name:'');
}
function storyIdFromHash(){const m=/^#\/stories\/([^/]+)$/.exec(location.hash||'');return m?decodeURIComponent(m[1]):null}
function prophetIndexFromHash(){const m=/^#\/prophets\/(\d+)$/.exec(location.hash||'');return m?Number(m[1]):null}
function closeStory(){const list=document.getElementById('at-story-list'),view=document.getElementById('at-story-view');if(!list||!view)return;if(!view.hidden){view.hidden=true;view.textContent=''};if(list.hidden)list.hidden=false}
function closeProphet(){const list=document.getElementById('at-prop-list'),view=document.getElementById('at-prop-view');if(!list||!view)return;if(!view.hidden){view.hidden=true;view.textContent='';delete view.dataset.pid};if(list.hidden)list.hidden=false}
function atDeepLink(section){
 if(section==='px-stories'){
  const id=storyIdFromHash();
  if(id){if(window.__atStory!==id){window.__atStory=id;openStory(id)}}
  else{window.__atStory=null;closeStory()}
 }
 if(section==='px-prophets'){
  const i=prophetIndexFromHash();
  if(i!=null&&PROPHETS[i]){if(window.__atProp!==i){window.__atProp=i;openProphet(PROPHETS[i])}}
  else{window.__atProp=null;closeProphet()}
 }
}

/* ---------- the three action cards also open their own page ---------- */
function themeSection(){
 const sec=mk('section','platform-contact at-lib');sec.id='px-theme';sec.dataset.sectionHidden='true';
 sec.append(mk('h2','platform-section-heading',L('المظهر','Theme')));
 sec.append(mk('p','site-caption',L('اختَر شكل الموقع اللي يريحك. الاختيار بيتحفظ على جهازك.','Pick the look that suits you. Your choice is saved on this device.')));
 const list=mk('div','at-list');list.id='at-theme-page-list';
 sec.append(list);
 return sec;
}
function drawThemePage(){
 const list=document.getElementById('at-theme-page-list');if(!list||list.children.length)return;
 for(const t of THEMES){
  const b=mk('button','at-card');b.type='button';
  b.append(mk('b','at-card-title',L(t.ar,t.en)));
  b.addEventListener('click',()=>{setBaseForMood(t.id);applyTheme(t.id);set(K_THEME,t.id);syncCards();drawThemePage();paintThemePage()});
  list.append(b);
 }
 paintThemePage();
}
function paintThemePage(){
 const list=document.getElementById('at-theme-page-list');if(!list)return;
 const cur=get(K_THEME,'default');
 [...list.children].forEach((b,i)=>{
  const on=THEMES[i]&&THEMES[i].id===cur;
  b.classList.toggle('at-card-on',on);
  const old=b.querySelector('.at-meta');if(old)old.remove();
  if(on)b.append(mk('p','at-meta',L('مختار دلوقتي ✓','Currently selected ✓')));
 });
}
function elderSection(){
 const sec=mk('section','platform-contact at-lib');sec.id='px-elder';sec.dataset.sectionHidden='true';
 sec.append(mk('h2','platform-section-heading',L('وضع كبار السن','Elderly mode')));
 sec.append(mk('p','site-caption',L('بيكبّر الخط والأزرار عشان القراءة تبقى أسهل. تقدر تقفله في أي وقت.','Makes the text and buttons bigger so reading is easier. You can turn it off any time.')));
 const card=mk('article','at-card');
 const btn=mk('button','file-button');btn.type='button';btn.id='at-elder-page-btn';
 const paint=()=>{const on=root.dataset.atElder==='1';btn.textContent=on?L('إيقاف وضع كبار السن','Turn elderly mode off'):L('تشغيل وضع كبار السن','Turn elderly mode on');card.classList.toggle('at-card-on',on)};
 btn.addEventListener('click',()=>{const on=root.dataset.atElder!=='1';applyElder(on);set(K_ELDER,on?'1':'0');syncCards();paint()});
 card.append(btn);sec.append(card);
 sec.dataset.atPaint='elder';
 setTimeout(paint,0);
 return sec;
}
function shareSection(){
 const sec=mk('section','platform-contact at-lib');sec.id='px-share';sec.dataset.sectionHidden='true';
 sec.append(mk('h2','platform-section-heading',L('شارك الموقع','Share the site')));
 sec.append(mk('p','site-caption',L('ابعت رابط أثر طيّب لأي حد. الرابط بيفتح المصحف كامل والقصص والإذاعات.','Send the Athar Tayeb link to anyone. It opens the full Quran, the stories and the radio.')));
 const card=mk('article','at-card');
 const url=mk('p','at-meta',siteUrl());url.style.wordBreak='break-all';
 const row=mk('div','at-tools');
 const sh=mk('button','file-button',L('شارك','Share'));sh.type='button';sh.addEventListener('click',()=>shareSite(sh));
 const cp=mk('button','file-button',L('انسخ الرابط','Copy the link'));cp.type='button';cp.addEventListener('click',()=>copy(siteUrl(),cp));
 row.append(sh,cp);
 card.append(url,row);sec.append(card);
 return sec;
}

/* ---------- «سلاسل دينية»: verified series only, grouped by preacher ---------- */
const SER=window.AT_SERIES||{topics:[],preachers:[],series:[]};
let serTopic='all',serQ='';
function seriesCss(){
 if(document.getElementById('at-series-css'))return;
 const st=mk('style');st.id='at-series-css';
 st.textContent='.at-series-group{margin:0 0 18px;display:flex;flex-direction:column;gap:10px}'
  +'.at-series-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;border-bottom:1px solid color-mix(in srgb,currentColor 18%,transparent);padding-bottom:6px}'
  +'.at-series-who{font-size:1.02em}'
  +'.at-series-ch{font-size:.86em;text-decoration:none;color:inherit;opacity:.75}'
  +'.at-series-ch:hover{opacity:1;text-decoration:underline}'
  +'.at-series-group .at-card{margin:0}'
  +'.at-back{position:sticky;top:0;z-index:80;display:inline-flex;align-items:center;gap:8px;margin:0 0 14px;padding:10px 16px;border-radius:999px;background:var(--platform-panel);border:1px solid color-mix(in srgb,currentColor 22%,transparent);text-decoration:none;color:inherit;font-size:.95em;font-weight:600;box-shadow:0 2px 10px rgba(0,0,0,.06)}'
  +'.at-back[hidden]{display:none}'
  +'.at-back:hover{background:var(--platform-soft)}'
  +'main.site-card > section{scroll-margin-top:74px}'
  +'.at-fab{position:fixed;inset-inline-end:18px;inset-inline-start:auto;bottom:calc(96px + env(safe-area-inset-bottom,0px));z-index:9985;display:inline-flex;align-items:center;justify-content:center;width:56px;height:56px;padding:0;border-radius:50%;border:3px solid #fff;background:var(--platform-green);color:#fff;font:inherit;font-weight:700;font-size:1.45rem;box-shadow:0 12px 30px rgba(0,0,0,.38),0 3px 10px rgba(0,0,0,.24);cursor:pointer}.at-fab .at-fab-lab{display:none}#px-zakat .at-zak-row{padding-inline-end:70px}#px-zakat .at-zak-tools{padding-inline-end:70px}.at-fab-ico{font-size:1.1em}.at-asst{position:fixed;inset-inline:12px;bottom:164px;z-index:9986;max-height:72vh;overflow:auto;background:var(--platform-panel);border:1px solid color-mix(in srgb,currentColor 20%,transparent);border-radius:18px;padding:14px;box-shadow:0 10px 30px rgba(0,0,0,.25)}.at-asst-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}.at-asst input{width:100%;padding:12px;border-radius:12px;border:1px solid color-mix(in srgb,currentColor 22%,transparent);font:inherit}.at-asst-note{font-size:.8em;opacity:.7;margin:10px 0}.at-asst-say{margin:6px 0 10px;font-weight:600}html[data-at-elder=1] .at-fab{font-size:1.35rem;padding:0;width:60px;height:60px}'
  ;
 document.head.append(st);
}
function seriesSection(){
 seriesCss();
 const sec=mk('section','platform-contact at-lib');sec.id='px-series';sec.dataset.sectionHidden='true';
 sec.append(mk('h2','platform-section-heading',L('سلاسل دينية','Religious series')));
 sec.append(mk('p','site-caption',L('سلاسل كاملة لكل شيخ، وكل واحدة متأكدين إنها على قناته الرسمية على يوتيوب، والعدد اللي جنبها هو عدد الحلقات اللي في القائمة نفسها. الفيديوهات بتفتح على يوتيوب في تاب جديد ومحتاجة نت. اللي لسه بنتحقق منه مش منشور هنا.','Complete series from each preacher, each one confirmed on his own official YouTube channel, with the episode count read from the playlist itself. Videos open on YouTube in a new tab and need a connection. Anything still being checked is not listed here.')));
 const chips=mk('div','at-chips');chips.setAttribute('role','group');chips.setAttribute('aria-label',L('تصنيف السلاسل','Series topics'));
 const all=mk('button','at-chip',L('الكل','All'));all.type='button';all.dataset.cat='all';all.setAttribute('aria-pressed','true');
 all.addEventListener('click',()=>{serTopic='all';paintChips(chips);drawSeries()});
 chips.append(all);
 for(const t of SER.topics){
  const b=mk('button','at-chip',L(t.ar,t.en));b.type='button';b.dataset.cat=t.id;b.setAttribute('aria-pressed','false');
  b.addEventListener('click',()=>{serTopic=t.id;paintChips(chips);drawSeries()});
  chips.append(b);
 }
 const tools=mk('div','at-tools');
 const q=mk('input');q.type='search';q.placeholder=L('ابحث في السلاسل أو الشيوخ…','Search series or preachers…');q.setAttribute('aria-label',L('بحث في السلاسل','Search the series'));
 q.addEventListener('input',()=>{serQ=q.value;drawSeries()});
 tools.append(q);
 const list=mk('div');list.id='at-series-list';
 sec.append(tools,chips,list);
 return sec;
}
function paintChips(box){box.querySelectorAll('.at-chip').forEach(x=>x.setAttribute('aria-pressed',x.dataset.cat===serTopic?'true':'false'))}
function drawSeries(){
 const list=document.getElementById('at-series-list');if(!list)return;
 const q=norm(serQ);list.textContent='';
 const byP=id=>SER.preachers.find(p=>p.id===id)||{ar:id,en:id};
 const hits=SER.series.filter(s=>(serTopic==='all'||(s.top||[]).includes(serTopic))&&(!q||norm(s.ar+' '+s.en+' '+byP(s.p).ar+' '+byP(s.p).en).includes(q)));
 const groups=[];
 for(const s of hits){let g=groups.find(x=>x.p===s.p);if(!g){g={p:s.p,items:[]};groups.push(g)}g.items.push(s)}
 groups.sort((a,b)=>SER.preachers.findIndex(x=>x.id===a.p)-SER.preachers.findIndex(x=>x.id===b.p));
 if(!groups.length)list.append(mk('p','at-empty',L('مفيش سلسلة مطابقة. جرّب كلمة تانية.','No series matches. Try another word.')));
 for(const g of groups){
  const p=byP(g.p);
  const box=mk('div','at-series-group');
  const head=mk('div','at-series-head');
  head.append(mk('b','at-series-who',L(p.ar,p.en)));
  if(p.ch){const c=mk('a','at-series-ch',L('القناة الرسمية ↗','Official channel ↗'));c.href=p.ch;c.target='_blank';c.rel='noopener noreferrer';head.append(c)}
  box.append(head);
  for(const s of g.items){
   const card=mk('article','at-card');
   card.append(mk('h3','at-card-title',L(s.ar,s.en)));
   card.append(mk('p','at-meta',L(num(s.n)+' حلقة',''+s.n+' episodes')));
   const row=mk('div','at-tools');
   if(s.list){const a=mk('a','file-button',L('افتح السلسلة ↗','Open the series ↗'));a.href='https://www.youtube.com/playlist?list='+s.list;a.target='_blank';a.rel='noopener noreferrer';a.style.textDecoration='none';row.append(a)}
   for(const e of (s.eps||[])){const b=mk('button','file-button',L(e.t,e.t));b.type='button';b.addEventListener('click',()=>watchVideo(e.id,e.t,L(byP(s.p).ar,byP(s.p).en)));row.append(b)}
   card.append(row);
   box.append(card);
  }
  list.append(box);
 }
 const rest=SER.preachers.filter(p=>!SER.series.some(s=>s.p===p.id)&&p.ch&&(!q||norm(p.ar+' '+p.en).includes(q)));
 if(rest.length){
  const box=mk('div','at-series-group');
  box.append(mk('b','at-series-who',L('شيوخ قنواتهم الرسمية اتأكدت — سلاسلهم لسه بتتوثق','Official channels confirmed, series still being checked')));
  const row=mk('div','at-tools');
  for(const p of rest){const a=mk('a','at-chip',L(p.ar,p.en));a.href=p.ch;a.target='_blank';a.rel='noopener noreferrer';a.style.textDecoration='none';row.append(a)}
  box.append(row);
  list.append(box);
 }
}

/* DRAFT — floating assistant for أثر طيّب (item 3). NOT pushed yet.
   Integration: paste inside the library.js IIFE (after globalSearch(), before "/* ---------- mount"), then:
     1. in mount(): call assistant(); and delete the globalSearch(); call from the mount block
     2. in globalSearch(): return early (keep the function, stop building the old box)
     3. hard-hide the app's own search: document.querySelector('.qr-site-search').style.display='none'
     4. bump library.js?v=60 in index.html + shot.html, sw v63
   Uses only what the closure already has: mk, L, norm, num, surahName, LIB, atBuildVerses, atBuildIndex, atOpen, atEnsureReader. */

/* ---------- floating assistant: one button instead of the two search boxes ---------- */
let asstBuilt=false;
function assistant(){
 if(asstBuilt)return;asstBuilt=true;
 const fab=mk('button','at-fab');fab.id='at-fab';fab.type='button';
 fab.setAttribute('aria-label',L('مساعد أثر طيّب','Athar Tayeb assistant'));
 fab.append(mk('span','at-fab-ico','✦'),mk('span','at-fab-lab',L('مساعد','Assistant')));
 const fitPad=()=>{try{
  const inst=document.getElementById('at-install-float');
  const ih=inst?Math.round(inst.getBoundingClientRect().height):0;
  const fh=Math.round(fab.getBoundingClientRect().height)||56;
  const bar=ih?Math.max(96+fh+14, ih+24):96+fh+14;document.body.style.paddingBottom=Math.round(bar)+'px';
 }catch(e){}};
 [300,900,1800,3000,5000,8000,12000,20000].forEach(t=>setTimeout(fitPad,t));
 const padIv=setInterval(fitPad,3000);setTimeout(()=>clearInterval(padIv),60000);
 addEventListener('resize',fitPad);addEventListener('hashchange',()=>setTimeout(fitPad,500));
 const panel=mk('div','at-asst');panel.id='at-asst';panel.hidden=true;
 panel.setAttribute('role','dialog');panel.setAttribute('aria-label',L('مساعد الموقع','Site assistant'));
 const head=mk('div','at-asst-head');
 head.append(mk('b','at-asst-title',L('مساعد أثر طيّب','Athar Tayeb assistant')));
 const close=mk('button','file-button',L('إغلاق','Close'));close.type='button';
 close.addEventListener('click',()=>{panel.hidden=true});
 head.append(close);
 const inp=mk('input');inp.type='search';inp.id='at-asst-input';
 inp.placeholder=L('اسأل: آية عن الصبر، قصة يوسف، الرقية، مواقيت الصلاة…','Ask: a verse about patience, the story of Yusuf, ruqyah, prayer times…');
 inp.setAttribute('aria-label',L('سؤالك للمساعد','Your question'));
 const chips=mk('div','at-chips');
 const QUICK=[[L('مواقيت الصلاة','Prayer times'),'#/prayer'],[L('الرقية','Ruqyah'),'#/ruqyah'],[L('الأذكار','Adhkar'),'#/adhkar'],[L('سلاسل دينية','Series'),'#/series'],[L('إذاعات','Radio'),'#/radio'],[L('المصحف المطبوع','Printed mushaf'),'#/pages']];
 for(const [t,h] of QUICK){
  const b=mk('button','at-chip',t);b.type='button';
  b.addEventListener('click',()=>{panel.hidden=true;location.hash=h});
  chips.append(b);
 }
 const out=mk('div','at-asst-out');out.id='at-asst-out';
 const note=mk('p','at-asst-note',L('المساعد بيجاوب من محتوى الموقع نفسه وبس: آيات، قصص، أقسام، سلاسل. مش بيفتي ولا بيدخل نت.','The assistant answers only from this site\'s own content: verses, stories, sections, series. It does not give rulings and does not go online.'));
 panel.append(head,inp,chips,note,out);
 document.body.append(fab,panel);
 fab.addEventListener('click',()=>{
  panel.hidden=!panel.hidden;
  if(!panel.hidden){inp.focus();if(!out.children.length)asstPaint(out,L('اكتب سؤالك أو اختار من اللي فوق.','Type your question or pick one above.'),[])}
 });
 inp.addEventListener('keydown',e=>{if(e.key==='Escape'){panel.hidden=true}});
 let timer=null;
 inp.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(()=>asstRun(inp.value,out),140)});
 inp.addEventListener('input',()=>{if((inp.value||'').trim().length>1)atEnsureReader().then(ok=>{if(ok){atVerseIndex=null;atSearchIndex=null;asstRun(inp.value,out)}})});
}

/* plain-question routing: no API, just the site's own sections */
const ASST_INTENTS=[
 [/مواقيت|وقت الصلاة|الفجر|الظهر|العصر|المغرب|العشاء/, '#/prayer', 'مواقيت الصلاة في قسم الصلاة', 'Prayer times are in the Prayer section'],
 [/رقية|رقيه|حسد|سحر|مس /, '#/ruqyah', 'الرقية الشرعية نص وصوت في قسم الرقية', 'Ruqyah, text and audio, is in the Ruqyah section'],
 [/أذكار|اذكار|حصن المسلم|صباح|مساء/, '#/adhkar', 'الأذكار كلها في قسم الأذكار', 'All the adhkar are in the Adhkar section'],
 [/ختمة|ورد|جزء يومي/, '#/khatma', 'الختمة والورد في قسم الختمة', 'The khatma and daily portion are in the Khatma section'],
 [/إذاعة|اذاعة|راديو|بث/, '#/radio', 'إذاعات القرآن من القاهرة والسعودية في قسم الإذاعات', 'Quran radio is in the Radio section'],
 [/سلسلة|سلاسل|شيخ|داعية|دروس/, '#/series', 'سلاسل الشيوخ المتحققة في قسم سلاسل دينية', 'Verified preacher series are in the Religious series section'],
 [/مصحف مطبوع|صفحة|صفحات/, '#/pages', 'المصحف المطبوع صفحة صفحة في قسم المصحف المطبوع', 'The page-by-page mushaf is in the Printed mushaf section'],
 [/حديث|بخاري|مسلم|صحيح/, '#/hadith-books', 'مكتبة الأحاديث بالكتب في قسم مكتبة الأحاديث', 'The hadith library is in the Hadith library section'],
 [/مفضل|محفوظ/, '#/favorites', 'المفضلة في قسم المفضلة', 'Your favourites are in the Favourites section'],
 [/ملاحظات|ملاحظة/, '#/notes', 'ملاحظاتك في قسم ملاحظاتي', 'Your notes are in the Notes section']
];
function asstPaint(out,text,hits){
 out.textContent='';
 if(text)out.append(mk('p','at-asst-say',text));
 for(const h of hits){
  const b=mk('button','at-search-hit');b.type='button';
  b.append(mk('span','at-hit-title',h.t),mk('small',null,h.sub||''));
  b.addEventListener('click',()=>{try{const pn=out.closest('.at-asst');if(pn)pn.hidden=true}catch(e){}try{atOpen(h)}catch(e){}});
  out.append(b);
 }
}
function asstRun(raw,out){
 const rawText=String(raw||'').trim();
 const q=norm(rawText);
 if(q.length<2){asstPaint(out,L('اكتب كلمتين على الأقل.','Type at least two letters.'),[]);return}
 const STOP=new Set(['ايه','ايات','ايه','عن','في','من','الي','لي','ابحث','اذكر','اريد','عايز','قولي','هات','قصه','سوره','حديث','شيخ','دلني','علي','واحد','جزء']);
 const toks=q.split(' ').filter(t=>t.length>1&&!STOP.has(t));
 const term=toks.length?toks.join(' '):q;
 const hits=[];let say='';
 const seen=new Set();
 const add=h=>{const key=(h.el&&h.el.id)?h.el.id:(h.k+':'+(h.t||'')+':'+(h.s||'')+':'+(h.a||''));if(seen.has(key))return;seen.add(key);hits.push(h)};
 for(const [re,hash,ar,en] of ASST_INTENTS){
  if(re.test(q)){
   say=L(ar,en);
   const a=document.querySelector('#platform-navigation a[href="'+hash+'"]');
   if(a){const lab=a.querySelector('.platform-nav-label');add({t:lab?String(lab.firstChild.textContent||'').trim():hash,sub:L('افتح القسم','Open the section'),k:'section',el:a,id:a.id})}
   break;
  }
 }
 for(const it of atBuildIndex()){if(hits.length>=8)break;const nt=norm(it.t);if(nt.indexOf(term)>=0||toks.some(t=>nt.indexOf(t)>=0))add(it)}
 const vs=atBuildVerses();
 const ranked=[];
 if(toks.length){
  for(let i=0;i<vs.length;i++){
   let c=0;for(const t of toks){if(vs[i].n.indexOf(t)>=0)c++}
   if(c>0)ranked.push({i,c});
  }
  ranked.sort((a,b)=>b.c-a.c);
 }
 for(const r of ranked.slice(0,6)){
  const v=vs[r.i];
  add({t:surahName(v.s)+' · '+num(v.a),k:'verse',s:v.s,a:v.a,sub:L('آية فيها «'+toks.join(' ')+'»','A verse containing your words')});
 }
 if(!hits.length&&!say)say=L('مفيش حاجة في الموقع بالكلمات دي. جرّب اسم سورة أو نبي أو قصة، أو اختار من اللي فوق.','Nothing on the site matches those words. Try a surah, a prophet or a story, or pick one above.');
 asstPaint(out,say,hits);
}
/* ---------- videos: one floating player that follows you across the site ---------- */
const VID=window.AT_VIDEOS||{channels:[],videos:[]};
const vidById={},chById={},vidExtra={};
for(const v of (VID.videos||[]))vidById[v.id]=v;
for(const c of (VID.channels||[]))chById[c.id]=c;
const VK='athar.video.v1';
function videoCss(){
 if(document.getElementById('at-vid-css'))return;
 const st=mk('style');st.id='at-vid-css';
 st.textContent=[
  '.at-vdock{position:absolute;z-index:9995;display:flex;flex-direction:column;background:#0d1b16;border-radius:14px;overflow:hidden;box-shadow:0 12px 34px rgba(0,0,0,.35)}',
  '.at-vdock[hidden]{display:none}',
  '.at-vdock.mini{position:fixed;inset-inline-end:12px;bottom:96px;width:184px;z-index:9990;border-radius:12px}',
  '.at-vdock-head{display:flex;align-items:center;gap:6px;padding:4px 8px;min-height:36px;background:#0d1b16;color:#f3f0e9;font-size:12px}',
  '.at-vdock-title{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}',
  '.at-vdock-btns{display:flex;gap:4px;flex:none}',
  '.at-vdock-btn{width:30px;height:30px;display:grid;place-items:center;padding:0;border-radius:8px;border:1px solid rgba(255,255,255,.3);background:transparent;color:#fff;font:inherit;font-size:14px;cursor:pointer}',
  '.at-vdock-btn:hover,.at-vdock-btn:focus-visible{background:rgba(255,255,255,.16)}',
  '.at-vdock-box{position:relative;width:100%;aspect-ratio:16/9;background:#000}',
  '.at-vdock-box iframe{position:absolute;inset:0;width:100%;height:100%;border:0}',
  '.at-videos-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}',
  '@media(min-width:620px){.at-videos-grid{grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px}}',
  '.at-vcard{display:flex;flex-direction:column;text-align:start;padding:0;border:1px solid color-mix(in srgb,currentColor 20%,transparent);border-radius:14px;overflow:hidden;background:var(--platform-panel);color:inherit;font:inherit;cursor:pointer}',
  '.at-vcard:focus-visible{outline:3px solid var(--platform-gold,#b08a2e);outline-offset:2px}',
  '.at-vcard-thumb{position:relative;aspect-ratio:16/9;background:#0d1b16;display:grid;place-items:center;color:#8fbfae;font-size:20px}',
  '.at-vcard-thumb img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}',
  '.at-vcard-body{padding:8px 10px 10px}',
  '.at-vcard-body b{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;font-size:12.5px;line-height:1.55;font-weight:600}',
  '.at-vcard-body small{display:block;margin-top:6px;font-size:11px;opacity:.8}',
  '.at-video-slot{position:relative;width:100%;aspect-ratio:16/9;border-radius:14px;overflow:hidden;background:#0d1b16}',
  '.at-video-slot img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.75}',
  '.at-video-play{position:absolute;inset:0;display:grid;place-items:center;border:0;background:transparent;cursor:pointer}',
  '.at-video-play span{width:66px;height:66px;border-radius:50%;background:rgba(10,107,85,.94);color:#fff;display:grid;place-items:center;font-size:24px;box-shadow:0 6px 20px rgba(0,0,0,.35)}',
  'html[data-at-elder=1] .at-vcard-body b{font-size:14px}',
  '.at-watch-title{margin:14px 0 6px;font-size:1.05rem;line-height:1.7;font-weight:700}',
  '#px-watch .at-watch-title{font-size:1.05rem}',
  '#px-watch .at-watch-ch a{white-space:nowrap}',
  'html[data-at-elder=1] #px-watch .at-watch-title{font-size:1.25rem}'
 ].join('');
 document.head.append(st);
}
/* one iframe for the whole site: it is never moved in the DOM, so the video keeps playing while you change pages */
const dock=(()=>{
 let wrap=null,frame=null,titleEl=null,cur=null,mode='idle',fix=0;
 function build(){
  if(wrap)return;
  videoCss();
  wrap=mk('div','at-vdock');wrap.id='at-vdock';wrap.hidden=true;
  const head=mk('div','at-vdock-head');
  titleEl=mk('span','at-vdock-title','');
  const btns=mk('div','at-vdock-btns');
  const exp=mk('button','at-vdock-btn','⤢');exp.type='button';exp.id='at-vdock-expand';
  exp.setAttribute('aria-label',L('تكبير الفيديو','Expand the video'));exp.title=L('تكبير الفيديو','Expand the video');
  exp.addEventListener('click',()=>{if(cur&&location.hash!=='#/watch/'+cur.id)location.hash='#/watch/'+cur.id;else place()});
  const cls=mk('button','at-vdock-btn','✕');cls.type='button';cls.id='at-vdock-close';
  cls.setAttribute('aria-label',L('إغلاق الفيديو','Close the video'));cls.title=L('إغلاق الفيديو','Close the video');
  cls.addEventListener('click',()=>stop());
  btns.append(exp,cls);
  head.append(titleEl,btns);
  const box=mk('div','at-vdock-box');
  frame=mk('iframe');
  frame.setAttribute('allow','accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen');
  frame.setAttribute('allowfullscreen','');
  frame.setAttribute('referrerpolicy','strict-origin-when-cross-origin');
  frame.setAttribute('title',L('مشغل الفيديو','Video player'));
  box.append(frame);
  wrap.append(head,box);
  document.documentElement.append(wrap);
  addEventListener('resize',()=>{if(mode==='inline')place()},{passive:true});
 }
 function play(id,title,ch){
  build();
  fix=0;
  const v=vidById[id]||vidExtra[id]||{id:id,t:'',c:''};
  cur={id:id,title:title||v.t||'',ch:ch||v.ch||((chById[v.c]||{}).ar||'')};
  titleEl.textContent=cur.title;
  frame.title=cur.title;
  if(frame.dataset.vid!==id){
   frame.src='https://www.youtube-nocookie.com/embed/'+id+'?rel=0&hl=ar&modestbranding=1&playsinline=1&autoplay=1';
   frame.dataset.vid=id;
  }
  wrap.hidden=false;
  try{localStorage.setItem(VK,JSON.stringify({id:id,title:cur.title,ch:cur.ch,t:Date.now()}))}catch(e){}
  place();
 }
 function place(){
  if(!cur)return;
  const slot=document.getElementById('at-video-slot');
  if(!slot||!slot.offsetParent){mini();return}
  mode='inline';
  wrap.classList.remove('mini');
  const w=Math.round(slot.getBoundingClientRect().width)||320;
  const r=slot.getBoundingClientRect();
  wrap.style.width=w+'px';
  wrap.style.left=Math.round(r.left+(window.scrollX||0))+'px';
  wrap.style.top=Math.round(r.top+(window.scrollY||0))+'px';
  slot.style.height=Math.round(wrap.offsetHeight)+'px';
  /* a tap can nudge the page between measuring and painting; check once and re-place if it moved */
  if(fix<3){fix++;requestAnimationFrame(()=>{
   if(!cur||mode!=='inline')return;
   const a=slot.getBoundingClientRect(),b=wrap.getBoundingClientRect();
   if(Math.abs(a.left-b.left)>2||Math.abs(a.top-b.top)>2||Math.abs(a.width-b.width)>2)place();
  })}
 }
 function mini(){
  if(!cur)return;
  mode='mini';
  wrap.classList.add('mini');
  wrap.style.width='';wrap.style.left='';wrap.style.top='';
 }
 function stop(){
  if(frame){frame.src='about:blank';delete frame.dataset.vid}
  if(wrap)wrap.hidden=true;
  cur=null;mode='idle';
  try{localStorage.removeItem(VK)}catch(e){}
 }
 return {play:play,place:place,mini:mini,stop:stop,current:()=>cur,mode:()=>mode};
})();
function watchVideo(id,title,ch){vidExtra[id]={id:id,t:title||'',ch:ch||''};location.hash='#/watch/'+id}

let vidQ='',vidCh='all';
function videosSection(){
 videoCss();
 const sec=mk('section','platform-contact at-lib');sec.id='px-videos';sec.dataset.sectionHidden='true';
 sec.append(mk('h2','platform-section-heading',L('قصص دينية بالفيديو','Religious stories on video')));
 sec.append(mk('p','site-caption',L('قصص من قنوات معروفة باسم صاحبها، وكل فيديو على قناته زي ما هو. الفيديو بيفتح جوه الموقع، ولو نقلت لصفحة تانية بيكمل في نافذة صغيرة تحت. التشغيل محتاج نت، والمحتوى ملك أصحاب القنوات.','Stories from channels named after their owners, each video on its own channel. Videos play inside the site, and keep playing in a small window when you move to another page. Playback needs internet; the content belongs to its channels.')));
 const tools=mk('div','at-tools');
 const q=mk('input');q.type='search';q.id='at-vid-q';
 q.placeholder=L('ابحث في الفيديوهات…','Search the videos…');q.setAttribute('aria-label',L('بحث في الفيديوهات','Search the videos'));
 q.addEventListener('input',()=>{vidQ=q.value;drawVideos()});
 const sel=mk('select');sel.id='at-vid-ch';sel.setAttribute('aria-label',L('القناة','Channel'));
 const all=mk('option',null,L('كل القنوات','All channels'));all.value='all';sel.append(all);
 for(const c of (VID.channels||[])){const o=mk('option',null,c.short||c.ar);o.value=c.id;sel.append(o)}
 sel.addEventListener('change',()=>{vidCh=sel.value;drawVideos()});
 tools.append(q,sel);
 const cnt=mk('p','at-meta');cnt.id='at-vid-count';
 const grid=mk('div','at-videos-grid');grid.id='at-vid-grid';
 sec.append(tools,cnt,grid);
 return sec;
}
function drawVideos(){
 const grid=document.getElementById('at-vid-grid');if(!grid)return;
 const q=norm(vidQ);
 const items=(VID.videos||[]).filter(v=>(vidCh==='all'||v.c===vidCh)&&(!q||norm(v.t+' '+((chById[v.c]||{}).short||'')+' '+((chById[v.c]||{}).ar||'')).includes(q)));
 const cnt=document.getElementById('at-vid-count');
 if(cnt){const nch=new Set(items.map(v=>v.c)).size;cnt.textContent=L(num(items.length)+' فيديو من '+num(nch)+' قناة',items.length+' videos from '+nch+' channels')}
 grid.textContent='';
 if(!items.length){grid.append(mk('p','at-empty',L('مفيش فيديو مطابق. جرّب كلمة تانية أو اختَر «كل القنوات».','No video matches. Try another word or choose “All channels”.')));return}
 for(const v of items){
  const b=mk('button','at-vcard');b.type='button';
  const th=mk('div','at-vcard-thumb');th.append(document.createTextNode('▶'));
  const img=mk('img');img.loading='lazy';img.alt='';img.src='https://i.ytimg.com/vi/'+v.id+'/mqdefault.jpg';
  img.addEventListener('error',()=>img.remove());
  th.append(img);
  const body=mk('div','at-vcard-body');
  body.append(mk('b',null,v.t),mk('small',null,(chById[v.c]||{}).short||''));
  b.append(th,body);
  b.addEventListener('click',()=>{location.hash='#/watch/'+v.id});
  grid.append(b);
 }
}
function watchSection(){
 videoCss();
 const sec=mk('section','platform-contact at-lib');sec.id='px-watch';sec.dataset.sectionHidden='true';
 sec.dataset.atTitle=L('قصص بالفيديو','Stories on video');
 const box=mk('div');box.id='at-watch-box';
 sec.append(box);
 return sec;
}
function watchIdFromHash(){const m=/^#\/watch\/([A-Za-z0-9_-]+)/.exec(location.hash||'');return m?m[1]:null}
function paintWatch(){
 const box=document.getElementById('at-watch-box');if(!box)return;
 const id=watchIdFromHash();
 if(!id){box.textContent='';delete box.dataset.vid;return}
 if(box.dataset.vid!==id){
  const v=vidById[id]||vidExtra[id]||{id:id,t:'',c:''};
  const ch=chById[v.c]||null;
  box.dataset.vid=id;box.textContent='';
  const slot=mk('div','at-video-slot');slot.id='at-video-slot';
  const img=mk('img');img.alt='';img.src='https://i.ytimg.com/vi/'+id+'/hqdefault.jpg';
  const playB=mk('button','at-video-play');playB.type='button';
  playB.setAttribute('aria-label',L('تشغيل الفيديو','Play the video'));
  playB.append(mk('span',null,'▶'));
  playB.addEventListener('click',()=>dock.play(id,v.t,ch?ch.ar:(v.ch||'')));
  slot.append(img,playB);
  box.append(slot);
  if(v.t)box.append(mk('h2','at-watch-title',v.t));
  if(ch){
   const p=mk('p','site-caption at-watch-ch');p.append(document.createTextNode(ch.ar+' · '));
   const a=mk('a',null,L('القناة على يوتيوب ↗','The channel on YouTube ↗'));a.href=ch.url;a.target='_blank';a.rel='noopener noreferrer';p.append(a);box.append(p);
  }else if(v.ch){box.append(mk('p','site-caption',v.ch))}
  const row=mk('div','at-tools');
  const back=mk('button','file-button',L('رجوع للفيديوهات','Back to the videos'));back.type='button';
  back.addEventListener('click',()=>{location.hash='#/videos'});
  const yt=mk('a','file-button',L('افتح على يوتيوب ↗','Open on YouTube ↗'));yt.href='https://www.youtube.com/watch?v='+id;yt.target='_blank';yt.rel='noopener noreferrer';
  yt.style.textDecoration='none';yt.style.display='inline-flex';yt.style.alignItems='center';yt.style.padding='0 14px';
  row.append(back,yt);
  box.append(row);
  box.append(mk('p','site-caption',L('الفيديو من قناة على يوتيوب وملك صاحبها، وبيتعرض هنا من غير ما تسيب الموقع. لو قفلت التاب أو خرجت برّه الموقع، يوتيوب بيوقف التشغيل، وده حكم يوتيوب نفسه.','The video belongs to its YouTube channel and plays here without leaving the site. If you close the tab or leave the site, YouTube stops playback; that is how YouTube works.')));
 }
 const c=dock.current();
 if(c&&c.id!==id)dock.stop();
 else if(c&&c.id===id)dock.place();
}

/* ---------- حاسبة الزكاة ----------
   A calculation aid, not a fatwa. The nisab is stated in grams (85 g gold / 595 g silver) so it never goes
   stale, and the gram price is an input the reader sets himself: no price is baked into the site. */
const K_ZAK='athar-zakat-v1';
function zakatCss(){
 if(document.getElementById('at-zak-css'))return;
 const st=mk('style');st.id='at-zak-css';
 st.textContent='.at-zak{display:flex;flex-direction:column;gap:12px;margin:0 0 16px}'
  +'.at-zak-row{display:flex;flex-direction:column;gap:6px}'
  +'.at-zak-lab{font-size:.92em;font-weight:600}'
  +'.at-zak-row small{font-size:.8em;opacity:.7;font-weight:400}'
  +'.at-zak input,.at-zak select{width:100%;min-height:46px;padding:10px 12px;border-radius:12px;border:1px solid color-mix(in srgb,currentColor 25%,transparent);background:var(--platform-panel);color:inherit;font:inherit;font-size:16px}'
  +'.at-zak-out{display:flex;flex-direction:column;gap:6px;padding:12px 14px;border-radius:14px;background:var(--platform-soft);border:1px solid color-mix(in srgb,currentColor 18%,transparent)}'
  +'.at-zak-line{display:flex;justify-content:space-between;gap:12px;font-size:.93em;flex-wrap:wrap}'
  +'.at-zak-line b{font-weight:700}'
  +'.at-zak-total{margin-top:6px;padding-top:8px;border-top:1px solid color-mix(in srgb,currentColor 20%,transparent);font-size:1.02em}'
  +'.at-zak-due{font-size:1.15em;font-weight:800;color:var(--platform-green)}'
  +'.at-zak-note{font-size:.82em;opacity:.75;line-height:1.8;margin:0}'
  +'.at-zak-tools{display:flex;gap:10px;flex-wrap:wrap}';
 document.head.append(st);
}
function zakatSection(){
 zakatCss();
 const sec=mk('section','platform-contact at-lib');sec.id='px-zakat';sec.dataset.sectionHidden='true';
 sec.append(mk('h2','platform-section-heading',L('حاسبة الزكاة','Zakat calculator')));
 sec.append(mk('p','site-caption',L('حساب مساعد تعرف بيه زكاة مالك. مش فتوى: لو عندك ديون أو أصول معقدة اسأل عالم. الحساب بيتم على جهازك، مفيش حاجة بتتبعت لأي مكان.','A calculation aid. Not a fatwa: if you have debts or complicated assets, ask a scholar. Everything is worked out on your device; nothing is sent anywhere.')));
 const form=mk('div','at-zak');
 const row=(label,hint,id,ph)=>{
  const w=mk('label','at-zak-row');
  const sp=mk('span','at-zak-lab',label);
  if(hint)sp.append(mk('small',null,' · '+hint));
  const i=mk('input');i.type='number';i.min='0';i.step='any';i.id=id;i.setAttribute('inputmode','decimal');i.placeholder=ph||'0';
  w.append(sp,i);return w;
 };
 form.append(row(L('النقود والحسابات البنكية','Cash and bank accounts'),'','at-zak-cash',L('بالجنيه','in EGP')));
 form.append(row(L('الذهب','Gold'),L('الجرام','grams'),'at-zak-gold',L('الوزن بالجرام','weight in grams')));
 form.append(row(L('الفضة','Silver'),L('الجرام','grams'),'at-zak-silver',L('الوزن بالجرام','weight in grams')));
 form.append(row(L('عروض التجارة','Trade goods'),L('القيمة للبيع','sale value'),'at-zak-goods',L('قيمتها بالجنيه','value in EGP')));
 form.append(row(L('ديون عليك','Debts you owe'),L('تُخصم','deducted'),'at-zak-debts',L('بالجنيه','in EGP')));
 const pRow=(label,id)=>row(label,'','', '');
 const pg=row(L('سعر جرام الذهب النهارده','Gold price per gram today'),L('اكتبه انت','you set it'),'at-zak-gold-price',L('سعر الجرام بالجنيه','price per gram in EGP'));
 const ps=row(L('سعر جرام الفضة النهارده','Silver price per gram today'),L('اكتبه انت','you set it'),'at-zak-silver-price',L('سعر الجرام بالجنيه','price per gram in EGP'));
 form.append(pg,ps);
 /* أسعار مبدئية تقريبية عشان الحاسبة تشتغل من غير ما تدوّر على سعر. هو يقدر يعدّلها. */
 const DEF_GOLD=5300, DEF_SILVER=65;
 const setDef=(id,v)=>{const e=document.getElementById(id);if(e&&!e.value)e.value=v};
 try{const gi=pg.querySelector('input'),si2=ps.querySelector('input');if(gi&&!gi.value)gi.value=DEF_GOLD;if(si2&&!si2.value)si2.value=DEF_SILVER}catch(e){}
 const nw=mk('label','at-zak-row');
 const nl=mk('span','at-zak-lab',L('النصاب اللي تتبعه','Which nisab you follow'));
 const nsel=mk('select');nsel.id='at-zak-nisab';
 nsel.append(new Option(L('٨٥ جرام ذهب','85 grams of gold'),'gold'));
 nsel.append(new Option(L('٥٩٥ جرام فضة','595 grams of silver'),'silver'));
 nw.append(nl,nsel);form.append(nw);
 const out=mk('div','at-zak-out');out.id='at-zak-out';out.setAttribute('aria-live','polite');
 const tools=mk('div','at-zak-tools');
 const clr=mk('button','file-button',L('امسح الأرقام','Clear the numbers'));clr.type='button';
 tools.append(clr);
 sec.append(form,out,tools);
 sec.append(mk('p','at-zak-note',L('النصاب محسوب بالجرام: ٨٥ جرام من الذهب أو ٥٩٥ جرام من الفضة. سعر الجرام بيتغيّر كل يوم، فالسعر المكتوب مبدئي وتقريبي: عدّله لسعر اليوم اللي تعرفه. كل خانة لوحدها، وسيب اللي مش عندك فاضي. والزكاة ٢٫٥٪ من المال اللي عدّى عليه الحول وهو فوق النصاب.','The nisab is stated in grams: 85 g of gold or 595 g of silver. The gram price changes every day, so the price shown is only an approximate starting point: correct it to today’s price. Each field stands alone; leave empty what you do not hold. Zakat is 2.5% of wealth that has been held for a full lunar year above the nisab.')));
 const val=id=>{const e=document.getElementById(id);const v=e?parseFloat(e.value):0;return isFinite(v)&&v>0?v:0};
 const money=n=>n.toLocaleString('en-US',{maximumFractionDigits:2});
 const draw=()=>{
  const cash=val('at-zak-cash'),g=val('at-zak-gold'),si=val('at-zak-silver'),goods=val('at-zak-goods'),debts=val('at-zak-debts');
  const gp=val('at-zak-gold-price'),sp=val('at-zak-silver-price');
  const metal=document.getElementById('at-zak-nisab').value;
  const goldVal=g*gp,silverVal=si*sp;
  const total=cash+goldVal+silverVal+goods-debts;
  const nisabGrams=metal==='gold'?85:595;
  const price=metal==='gold'?gp:sp;
  const nisabMoney=price>0?nisabGrams*price:0;
  out.textContent='';
  const line=(a,b,cls)=>{const d=mk('div','at-zak-line'+(cls?' '+cls:''));d.append(mk('span',null,a),mk('b',null,b));out.append(d);return d};
  if(g>0||goldVal>0)line(L('قيمة الذهب','Gold value')+' ('+g+L(' جرام × ',' g × ')+(gp||'؟')+')',gp?money(goldVal):L('اكتب سعر الجرام','enter the gram price'));
  if(si>0||silverVal>0)line(L('قيمة الفضة','Silver value')+' ('+si+L(' جرام × ',' g × ')+(sp||'؟')+')',sp?money(silverVal):L('اكتب سعر الجرام','enter the gram price'));
  line(L('النقد','Cash'),money(cash));
  line(L('عروض التجارة','Trade goods'),money(goods));
  if(debts>0)line(L('ديون تُخصم','Debts deducted'),'− '+money(debts));
  line(L('إجمالي المال الزكوي','Total zakatable wealth'),money(total),'at-zak-total');
  if(nisabMoney>0)line(L('النصاب','Nisab')+' ('+nisabGrams+(metal==='gold'?L(' جرام ذهب',' g gold'):L(' جرام فضة',' g silver'))+' × '+price+')',money(nisabMoney));
  else line(L('النصاب','Nisab'),L('اكتب سعر جرام ','enter the price of ')+(metal==='gold'?L('الذهب','gold'):L('الفضة','silver')));
  const due=nisabMoney>0&&total>=nisabMoney?total*0.025:0;
  if(nisabMoney>0){
   if(due>0){const d=mk('div','at-zak-line at-zak-total');d.append(mk('span',null,L('الزكاة المستحقة (٢٫٥٪)','Zakat due (2.5%)')),mk('b','at-zak-due',money(due)));out.append(d)}
   else{const d=mk('div','at-zak-line at-zak-total');d.append(mk('span',null,L('المال أقل من النصاب، مفيش زكاة.','Below the nisab, so no zakat.')),mk('b',null,''));out.append(d)}
  }
 };
 setDef('at-zak-gold-price',DEF_GOLD);setDef('at-zak-silver-price',DEF_SILVER);
 form.addEventListener('input',draw);
 nsel.addEventListener('change',draw);
 clr.addEventListener('click',()=>{['at-zak-cash','at-zak-gold','at-zak-silver','at-zak-goods','at-zak-debts'].forEach(id=>{const e=document.getElementById(id);if(e)e.value=''});const g1=document.getElementById('at-zak-gold-price');if(g1)g1.value=DEF_GOLD;const s1=document.getElementById('at-zak-silver-price');if(s1)s1.value=DEF_SILVER;try{localStorage.removeItem(K_ZAK)}catch(e){}draw()});
 /* remember the numbers he typed so he does not retype them, on this device only */
 try{const saved=JSON.parse(localStorage.getItem(K_ZAK)||'null');if(saved){for(const k in saved){const e=document.getElementById(k);if(e)e.value=saved[k]}}}catch(e){}
 const remember=()=>{try{const o={};['at-zak-cash','at-zak-gold','at-zak-silver','at-zak-goods','at-zak-debts','at-zak-gold-price','at-zak-silver-price'].forEach(id=>{const e=document.getElementById(id);if(e&&e.value)o[id]=e.value});localStorage.setItem(K_ZAK,JSON.stringify(o))}catch(e){}};
 form.addEventListener('change',remember);
 setTimeout(draw,0);
 return sec;
}

/* ---------- أسماء الله الحسنى ----------
   The list and its order are the Tirmidhi 3507 narration; the meanings are al-Bayhaqi's from
   «الأسماء والصفات». Both are in names-data.js, copied from the source texts. */
function namesCss(){
 if(document.getElementById('at-names-css'))return;
 const st=mk('style');st.id='at-names-css';
 st.textContent='.at-names{display:flex;flex-direction:column;gap:10px;margin:0 0 14px}'
  +'.at-name{padding:12px 14px;border:1px solid color-mix(in srgb,currentColor 18%,transparent);border-radius:14px;background:var(--platform-panel)}'
  +'.at-name-t{display:block;font-size:1.12em;font-weight:700;margin:0 0 4px;color:var(--platform-green)}'
  +'.at-name-m{margin:0;font-size:.92em;line-height:1.9;opacity:.9}'
  +'html[data-at-elder=1] .at-name-t{font-size:1.35em}html[data-at-elder=1] .at-name-m{font-size:1.05em}';
 document.head.append(st);
}
function namesSection(){
 namesCss();
 const sec=mk('section','platform-contact at-lib');sec.id='px-names';sec.dataset.sectionHidden='true';
 sec.append(mk('h2','platform-section-heading',L('أسماء الله الحسنى','The most beautiful names of Allah')));
 sec.append(mk('p','site-caption',L('التسعة والتسعون اسمًا بترتيب رواية الترمذي (٣٥٠٧)، ومعانيها المختصرة من «الأسماء والصفات» للبيهقي.','The ninety-nine names in the order of the Tirmidhi narration (3507), with brief meanings from al-Bayhaqi’s «الأسماء والصفات».')));
 const list=mk('div','at-names');list.id='at-names-list';
 for(const [n,m] of (window.AT_NAMES||[])){
  const card=mk('article','at-name');
  card.append(mk('b','at-name-t',n),mk('p','at-name-m',m));
  list.append(card);
 }
 sec.append(list);
 sec.append(mk('p','at-zak-note',L('المعاني مختصرة من كلام البيهقي، وفيها أوجه ذكرها هو نفسه. وقائمة التسعة والتسعين بهذا الترتيب جاءت في حديث رواه الترمذي وحسّن إسناده بعض أهل العلم، وضعّفه آخرون؛ والأسماء نفسها ثابتة في القرآن والسنة، والمقصود هنا الإحصاء والتعلّم.','The meanings are condensed from al-Bayhaqi, including the alternatives he himself gives. The list of ninety-nine in this order comes from the narration reported by at-Tirmidhi, which some scholars graded acceptable and others weak; the names themselves are established in the Quran and the Sunnah, and the point here is to learn and take them to heart.')));
 return sec;
}

/* ---------- mount ---------- */
let mounted=false;
function mount(){
 if(mounted)return true;
 const nav=document.getElementById('platform-navigation'),main=document.querySelector('main.site-card');
 if(!nav||!main||!document.getElementById('site-contact'))return false;
 if(!document.getElementById('px-stories')){
  const f=main.querySelector('.site-footer');
  const add=(sec,hash,icon,title,sub,id)=>{if(f)main.insertBefore(sec,f);else main.append(sec);nav.append(navItem(hash,icon,title,sub,id))};
  add(storiesSection(),'#/stories','❐',L('قصص','Stories'),L('قصص القرآن بالآيات والتفسير','Quran stories with tafsir'),'nav-stories');
  add(radioSection(),'#/radio','◈',L('إذاعات','Radio'),L('القرآن من القاهرة والسعودية','Quran radio, Cairo and Saudi'),'nav-radio');
  add(prophetsSection(),'#/prophets','✧',L('الأنبياء','Prophets'),L('كل آية ذُكر فيها نبي','Every verse that names a prophet'),'nav-prophets');
  add(zakatSection(),'#/zakat','﷼',L('حاسبة الزكاة','Zakat calculator'),L('احسب زكاة مالك بنفسك','Work out the zakat on your wealth'),'nav-zakat');
  add(namesSection(),'#/names','✿',L('أسماء الله الحسنى','The 99 names'),L('بالمعاني المختصرة','With their brief meanings'),'nav-names');
  add(themeSection(),'#/theme','◐',L('المظهر','Theme'),L('شكل الموقع والألوان','The look and colours'),'nav-theme');
  add(elderSection(),'#/elder','☰',L('وضع كبار السن','Elderly mode'),L('خط وأزرار أكبر','Bigger text and buttons'),'nav-elder');
  add(shareSection(),'#/share','⇪',L('شارك الموقع','Share the site'),L('رابط الموقع','The site link'),'nav-share');
  add(seriesSection(),'#/series','✺',L('سلاسل دينية','Religious series'),L('سلاسل كاملة من الشيوخ','Complete series from the preachers'),'nav-series');
  if(typeof window.AT_PAGES_SECTION==='function'){add(window.AT_PAGES_SECTION(),'#/pages','❖',L('المصحف المطبوع','Printed mushaf'),L('صفحة صفحة زي المصحف','Page by page, like the mushaf'),'nav-pages')}
  add(videosSection(),'#/videos','▶',L('قصص بالفيديو','Stories on video'),L('قصص من قنوات باسم أصحابها','Stories from named channels'),'nav-videos');
  {const w=watchSection();const f2=main.querySelector('.site-footer');if(f2)main.insertBefore(w,f2);else main.append(w)}
  drawStoryList();drawKids();drawRadio();drawProphets();drawSeries();drawThemePage();drawVideos();assistant();
 }
 mounted=true;route();resumeCard();return true;
}
function tick(){if(mounted)return;try{mount()}catch(e){}}
new MutationObserver(tick).observe(document.body,{childList:true,subtree:true});
addEventListener('hashchange',()=>{try{if(!mounted){tick();return}route();resumeCard()}catch(e){}});
addEventListener('scroll',()=>{clearTimeout(resumeTimer);resumeTimer=setTimeout(()=>{saveResume();resumeCard()},700)},{passive:true});
/* «وقفت هنا»: the reader marks the verse himself; a marked verse always wins over the automatic save */
function markHere(verse){
 const sel=document.querySelector('.qr-surah.qr-selected .qr-number');
 const t=(verse.querySelector('.qr-ayah-number')||{}).textContent;
 const s=sel?dig(sel.textContent):0;
 const all=[...document.querySelectorAll('.qr-verses .qr-verse')];
 let a=dig(t)||0;
 if(!a){const i=all.indexOf(verse);if(i>=0)a=dig((all[0].querySelector('.qr-ayah-number')||{}).textContent)||1;if(i>0)a=(dig((all[0].querySelector('.qr-ayah-number')||{}).textContent)||1)+i}
 if(!s||!a)return false;
 set(K_RESUME,JSON.stringify({s,a,marked:1,t:Date.now()}));
 resumeCard();
 const b=verse.querySelector('.at-stop-btn');
 if(b){b.textContent=L('وقفت هنا ✓','Stopped here ✓');b.classList.add('is-on');setTimeout(()=>{b.textContent=L('وقفت هنا','Stopped here');b.classList.remove('is-on')},2500)}
 return true;
}
function paintStopButtons(){
 const r=readResume();
 for(const v of document.querySelectorAll('.qr-verses .qr-verse')){
  if(v.querySelector('.at-stop-btn'))continue;
  const b=mk('button','at-stop-btn',L('وقفت هنا','Stopped here'));
  b.type='button';b.setAttribute('aria-label',L('احفظ هذه الآية كموضع وقوفي','Save this verse as my stopping place'));
  const n=v.querySelector('.qr-ayah-number');
  if(n&&n.parentNode)n.parentNode.insertBefore(b,n.nextSibling);else v.append(b);
 }
 if(r&&r.marked){
  for(const v of document.querySelectorAll('.qr-verses .qr-verse')){
   const t=dig((v.querySelector('.qr-ayah-number')||{}).textContent)||0;
   const sel=document.querySelector('.qr-surah.qr-selected .qr-number');
   const s=sel?dig(sel.textContent):0;
   if(t===r.a&&s===r.s){const b=v.querySelector('.at-stop-btn');if(b)b.classList.add('is-marked')}
  }
 }
}
document.addEventListener('click',ev=>{
 const t=ev.target;
 const b=t&&t.closest?t.closest('.at-stop-btn'):null;
 if(!b)return;
 ev.preventDefault();ev.stopPropagation();
 const v=b.closest('.qr-verse');
 if(v)markHere(v);
},true);
new MutationObserver(()=>{try{paintStopButtons()}catch(e){}}).observe(document.body,{childList:true,subtree:true});
setTimeout(()=>{try{paintStopButtons()}catch(e){}},2000);
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a');
 const t=el?(el.textContent||''):'';
 const page=/الصفحة التالية|الصفحة السابقة|Next page|Previous page/i.test(t);
 const b=e.target.closest('.qr-directory .qr-surah, .qr-reader-head .file-button');
 if(b||page)setTimeout(()=>{saveResume();resumeCard()},900);
},true);
addEventListener('pagehide',()=>{try{saveResume()}catch(e){}});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){try{saveResume()}catch(e){}}});
let autoRestored=false;
function autoRestore(){
 if(autoRestored)return;
 const r=readResume();if(!r)return;
 if(document.body.dataset.page!=='mushaf')return;
 const sel=document.querySelector('.qr-surah.qr-selected .qr-number');
 const cur=sel?dig(sel.textContent):0;
 if(cur===r.s&&!document.getElementById('at-resume-need')){autoRestored=true;return}
 autoRestored=true;
 try{jumpTo(r.s,r.a)}catch(e){}
}
setTimeout(autoRestore,2500);
setTimeout(autoRestore,6000);
tick();
})();
