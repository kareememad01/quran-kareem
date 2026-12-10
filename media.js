/* Athar Tayeb: one now-playing session for the whole site.
   The site runs three audio players (full-surah, verse, radio stream). iOS gives each player that has
   played its own now-playing card, which is where the row of dots came from. Here they share one
   session: starting any player pauses the others, and the lock screen shows the right title and
   artwork with working previous / next. */
(()=>{
'use strict';
if(window.__atMedia)return;window.__atMedia=true;
const en=()=>document.documentElement.lang==='en';
const L=(a,e)=>en()?e:a;
const ICON=u=>new URL(u,location.href).href;
const ART=[{src:ICON('icon-512.png'),sizes:'512x512',type:'image/png'},
           {src:ICON('icon-192.png'),sizes:'192x192',type:'image/png'},
           {src:ICON('apple-touch-icon.png'),sizes:'180x180',type:'image/png'}];
/* ayah counts per surah, the same table the player uses (structure only, no text) */
const AC=[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
const reg=new Set();
let cur=null;

function adopt(el){
 if(!el||reg.has(el)||typeof el.pause!=='function')return el;
 reg.add(el);
 el.addEventListener('play',()=>{
  for(const o of reg){if(o!==el&&!o.paused){try{o.pause()}catch(e){}}}
  cur=el;sync(el);
 });
 el.addEventListener('playing',()=>{if(cur!==el)return;const st=playerState();if(st&&st.list&&st.active)shadow(st.list);sync(el)});
 el.addEventListener('pause',()=>{if(cur===el){state('paused');pos(el)}});
 el.addEventListener('ended',()=>{if(cur===el)state('none')});
 el.addEventListener('loadedmetadata',()=>{if(cur===el)pos(el)});
 el.addEventListener('timeupdate',()=>{if(cur===el)pos(el)});
 return el;
}
const Orig=window.Audio;
if(Orig){
 const Wrapped=function(src){return adopt(new Orig(src))};
 Wrapped.prototype=Orig.prototype;
 window.Audio=Wrapped;
}
/* media events do not bubble, but they still reach a capture listener on document */
document.addEventListener('play',e=>{if(e.target&&e.target.tagName==='AUDIO')adopt(e.target)},true);
document.addEventListener('playing',e=>{const a=e.target;if(a&&a.tagName==='AUDIO'){if(!reg.has(a))adopt(a);if(cur!==a){cur=a;sync(a)}}},true);
function scan(){document.querySelectorAll('audio').forEach(adopt);if(window.atPlayer&&window.atPlayer.audio)adopt(window.atPlayer.audio)}
new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});
/* the station name arrives after playback starts, so refresh the card when the radio list redraws */
document.addEventListener('DOMContentLoaded',()=>{
 const l=document.getElementById('at-radio-list');
 if(l)new MutationObserver(()=>{if(cur&&kind(cur)==='radio')sync(cur)}).observe(l,{childList:true,subtree:true});
});
setTimeout(()=>{const l=document.getElementById('at-radio-list');if(l)new MutationObserver(()=>{if(cur&&kind(cur)==='radio')sync(cur)}).observe(l,{childList:true,subtree:true})},4000);
scan();

function playerState(){try{return window.atPlayer&&window.atPlayer.state?window.atPlayer.state():null}catch(e){return null}}
function isMain(el){const p=window.atPlayer;return !!(p&&p.audio&&p.audio===el)}
/* a live stream never ends in .mp3; the surah and verse players always do */
function isRadioEl(el){
 if(!el||isMain(el))return false;
 const src=el.currentSrc||el.src||'';
 if(!src)return false;
 return !/\.mp3(\?|$)/i.test(src);
}
function kind(el){
 if(isMain(el)){const st=playerState();return st&&st.fromRuq?'ruqyah':'surah'}
 return isRadioEl(el)?'radio':'surah';
}
function surahList(s){const n=AC[s-1];if(!n)return null;const out=[];for(let a=1;a<=n;a++)out.push({s,a});return out}
function surahNameFromNumber(s){
 const sel=document.querySelector('select.at-surah-sel');
 if(sel){const o=[...sel.options].find(x=>Number(x.value)===Number(s));if(o){const t=(o.textContent||'').trim();if(t)return t}}
 const it=[...document.querySelectorAll('.qr-surah')].find(x=>{const n=x.querySelector('.qr-number');return n&&digits(n.textContent)===Number(s)});
 if(it){const t=(it.innerText||'').replace(/\s+/g,' ').trim().replace(/^[\d٠-٩]+\s*/,'');if(t)return t}
 return '';
}
function digits(t){return Number(String(t).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g,''))}
function surahName(){
 const h=document.querySelector('.qr-reader-head h2');
 if(h){const t=(h.innerText||'').trim();if(t)return t}
 const s=document.querySelector('select.at-surah-sel');
 if(s&&s.selectedIndex>=0){const t=(s.options[s.selectedIndex].textContent||'').trim();if(t)return t}
 const c=document.querySelector('.qr-surah.qr-selected');
 if(c){const t=(c.innerText||'').replace(/\s+/g,' ').trim().replace(/^[\d٠-٩]+\s*/,'');if(t)return t}
 return '';
}
function reciterName(){
 const s=document.querySelector('select.at-reciter');
 if(s&&s.selectedIndex>=0){const t=(s.options[s.selectedIndex].textContent||'').trim();if(t)return t}
 return '';
}
function radioName(){
 const row=document.querySelector('#px-radio .at-station.on');
 if(row){const b=row.querySelector('b');if(b){const t=(b.textContent||'').trim();if(t)return t}}
 const s=document.getElementById('at-radio-status');
 const t=s?(s.textContent||'').trim():'';
 return t.replace(/^(بيشتغل|Playing)\s*:?\s*/,'').trim();
}
function meta(el){
 const k=kind(el),site=L('أثر طيّب','Athar Tayeb');
 if(k==='radio')return {title:radioName()||L('إذاعات القرآن','Quran radio'),artist:L('بث مباشر','Live stream'),album:site,artwork:ART};
 if(k==='ruqyah')return {title:L('الرقية الشرعية','Ruqyah'),artist:L('قرآن وأدعية ثابتة','Quran and reported duas'),album:site,artwork:ART};
 const r=reciterName();
 let nm='';
 try{const st=playerState();const it=st&&st.list?st.list[st.i]:null;if(it&&it.s)nm=surahNameFromNumber(it.s)}catch(e){}
 return {title:nm||surahName()||L('أثر طيّب | قرآن وذكر','Athar Tayeb | Quran'),
         artist:r?L('القارئ: ','Reciter: ')+r:site,album:site,artwork:ART};
}
function state(s){try{navigator.mediaSession.playbackState=s}catch(e){}}
function pos(el){
 try{
  if(!el||!isFinite(el.duration)||el.duration<=0)return;
  navigator.mediaSession.setPositionState({duration:el.duration,playbackRate:el.playbackRate||1,position:Math.min(el.currentTime,el.duration)});
 }catch(e){}
}
/* previous / next act on whichever player is running */
let shadowBase=null;
function shadow(list){
 const eq=(a,b)=>a&&b&&a.s===b.s&&a.a===b.a;
 if(shadowBase&&list&&shadowBase.length>=list.length){
  const k=shadowBase.length-list.length;let ok=true;
  for(let i=0;i<list.length;i++)if(!eq(shadowBase[k+i],list[i])){ok=false;break}
  if(ok)return shadowBase;
 }
 shadowBase=list?list.slice():null;
 return shadowBase||[];
}
function step(delta){
 const st=playerState();
 if(cur&&isMain(cur)&&st&&st.active&&st.list&&st.list.length){
  const it=st.list[st.i];if(!it)return;
  const surahs=new Set(st.list.map(x=>x.s));
  /* a plain surah: move to the next / previous surah, not the next ayah */
  if(!st.fromRuq&&surahs.size===1){
   const l=surahList(it.s+delta);
   if(l){try{window.atPlayList(l,false);return}catch(e){}}
   return;
  }
  /* a chosen list (ruqyah, a story): move one item along it */
  const base=shadow(st.list);
  const idx=base.findIndex(x=>x.s===it.s&&x.a===it.a);
  const j=idx<0?0:idx+delta;
  if(j>=0&&j<base.length){try{window.atPlayList(base.slice(j),!!st.fromRuq);return}catch(e){}}
  return;
 }
 if(kind(cur)==='radio'){
  const rows=[...document.querySelectorAll('#px-radio .at-station')];
  const i=rows.findIndex(r=>r.classList.contains('on'));
  const row=rows[i<0?0:i+delta];
  const b=row?row.querySelector('button'):null;
  if(b)b.click();
  return;
 }
 const want=delta>0?new RegExp('السورة التالية|التالي|Next'):new RegExp('السورة السابقة|السابق|Prev');
 const btn=[...document.querySelectorAll('.qr-actions button, #px-listen button, #px-ruqyah button')].find(b=>want.test(b.textContent.trim()));
 if(btn){btn.click();return}
 if(cur){try{cur.currentTime=Math.max(0,cur.currentTime+delta*10)}catch(e){}}
}
function sync(el){
 try{
  if(!('mediaSession' in navigator))return;
  navigator.mediaSession.metadata=new MediaMetadata(meta(el));
  const set=(a,h)=>{try{navigator.mediaSession.setActionHandler(a,h)}catch(e){}};
  set('play',()=>{try{el.play()}catch(e){}});
  set('pause',()=>{try{el.pause()}catch(e){}});
  set('stop',()=>{try{el.pause();el.currentTime=0}catch(e){}});
  set('seekbackward',d=>{try{el.currentTime=Math.max(0,el.currentTime-((d&&d.seekOffset)||10))}catch(e){}});
  set('seekforward',d=>{try{el.currentTime=Math.min(el.duration||1e9,el.currentTime+((d&&d.seekOffset)||10))}catch(e){}});
  set('seekto',d=>{try{if(d&&d.seekTime!=null)el.currentTime=d.seekTime}catch(e){}});
  set('previoustrack',()=>step(-1));
  set('nexttrack',()=>step(1));
  state(el.paused?'paused':'playing');
  pos(el);
 }catch(e){}
}
window.__atMediaStep=step;
window.__atMediaInfo=()=>({playing:cur?{src:(cur.currentSrc||cur.src||'').slice(-36),t:+cur.currentTime.toFixed(1)}:null,
 audioCount:reg.size,playingCount:[...reg].filter(a=>!a.paused).length,
 meta:navigator.mediaSession&&navigator.mediaSession.metadata?{title:navigator.mediaSession.metadata.title,artist:navigator.mediaSession.metadata.artist,album:navigator.mediaSession.metadata.album}:null,
 state:navigator.mediaSession?navigator.mediaSession.playbackState:null});
})();
