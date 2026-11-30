/* Athar Tayeb v34: "add to home screen" button. Adds behaviour only; existing features and saved data are untouched. */
(()=>{
'use strict';
if(window.__atInstall)return;window.__atInstall=true;
const en=()=>document.documentElement.lang==='en';
const L=(a,e)=>en()?e:a;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const ua=navigator.userAgent||'';
const ios=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let deferred=null;
const head=document.head;
if(!document.querySelector('link[rel=manifest]')){const l=document.createElement('link');l.rel='manifest';l.href='./manifest.webmanifest';head.append(l)}
if(!document.querySelector('link[rel=apple-touch-icon]')){const l=document.createElement('link');l.rel='apple-touch-icon';l.href='./apple-touch-icon.png';head.append(l)}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;refresh()});
window.addEventListener('appinstalled',()=>{deferred=null;try{localStorage.setItem('at-installed','1')}catch(e){}refresh();toast(L('تم إضافة الموقع إلى الشاشة الرئيسية','Added to your home screen'))});
const css=document.createElement('style');
css.textContent='.at-inst-card{margin:14px 0;padding:16px;border:1px solid rgba(201,162,74,.55);border-radius:16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}.at-inst-card img{width:48px;height:48px;border-radius:12px;flex:none}.at-inst-card b{display:block}.at-inst-btn{min-height:44px;padding:10px 18px;border-radius:12px;border:0;background:#0a6b55;color:#fff;font:inherit;font-weight:700;cursor:pointer}.at-inst-btn:focus-visible{outline:3px solid #c9a24a;outline-offset:3px}.at-inst-steps{flex-basis:100%;margin:6px 0 0;line-height:1.9}.at-inst-float{position:fixed;inset-inline:12px;bottom:12px;z-index:9998;max-width:420px;margin-inline:auto;background:#0a6b55;color:#fff;border-radius:16px;padding:12px 14px;display:flex;gap:10px;align-items:center;box-shadow:0 6px 24px rgba(0,0,0,.35)}.at-inst-float img{width:40px;height:40px;border-radius:10px;flex:none}.at-inst-float span{flex:1;font-size:.95rem}.at-inst-float button{min-height:40px;border-radius:10px;border:0;font:inherit;cursor:pointer}.at-inst-float .go{background:#c9a24a;color:#1b1b1b;font-weight:700;padding:0 14px}.at-inst-float .x{background:transparent;color:#fff;font-size:1.3rem;padding:0 8px}.at-inst-toast{position:fixed;bottom:18px;inset-inline:0;margin:auto;width:max-content;max-width:90vw;background:#222;color:#fff;padding:10px 16px;border-radius:12px;z-index:9999}';
head.append(css);
function toast(t){const d=document.createElement('div');d.className='at-inst-toast';d.setAttribute('role','status');d.textContent=t;document.body.append(d);setTimeout(()=>d.remove(),4000)}
function steps(){
 if(ios)return L('على الآيفون: افتح الموقع من متصفح Safari، اضغط زر المشاركة (المربع والسهم لأعلى)، ثم اختر «إضافة إلى الشاشة الرئيسية».','On iPhone: open this site in Safari, tap the Share button (square with an arrow), then choose "Add to Home Screen".');
 return L('اضغط على قائمة المتصفح (⋮ أو ⋯) ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية». إذا لم تجدها افتح الموقع من Chrome.','Open the browser menu (⋮ or ⋯), then choose "Install app" or "Add to Home Screen". If you do not see it, open the site in Chrome.');
}
async function install(card){
 if(deferred){const p=deferred;deferred=null;try{await p.prompt();await p.userChoice}catch(e){}refresh();return}
 let s=card.querySelector('.at-inst-steps');
 if(!s){s=document.createElement('p');s.className='at-inst-steps';card.append(s)}
 s.textContent=steps();
}
function card(){
 const f=document.querySelector('.site-footer');
 let c=document.getElementById('at-install');
 if(standalone()){if(c)c.remove();return}
 if(!f||c)return;
 c=document.createElement('div');c.id='at-install';c.className='at-inst-card';
 const img=new Image();img.src='./icon-192.png';img.alt='';
 const t=document.createElement('div');t.style.flex='1';
 t.innerHTML='<b></b><small></small>';
 t.firstChild.textContent=L('أضف أثر طيّب إلى شاشة هاتفك','Add Athar Tayeb to your home screen');
 t.lastChild.textContent=L('يفتح مثل التطبيق، ويعمل بدون إنترنت بعد أول فتح.','Opens like an app and works offline after the first visit.');
 const b=document.createElement('button');b.type='button';b.className='at-inst-btn';b.textContent=L('إضافة إلى الشاشة الرئيسية','Add to home screen');
 b.onclick=()=>install(c);
 c.append(img,t,b);f.prepend(c);
}
function floating(){
 let fl=document.getElementById('at-install-float');
 if(standalone()||!deferred){if(fl)fl.remove();return}
 let dis=0;try{dis=+localStorage.getItem('at-install-dismissed')||0}catch(e){}
 if(fl||Date.now()-dis<7*864e5)return;
 fl=document.createElement('div');fl.id='at-install-float';fl.className='at-inst-float';
 const img=new Image();img.src='./icon-192.png';img.alt='';
 const s=document.createElement('span');s.textContent=L('أضف الموقع إلى الشاشة الرئيسية كتطبيق','Add this site to your home screen as an app');
 const go=document.createElement('button');go.className='go';go.type='button';go.textContent=L('إضافة','Add');
 go.onclick=()=>{fl.remove();install(document.body)};
 const x=document.createElement('button');x.className='x';x.type='button';x.setAttribute('aria-label',L('إغلاق','Close'));x.textContent='×';
 x.onclick=()=>{try{localStorage.setItem('at-install-dismissed',String(Date.now()))}catch(e){}fl.remove()};
 fl.append(img,s,go,x);document.body.append(fl);
}
function refresh(){try{card();floating()}catch(e){}}
new MutationObserver(refresh).observe(document.body,{childList:true,subtree:true});
refresh();
})();
