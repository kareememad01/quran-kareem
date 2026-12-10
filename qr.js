/* Athar Tayeb: the share page shows a QR of the site link, drawn in the page itself.
   The matrix is precomputed for the site address, so it needs no network and no QR service. */
(()=>{
'use strict';
if(window.__atQR)return;window.__atQR=true;
const CANON='https://kareememad01.github.io/quran-kareem/';
const ROWS=["111111101111001000100010001111111", "100000101010000011011110001000001", "101110101110100111101010001011101", "101110100101100100010000101011101", "101110101100011101101001101011101", "100000100100011000001001001000001", "111111101010101010101010101111111", "000000000010110000011011000000000", "100111111101000111010001110010111", "011101000111001100111011000011110", "100001100100101101100101001011111", "100111001010001101000001010100110", "010110100100111011111111101100001", "101110010110000011010011100100100", "001100110101000010100100001000000", "110111001010110100010000010001101", "110010100011110000010010111111000", "001110000111011110010110001010111", "100111111101011110011001111101101", "010011011000110101111101110011101", "010011101010000100011100100101010", "111101001001110010101111000110100", "101111110011010111000111000000111", "100001010111101011100001011100100", "110000101001011110010001111111000", "000000001001000110101001100010100", "111111101010001100110111101010100", "100000101000011000000001100011110", "101110101100110101101101111110010", "101110101110101000001000110100001", "101110100101011011101111110111011", "100000100011111110100010001110111", "111111101000100001000001100110000"];
const N=ROWS.length;
const en=()=>document.documentElement.lang==='en';
const L=(a,e)=>en()?e:a;

function makeCanvas(px){
 const dpr=Math.min(3,window.devicePixelRatio||1);
 const quiet=4,total=N+quiet*2;
 const scale=Math.max(1,Math.round(px*dpr/total));
 const side=total*scale;
 const c=document.createElement('canvas');
 c.width=side;c.height=side;
 c.style.width=px+'px';c.style.height=px+'px';
 const g=c.getContext('2d');
 g.fillStyle='#ffffff';g.fillRect(0,0,side,side);
 g.fillStyle='#000000';
 for(let r=0;r<N;r++){const row=ROWS[r];for(let col=0;col<N;col++){if(row[col]==='1')g.fillRect((col+quiet)*scale,(r+quiet)*scale,scale,scale)}}
 return c;
}
const css=document.createElement('style');
css.textContent=[
 '.at-qr{display:flex;flex-direction:column;align-items:center;gap:8px;margin:14px 0 4px;padding:14px 10px;border:1px solid rgba(201,162,74,.4);border-radius:14px;background:var(--platform-soft,#f5f8f6)}',
 '.at-qr canvas{display:block;border-radius:8px;background:#fff;image-rendering:pixelated}',
 '.at-qr p{margin:0;font-size:12px;line-height:1.7;opacity:.75;text-align:center}',
 '.at-qr b{display:block;font-size:13px;opacity:.95;margin-bottom:2px}',
 '@media(min-width:560px){.at-qr{flex-direction:row;gap:16px}.at-qr p{text-align:start}}'
].join('');
document.head.append(css);

function build(){
 const sec=document.getElementById('px-share');
 if(!sec||sec.dataset.atQr)return;
 sec.dataset.atQr='1';
 const card=sec.querySelector('.at-card')||sec;
 /* the address line is Latin: show it left to right so it reads correctly */
 const addr=card.querySelector('.at-meta');
 if(addr){addr.dir='ltr';addr.style.textAlign='left'}
 const box=document.createElement('div');
 box.className='at-qr';
 const c=makeCanvas(168);
 const note=document.createElement('p');
 const t=document.createElement('b');t.textContent=L('امسح الكود بالموبايل','Scan with your phone');
 const s=document.createElement('span');s.textContent=L('يفتح أثر طيّب على طول، من غير كتابة اللينك.','It opens Athar Tayeb straight away, no typing.');
 note.append(t,s);
 box.append(c,note);
 card.append(box);
 /* share the QR itself as an image, with the link in the same message */
 const tools=card.querySelector('.at-tools');
 if(tools&&!tools.querySelector('.at-qr-share')){
  const b=document.createElement('button');
  b.type='button';b.className='file-button at-qr-share';
  b.textContent=L('شارك الكود كصورة','Share the code as an image');
  b.addEventListener('click',()=>{
   const say=(txt)=>{const old=b.textContent;b.textContent=txt;setTimeout(()=>{b.textContent=old},1800)};
   const text=L('موقع أثر طيّب: المصحف كاملًا مع التلاوة والاستماع والقصص','Athar Tayeb: the full Quran with recitation, listening and stories')+'\n'+CANON;
   const fallback=()=>{if(navigator.share){navigator.share({title:L('أثر طيّب | قرآن وذكر','Athar Tayeb | Quran'),text,url:CANON}).catch(()=>{})}else{say(L('الكود فوق، امسحه بكاميرا الموبايل','Use the code above'))}};
   if(!c.toBlob||!navigator.canShare){fallback();return}
   c.toBlob((blob)=>{
    if(!blob){fallback();return}
    const f=new File([blob],'athar-tayeb-qr.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){
     navigator.share({files:[f],text,title:L('أثر طيّب | قرآن وذكر','Athar Tayeb | Quran')}).catch(fallback);
    }else fallback();
   },'image/png');
  });
  tools.append(b);
 }
}
function tick(){try{build()}catch(e){}}
new MutationObserver(tick).observe(document.body,{childList:true,subtree:true});
addEventListener('hashchange',tick);
tick();
})();
