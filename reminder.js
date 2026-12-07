/* Athar Tayeb v37: gentle welcome-back message and an optional reminder. Adds behaviour only; existing features and saved data are never changed.
   Welcome-back works fully on this device. The closed-site reminder is opt-in, off by default, and the site works the same if its server is off. */
(()=>{
'use strict';
if(window.__atRemind)return;window.__atRemind=true;
const SERVER='https://athar-reminder.kareememad12007925.workers.dev';
const PUB='BIg964PwY1fpjL7VwycGTwIQKN-ZCOdz4ZBopXJAVD7crAU_VJnLgYic_YOIPawfzI6l_fKgi-VzjOb4f6YrkdA';
const KEY='at.rem.v1',DAY=864e5;
const en=()=>document.documentElement.lang==='en';
const L=(a,e)=>en()?e:a;
let S={last:0,on:false,hour:20,time:'',synced:0};
try{const p=JSON.parse(localStorage.getItem(KEY));if(p&&typeof p==='object')S={...S,...p}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(S.time))S.time=String(S.hour).padStart(2,'0')+':00';
const prev=S.last;S.last=Date.now();save();
const days=prev?Math.floor((Date.now()-prev)/DAY):0;
const ok=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
function key(b){const p='='.repeat((4-b.length%4)%4);const r=atob((b+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(r,c=>c.charCodeAt(0))}
function utcMin(){const t=S.time.split(':');const d=new Date();d.setHours(+t[0],+t[1],0,0);return d.getUTCHours()*60+d.getUTCMinutes()}
async function post(path,sub){const r=await fetch(SERVER+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({sub:sub.toJSON(),min:utcMin(),hour:Math.floor(utcMin()/60)})});if(!r.ok)throw new Error('server '+r.status);return r.json()}
async function getSub(create){const reg=await navigator.serviceWorker.ready;let s=await reg.pushManager.getSubscription();if(!s&&create)s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key(PUB)});return s}
async function sync(){if(!S.on||!ok()||Notification.permission!=='granted')return;if(Date.now()-S.synced<6*36e5)return;try{const s=await getSub(false);if(!s)return;await post('/sync',s);S.synced=Date.now();save()}catch(e){}}
const css=document.createElement('style');
css.textContent='.at-wb{position:fixed;inset-inline:12px;bottom:12px;z-index:9997;max-width:440px;margin-inline:auto;background:#fffdf6;color:#1c2b24;border:1px solid rgba(201,162,74,.7);border-radius:16px;padding:14px 16px;box-shadow:0 6px 24px rgba(0,0,0,.25);line-height:1.8}.at-wb{bottom:12px}.at-wb b{display:block;margin-bottom:2px}.at-wb .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.at-wb button,.at-rem-card button{min-height:44px;padding:8px 16px;border-radius:12px;border:0;font:inherit;cursor:pointer}.at-wb .go,.at-rem-card .go{background:#0a6b55;color:#fff;font-weight:700}.at-wb .later,.at-rem-card .alt{background:transparent;color:inherit;border:1px solid rgba(10,107,85,.5)}.at-wb button:focus-visible,.at-rem-card button:focus-visible{outline:3px solid #c9a24a;outline-offset:2px}.at-rem-card{margin:14px 0;padding:16px;border:1px solid rgba(201,162,74,.55);border-radius:16px;line-height:1.9}.at-rem-tile{background:var(--platform-panel,#fffdf6);border:1px solid rgba(201,162,74,.35);border-radius:16px;min-height:92px;display:flex;gap:12px;padding:18px;text-align:start;align-items:center;font:inherit;color:inherit;cursor:pointer;width:100%}.at-rem-tile .at-rem-ico{display:flex;align-items:center;justify-content:center;flex:0 0 auto;line-height:1}.at-rem-tile b{display:block;font-size:15px;line-height:1.5}.at-rem-tile small{display:block;opacity:.72;font-size:12px;line-height:1.6;margin-top:2px}.at-rem-tile:focus-visible{outline:3px solid #c9a24a;outline-offset:2px}.at-rem-panel{margin:0 0 18px;padding:16px;border:1px solid rgba(201,162,74,.55);border-radius:16px;line-height:1.9;background:var(--platform-panel,#fffdf6)}.at-rem-panel[hidden]{display:none}@media(max-width:700px){.at-rem-tile{min-height:90px;padding:14px 12px;border-radius:13px;gap:9px}.at-rem-tile b{font-size:13px}.at-rem-tile .at-rem-ico{font-size:19px}}.at-rem-card b{display:block}.at-rem-card .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px}.at-rem-card select,.at-rem-card input[type=time]{min-height:44px;padding:6px 10px;font:inherit;border-radius:10px}.at-rem-msg{margin:6px 0 0;font-size:.95rem}.at-rem-on{font-weight:600}';
document.head.append(css);
function plan(){try{const p=JSON.parse(localStorage.getItem('quran.plan.v1'));if(p&&Array.isArray(p.done)&&p.days>p.done.length)return p}catch(e){}return null}
function mark(){try{const m=JSON.parse(localStorage.getItem('quran.mark.v1'));return m&&m.s&&m.v?m:null}catch(e){return null}}
function welcome(){
 if(days<2||document.getElementById('at-wb'))return;
 const w=document.createElement('div');w.id='at-wb';w.className='at-wb';w.setAttribute('role','status');
 const n=days>=30?L('مدة','a while'):days;
 const t=document.createElement('b');t.textContent=L('أهلًا بعودتك','Welcome back');
 const p=document.createElement('div');
 p.textContent=en()?'It has been '+(days>=30?'a while':days+' days')+'. No worries, what matters is that you are here. Continue gently from where you stopped.':(days>=30?'مرّ وقت منذ آخر زيارة. ':'مرّت '+days+' أيام منذ آخر زيارة. ')+'لا بأس، المهم أنك رجعت. تابع بهدوء من حيث توقفت.';
 const row=document.createElement('div');row.className='row';
 const go=document.createElement('button');go.type='button';go.className='go';go.textContent=L('تابع من حيث توقفت','Continue where I stopped');
 const later=document.createElement('button');later.type='button';later.className='later';later.textContent=L('لاحقًا','Later');
 go.onclick=()=>{w.remove();if(plan()){location.hash='#/khatma'}else if(mark()){const r=document.querySelector('.platform-resume');if(r)r.click()}};
 later.onclick=()=>w.remove();
 row.append(go,later);w.append(t,p,row);document.body.append(w);
 const fit=()=>{if(!w.isConnected){clearInterval(iv);return}const f=document.getElementById('at-install-float');w.style.bottom=f?(f.offsetHeight+24)+'px':'12px'};const iv=setInterval(fit,600);fit();
}
const painters=new Set();
function repaint(){for(const p of [...painters]){if(!p.root.isConnected){painters.delete(p);continue}p.paint()}}
function control(){
 const row=document.createElement('div');row.className='row';
 const lab=document.createElement('label');lab.textContent=L('وقت التذكير: ','Reminder time: ');const sel=document.createElement('input');sel.type='time';sel.step=60;sel.required=true;sel.value=S.time;lab.append(sel);
 const btn=document.createElement('button');btn.type='button';btn.className='go';
 const test=document.createElement('button');test.type='button';test.className='alt';test.textContent=L('جرّب إشعارًا الآن','Send a test now');
 const msg=document.createElement('p');msg.className='at-rem-msg';msg.setAttribute('role','status');
 const stat=document.createElement('p');stat.className='at-rem-msg at-rem-on';
 const paint=()=>{stat.textContent=S.on?L('✓ التذكير مفعّل الساعة '+S.time+'. يصلك تذكير كل يوم لأول ثلاثة أيام غياب، ثم كل 4 أيام، ويتوقف فور عودتك. يمكنك إيقافه من الزر.','✓ Reminder is on at '+S.time+'. You get one a day for the first three days away, then one every 4 days, and it stops as soon as you return. Turn it off with the button.'):'';stat.hidden=!S.on;btn.textContent=S.on?L('إيقاف التذكير','Turn reminder off'):L('تفعيل التذكير','Turn reminder on');test.hidden=!S.on;if(document.activeElement!==sel)sel.value=S.time};
 painters.add({root:row,paint});paint();
 sel.onchange=async()=>{if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(sel.value)){sel.value=S.time;return}S.time=sel.value;S.hour=+sel.value.slice(0,2);S.synced=0;save();repaint();if(S.on){try{const s=await getSub(false);if(s){await post('/sync',s);S.synced=Date.now();save();msg.textContent=L('تم تحديث الوقت.','Time updated.')}}catch(e){msg.textContent=L('تعذر الاتصال الآن. حاول لاحقًا.','Could not connect now. Try again later.')}}};
 btn.onclick=async()=>{
  msg.textContent='';
  if(S.on){btn.disabled=true;try{const s=await getSub(false);if(s){try{await fetch(SERVER+'/unsub',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({sub:s.toJSON()})})}catch(e){}await s.unsubscribe()}}catch(e){}S.on=false;save();repaint();btn.disabled=false;msg.textContent=L('تم إيقاف التذكير.','Reminder is off.');return}
  if(!ok()){msg.textContent=/iPad|iPhone|iPod/.test(navigator.userAgent)?L('على الآيفون: أضف الموقع إلى الشاشة الرئيسية ثم افتحه من الأيقونة لتفعيل التذكير.','On iPhone: add the site to your Home Screen, then open it from the icon to turn the reminder on.'):L('هذا المتصفح لا يدعم التذكير. جرّب Chrome.','This browser does not support reminders. Try Chrome.');return}
  btn.disabled=true;msg.textContent=L('جارٍ التفعيل…','Turning on…');
  try{
   const perm=await Notification.requestPermission();
   if(perm!=='granted'){msg.textContent=L('لم يُسمح بالإشعارات. يمكنك السماح بها من إعدادات المتصفح ثم المحاولة مرة أخرى.','Notifications were not allowed. You can allow them in browser settings and try again.');btn.disabled=false;return}
   const s=await getSub(true);await post('/sync',s);S.on=true;S.synced=Date.now();save();repaint();
   msg.textContent=L('تم تفعيل التذكير.','Reminder is on.');
  }catch(e){msg.textContent=L('تعذر التفعيل الآن. الموقع يعمل كالمعتاد، حاول لاحقًا.','Could not turn it on now. The site works as usual, try again later.')}
  btn.disabled=false;
 };
 test.onclick=async()=>{test.disabled=true;msg.textContent=L('جارٍ الإرسال…','Sending…');
  const send=async()=>{const s=await getSub(false);if(!s)throw new Error('nosub');const r=await fetch(SERVER+'/test',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({sub:s.toJSON()})});if(!r.ok)throw new Error('http'+r.status);return r.json()};
  const code=()=>{try{return j&&typeof j.code!=='undefined'?String(j.code):''}catch(e){return ''}};
  let j=null;
  try{
   if(!('Notification' in window)){msg.textContent=L('هذا المتصفح لا يدعم الإشعارات.','This browser does not support notifications.');test.disabled=false;return}
   if(Notification.permission!=='granted'){const perm=await Notification.requestPermission();if(perm!=='granted'){msg.textContent=L('الإشعارات موقوفة لهذا الموقع من إعدادات المتصفح. اسمح بها ثم جرّب مرة أخرى.','Notifications are blocked for this site in your browser settings. Allow them, then try again.');test.disabled=false;return}}
   try{j=await send()}catch(e){j={ok:false}}
   if(!j.ok){try{const reg=await navigator.serviceWorker.ready;const old=await reg.pushManager.getSubscription();if(old){try{await fetch(SERVER+'/unsub',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({sub:old.toJSON()})})}catch(e){}await old.unsubscribe()}const s2=await getSub(true);await post('/sync',s2);S.synced=Date.now();save();j=await send()}catch(e){}}
   msg.textContent=j.ok?L('أُرسل الإشعار. سيصل خلال لحظات.','Sent. It should arrive in a moment.'):(code()?L('تعذر الإرسال الآن ('+code()+'). التذكير نفسه ما زال مفعّلًا.','Could not send now ('+code()+'). The reminder itself stays on.'):L('تعذر الإرسال الآن. التذكير نفسه ما زال مفعّلًا.','Could not send now. The reminder itself stays on.'));
  }catch(e){msg.textContent=L('تعذر الإرسال الآن.','Could not send now.')}
  test.disabled=false};
 row.append(lab,btn,test);const wrap=document.createElement('div');wrap.append(row,stat);return {row:wrap,msg};
}
function card(){
 const grid=document.querySelector('.qr-nav'),f=document.querySelector('.site-footer');
 if((!grid&&!f)||document.getElementById('at-rem'))return;
 const tile=document.createElement('button');tile.type='button';tile.id='at-rem';tile.className='at-rem-tile';tile.setAttribute('aria-expanded','false');tile.setAttribute('aria-controls','at-rem-panel');
 const ico=document.createElement('span');ico.className='at-rem-ico';ico.setAttribute('aria-hidden','true');ico.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"></path><path d="M13.7 20a2 2 0 0 1-3.4 0"></path></svg>';
 const lab=document.createElement('span');lab.className='at-rem-lab';
 const b=document.createElement('b');b.textContent=L('تذكير هادئ بالقراءة','A gentle reading reminder');
 const sub=document.createElement('small');
 lab.append(b,sub);
 const panel=document.createElement('div');panel.id='at-rem-panel';panel.className='at-rem-panel at-rem-card';panel.hidden=true;
 const pt=document.createElement('b');pt.textContent=L('تذكير هادئ بالقراءة','A gentle reading reminder');
 const d=document.createElement('div');d.textContent=L('إشعار هادئ في الدقيقة التي تختارها إذا غبت عن الموقع نحو يوم، حتى لو كان الموقع مغلقًا. اختياري. إن غبت يصلك تذكير كل يوم لأول ثلاثة أيام، ثم كل 4 أيام، ويتوقف فور عودتك أو عند إيقافه. يُحفظ فقط عنوان الإشعار على جهازك ووقت التذكير الذي اخترته، دون أي بيانات قراءة. الموقع يعمل كاملًا بدونه.','A calm notification at the exact minute you choose if you have been away for about a day, even when the site is closed. Optional. If you stay away you get one every day for the first three days, then one every 4 days, and it stops as soon as you return or turn it off. Only your device notification address and the chosen time are stored, never your reading data. The site works fully without it.');
 const k=control();panel.append(pt,d,k.row,k.msg);
 const paintSub=()=>{sub.textContent=S.on?L('مفعّل · '+S.time,'On · '+S.time):L('اختياري · اضغط للضبط','Optional · tap to set up')};
 painters.add({root:tile,paint:paintSub});paintSub();
 tile.onclick=()=>{const open=panel.hidden;panel.hidden=!open;tile.setAttribute('aria-expanded',String(open));if(open){try{panel.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(e){}}};
 tile.append(ico,lab);
 if(grid){grid.append(tile);grid.parentElement.insertBefore(panel,grid.nextSibling)}
 else{f.prepend(panel);f.prepend(tile)}
}
function planCard(){
 for(const h of document.querySelectorAll('h3')){
  const x=h.textContent.trim();if(x!=='خطة ختمة بمدة محددة'&&x!=='Khatma plan by duration')continue;
  const box=h.parentElement;if(!box||box.querySelector('.at-plan-rem'))continue;
  const p=h.nextElementSibling;if(p&&p.tagName==='P'){p.textContent=p.textContent.replace('بلا تذكيرات، ','التذكير اختياري، ').replace('No reminders, ','Reminders are optional, ')}
  const c=document.createElement('div');c.className='at-rem-card at-plan-rem';
  const t=document.createElement('b');t.textContent=L('تذكير يومي بوردك (اختياري)','Daily reminder for your wird (optional)');
  const d=document.createElement('div');d.textContent=L('اختر الدقيقة التي تناسبك، ويصلك إشعار هادئ إن غبت نحو يوم، ثم كل 4 أيام إن طالت المدة. هو نفس التذكير الاختياري في أسفل الموقع، ومغلق حتى تفعّله.','Pick the exact minute that suits you and get one calm notification if you have been away for about a day, then one every 4 days if it goes on. It is the same optional reminder as at the bottom of the site, and it stays off until you turn it on.');
  const k=control();c.append(t,d,k.row,k.msg);
  const stop=[...box.children].find(e=>e.tagName==='DIV'&&e.querySelector('input[type=number]'));
  if(stop)stop.after(c);else h.parentElement.append(c);
 }
}
function refresh(){try{card()}catch(e){}try{planCard()}catch(e){}}
new MutationObserver(refresh).observe(document.body,{childList:true,subtree:true});
refresh();
setTimeout(()=>{try{welcome()}catch(e){}},1500);
setTimeout(()=>{sync()},3000);
})();
