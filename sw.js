/* Offline Quran reader. No audio, location responses or third-party pages are cached. */
'use strict';
const CACHE='quran-kareem-offline-v94';
const FILES=['index.html','content-1.js','content-2.js','content-3.js','content-divisions.js','design.css','design.js','extras.js','hadith.js','reader-tools.js','reader-tools.css','reader-data.js','reader-data-1.js','reader-data-2.js','reader-data-3.js','reader-sources.txt','install.js','reminder.js','counter.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','library-data.js','videos-data.js','stories-data.js','prophets-data.js','series-data.js','library.js','mushaf-b64-1.js','mushaf-b64-2.js','mushaf.js','update.js','hijri.js','qr.js','media.js','names-data.js','daily-data.js','daily.js','settings.js','streak.js'];
const base=new URL('./',self.location.href);
const core=new Set(FILES.map(p=>new URL(p,base).pathname));
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  /* a single unavailable file must never block the whole update */
  await Promise.all(FILES.map(async p=>{
   try{
    const url=new URL(p,base);
    const fresh=new URL(url);
    fresh.searchParams.set('v',CACHE.replace('quran-kareem-offline-',''));
    const response=await fetch(new Request(fresh,{cache:'reload'}));
    if(response&&response.ok)await cache.put(url,response);
   }catch(e){}
  }));
  await self.skipWaiting();
 })());
});
self.addEventListener('message',event=>{
 if(event.data==='SKIP_WAITING')self.skipWaiting();
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const old=(await caches.keys()).filter(k=>k.startsWith('quran-kareem-offline-')&&k!==CACHE);
  await Promise.all(old.map(k=>caches.delete(k)));
  await self.clients.claim();
  if(old.length){const windows=await self.clients.matchAll({type:'window'});windows.filter(w=>w.url.startsWith(base.href)).forEach(w=>{w.navigate(w.url).catch(()=>null)})}
 })());
});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);if(req.method!=='GET')return;
 if(url.origin===base.origin&&url.pathname.startsWith(base.pathname)){
  if(req.mode==='navigate'){
   event.respondWith(fetch(req.url,{cache:'no-cache'}).catch(()=>caches.match(new URL('index.html',base).href)));return;
  }
  if(core.has(url.pathname)){
   event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(url.origin+url.pathname))||fetch(req)));return;
  }
 }
 /* Save only fonts used during online reading, never API responses or audio. */
 const isFont=(url.hostname==='fonts.gstatic.com')||(url.hostname==='raw.githubusercontent.com'&&url.pathname.startsWith('/aliftype/amiri/main/fonts/'));
 if(isFont){event.respondWith(caches.open(CACHE).then(async cache=>{const hit=await cache.match(req);if(hit)return hit;const res=await fetch(req);if(res.ok||res.type==='opaque')await cache.put(req,res.clone());return res}));}
});

/* v35: optional gentle reading reminder (push carries no data; the text is fixed here). */
self.addEventListener('push',event=>{
 event.waitUntil(self.registration.showNotification('\u0623\u062b\u0631 \u0637\u064a\u0651\u0628',{body:'\u0648\u0631\u062f\u0643 \u0641\u064a \u0627\u0646\u062a\u0638\u0627\u0631\u0643. \u062f\u0642\u0627\u0626\u0642 \u0642\u0644\u064a\u0644\u0629 \u0645\u0646 \u0627\u0644\u0642\u0631\u0622\u0646 \u062a\u0643\u0641\u064a\u060c \u062a\u0627\u0628\u0639 \u0645\u0646 \u062d\u064a\u062b \u062a\u0648\u0642\u0641\u062a.',icon:new URL('icon-192.png',base).href,badge:new URL('icon-192.png',base).href,tag:'at-reminder',lang:'ar',dir:'rtl'}));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{for(const c of list){if(c.url.startsWith(base.href)&&'focus' in c)return c.focus()}return self.clients.openWindow(new URL('#/khatma',base).href)}));
});
  if(req.mode==='navigate'){
   event.respondWith(fetch(req.url,{cache:'no-cache'}).catch(()=>caches.match(new URL('index.html',base).href)));return;
  }
  if(core.has(url.pathname)){
   event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(url.origin+url.pathname))||fetch(req)));return;
  }
 }
 /* Save only fonts used during online reading, never API responses or audio. */
 const isFont=(url.hostname==='fonts.gstatic.com')||(url.hostname==='raw.githubusercontent.com'&&url.pathname.startsWith('/aliftype/amiri/main/fonts/'));
 if(isFont){event.respondWith(caches.open(CACHE).then(async cache=>{const hit=await cache.match(req);if(hit)return hit;const res=await fetch(req);if(res.ok||res.type==='opaque')await cache.put(req,res.clone());return res}));}
});

/* v35: optional gentle reading reminder (push carries no data; the text is fixed here). */
self.addEventListener('push',event=>{
 event.waitUntil(self.registration.showNotification('\u0623\u062b\u0631 \u0637\u064a\u0651\u0628',{body:'\u0648\u0631\u062f\u0643 \u0641\u064a \u0627\u0646\u062a\u0638\u0627\u0631\u0643. \u062f\u0642\u0627\u0626\u0642 \u0642\u0644\u064a\u0644\u0629 \u0645\u0646 \u0627\u0644\u0642\u0631\u0622\u0646 \u062a\u0643\u0641\u064a\u060c \u062a\u0627\u0628\u0639 \u0645\u0646 \u062d\u064a\u062b \u062a\u0648\u0642\u0641\u062a.',icon:new URL('icon-192.png',base).href,badge:new URL('icon-192.png',base).href,tag:'at-reminder',lang:'ar',dir:'rtl'}));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{for(const c of list){if(c.url.startsWith(base.href)&&'focus' in c)return c.focus()}return self.clients.openWindow(new URL('#/khatma',base).href)}));
});
