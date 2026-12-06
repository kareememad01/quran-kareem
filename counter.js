/* Athar Tayeb v38: anonymous visit counter. Counts devices per day only. No cookies, no IDs, no IP, no reading data.
   The site works the same if the counter server is off or blocked. */
(()=>{
'use strict';
if(window.__atVC)return;window.__atVC=true;
const SERVER='https://athar-reminder.kareememad12007925.workers.dev',KEY='at.vc.v1';
const en=()=>document.documentElement.lang==='en';
const L=(a,e)=>en()?e:a;
const optOut=navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true;
function note(){return;/* the counter stays silent: nothing is written into the page */
 const f=document.querySelector('.site-footer');if(!f||document.getElementById('at-vc'))return;
 const p=document.createElement('p');p.id='at-vc';p.style.cssText='margin:10px 0;font-size:.9rem;line-height:1.8;opacity:.9';
 p.textContent=L('عدّاد زيارات مجهول: نحسب عدد الزوار فقط، يومًا بيوم. لا نحفظ اسمًا ولا عنوان IP ولا ما تقرؤه ولا أي ملفات تعريف ارتباط. تُحفظ على جهازك علامة صغيرة بآخر يوم زرت فيه الموقع كي لا تُحسب أكثر من مرة في اليوم. إن فعّلت في متصفحك خيار عدم التتبع (Do Not Track) فلا يُحسب شيء. الموقع يعمل كاملًا بدونه.','Anonymous visit counter: we only count visitors, day by day. We store no name, no IP address, nothing you read and no cookies. A small mark on your device records the last day you visited so you are counted once a day. If your browser has Do Not Track on, nothing is counted. The site works fully without it.');
 const r=document.getElementById('at-rem');if(r&&r.parentNode===f)r.after(p);else f.append(p);
}
try{new MutationObserver(()=>{try{note()}catch(e){}}).observe(document.body,{childList:true,subtree:true});note()}catch(e){}
if(optOut)return;
try{
 let s={};try{s=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
 const d=new Date(),day=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 if(s.day===day)return;
 setTimeout(()=>{try{
  fetch(SERVER+'/v',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({n:s.seen?0:1}),keepalive:true})
   .then(r=>{if(r.ok){try{localStorage.setItem(KEY,JSON.stringify({seen:1,day}))}catch(e){}}}).catch(()=>{});
 }catch(e){}},4000);
}catch(e){}
})();
