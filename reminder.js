/* Athar Tayeb v36: gentle welcome-back message and an optional reminder. Adds behaviour only; existing features and saved data are never changed.
   Welcome-back works fully on this device. The closed-site reminder is opt-in, off by default, and the site works the same if its server is off. */
(()=>{
'use strict';
if(window.__atRemind)return;window.__atRemind=true;
const SERVER='https://athar-reminder.kareememad12007925.workers.dev';
const PUB='BIg964PwY1fpjL7VwycGTwIQKN-ZCOdz4ZBopXJAVD7crAU_VJnLgYic_YOIPawfzI6l_fKgi-VzjOb4f6YrkdA';
const KEY='at.rem.v1',DAY=864e5;
const en=()=>document.documentElement.lang==='en';
const L=(a,e)=>en()?e:a;
let S={last:0,on:false,hour:20,synced:0};
try{const p=JSON.parse(localStorage.getItem(KEY));if(p&&typeof p==='object')S={...S,...p}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const prev=S.last;S.last=Date.now();save();
const days=prev?Math.floor((Date.now()-prev)/DAY):0;
const ok=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
function key(b){const p='='.repeat((4-b.length%4)%4);const r=atob((b+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(r,c=>c.charCodeAt(0))}
function utcHour(){const d=new Date();d.setHours(S.hour,0,0,0);return d.getUTCHours()}
async function post(path,sub){const r=await fetch(SERVER+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({sub:sub.toJSON(),hour:utcHour()})});if(!r.ok)throw new Error('server '+r.status);return r.json()}
async function getSub(create){const reg=await navigator.serviceWorker.ready;let s=await reg.pushManager.getSubscription();if(!s&&create)s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key(PUB)});return s}
async function sync(){if(!S.on||!ok()||Notification.permission!=='granted')return;if(Date.now()-S.synced<6*36e5)return;try{const s=await getSub(false);if(!s)return;await post('/sync',s);S.synced=Date.now();save()}catch(e){}}
const css=document.createElement('style');
css.textContent='.at-wb{position:fixed;inset-inline:12px;bottom:12px;z-index:9997;max-width:440px;margin-inline:auto;background:#fffdf6;color:#1c2b24;border:1px solid rgba(201,162,74,.7);border-radius:16px;padding:14px 16px;box-shadow:0 6px 24px rgba(0,0,0,.25);line-height:1.8}.at-wb{bottom:12px}.at-wb b{display:block;margin-bottom:2px}.at-wb .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.at-wb button,.at-rem-card button{min-height:44px;padding:8px 16px;border-radius:12px;border:0;font:inherit;cursor:pointer}.at-wb .go,.at-rem-card .go{background:#0a6b55;color:#fff;font-weight:700}.at-wb .later,.at-rem-card .alt{background:transparent;color:inherit;border:1px solid rgba(10,107,85,.5)}.at-wb button:focus-visible,.at-rem-card button:focus-visible{outline:3px solid #c9a24a;outline-offset:2px}.at-rem-card{margin:14px 0;padding:16px;border:1px solid rgba(201,162,74,.55);border-radius:16px;line-height:1.9}.at-rem-card b{display:block}.at-rem-card .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px}.at-rem-card select{min-height:44px;padding:6px 10px;font:inherit;border-radius:10px}.at-rem-msg{margin:6px 0 0;font-size:.95rem}';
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
function hoursOpts(sel){for(let h=0;h<24;h++){const o=document.createElement('option');o.value=h;o.textContent=(h%12||12)+':00 '+(h<12?L('ص','AM'):L('م','PM'));sel.append(o)}sel.value=S.hour}
function card(){
 const f=document.querySelector('.site-footer');if(!f||document.getElementById('at-rem'))return;
 const c=document.createElement('div');c.id='at-rem';c.className='at-rem-card';
 const t=document.createElement('b');t.textContent=L('تذكير هادئ بالقراءة','A gentle reading reminder');
 const d=document.createElement('div');d.textContent=L('إشعار واحد في اليوم بوقت تختاره إذا غبت عن الموقع يومًا أو أكثر، حتى لو كان الموقع مغلقًا. اختياري، ويتوقف بعد ثلاثة تذكيرات إن لم تعد. يُحفظ فقط عنوان الإشعار على جهازك والساعة التي اخترتها، دون أي بيانات قراءة. الموقع يعمل كاملًا بدونه.','One notification a day at a time you choose if you have been away a day or more, even when the site is closed. Optional, and it stops after three reminders if you do not return. Only your device notification address and the chosen hour are stored, never your reading data. The site works fully without it.');
 const row=document.createElement('div');row.className='row';
 const lab=document.createElement('label');lab.textContent=L('وقت التذكير: ','Reminder time: ');const sel=document.createElement('select');hoursOpts(sel);lab.append(sel);
 const btn=document.createElement('button');btn.type='button';btn.className='go';
 const test=document.createElement('button');test.type='button';test.className='alt';test.textContent=L('جرّب إشعارًا الآن','Send a test now');
 const msg=document.createElement('p');msg.className='at-rem-msg';msg.setAttribute('role','status');
 const paint=()=>{btn.textContent=S.on?L('إيقاف التذكير','Turn reminder off'):L('تفعيل التذكير','Turn reminder on');test.hidden=!S.on};
 paint();
 sel.onchange=async()=>{S.hour=+sel.value;S.synced=0;save();if(S.on){try{const s=await getSub(false);if(s){await post('/sync',s);S.synced=Date.now();save();msg.textContent=L('تم تحديث الوقت.','Time updated.')}}catch(e){msg.textContent=L('تعذر الاتصال الآن. حاول لاحقًا.','Could not connect now. Try again later.')}}};
 btn.onclick=async()=>{
  msg.textContent='';
  if(S.on){btn.disabled=true;try{const s=await getSub(false);if(s){try{await fetch(SERVER+'/unsub',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({sub:s.toJSON()})})}catch(e){}await s.unsubscribe()}}catch(e){}S.on=false;save();paint();btn.disabled=false;msg.textContent=L('تم إيقاف التذكير.','Reminder is off.');return}
  if(!ok()){msg.textContent=/iPad|iPhone|iPod/.test(navigator.userAgent)?L('على الآيفون: أضف الموقع إلى الشاشة الرئيسية ثم افتحه من الأيقونة لتفعيل التذكير.','On iPhone: add the site to your Home Screen, then open it from the icon to turn the reminder on.'):L('هذا المتصفح لا يدعم التذكير. جرّب Chrome.','This browser does not support reminders. Try Chrome.');return}
  btn.disabled=true;msg.textContent=L('جارٍ التفعيل…','Turning on…');
  try{
   const perm=await Notification.requestPermission();
   if(perm!=='granted'){msg.textContent=L('لم يُسمح بالإشعارات. يمكنك السماح بها من إعدادات المتصفح ثم المحاولة مرة أخرى.','Notifications were not allowed. You can allow them in browser settings and try again.');btn.disabled=false;return}
   const s=await getSub(true);await post('/sync',s);S.on=true;S.synced=Date.now();save();paint();
   msg.textContent=L('تم تفعيل التذكير.','Reminder is on.');
  }catch(e){msg.textContent=L('تعذر التفعيل الآن. الموقع يعمل كالمعتاد، حاول لاحقًا.','Could not turn it on now. The site works as usual, try again later.')}
  btn.disabled=false;
 };
 test.onclick=async()=>{test.disabled=true;try{const s=await getSub(false);const r=await fetch(SERVER+'/test',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({sub:s.toJSON()})});const j=await r.json();msg.textContent=j.ok?L('أُرسل الإشعار. سيصل خلال لحظات.','Sent. It should arrive in a moment.'):L('تعذر الإرسال الآن.','Could not send now.')}catch(e){msg.textContent=L('تعذر الإرسال الآن.','Could not send now.')}test.disabled=false};
 row.append(lab,btn,test);c.append(t,d,row,msg);
 const inst=document.getElementById('at-install');if(inst&&inst.parentNode===f)inst.after(c);else f.prepend(c);
}
function refresh(){try{card()}catch(e){}}
new MutationObserver(refresh).observe(document.body,{childList:true,subtree:true});
refresh();
setTimeout(()=>{try{welcome()}catch(e){}},1500);
setTimeout(()=>{sync()},3000);
})();
