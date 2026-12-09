/* Athar Tayeb: Hijri calendar (Umm al-Qura). Adds a home card and a month view.
   Dates come from the browser's own Umm al-Qura calendar data (Intl, islamic-umalqura),
   so month lengths are the official Umm al-Qura ones rather than a naive arithmetic conversion.
   Existing features, routes and saved data are untouched. */
(()=>{
'use strict';
if(window.__atHijri)return;window.__atHijri=true;
const TZ='Africa/Cairo';
const en=()=>document.documentElement.lang==='en';
const L=(a,e)=>en()?e:a;
const ARD='٠١٢٣٤٥٦٧٨٩';
const ar=s=>String(s).replace(/[0-9]/g,d=>ARD[+d]);
const DAY=864e5;

let HF=null;
try{HF=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',year:'numeric',timeZone:TZ})}catch(e){}
function tabular(t){ /* fallback only: arithmetic Islamic calendar (30-year cycle) */
 const jd=Math.floor(t/DAY)+2440588+1;
 const l=jd-1948440+10632, n=Math.floor((l-1)/10631);
 let r=l-10631*n+354;
 const j=Math.floor((10985-r)/5316)*Math.floor((50*r)/17719)+Math.floor(r/5670)*Math.floor((43*r)/15238);
 r=r-Math.floor((30-j)/15)*Math.floor((17719*j)/50)-Math.floor(j/16)*Math.floor((15238*j)/43)+29;
 const m=Math.floor((24*r)/709), d=r-Math.floor((709*m)/24);
 return {y:30*n+j-30,m:m,d:d};
}
function hij(d){
 if(HF){try{const o={};for(const p of HF.formatToParts(d))if(p.type!=='literal')o[p.type]=parseInt(p.value,10);
  if(o.year&&o.year<1600)return {y:o.year,m:o.month,d:o.day}}catch(e){}}
 return tabular(d.getTime());
}
let MF=null,GF=null;
try{MF=new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',{month:'long',timeZone:TZ})}catch(e){}
try{GF=new Intl.DateTimeFormat('ar-EG',{day:'numeric',month:'long',year:'numeric',timeZone:TZ})}catch(e){}
const monthName=d=>{if(MF){try{return MF.format(d)}catch(e){}}return ''};
const gregText=d=>{if(GF){try{return GF.format(d)}catch(e){}}return d.toISOString().slice(0,10)};
const NOON=h=>new Date(Date.UTC(h.getUTCFullYear(),h.getUTCMonth(),h.getUTCDate(),12));
const today=()=>NOON(new Date());

const cache=new Map();
function month(y,m){
 const key=y+'/'+m;
 if(cache.has(key))return cache.get(key);
 const est=Date.UTC(622,6,19)+Math.round(((y-1)*354.367072+(m-1)*29.530588))*DAY;
 let d=new Date(est-46*DAY),first=null;
 for(let i=0;i<110;i++){
  const h=hij(d);
  if(h.y===y&&h.m===m&&h.d===1){first=new Date(d);break}
  d=new Date(d.getTime()+DAY);
 }
 if(!first){const out={y,m,name:'',days:[]};cache.set(key,out);return out}
 const days=[];
 for(let i=0;i<32;i++){
  const g=new Date(first.getTime()+i*DAY),h=hij(g);
  if(!(h.y===y&&h.m===m))break;
  days.push({h:h.d,g,wd:(g.getUTCDay()+1)%7});
 }
 const out={y,m,name:monthName(first),days};
 cache.set(key,out);
 return out;
}

const css=document.createElement('style');
css.textContent=[
 '.at-hj-tile{background:var(--platform-panel,#fffdf6);border:1px solid rgba(201,162,74,.35);border-radius:16px;min-height:92px;display:flex;gap:12px;padding:18px;text-align:start;align-items:center;font:inherit;color:inherit;cursor:pointer;width:100%}',
 '.at-hj-tile .at-hj-ico{display:flex;align-items:center;justify-content:center;flex:0 0 auto;line-height:1}',
 '.at-hj-tile b{display:block;font-size:15px;line-height:1.5}',
 '.at-hj-tile small{display:block;opacity:.72;font-size:12px;line-height:1.6;margin-top:2px}',
 '.at-hj-tile:focus-visible{outline:3px solid #c9a24a;outline-offset:2px}',
 '@media(max-width:700px){.at-hj-tile{min-height:90px;padding:14px 12px;border-radius:13px;gap:9px}.at-hj-tile b{font-size:13px}.at-hj-tile .at-hj-ico svg{width:19px;height:19px}}',
 '.at-hj{position:fixed;inset:0;z-index:9998;background:rgba(16,28,25,.55);display:flex;align-items:center;justify-content:center;padding:12px}',
 '.at-hj[hidden]{display:none}',
 '.at-hj-sheet{background:var(--platform-panel,#fff);color:inherit;width:100%;max-width:520px;max-height:92vh;overflow:auto;border-radius:18px;padding:16px;box-shadow:0 18px 60px rgba(0,0,0,.35);border:1px solid rgba(201,162,74,.35)}',
 '.at-hj-head{display:flex;align-items:flex-start;gap:10px}',
 '.at-hj-head .at-hj-today{flex:1;text-align:center}',
 '.at-hj-head .at-hj-today b{display:block;font-size:19px;line-height:1.6}',
 '.at-hj-head .at-hj-today span{display:block;font-size:13px;opacity:.7}',
 '.at-hj-x{flex:0 0 auto;min-width:40px;min-height:40px;border-radius:12px;border:1px solid rgba(201,162,74,.4);background:transparent;color:inherit;font:inherit;font-size:17px;cursor:pointer}',
 '.at-hj-nav{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:14px 0 8px}',
 '.at-hj-nav b{font-size:16px}',
 '.at-hj-nav button{min-width:40px;min-height:40px;border-radius:12px;border:1px solid rgba(201,162,74,.4);background:transparent;color:inherit;font:inherit;font-size:17px;cursor:pointer}',
 '.at-hj-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}',
 '.at-hj-wd{text-align:center;font-size:11px;opacity:.6;padding:4px 0}',
 '.at-hj-cell{aspect-ratio:1;border-radius:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;border:1px solid transparent;line-height:1.1}',
 '.at-hj-cell b{font-size:14px;font-weight:600}',
 '.at-hj-cell span{font-size:9.5px;opacity:.55}',
 '.at-hj-cell.on{background:var(--platform-tint,#e6f0eb);border-color:var(--platform-green,#285e50)}',
 '.at-hj-cell.on b{font-weight:800}',
 '.at-hj-foot{display:flex;justify-content:center;margin-top:12px}',
 '.at-hj-foot button{min-height:40px;padding:6px 18px;border-radius:12px;border:0;background:var(--platform-green,#285e50);color:#fff;font:inherit;font-weight:700;cursor:pointer}',
 'html[data-theme=dark] .at-hj-foot button{color:#10201a}'
].join('');
document.head.append(css);

const WD=L(['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'],['Sat','Sun','Mon','Tue','Wed','Thu','Fri']);

function build(){
 const gridEl=document.querySelector('.qr-nav');
 if(!gridEl)return;
 if(document.getElementById('at-hj'))return;
 const box=document.createElement('div');box.id='at-hj';box.className='at-hj';box.hidden=true;
 box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',L('التقويم الهجري','Hijri calendar'));
 const sheet=document.createElement('div');sheet.className='at-hj-sheet';
 const head=document.createElement('div');head.className='at-hj-head';
 const tbox=document.createElement('div');tbox.className='at-hj-today';
 const tb=document.createElement('b'),ts=document.createElement('span');
 tbox.append(tb,ts);
 const x=document.createElement('button');x.type='button';x.className='at-hj-x';x.setAttribute('aria-label',L('إغلاق','Close'));x.textContent='✕';
 head.append(tbox,x);
 const nav=document.createElement('div');nav.className='at-hj-nav';
 const prev=document.createElement('button');prev.type='button';prev.setAttribute('aria-label',L('الشهر السابق','Previous month'));prev.textContent='›';
 const title=document.createElement('b');
 const next=document.createElement('button');next.type='button';next.setAttribute('aria-label',L('الشهر التالي','Next month'));next.textContent='‹';
 nav.append(prev,title,next);
 const grid=document.createElement('div');grid.className='at-hj-grid';
 const foot=document.createElement('div');foot.className='at-hj-foot';
 const tbtn=document.createElement('button');tbtn.type='button';tbtn.textContent=L('اليوم','Today');
 foot.append(tbtn);
 sheet.append(head,nav,grid,foot);box.append(sheet);document.body.append(box);

 const now=hij(today());
 let vy=now.y,vm=now.m;
 const tname=monthName(today());
 tb.textContent=ar(now.d)+' '+tname+' '+ar(now.y)+'هـ';
 ts.textContent=gregText(today())+'م';

 function paint(){
  const mo=month(vy,vm);
  title.textContent=(mo.name||monthName(today()))+' '+ar(vy);
  grid.textContent='';
  for(const w of WD){const c=document.createElement('div');c.className='at-hj-wd';c.textContent=w;grid.append(c)}
  const lead=mo.days.length?mo.days[0].wd:0;
  for(let i=0;i<lead;i++){const c=document.createElement('div');c.className='at-hj-cell';grid.append(c)}
  for(const day of mo.days){
   const c=document.createElement('div');c.className='at-hj-cell';
   const b=document.createElement('b');b.textContent=ar(day.h);
   const s=document.createElement('span');s.textContent=ar(day.g.getUTCDate());
   if(day.h===now.d&&vm===now.m&&vy===now.y)c.classList.add('on');
   c.append(b,s);grid.append(c);
  }
 }
 paint();
 const open=()=>{box.hidden=false;try{x.focus()}catch(e){}};
 const close=()=>{box.hidden=true;try{tile.focus()}catch(e){}};
 x.onclick=close;
 box.onclick=e=>{if(e.target===box)close()};
 addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden)close()});
 prev.onclick=()=>{vm--;if(vm<1){vm=12;vy--}paint()};
 next.onclick=()=>{vm++;if(vm>12){vm=1;vy++}paint()};
 tbtn.onclick=()=>{vy=now.y;vm=now.m;paint()};

 const tile=document.createElement('button');
 tile.type='button';tile.id='at-hj-tile';tile.className='at-hj-tile';
 const ico=document.createElement('span');ico.className='at-hj-ico';ico.setAttribute('aria-hidden','true');
 ico.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="3"></rect><path d="M3 10h18M8 3v4M16 3v4"></path><path d="M12 13.5v2.5h2"></path></svg>';
 const lab=document.createElement('span');
 const b=document.createElement('b');b.textContent=L('التقويم الهجري','Hijri calendar');
 const sm=document.createElement('small');sm.textContent=ar(now.d)+' '+tname+' '+ar(now.y)+'هـ';
 const sm2=document.createElement('small');sm2.style.opacity='.55';sm2.textContent=gregText(today())+'م';
 lab.append(b,sm,sm2);
 tile.append(ico,lab);
 tile.onclick=open;
 const rem=document.getElementById('at-rem');
 if(rem&&rem.parentElement===gridEl)rem.after(tile);else gridEl.append(tile);
}
function refresh(){try{build()}catch(e){}}
new MutationObserver(refresh).observe(document.body,{childList:true,subtree:true});
refresh();
})();
