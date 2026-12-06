/* Keeps the installed site current without the visitor ever hard-refreshing. */
(function(){
  'use strict';
  if(!('serviceWorker' in navigator)) return;
  var BAR = 'at-update-bar';
  var reloading = false;

  function showBar(reg){
    if(document.getElementById(BAR)) return;
    var b = document.createElement('button');
    b.id = BAR;
    b.type = 'button';
    b.textContent = 'في تحديث جديد، دوس هنا';
    b.style.cssText = 'position:fixed;z-index:99999;inset-inline:12px;bottom:14px;padding:12px 14px;border-radius:12px;border:0;background:#0a6b55;color:#fff;font:inherit;font-size:14px;box-shadow:0 6px 20px rgba(0,0,0,.28);cursor:pointer';
    b.addEventListener('click', function(){
      b.textContent = 'بيتم التحديث…';
      try{ if(reg && reg.waiting) reg.waiting.postMessage('SKIP_WAITING'); }catch(e){}
    });
    document.body.appendChild(b);
  }

  function watch(reg){
    if(!reg) return;
    if(reg.waiting && navigator.serviceWorker.controller) showBar(reg);
    reg.addEventListener('updatefound', function(){
      var w = reg.installing;
      if(!w) return;
      w.addEventListener('statechange', function(){
        if(w.state === 'installed' && navigator.serviceWorker.controller) showBar(reg);
      });
    });
  }

  navigator.serviceWorker.addEventListener('controllerchange', function(){
    if(reloading) return;
    reloading = true;
    try{
      if(sessionStorage.getItem('at_sw_reloaded') === '1'){ sessionStorage.removeItem('at_sw_reloaded'); return; }
      sessionStorage.setItem('at_sw_reloaded','1');
    }catch(e){}
    location.reload();
  });

  function check(){
    try{
      navigator.serviceWorker.getRegistration().then(function(r){ if(r && r.update) r.update().catch(function(){}); }).catch(function(){});
    }catch(e){}
  }

  navigator.serviceWorker.ready.then(watch).catch(function(){});
  window.addEventListener('load', function(){ setTimeout(check, 3000); });
  document.addEventListener('visibilitychange', function(){ if(document.visibilityState === 'visible') check(); });
  setInterval(check, 30 * 60 * 1000);
})();
