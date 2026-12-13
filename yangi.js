/* Bilim Kaliti — qulayliklar:
   1) ⭐ Saqlanganlar (har bir oʻyin, varaq va vosita kartasida yulduzcha)
   2) 🔍 Tezkor qidiruv (Ctrl+K yoki «/»)
   3) 🖍 Rasmdan boʻyash sahifasi (rasm brauzerda chiziqli rasmga aylanadi, hech qayerga yuborilmaydi)
   4) 🧩 Varaq studiyasi (bir nechta varaqni bitta toʻplamga yigʻish; AI bilan ham)
   5) 🗺 Sinf sarguzashti (chorak davomida: har dars bitta orol, guruhlar yulduz yigʻadi) */
(function(){
'use strict';
const E=s=>esc(String(s==null?'':s));
const norm=s=>String(s||'').toLowerCase().replace(/[ʻʼ‘’`'ʹ]/g,'').replace(/[ё]/g,'е').replace(/\s+/g,' ').trim();
const BINDR=window.BINDR=window.BINDR||{};
try{if(typeof MAT_HIDDEN!=='undefined')for(let i=MATS.length-1;i>=0;i--)if(MAT_HIDDEN.has(MATS[i].id))MATS.splice(i,1)}catch(e){}

/* ======================= 1. ⭐ SAQLANGANLAR ======================= */
const FAV={get:()=>{const v=store.get('fav',[]);return Array.isArray(v)?v:[]},set:v=>store.set('fav',v.slice(0,60))};
function cardKey(a){const h=a.getAttribute('href')||'';const m=h.match(/^games\/([\w-]+)\.html\?(?:.*&)?g=([\w-]+)/);
  if(m)return 'g:'+m[2];const m2=h.match(/^games\/([\w-]+)\.html/);if(m2)return 'g:'+m2[1];
  return h.split('?')[0]}
function cardInfo(a){const k=cardKey(a),h3=a.querySelector('h3,b'),ic=a.querySelector('.em,.ic');
  let href=a.getAttribute('href')||'';if(k.startsWith('g:'))href=href.replace(/([?&])(sinf|t|robo|n|set|fan|lib|adv|tn)=[^&]*/g,'$1').replace(/[?&]+$/,'').replace(/\?&+/,'?');
  return {k,n:(h3?h3.textContent:a.textContent).trim().slice(0,60),href,ic:ic?ic.innerHTML.slice(0,3000):'⭐',c:(a.querySelector('.art')||{}).style?.background||''}}
function favMark(root){(root||document).querySelectorAll('#app a.game, #app a.tool.tlink, #app a.aitool').forEach(a=>{
  if(a.querySelector('.favb')||a.closest('.no-fav'))return;const k=cardKey(a);if(!k||k==='#/')return;
  const on=FAV.get().some(x=>x.k===k);a.classList.add('favh');
  a.insertAdjacentHTML('beforeend',`<button type="button" class="favb${on?' on':''}" data-fav aria-label="${on?'Saqlanganlardan olib tashlash':'Saqlash'}" title="${on?'Saqlanganlardan olib tashlash':'⭐ Saqlash — tez topish uchun'}">${on?'★':'☆'}</button>`)})}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fav]');if(!b)return;e.preventDefault();e.stopPropagation();
  const a=b.closest('a');if(!a)return;const inf=cardInfo(a);let L=FAV.get();const was=L.some(x=>x.k===inf.k);
  L=was?L.filter(x=>x.k!==inf.k):[inf,...L];FAV.set(L);b.classList.toggle('on',!was);b.textContent=was?'☆':'★';
  b.title=was?'⭐ Saqlash — tez topish uchun':'Saqlanganlardan olib tashlash';
  toast(was?'Saqlanganlardan olib tashlandi':'⭐ Saqlandi — «Saqlanganlar» boʻlimida turadi');
  if(location.hash.startsWith('#/saqlangan'))route();else favHome()},true);
function favCards(L){return L.map(x=>`<a class="tool tlink" href="${E(x.href)}"><div class="ic">${x.ic||'⭐'}</div><div><h3>${E(x.n)}</h3><span class="tag new">Ochish →</span></div></a>`).join('')}
PAGES.saqlangan=()=>{const L=FAV.get();return `<section><div class="wrap fade">
  <div class="sh"><div><h2>⭐ Saqlanganlar</h2><p class="sub">Tez-tez ishlatadiganlaringiz. Istalgan oʻyin, varaq yoki vosita kartasidagi ☆ belgini bossangiz, shu yerga qoʻshiladi.</p></div>
   <button class="btn ghost" type="button" onclick="bkSearch()">🔍 Qidirish</button></div>
  ${L.length?`<div class="tools">${favCards(L)}</div>`:`<div class="empty"><div><img src="rasmlar/maskot/salom.webp" alt="" style="height:130px"></div><p>Hali hech narsa saqlanmagan. <a href="#/oyinlar">Oʻyinlar</a> yoki <a href="#/materiallar">Materiallar</a> boʻlimida kartaning burchagidagi ☆ ni bosing.</p></div>`}
 </div></section>`};
function favHome(){const box=document.getElementById('favHome');if(!box)return;const L=FAV.get();
  box.innerHTML=L.length?`<div class="sh" style="margin-top:22px"><div><h2>⭐ Saqlanganlarim</h2></div><a class="btn ghost" href="#/saqlangan">Hammasi →</a></div><div class="tools fav-row">${favCards(L.slice(0,6))}</div>`:''}

/* ======================= 2. 🔍 TEZKOR QIDIRUV ======================= */
function searchItems(){const it=[];const add=(n,e,href,t,extra)=>it.push({n,e,href,t,s:norm(n+' '+(extra||'')+' '+t)});
  (typeof GAMES!=='undefined'?GAMES:[]).forEach(g=>add(g.n,g.e,gameUrl(g),'Oʻyin',g.d+' '+(g.t||[]).join(' ')));
  (typeof MATS!=='undefined'?MATS:[]).forEach(m=>add(m.n,/^</.test(m.e)?'📄':m.e,m.href,'Varaq',m.d));
  (typeof TOOLS!=='undefined'?TOOLS:[]).forEach(t=>add(t.n,/^</.test(t.e)?'🧰':t.e,t.href,'Vosita',t.d));
  (typeof AI_TOOLS!=='undefined'?AI_TOOLS:[]).forEach(t=>add(t.n,t.e,'#/ai/'+t.id,'AI',t.d));
  (typeof FANLAR!=='undefined'?FANLAR:[]).forEach(f=>add(f,(typeof FAN_IC!=='undefined'?FAN_IC:{})[f]||'📘','#/fan/'+fanSlug(f),'Fan','kutubxona toʻplam test'));
  [1,2,3,4,5,6,7].forEach(n=>add(n+'-sinf matematika','🎒','#/sinf/'+n,'Sinf','mavzular misollar'));
  try{Object.keys(GRADES||{}).forEach(n=>(GRADES[n]||[]).forEach(t=>add(n+'-sinf: '+t.n,'🧮','#/sinf/'+n,'Mavzu','matematika oyin')))}catch(e){}
  [['Saqlanganlar','⭐','#/saqlangan','favorite yulduz'],['Varaq studiyasi','🧩','#/studiya','aralash toʻplam yigʻish ai'],['Sinf sarguzashti','🗺','#/sarguzasht','orol xarita chorak reyting'],
   ['Kutubxona','📚','#/kutubxona','toʻplam'],['Uy vazifasi','📝','#/uy','havola'],['Mening fayllarim','📁','#/fayllar','ai'],['Toʻplamlarim','📦','#/toplamlar','savollar'],['Darslikdan oʻyin','📸','#/ai/darslik','rasm pdf word']]
   .forEach(([n,e,h,x])=>add(n,e,h,'Boʻlim',x));
  const seen=new Set();return it.filter(x=>{const k=x.href+'|'+x.n;if(seen.has(k))return false;seen.add(k);return true})}
let SR=null;
window.bkSearch=function(){if(document.getElementById('bkS'))return;SR={i:0,list:[],all:searchItems()};
  const el=document.createElement('div');el.id='bkS';el.innerHTML=`<div class="bks-bg"></div><div class="bks-p" role="dialog" aria-label="Qidirish">
   <div class="bks-in"><span>🔍</span><input id="bksQ" placeholder="Oʻyin, varaq, vosita yoki fan… (masalan: kasr, sudoku, taymer)" autocomplete="off" spellcheck="false"><kbd>Esc</kbd></div>
   <div class="bks-l" id="bksL"></div><div class="bks-f"><span><kbd>↑</kbd><kbd>↓</kbd> tanlash</span><span><kbd>Enter</kbd> ochish</span><span><kbd>Ctrl</kbd>+<kbd>K</kbd> — istalgan joyda</span></div></div>`;
  document.body.appendChild(el);const q=el.querySelector('#bksQ');
  const draw=()=>{const w=norm(q.value).split(' ').filter(Boolean);
    let L=w.length?SR.all.filter(x=>w.every(t=>x.s.includes(t))).sort((a,b)=>(norm(b.n).startsWith(w[0])?1:0)-(norm(a.n).startsWith(w[0])?1:0)):[];
    if(!w.length){const f=FAV.get().map(x=>({n:x.n,e:'⭐',href:x.href,t:'Saqlangan'}));L=f.concat(SR.all.filter(x=>x.t==='Boʻlim'))}
    SR.list=L.slice(0,40);SR.i=Math.min(SR.i,Math.max(0,SR.list.length-1));
    el.querySelector('#bksL').innerHTML=SR.list.length?SR.list.map((x,i)=>`<a href="${E(x.href)}" class="${i===SR.i?'on':''}" data-i="${i}"><span class="e">${E(x.e)}</span><b>${E(x.n)}</b><small>${E(x.t)}</small></a>`).join(''):'<p class="bks-0">Hech narsa topilmadi. Boshqa soʻz bilan urinib koʻring.</p>'};
  const go=i=>{const x=SR.list[i];if(!x)return;close();if(x.href.startsWith('#'))location.hash=x.href.slice(1);else location.href=x.href};
  const close=()=>{el.remove();document.removeEventListener('keydown',key,true)};
  const key=e=>{if(e.key==='Escape'){e.preventDefault();close()}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();SR.i=Math.max(0,Math.min(SR.list.length-1,SR.i+(e.key==='ArrowDown'?1:-1)));draw();const a=el.querySelector('.bks-l a.on');a&&a.scrollIntoView({block:'nearest'})}else if(e.key==='Enter'){e.preventDefault();go(SR.i)}};
  q.addEventListener('input',()=>{SR.i=0;draw()});document.addEventListener('keydown',key,true);
  el.addEventListener('click',e=>{if(e.target.classList.contains('bks-bg')){close();return}const a=e.target.closest('a[data-i]');if(a){e.preventDefault();go(+a.dataset.i)}});
  draw();setTimeout(()=>q.focus(),30)};
document.addEventListener('keydown',e=>{const t=e.target,typing=t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable);
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&(e.key==='k'||e.key==='K')){e.preventDefault();bkSearch()}
  else if(e.key==='/'&&!typing&&!document.getElementById('brd')){e.preventDefault();bkSearch()}});

/* ======================= 3. 🖍 RASMDAN BOʻYASH SAHIFASI =======================
   Uch xil varaq: ✏️ kontur (oddiy boʻyash), 🔢 raqam bilan boʻyash, ➕ rang-misol (misolni yech — javobiga qarab boʻya).
   Rasm faqat brauzerda ishlanadi: rang boʻyicha sohalarga ajratiladi (k-means), mayda sohalar qoʻshnisiga qoʻshiladi,
   chegaralar silliq chiziqqa aylanadi, har bir sohaga eng keng joyiga raqam yoki misol yoziladi. */
const BY={img:null,src:'',name:'',cache:{},seed:1};
const CRAY=[['qizil','#e03131'],['toʻq sariq','#f76707'],['sariq','#fcc419'],['och yashil','#94d82d'],['yashil','#2b8a3e'],['havorang','#4dabf7'],
  ['koʻk','#1c4fd8'],['binafsha','#7048e8'],['pushti','#f783ac'],['badan rangi','#f4c49a'],['jigarrang','#8b5a2b'],['kulrang','#868e96'],['qora','#222222'],['oq','#ffffff']];
const lab=(r,g,b)=>{const f=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)};r=f(r);g=f(g);b=f(b);
  let X=(r*.4124+g*.3576+b*.1805)/.95047,Y=r*.2126+g*.7152+b*.0722,Z=(r*.0193+g*.1192+b*.9505)/1.08883;const h=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;
  X=h(X);Y=h(Y);Z=h(Z);return [116*Y-16,500*(X-Y),200*(Y-Z)]};
const CRAYL=CRAY.map(c=>{const n=parseInt(c[1].slice(1),16);return lab(n>>16,n>>8&255,n&255)});
function byRand(seed){let t=seed>>>0||1;return ()=>{t+=0x6D2B79F5;let r=Math.imul(t^t>>>15,1|t);r^=r+Math.imul(r^r>>>7,61|r);return ((r^r>>>14)>>>0)/4294967296}}
/* 1) rasm → sohalar */
function bySeg(img,o){const det=o.detal||'orta',mode=o.turi||'kontur',fon=o.fon==='1';
  const key=[BY.src.length,BY.src.slice(-40),det,mode,fon].join('|');if(BY.cache.seg&&BY.cache.seg.k===key)return BY.cache.seg.v;
  const MAXW=det==='kop'?1100:det==='kam'?760:920,sc=Math.min(2.5,MAXW/Math.max(img.naturalWidth,img.naturalHeight));
  const W=Math.max(8,Math.round(img.naturalWidth*sc)),H=Math.max(8,Math.round(img.naturalHeight*sc)),N=W*H;
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(img,0,0,W,H);
  const d=x.getImageData(0,0,W,H).data,ch=[0,1,2].map(k=>{const a=new Float32Array(N);for(let i=0;i<N;i++)a[i]=d[i*4+k];return a});
  const R=det==='kam'?3:det==='kop'?1:2,tmp=new Float32Array(N);
  const blur=(a,b,r)=>{for(let y=0;y<H;y++){let s=0;const q=y*W;for(let i=-r;i<=r;i++)s+=a[q+Math.min(W-1,Math.max(0,i))];
      for(let xx=0;xx<W;xx++){b[q+xx]=s/(2*r+1);s+=a[q+Math.min(W-1,xx+r+1)]-a[q+Math.max(0,xx-r)]}}
    for(let xx=0;xx<W;xx++){let s=0;for(let i=-r;i<=r;i++)s+=b[Math.min(H-1,Math.max(0,i))*W+xx];
      for(let y=0;y<H;y++){a[y*W+xx]=s/(2*r+1);s+=b[Math.min(H-1,y+r+1)*W+xx]-b[Math.max(0,y-r)*W+xx]}}};
  ch.forEach(a=>{for(let k=0;k<2;k++)blur(a,tmp,R)});
  // k-means (rang guruhlari)
  const K=det==='kam'?5:det==='kop'?11:8,step=Math.max(1,Math.floor(N/40000)),C=[];
  const lum=i=>.299*ch[0][i]+.587*ch[1][i]+.114*ch[2][i];const smp=[];for(let i=0;i<N;i+=step)smp.push(i);smp.sort((p,q)=>lum(p)-lum(q));
  for(let k=0;k<K;k++){const i=smp[Math.floor((k+.5)/K*smp.length)];C.push([ch[0][i],ch[1][i],ch[2][i]])}
  const near=i=>{let bk=0,bd=1e18;for(let k=0;k<C.length;k++){const c=C[k],e0=ch[0][i]-c[0],e1=ch[1][i]-c[1],e2=ch[2][i]-c[2],dd=e0*e0+e1*e1+e2*e2;if(dd<bd){bd=dd;bk=k}}return bk};
  for(let it=0;it<10;it++){const S=C.map(()=>[0,0,0,0]);for(const i of smp){const t=S[near(i)];t[0]+=ch[0][i];t[1]+=ch[1][i];t[2]+=ch[2][i];t[3]++}S.forEach((t,k)=>{if(t[3])C[k]=[t[0]/t[3],t[1]/t[3],t[2]/t[3]]})}
  let L=new Uint8Array(N);for(let i=0;i<N;i++)L[i]=near(i);
  // raqam/misol rejimida: har bir guruh eng yaqin qalam rangiga; bir xil rangga tushganlar birlashadi
  let cray=null;
  if(mode!=='kontur'){const m=C.map(c=>{const l=lab(c[0],c[1],c[2]);let bk=0,bd=1e9;CRAYL.forEach((q,k)=>{const dd=(l[0]-q[0])**2+(l[1]-q[1])**2+(l[2]-q[2])**2;if(dd<bd){bd=dd;bk=k}});return bk});
    for(let i=0;i<N;i++)L[i]=m[L[i]];cray=true}
  // koʻpchilik filtri
  const NL=cray?CRAY.length:K;
  for(let pass=0;pass<(det==='kop'?2:det==='kam'?4:3);pass++){const M=new Uint8Array(N),cnt=new Uint8Array(NL);
    for(let y=0;y<H;y++)for(let xx=0;xx<W;xx++){cnt.fill(0);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const yy=Math.min(H-1,Math.max(0,y+dy)),x2=Math.min(W-1,Math.max(0,xx+dx));cnt[L[yy*W+x2]]++}
      let b=L[y*W+xx],bc=0;for(let q=0;q<NL;q++)if(cnt[q]>bc){bc=cnt[q];b=q}M[y*W+xx]=b}L=M}
  // fon: chetga tegib turgan eng koʻp rangli soha — boʻyalmaydi (chiziqsiz)
  const BG=255;
  if(fon){const cnt=new Uint32Array(NL);for(let xx=0;xx<W;xx++){cnt[L[xx]]++;cnt[L[(H-1)*W+xx]]++}for(let y=0;y<H;y++){cnt[L[y*W]]++;cnt[L[y*W+W-1]]++}
    let bl=0;for(let k=1;k<NL;k++)if(cnt[k]>cnt[bl])bl=k;const q=new Int32Array(N);let h=0,t=0;
    const push=i=>{if(L[i]===bl){L[i]=BG;q[t++]=i}};for(let xx=0;xx<W;xx++){push(xx);push((H-1)*W+xx)}for(let y=0;y<H;y++){push(y*W);push(y*W+W-1)}
    while(h<t){const p=q[h++],py=(p/W)|0,px=p-py*W;if(px>0)push(p-1);if(px<W-1)push(p+1);if(py>0)push(p-W);if(py<H-1)push(p+W)}}
  // mayda sohalar qoʻshnisiga (raqam yoziladigan rejimda kattaroq chegara — har bir sohaga raqam sigʻishi uchun)
  const amin=N*(mode==='misol'?(det==='kop'?.0025:det==='kam'?.006:.004):mode==='raqam'?(det==='kop'?.0012:det==='kam'?.004:.0022):(det==='kop'?.0002:det==='kam'?.003:.0009));
  const cid=new Int32Array(N),q=new Int32Array(N);
  for(let round=0;round<2;round++){cid.fill(-1);let nc=0;
   for(let i0=0;i0<N;i0++){if(cid[i0]>=0)continue;let h=0,t=0;q[t++]=i0;cid[i0]=nc;const lb=L[i0];
     while(h<t){const p=q[h++],py=(p/W)|0,px=p-py*W;
       if(px>0&&cid[p-1]<0&&L[p-1]===lb){cid[p-1]=nc;q[t++]=p-1}if(px<W-1&&cid[p+1]<0&&L[p+1]===lb){cid[p+1]=nc;q[t++]=p+1}
       if(py>0&&cid[p-W]<0&&L[p-W]===lb){cid[p-W]=nc;q[t++]=p-W}if(py<H-1&&cid[p+W]<0&&L[p+W]===lb){cid[p+W]=nc;q[t++]=p+W}}
     if(t<Math.max(30,amin)&&lb!==BG){const cnt=new Map();for(let j=0;j<t;j++){const p=q[j],py=(p/W)|0,px=p-py*W;
         for(const n of [px>0?p-1:-1,px<W-1?p+1:-1,py>0?p-W:-1,py<H-1?p+W:-1])if(n>=0&&L[n]!==lb)cnt.set(L[n],(cnt.get(L[n])||0)+1)}
       let bk=lb,bc=0;cnt.forEach((v,k)=>{if(v>bc){bc=v;bk=k}});if(bk!==lb)for(let j=0;j<t;j++)L[q[j]]=bk}
     nc++}}
  // yakuniy sohalar: id, rang, eng keng nuqta (chamfer masofa)
  const comps=()=>{cid.fill(-1);const regs=[];
    for(let i0=0;i0<N;i0++){if(cid[i0]>=0)continue;let h=0,t=0;q[t++]=i0;const id=regs.length;cid[i0]=id;const lb=L[i0];
      while(h<t){const p=q[h++],py=(p/W)|0,px=p-py*W;
        if(px>0&&cid[p-1]<0&&L[p-1]===lb){cid[p-1]=id;q[t++]=p-1}if(px<W-1&&cid[p+1]<0&&L[p+1]===lb){cid[p+1]=id;q[t++]=p+1}
        if(py>0&&cid[p-W]<0&&L[p-W]===lb){cid[p-W]=id;q[t++]=p-W}if(py<H-1&&cid[p+W]<0&&L[p+W]===lb){cid[p+W]=id;q[t++]=p+W}}
      regs.push({lb,area:t,best:-1,r:0})}
    const D=new Float32Array(N);for(let i=0;i<N;i++){const py=(i/W)|0,px=i-py*W;
      D[i]=(px===0||py===0||px===W-1||py===H-1||cid[i]!==cid[i-1]||cid[i]!==cid[i+1]||cid[i]!==cid[i-W]||cid[i]!==cid[i+W])?1:1e9}
    for(let y=1;y<H;y++)for(let xx=1;xx<W-1;xx++){const i=y*W+xx;if(D[i]>1){const c=cid[i];let v=D[i];
      if(cid[i-1]===c)v=Math.min(v,D[i-1]+1);if(cid[i-W]===c)v=Math.min(v,D[i-W]+1);if(cid[i-W-1]===c)v=Math.min(v,D[i-W-1]+1.4);if(cid[i-W+1]===c)v=Math.min(v,D[i-W+1]+1.4);D[i]=v}}
    for(let y=H-2;y>=0;y--)for(let xx=W-2;xx>0;xx--){const i=y*W+xx;if(D[i]>1){const c=cid[i];let v=D[i];
      if(cid[i+1]===c)v=Math.min(v,D[i+1]+1);if(cid[i+W]===c)v=Math.min(v,D[i+W]+1);if(cid[i+W+1]===c)v=Math.min(v,D[i+W+1]+1.4);if(cid[i+W-1]===c)v=Math.min(v,D[i+W-1]+1.4);D[i]=v}}
    for(let i=0;i<N;i++){const g=regs[cid[i]];if(D[i]>g.r){g.r=D[i];g.best=i}}regs.D=D;return regs};
  let regs=comps();
  // ingichka joylar (rasmdagi qora kontur chiziqlari, ikki rang orasidagi yoʻl-yoʻl chegara) — morfologik «ochish»:
  // har bir sohaning qalin «yadro»sidan uzoqdagi ingichka qismlari qoʻshni rangga beriladi → har chegarada bitta toza chiziq
  {const thin=Math.max(3,4.2*W/900),D=regs.D,dist=new Float32Array(N).fill(1e9),qq=new Int32Array(N);let h=0,t=0;
   for(let i=0;i<N;i++)if(D[i]>=thin||L[i]===BG){dist[i]=0;qq[t++]=i}
   while(h<t){const p=qq[h++],py=(p/W)|0,px=p-py*W,dv=dist[p]+1;if(dv>thin+.5)continue;
     for(const n of [px>0?p-1:-1,px<W-1?p+1:-1,py>0?p-W:-1,py<H-1?p+W:-1])if(n>=0&&cid[n]===cid[p]&&dist[n]>dv){dist[n]=dv;qq[t++]=n}}
   const UNK=254;let left=0;for(let i=0;i<N;i++)if(dist[i]>=1e9){L[i]=UNK;left++}
   for(let it=0;it<60&&left;it++){const upd=[];for(let i=0;i<N;i++){if(L[i]!==UNK)continue;const py=(i/W)|0,px=i-py*W,cnt=new Map();
       for(const n of [px>0?i-1:-1,px<W-1?i+1:-1,py>0?i-W:-1,py<H-1?i+W:-1])if(n>=0&&L[n]!==UNK)cnt.set(L[n],(cnt.get(L[n])||0)+1);
       let bk=-1,bc=0;cnt.forEach((v,k)=>{if(v>bc){bc=v;bk=k}});if(bk>=0)upd.push(i,bk)}
     for(let j=0;j<upd.length;j+=2){L[upd[j]]=upd[j+1];left--}if(!upd.length)break}
   if(left)for(let i=0;i<N;i++)if(L[i]===UNK)L[i]=BG===255&&fon?BG:0;
   regs=comps()}
  const v={W,H,L,cid,regs,cray:!!cray,C};BY.cache.seg={k:key,v};return v}
/* 2) chiziqlar: silliq (antialias) */
function byLines(S,thick,cvs){const {W,H,cid}=S,N=W*H,T=+thick||2,ed=new Float32Array(N);
  for(let y=0;y<H;y++)for(let xx=0;xx<W;xx++){const i=y*W+xx;if((xx<W-1&&cid[i]!==cid[i+1])||(y<H-1&&cid[i]!==cid[i+W]))ed[i]=1}
  // fon bilan fon orasida chiziq yoʻq
  if(S.L){for(let i=0;i<N;i++)if(ed[i]&&S.L[i]===255){const r=i%W<W-1?i+1:i,b=i+W<N?i+W:i;if(S.L[r]===255&&S.L[b]===255)ed[i]=0}}
  // qalinlashtirish: doira shaklidagi «tamgʻa»
  const th=new Float32Array(N),r=T-.5,R=Math.ceil(r);
  for(let y=0;y<H;y++)for(let xx=0;xx<W;xx++){if(!ed[y*W+xx])continue;for(let dy=-R;dy<=R;dy++){const yy=y+dy;if(yy<0||yy>=H)continue;for(let dx=-R;dx<=R;dx++){const x2=xx+dx;if(x2<0||x2>=W)continue;
    const dd=Math.sqrt(dx*dx+dy*dy),a=Math.max(0,Math.min(1,r+.5-dd));const k=yy*W+x2;if(a>th[k])th[k]=a}}}
  // yumshatish → silliq chekka
  const tmp=new Float32Array(N);for(let k=0;k<2;k++){for(let y=0;y<H;y++)for(let xx=0;xx<W;xx++){const i=y*W+xx;tmp[i]=(th[i]*2+(xx>0?th[i-1]:th[i])+(xx<W-1?th[i+1]:th[i]))/4}
    for(let y=0;y<H;y++)for(let xx=0;xx<W;xx++){const i=y*W+xx;th[i]=(tmp[i]*2+(y>0?tmp[i-W]:tmp[i])+(y<H-1?tmp[i+W]:tmp[i]))/4}}
  const x=cvs.getContext('2d'),out=x.createImageData(W,H),o=out.data;
  for(let i=0;i<N;i++){const a=Math.max(0,Math.min(1,(th[i]-.18)/.5)),v=Math.round(255-a*(255-29));o[i*4]=o[i*4+1]=o[i*4+2]=v;o[i*4+3]=255}
  x.putImageData(out,0,0)}
/* 3) misollar: javob → misol (sinf darajasiga qarab) */
function byAnswers(n,lvl,rnd){const pool=[];const lo=lvl==='1'?2:lvl==='2'?5:lvl==='3'?6:10,hi=lvl==='1'?10:lvl==='2'?20:lvl==='3'?60:100;
  for(let v=lo;v<=hi;v++)pool.push(v);for(let i=pool.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}return pool.slice(0,n)}
function byEx(v,lvl,rnd){const R=(a,b)=>a+Math.floor(rnd()*(b-a+1));
  if(lvl==='1'){if(rnd()<.6&&v>1){const a=R(1,v-1);return a+'+'+(v-a)}const b=R(1,10-v>0?10-v:1);return (v+b)+'−'+b}
  if(lvl==='2'){if(rnd()<.55&&v>1){const a=R(1,v-1);return a+'+'+(v-a)}const b=R(1,Math.max(1,20-v));return (v+b)+'−'+b}
  if(lvl==='3'){const ds=[];for(let a=2;a<=10;a++)if(v%a===0&&v/a<=10&&v/a>=2)ds.push(a);if(ds.length&&rnd()<.6){const a=ds[R(0,ds.length-1)];return a+'·'+(v/a)}
    if(rnd()<.5){const a=R(1,v-1);return a+'+'+(v-a)}const b=R(1,40);return (v+b)+'−'+b}
  const t=rnd();if(t<.3){const ds=[];for(let a=2;a<=10;a++)if(v%a===0&&v/a<=12)ds.push(a);if(ds.length){const a=ds[R(0,ds.length-1)];return a+'·'+(v/a)}}
  if(t<.55){const b=R(2,9);if(v*b<=200)return (v*b)+':'+b}if(t<.8){const a=R(1,v-1);return a+'+'+(v-a)}const b=R(1,99);return (v+b)+'−'+b}
/* 3b) fotosurat uchun: eskiz chiziqlari (XDoG — ikki xil yumshatilgan rasm farqi) — yuz, koʻz, kiyim burmalari aniq chiqadi */
function byIsPhoto(img){try{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.drawImage(img,0,0,64,64);
  const d=x.getImageData(0,0,64,64).data,S=new Set();for(let i=0;i<d.length;i+=4)S.add((d[i]>>3)<<10|(d[i+1]>>3)<<5|(d[i+2]>>3));if(S.size>400)return true;
  // asl oʻlchamdagi markaziy boʻlak: chizmada qoʻshni piksellar koʻpincha aynan bir xil, fotosuratda esa deyarli hech qachon
  const w=Math.min(220,img.naturalWidth),h=Math.min(220,img.naturalHeight),c2=document.createElement('canvas');c2.width=w;c2.height=h;const x2=c2.getContext('2d');
  x2.drawImage(img,(img.naturalWidth-w)/2,(img.naturalHeight-h)/2,w,h,0,0,w,h);const e=x2.getImageData(0,0,w,h).data;let eq=0,n=0;
  for(let y=0;y<h;y++)for(let xx=0;xx<w-1;xx++){const i=(y*w+xx)*4;n++;if(e[i]===e[i+4]&&e[i+1]===e[i+5]&&e[i+2]===e[i+6])eq++}return eq/n<.25}catch(e){return false}}
function byXdog(img,o){const det=o.detal||'orta',key=['x',BY.src.length,BY.src.slice(-40),det,o.qalin,o.fon].join('|');if(BY.cache.xd&&BY.cache.xd.k===key)return BY.cache.xd.v;
  const MAXW=det==='kop'?1150:det==='kam'?800:1000,sc=Math.min(2.5,MAXW/Math.max(img.naturalWidth,img.naturalHeight));
  const W=Math.max(8,Math.round(img.naturalWidth*sc)),H=Math.max(8,Math.round(img.naturalHeight*sc)),N=W*H;
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(img,0,0,W,H);
  const d=x.getImageData(0,0,W,H).data,L=new Float32Array(N);for(let i=0;i<N;i++)L[i]=(.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2])/255;
  const tmp=new Float32Array(N);
  const box=(a,b,r)=>{if(r<1)return;for(let y=0;y<H;y++){let s=0;const q=y*W;for(let i=-r;i<=r;i++)s+=a[q+Math.min(W-1,Math.max(0,i))];
      for(let xx=0;xx<W;xx++){b[q+xx]=s/(2*r+1);s+=a[q+Math.min(W-1,xx+r+1)]-a[q+Math.max(0,xx-r)]}}
    for(let xx=0;xx<W;xx++){let s=0;for(let i=-r;i<=r;i++)s+=b[Math.min(H-1,Math.max(0,i))*W+xx];
      for(let y=0;y<H;y++){a[y*W+xx]=s/(2*r+1);s+=b[Math.min(H-1,y+r+1)*W+xx]-b[Math.max(0,y-r)*W+xx]}}};
  const gauss=(src,sig)=>{const a=Float32Array.from(src),w=Math.sqrt(12*sig*sig/3+1),r=Math.max(1,Math.round((w-1)/2));for(let k=0;k<3;k++)box(a,tmp,r);return a};
  const k1=W/1000*Math.max(1,Math.sqrt(sc)),sig=(det==='kam'?2.4:det==='kop'?1.2:1.7)*k1;
  const base=gauss(L,det==='kam'?1.6*k1:det==='kop'?.6*k1:1*k1);// shovqinni kamaytirish
  const g1=gauss(base,sig),g2=gauss(base,sig*1.6),D=new Float32Array(N);for(let i=0;i<N;i++)D[i]=g1[i]-g2[i];
  // eng qorongʻi tomondagi chegaralarni olamiz: foizini darajaga qarab
  const smp=[];for(let i=0;i<N;i+=7)smp.push(D[i]);smp.sort((a,b)=>a-b);
  // ikki chegara (Canny kabi): kuchli chiziqlardan boshlab, ularga ulangan kuchsizroqlarini ham olamiz → uzuq-uzuq emas, yaxlit chiziq
  const pc=det==='kam'?.045:det==='kop'?.075:.058,ths=Math.min(-1e-7,smp[Math.floor(smp.length*pc)]),thw=Math.min(-1e-8,smp[Math.floor(smp.length*pc*2.3)]);
  let m=new Uint8Array(N);{const qq=new Int32Array(N);let t=0,h=0;for(let i=0;i<N;i++)if(D[i]<ths){m[i]=1;qq[t++]=i}
    while(h<t){const p=qq[h++],py=(p/W)|0,px=p-py*W;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const yy=py+dy,x2=px+dx;if(yy<0||x2<0||yy>=H||x2>=W)continue;const q=yy*W+x2;if(!m[q]&&D[q]<thw){m[q]=1;qq[t++]=q}}}}
  // kichik uzilishlarni ulash (yopish: kengaytirib, qayta toraytirish)
  {const R=Math.max(1,Math.round(1.2*k1)),dil=new Uint8Array(N);for(let y=0;y<H;y++)for(let xx=0;xx<W;xx++){if(!m[y*W+xx])continue;for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){const yy=y+dy,x2=xx+dx;if(yy>=0&&x2>=0&&yy<H&&x2<W)dil[yy*W+x2]=1}}
   const er=new Uint8Array(N);for(let y=0;y<H;y++)for(let xx=0;xx<W;xx++){let ok=1;for(let dy=-R;dy<=R&&ok;dy++)for(let dx=-R;dx<=R;dx++){const yy=Math.min(H-1,Math.max(0,y+dy)),x2=Math.min(W-1,Math.max(0,xx+dx));if(!dil[yy*W+x2]){ok=0;break}}er[y*W+xx]=ok}
   for(let i=0;i<N;i++)m[i]=m[i]|er[i]}
  if(o.fon==='1'){// chekkadan kirib keladigan juda bir xil fon: chegaradagi chiziqlarni olib tashlash (faqat ramka atrofidagi 3%)
    const b=Math.round(Math.min(W,H)*.03);for(let y=0;y<H;y++)for(let xx=0;xx<W;xx++)if(xx<b||y<b||xx>=W-b||y>=H-b)m[y*W+xx]=0}
  // mayda nuqta va chiziqchalarni tashlash
  const seen=new Uint8Array(N),st=new Int32Array(N),MIN=Math.round((det==='kop'?45:det==='kam'?90:70)*k1*k1);
  for(let i0=0;i0<N;i0++){if(!m[i0]||seen[i0])continue;let t=0,h=0;st[t++]=i0;seen[i0]=1;
    while(h<t){const p=st[h++],py=(p/W)|0,px=p-py*W;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const yy=py+dy,x2=px+dx;if(yy<0||x2<0||yy>=H||x2>=W)continue;const q=yy*W+x2;if(m[q]&&!seen[q]){seen[q]=1;st[t++]=q}}}
    if(t<MIN)for(let j=0;j<t;j++)m[st[j]]=0}
  // qalinlik va silliq chekka
  const T=+o.qalin||2,th2=new Float32Array(N),r=Math.max(.6,(T-1)*.8*k1),R=Math.ceil(r);
  for(let y=0;y<H;y++)for(let xx=0;xx<W;xx++){if(!m[y*W+xx])continue;for(let dy=-R;dy<=R;dy++){const yy=y+dy;if(yy<0||yy>=H)continue;for(let dx=-R;dx<=R;dx++){const x2=xx+dx;if(x2<0||x2>=W)continue;
    const a=Math.max(0,Math.min(1,r+.5-Math.sqrt(dx*dx+dy*dy)));const k=yy*W+x2;if(a>th2[k])th2[k]=a}}}
  box(th2,tmp,1);
  const out=x.createImageData(W,H),q=out.data;for(let i=0;i<N;i++){const a=Math.max(0,Math.min(1,(th2[i]-.12)/.45)),v=Math.round(255-a*226);q[i*4]=q[i*4+1]=q[i*4+2]=v;q[i*4+3]=255}
  x.putImageData(out,0,0);x.strokeStyle='#1d2433';x.lineWidth=Math.max(2,T);x.strokeRect(x.lineWidth/2,x.lineWidth/2,W-x.lineWidth,H-x.lineWidth);
  const v={url:c.toDataURL('image/png'),w:W,h:H,legend:[],colored:null,photo:true};BY.cache.xd={k:key,v};return v}
/* 4) toʻliq varaq rasmi */
function byRender(o){const mode0=o.turi||'kontur';if(mode0==='kontur'&&(o.manba==='foto'||(o.manba!=='chizma'&&(BY.photo??(BY.photo=byIsPhoto(BY.img))))))return byXdog(BY.img,o);
  const S=bySeg(BY.img,o),mode=o.turi||'kontur',lvl=o.sinf||'2';
  const key=[BY.cache.seg.k,o.qalin,lvl,BY.seed].join('|');if(BY.cache.ren&&BY.cache.ren.k===key)return BY.cache.ren.v;
  const {W,H,regs}=S,c=document.createElement('canvas');c.width=W;c.height=H;byLines(S,o.qalin,c);const x=c.getContext('2d');
  let legend=[],colored=null;
  if(mode!=='kontur'){const used=[...new Set(regs.filter(g=>g.lb!==255&&g.lb!==13).map(g=>g.lb))].sort((a,b)=>a-b);
    const rnd=byRand(BY.seed*7919+S.W),ans=mode==='misol'?byAnswers(used.length,lvl,rnd):null;
    const num={};used.forEach((lb,i)=>{num[lb]=mode==='misol'?ans[i]:i+1});
    legend=used.map(lb=>({n:num[lb],name:CRAY[lb][0],c:CRAY[lb][1]})).sort((a,b)=>a.n-b.n);
    x.textAlign='center';x.textBaseline='middle';x.fillStyle='#1d2433';
    const minFs=mode==='misol'?12:13,sk=W/700;
    const cid=S.cid,run=(px,py,hh)=>{// px,py atrofida balandligi hh boʻlgan yoʻlakda chap-oʻng boʻsh joy (eng torini)
        const id=cid[py*W+px];let m=1e9;for(let y=Math.max(0,Math.round(py-hh/2));y<=Math.min(H-1,Math.round(py+hh/2));y++){let l=0,r=0;
          while(px-l-1>=0&&cid[y*W+px-l-1]===id)l++;while(px+r+1<W&&cid[y*W+px+r+1]===id)r++;if(cid[y*W+px]!==id){m=0;break}m=Math.min(m,2*Math.min(l,r))}return m};
    regs.forEach(g=>{if(g.lb===255||g.lb===13||g.best<0)return;const px=g.best%W,py=(g.best/W)|0;
      const txt=mode==='misol'?byEx(num[g.lb],lvl,rnd):String(num[g.lb]),mn=minFs*sk*.8;
      let fs=Math.min(30*sk,g.r*1.3),ok=false;
      for(let k=0;k<14&&fs>=mn;k++){x.font=`800 ${fs}px Nunito,Arial,sans-serif`;const w=x.measureText(txt).width;if(w+fs*.35<=run(px,py,fs*.8)){ok=true;break}fs*=.9}
      if(!ok){fs=mn;x.font=`800 ${fs}px Nunito,Arial,sans-serif`;if(x.measureText(txt).width>run(px,py,fs*.7)*1.15)return}
      x.fillText(txt,px,py+fs*.04)});
    // javoblar: rangli rasm
    const cc=document.createElement('canvas');cc.width=W;cc.height=H;const cx=cc.getContext('2d'),im=cx.createImageData(W,H),dd=im.data;
    const rgb=CRAY.map(c=>{const n=parseInt(c[1].slice(1),16);return [n>>16,n>>8&255,n&255]});
    for(let i=0;i<W*H;i++){const lb=S.L[i],q=lb===255?[255,255,255]:rgb[lb];dd[i*4]=q[0];dd[i*4+1]=q[1];dd[i*4+2]=q[2];dd[i*4+3]=255}
    cx.putImageData(im,0,0);cx.globalCompositeOperation='multiply';cx.drawImage(c,0,0);colored=cc.toDataURL('image/jpeg',.9)}
  x.strokeStyle='#1d2433';x.lineWidth=Math.max(2,+o.qalin||2);x.strokeRect(x.lineWidth/2,x.lineWidth/2,W-x.lineWidth,H-x.lineWidth);
  const v={url:c.toDataURL('image/png'),w:W,h:H,legend,colored,nreg:regs.filter(g=>g.lb!==255).length};BY.cache.ren={k:key,v};return v}
function byThumb(){if(!BY.img)return '';if(BY.thumb&&BY.thumb.k===BY.src.length)return BY.thumb.v;
  const s=Math.min(1,260/Math.max(BY.img.naturalWidth,BY.img.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(BY.img.naturalWidth*s);c.height=Math.round(BY.img.naturalHeight*s);
  c.getContext('2d').drawImage(BY.img,0,0,c.width,c.height);const v=c.toDataURL('image/jpeg',.85);BY.thumb={k:BY.src.length,v};return v}
function byLegend(L,mode){return `<div class="by-leg">${L.map(l=>`<span><i style="background:${l.c}"></i><b>${l.n}</b>${E(l.name)}</span>`).join('')}${mode==='misol'?'':''}</div>`}
function genBoyash(o){const mode=o.turi||'kontur',def=mode==='raqam'?'Raqamlar boʻyicha boʻya':mode==='misol'?'Rang-misol':'Boʻyash sahifasi',title=(o.nom||'').trim()||def;
  if(o.seed&&+o.seed)BY.seed=+o.seed;
  if(!BY.img)return [matHead(title,'Rasmdan boʻyash sahifasi')+`<div class="by-empty"><div>🖼️</div><b>Chapdagi «📷 Rasm tanlash» tugmasi bilan rasm yuklang</b><span>Hayvon, gul, mashina, bino yoki oʻzingiz chizgan rasm — oddiy, aniq rasmlar eng chiroyli chiqadi.</span></div>`+matName(o.ism==='1')];
  const a=byRender(o);
  const task=mode==='raqam'?'Har bir raqamli joyni jadvaldagi rangga boʻya':mode==='misol'?'Misolni yech, javobiga mos rangga boʻya':(o.vazifa==='1'?'Rasmni chiroyli qilib boʻyang':'Boʻyash sahifasi');
  const ref=o.namuna==='1'&&mode==='kontur'?`<figure class="by-ref"><img src="${byThumb()}" alt=""><figcaption>Namuna</figcaption></figure>`:'';
  const p1=matHead(title,task)+`<div class="by-w"><img class="by-img" src="${a.url}" alt="">${ref}</div>`+(mode!=='kontur'?byLegend(a.legend,mode):'')+matName(o.ism==='1');
  if(mode==='kontur'||o.kalit!=='1'||!a.colored)return [p1];
  return [p1,matHead('Javoblar: '+title,'Toʻgʻri boʻyalgan rasm')+`<div class="by-w"><img class="by-img" src="${a.colored}" alt=""></div>`+byLegend(a.legend,mode)]}
if(typeof MAT2!=='undefined'&&MAT2.reg){
  MAT2.reg('boyash',{e:'🖍️',n:'Rasmdan boʻyash sahifasi',d:'Istalgan rasmni yuklang — oddiy boʻyash, raqam bilan boʻyash yoki rang-misol varagʻiga aylanadi. Rasm faqat sizning brauzeringizda ishlanadi, hech qayerga yuborilmaydi.',c:'#f76707'},
    {turi:'kontur',manba:'avto',nom:'',detal:'orta',qalin:'2',sinf:'2',fon:'0',namuna:'1',kalit:'1',ism:'1',vazifa:'1',seed:'1'},genBoyash,
    (o,F)=>`<div class="by-up"><label class="btn gold" for="byFile">📷 Rasm tanlash</label><input type="file" id="byFile" accept="image/*" hidden><span class="small" id="byName">${BY.name?E(BY.name):'Rasm tanlanmagan'}</span></div>
      ${F.sel('turi','Varaq turi',[['kontur','✏️ Oddiy boʻyash (kontur)'],['raqam','🔢 Raqam bilan boʻyash'],['misol','➕ Rang-misol (misol yechib boʻyash)']])}
      ${o.turi==='kontur'?F.sel('manba','Rasm turi',[['avto','Avtomatik aniqlash'],['foto','📷 Fotosurat (odam, hayvon, manzara)'],['chizma','🎨 Chizma yoki multfilm rasm']]):''}
      ${o.turi==='misol'?F.sel('sinf','Misollar darajasi',[['1','1-sinf: 10 ichida'],['2','2-sinf: 20 ichida'],['3','3-sinf: karra va 100 ichida'],['4','4-sinf: toʻrt amal']]):''}
      ${o.turi==='misol'?`<div class="mseed"><span>Variant № <b>${E(o.seed)}</b></span><button class="btn ghost sm" type="button" id="matNew">🔄 Boshqa misollar</button></div>`:''}
      ${F.txt('nom','Sarlavha (ixtiyoriy)',40)}
      ${F.two(F.sel('detal','Tafsilot',[['kam','Kam — kichik sinflar uchun'],['orta','Oʻrtacha'],['kop','Koʻp — kattalar uchun']]),F.sel('qalin','Chiziq qalinligi',[['1','Ingichka'],['2','Oʻrtacha'],['3','Qalin']]))}
      ${F.chk('fon','Fonni olib tashlash (faqat asosiy narsa qoladi)')}
      ${o.turi==='kontur'?F.chk('namuna','Burchakda rangli namuna (rasmning oʻzi)'):F.chk('kalit','Javoblar sahifasi (rangli rasm)')}${F.chk('ism','Pastida ism va sana qatori')}
      ${F.note(o.turi==='kontur'?'💡 Eng yaxshi natija: oddiy fon, aniq chegaralar, yorugʻ rasm. Chiziq koʻp chiqsa «Tafsilot: Kam» yoki «Fonni olib tashlash» ni tanlang.':'💡 Raqamli varaq uchun oddiy, rangli rasmlar yaxshi: multfilmsimon chizma, gul, meva, hayvon. Juda mayda joylarga raqam sigʻmasa, u joy chiziqsiz qoʻshni joyga qoʻshiladi. Oq joylar boʻyalmaydi.')}
      ${F.note('Multfilm qahramonlari va boshqalarning rasmlaridan foydalanishda mualliflik huquqiga eʼtibor bering.')}`,
    o=>(o.nom||'').trim()||'Boʻyash sahifasi');
  try{if(typeof MGROUPS!=='undefined'&&Array.isArray(MGROUPS)){const g=MGROUPS.find(x=>/Oʻqituvchi/.test(x[0]));if(g&&!g[1].includes('boyash'))g[1].splice(0,0,'boyash')}}catch(e){}
}
const byRedraw=()=>{const s=document.querySelector('#matForm [data-k="detal"]');if(s)s.dispatchEvent(new Event('input',{bubbles:true}))};
document.addEventListener('change',e=>{if(e.target.id!=='byFile')return;const f=e.target.files&&e.target.files[0];if(!f)return;
  if(!/^image\//.test(f.type)){toast('Bu rasm emas. JPG yoki PNG tanlang.');return}
  if(f.size>25e6){toast('Rasm juda katta (25 MB dan ortiq)');return}
  const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{BY.img=im;BY.src=String(r.result);BY.name=f.name;BY.cache={};BY.photo=undefined;
      const n=document.getElementById('byName');if(n)n.textContent=f.name;byRedraw();toast('✅ Rasm tayyor — oʻngda koʻring')};
    im.onerror=()=>toast('Rasmni ochib boʻlmadi. Boshqa rasm tanlang.');im.src=String(r.result)};r.readAsDataURL(f)});

/* ======================= 4. 🧩 VARAQ STUDIYASI ======================= */
const ST={blocks:null,title:'',kalit:'1',busy:false,pages:[]};
const STUDIO_SKIP=new Set(['galereya','hisobot','ragbat','diplom','boyash','diktant']);
function stLoad(){if(ST.blocks)return;const v=store.get('studio',null);ST.blocks=v&&Array.isArray(v.b)?v.b.filter(b=>MATGEN[b.id]):[];ST.title=v&&v.t||'';ST.kalit=v&&v.k==='0'?'0':'1';
  if(!ST.blocks.length)ST.blocks=[{id:'misollar',o:{}},{id:'krossmat',o:{}},{id:'qator',o:{}}].filter(b=>MATGEN[b.id])}
const stSave=()=>store.set('studio',{b:ST.blocks,t:ST.title,k:ST.kalit});
const matList=()=>(typeof MATS!=='undefined'?MATS:[]).filter(m=>m.id&&MATGEN[m.id]&&!STUDIO_SKIP.has(m.id));
const mName=id=>{const m=(typeof MATS!=='undefined'?MATS:[]).find(x=>x.id===id);return m?(/^</.test(m.e)?'':m.e+' ')+m.n:id};
function blockOpts(b){const base=Object.assign({},MATST[b.id]||{},b.o||{});return base}
function blockPages(b,kalit){const o=blockOpts(b);if('kalit' in o)o.kalit=kalit;try{return MATGEN[b.id](o)||[]}catch(e){console.error(e);return []}}
function stPages(){const q=[],a=[];ST.blocks.forEach(b=>{const w=blockPages(b,'0');q.push(...w);if(ST.kalit==='1'){const k=blockPages(b,'1');if(k.length>w.length)a.push(...k.slice(w.length))}});return q.concat(a)}
function blockRow(b,i){const o=blockOpts(b),dar=o.daraja!==undefined,sinf=o.sinf!==undefined&&b.id==='misollar';
  const opts=(k,arr)=>arr.map(([v,t])=>`<option value="${v}"${String(o[k])===String(v)?' selected':''}>${t}</option>`).join('');
  const tp=sinf&&typeof matTopics==='function'?matTopics(o.sinf):[];
  return `<div class="stb" data-i="${i}"><span class="stn">${i+1}</span><b>${E(mName(b.id))}</b>
   ${sinf?`<select data-bk="sinf">${opts('sinf',[1,2,3,4,5,6,7].map(n=>[n,n+'-sinf']))}</select>${tp.length?`<select data-bk="mavzu">${opts('mavzu',tp.map(t=>[t.id,t.name]))}</select>`:''}`:''}
   ${dar?`<select data-bk="daraja">${(()=>{const sel=document.createElement('div');sel.innerHTML=(MAT2.forms[b.id]?MAT2.forms[b.id](o,MAT2.mkF(o)):'');const s=sel.querySelector('select[data-k="daraja"]');return s?[...s.options].map(op=>`<option value="${E(op.value)}"${op.value===String(o.daraja)?' selected':''}>${E(op.textContent)}</option>`).join(''):opts('daraja',[['oson','Oson'],['orta','Oʻrta'],['qiyin','Qiyin']])})()}</select>`:''}
   <span class="sp"></span><button type="button" class="icon-btn" data-ba="up" title="Yuqoriga" ${i?'':'disabled'}>↑</button><button type="button" class="icon-btn" data-ba="new" title="Yangi variant">🔄</button><a class="icon-btn" href="#/material/${b.id}" title="Toʻliq sozlamalar">⚙️</a><button type="button" class="icon-btn" data-ba="del" title="Olib tashlash">✕</button></div>`}
PAGES.studiya=()=>{stLoad();return `<div class="wrap fade"><div class="crumbs"><a href="#/materiallar">Materiallar</a><span>›</span><span>Varaq studiyasi</span></div>
  <div class="mat"><div class="matf card"><h2>🧩 Varaq studiyasi</h2><p class="sub">Bir nechta varaqni bitta toʻplamga yigʻing: masalan, misollar + krossvord + mantiqiy qator. Javoblar oxirida alohida chiqadi.</p>
   <div class="st-ai"><label class="f"><span>✨ AI bilan yigʻish <em>(soʻrovni yozing)</em></span><textarea id="stQ" rows="2" maxlength="400" placeholder="Masalan: 5-sinf, kasrlarni qoʻshish, 3 bet, oxirida qiziqarli mantiqiy topshiriq"></textarea></label>
    <button class="btn gold" type="button" id="stAI">✨ Yigʻib ber</button></div>
   <label class="f"><span>Toʻplam sarlavhasi <em>(ixtiyoriy)</em></span><input id="stT" maxlength="60" value="${E(ST.title)}" placeholder="Masalan: 5-A sinf · Takrorlash"></label>
   <div id="stB" class="stbs"></div>
   <div class="st-add"><select id="stAdd"><option value="">➕ Varaq qoʻshish…</option>${matList().map(m=>`<option value="${m.id}">${E(mName(m.id))}</option>`).join('')}</select></div>
   <label class="mchk"><input type="checkbox" id="stK"${ST.kalit==='1'?' checked':''}> Javoblar kaliti oxirida (alohida betlarda)</label>
   <div class="mbtn"><button class="btn gold" id="stPrint">🖨️ Chop etish / PDF</button><button class="btn ghost" id="stBoard">🖥 Doskada koʻrsatish</button></div>
   <p class="small">Har bir blokning toʻliq sozlamalari ⚙️ tugmasida — u yerda oʻzgartirsangiz, studiya ham shuni oladi.</p></div>
  <div class="matpv"><div class="mpvh"><b>Oldindan koʻrish</b><span id="stPg"></span></div><div class="mpvw" id="stPv"></div></div></div></div>`};
BINDR.studiya=()=>{stLoad();
  const fit=()=>{const w=document.getElementById('stPv');if(!w)return;const s=Math.min(1,(w.clientWidth-2)/794);w.style.setProperty('--s',s);w.style.height=(ST.pages.length*(1123*s+14))+'px'};
  const draw=()=>{const b=document.getElementById('stB');if(!b)return;b.innerHTML=ST.blocks.length?ST.blocks.map(blockRow).join(''):'<p class="small">Hali varaq yoʻq — pastdan qoʻshing yoki AI bilan yigʻing.</p>';
    ST.pages=stPages();const t=(ST.title||'').trim();
    const pv=ST.pages.map((p,i)=>`<div class="a4o"><div class="a4">${p}</div><span class="a4n">${i+1}-bet</span></div>`).join('');
    document.getElementById('stPv').innerHTML=(t?`<p class="st-tt">📌 ${E(t)}</p>`:'')+pv;document.getElementById('stPg').textContent=ST.pages.length+' bet';fit();stSave()};
  const B=document.getElementById('stB');
  B.addEventListener('change',e=>{const s=e.target.closest('[data-bk]'),r=e.target.closest('.stb');if(!s||!r)return;const b=ST.blocks[+r.dataset.i];b.o=b.o||{};b.o[s.dataset.bk]=s.value;if(s.dataset.bk==='sinf')b.o.mavzu='';draw()});
  B.addEventListener('click',e=>{const a=e.target.closest('[data-ba]'),r=e.target.closest('.stb');if(!a||!r)return;const i=+r.dataset.i;
    if(a.dataset.ba==='del')ST.blocks.splice(i,1);else if(a.dataset.ba==='up'&&i>0)[ST.blocks[i-1],ST.blocks[i]]=[ST.blocks[i],ST.blocks[i-1]];
    else if(a.dataset.ba==='new'){const b=ST.blocks[i];b.o=b.o||{};b.o.seed=String(1+Math.floor(Math.random()*9999))}draw()});
  document.getElementById('stAdd').onchange=e=>{const id=e.target.value;if(!id)return;if(ST.blocks.length>=10){toast('Koʻpi bilan 10 ta varaq');e.target.value='';return}
    ST.blocks.push({id,o:{seed:String(1+Math.floor(Math.random()*9999))}});e.target.value='';draw();toast('➕ '+mName(id)+' qoʻshildi')};
  document.getElementById('stT').oninput=e=>{ST.title=e.target.value;stSave();const tt=document.querySelector('.st-tt');if(tt)tt.textContent='📌 '+ST.title};
  document.getElementById('stT').onchange=draw;
  document.getElementById('stK').onchange=e=>{ST.kalit=e.target.checked?'1':'0';draw()};
  document.getElementById('stPrint').onclick=()=>{if(!ST.pages.length){toast('Avval varaq qoʻshing');return}let d=document.getElementById('matPrint0');if(!d){d=document.createElement('div');d.id='matPrint0';document.body.appendChild(d)}
    d.innerHTML=ST.pages.map(p=>`<section class="a4p">${p}</section>`).join('');document.body.classList.add('matprint');
    const done=()=>{document.body.classList.remove('matprint');removeEventListener('afterprint',done)};addEventListener('afterprint',done);hit('print',{m:'studiya'});matPrintGo()};
  document.getElementById('stBoard').onclick=()=>{if(ST.pages.length)matBoard(ST.pages,ST.title||'Varaq studiyasi')};
  document.getElementById('stAI').onclick=()=>stAI(draw);
  addEventListener('resize',fit);CLEANUP=()=>removeEventListener('resize',fit);
  draw();
  if(typeof MATBZ!=='undefined'&&!MATBZ&&typeof bazaGet==='function')bazaGet('matematika').then(j=>{MATBZ=j;draw()}).catch(()=>{})};
// mavzu matnini misollar mavzulariga moslash (soʻzlar mosligi)
function pickTopic(sinf,txt){if(typeof matTopics!=='function'||!txt)return '';const tp=matTopics(String(sinf));const w=norm(txt).split(/[^a-zа-я0-9]+/).filter(x=>x.length>2).map(x=>x.slice(0,5));
  let best='',bs=0;tp.forEach(t=>{const n=norm(t.name);const s=w.filter(x=>n.includes(x)).length;if(s>bs){bs=s;best=t.id}});return best}
// AI boʻlmasa ham ishlaydi: kalit soʻzlar boʻyicha
function stLocal(q){const s=norm(q),m=s.match(/([1-7])\s*-?\s*sinf/),sinf=m?+m[1]:5,pg=(s.match(/(\d+)\s*bet/)||[])[1];const n=Math.max(1,Math.min(6,+pg||3));
  const has=r=>r.test(s),out=[];const add=(id,o)=>{if(MATGEN[id]&&!out.some(b=>b.id===id))out.push({id,o:Object.assign({seed:String(1+Math.floor(Math.random()*9999))},o||{})})};
  const dar=sinf<=2?'oson':sinf<=4?'orta':'qiyin';
  if(has(/ingliz|english/))add('ingliz');if(has(/rus/))add('rus');if(has(/husnixat|yozuv/))add('husnixat');if(has(/oqish|matn|diktant/))add('matn');
  if(has(/soz|harf|bogin/))add('qidiruv'),add('bogin');if(has(/soat|vaqt/))add('soat');if(has(/sudoku/))add('sudoku',{daraja:dar});
  const wantLogic=has(/mantiq|qiziq|jumboq/);if(has(/krossvord/))add('krossmat',{daraja:dar});if(has(/karra|kopaytir/))add('karra');
  if(has(/manfiy|butun son/))add('butun');
  const math=!out.length||has(/kasr|misol|tenglama|foiz|qoshish|ayirish|bolish|amal|son|matem/);
  if(math){const tp=pickTopic(sinf,q);out.unshift({id:'misollar',o:{sinf:String(sinf),mavzu:tp,seed:String(1+Math.floor(Math.random()*9999))}})}
  const logic=wantLogic?[{id:'qator',o:{daraja:dar}},{id:'mantiq',o:{}}]:[];
  const fill=math?[['krossmat',{daraja:dar}],['yolak',{daraja:dar}],['tezkor',{}]]:[];
  const res=out.slice(0,Math.max(1,n-(wantLogic?1:0)));for(const [id,o] of fill){if(res.length>=n-(wantLogic?1:0))break;if(!res.some(b=>b.id===id)&&MATGEN[id])res.push({id,o:Object.assign({seed:String(1+Math.floor(Math.random()*9999))},o)})}
  if(wantLogic){const L=logic.find(b=>MATGEN[b.id]&&!res.some(x=>x.id===b.id));if(L)res.push({id:L.id,o:Object.assign({seed:String(1+Math.floor(Math.random()*9999))},L.o)})}
  return {sinf,blocks:res.slice(0,n)}}
async function stAI(draw){const q=(document.getElementById('stQ').value||'').trim();if(!q){toast('Avval soʻrovni yozing');return}if(ST.busy)return;
  const btn=document.getElementById('stAI');ST.busy=true;btn.disabled=true;btn.textContent='⏳ Yigʻilmoqda…';let res=null,viaAI=false;
  try{if(AUTH.tok){const j=await api('/api/studio',{token:AUTH.tok,q},60000);if(j&&j.ok&&j.blocks&&j.blocks.length){viaAI=true;
      const sinf=j.sinf||5;res={sinf,title:j.title,blocks:j.blocks.filter(b=>MATGEN[b.id]).map(b=>{const o={seed:String(1+Math.floor(Math.random()*9999))};
        const def=MATST[b.id]||{};if(b.id==='misollar'){o.sinf=String(sinf);o.mavzu=pickTopic(sinf,b.mavzu||q)}
        if(b.daraja&&'daraja' in def){const v={oson:'oson',orta:'orta',qiyin:'qiyin'}[norm(b.daraja)];if(v)o.daraja=v}return {id:b.id,o}})}}}}catch(e){}
  if(!res||!res.blocks.length)res=stLocal(q);
  // daraja qiymati shu varaqda boʻlmasa — oʻchiramiz (masalan, rang-misolda boshqacha darajalar)
  res.blocks.forEach(b=>{if(b.o.daraja){const o=Object.assign({},MATST[b.id],b.o),h=document.createElement('div');h.innerHTML=MAT2.forms[b.id]?MAT2.forms[b.id](o,MAT2.mkF(o)):'';
    const s=h.querySelector('select[data-k="daraja"]');if(!s||![...s.options].some(x=>x.value===b.o.daraja))delete b.o.daraja}});
  ST.blocks=res.blocks;if(res.title)ST.title=res.title;const t=document.getElementById('stT');if(t)t.value=ST.title||'';
  ST.busy=false;btn.disabled=false;btn.textContent='✨ Yigʻib ber';draw();
  toast(viaAI?'✨ AI toʻplamni yigʻdi — tekshirib, kerak boʻlsa oʻzgartiring':(AUTH.tok?'Toʻplam yigʻildi':'Toʻplam yigʻildi. Telegram orqali kirsangiz, AI aniqroq yigʻadi'))}

/* ======================= 5. 🗺 SINF SARGUZASHTI ======================= */
const TC=['#2f8cff','#f03e3e','#12b886','#f59f00'];
const ADV={get:()=>{const v=store.get('adv',null);return v&&Array.isArray(v.list)?v:{list:[],cur:null}},set:v=>store.set('adv',v)};
const advCur=()=>{const A=ADV.get();return A.list.find(x=>x.id===A.cur)||null};
const ISL=['🏝️','🌋','🏔️','💰','🏰','🗿','🌵','🐚','🌲','🏯','💡','🦜','🐋','🌾','🍄','🧭'];
const REW=['Siz «Bilimlar ummoni»ni kesib oʻtdingiz!','Vulqon orolida yashirin xarita topildi!','Togʻ choʻqqisidan xazina orolining yoʻli koʻrindi!','Palma orolida eski kemachi maktubi bor ekan!',
  'Qal’a darvozasi ochildi — ichkarida oltin kalit!','Tosh haykallar sirli kodni aytdi!','Choʻlda quduq topildi — kemaga suv yetarli!','Chigʻanoqlar ichida marvarid bor ekan!','Oʻrmonda adashmadingiz — kompas toʻgʻri koʻrsatdi!',
  'Minorada qadimiy kitob saqlanayotgan ekan!','Qoyalar orasidan yashirin yoʻl ochildi!','Toʻtiqush xazina yoʻlini aytib berdi!','Kit kemani keyingi orolga olib bordi!','Bugʻdoyzorda xazinaning bir boʻlagi!',
  'Qoʻziqorinlar oroli — sehrli, lekin xavfsiz!','Oxirgi oroldan oldin kompas oltin rangga kirdi!'];
const ADV_GAMES=()=>(typeof GAMES!=='undefined'?GAMES:[]).filter(g=>g.f==='toplam'||g.f==='bilim');
function advMap(a){const N=a.stops,done=a.done.length,W=1000,rowN=Math.min(N,N<=8?4:N<=12?6:8),rows=Math.ceil(N/rowN),H=180+rows*150,pts=[];
  for(let i=0;i<N;i++){const r=Math.floor(i/rowN),c=i%rowN,cc=r%2?rowN-1-c:c;pts.push([150+cc*(700/Math.max(1,rowN-1)),150+r*150+((i*37)%3-1)*10])}
  const end=[Math.max(150,Math.min(W-150,pts[N-1][0]+(Math.floor((N-1)/rowN)%2?-70:70))),pts[N-1][1]+62];
  let path='M'+pts.map(p=>p.map(v=>v.toFixed(0)).join(' ')).join(' L ');path+=` L ${end[0].toFixed(0)} ${end[1].toFixed(0)}`;
  const sea=`<defs><pattern id="wv" width="60" height="22" patternUnits="userSpaceOnUse"><path d="M0 12 q15 -9 30 0 t30 0" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2"/></pattern>
   <radialGradient id="isl" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#ffe8a3"/><stop offset="1" stop-color="#e9c46a"/></radialGradient>
   <clipPath id="advc"><rect width="${W}" height="${H}" rx="28"/></clipPath></defs><rect width="${W}" height="${H}" rx="28" fill="#2bb3d9"/><image href="rasmlar/oyin/xarita.webp" width="${W}" height="${H}" preserveAspectRatio="none" clip-path="url(#advc)"/>`;
  const route=`<path d="${path}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="2 14" stroke-linecap="round" opacity=".85"/>`;
  const isl=pts.map((p,i)=>{const st=i<done?'d':i===done?'c':'f',[x,y]=p,res=a.done[i];
    return `<g class="ai-${st}" transform="translate(${x.toFixed(0)} ${y.toFixed(0)})">${st==='c'?'<ellipse rx="64" ry="22" cy="20" fill="#fff" opacity=".45"/><ellipse rx="64" ry="22" cy="20" fill="none" stroke="#fff" stroke-width="5"/>':''}<image href="rasmlar/orol/${i%16}.webp" x="-64" y="-86" width="128" height="122" preserveAspectRatio="xMidYMax meet"/>
     <text y="54" text-anchor="middle" font-size="17" font-weight="900" fill="#fff" stroke="#1d3557" stroke-width="4" paint-order="stroke">${i+1}</text>
     ${st==='d'&&res&&res.w?`<text x="30" y="-22" font-size="22">🚩</text>`:''}</g>`}).join('');
  const ship=done<N?pts[done]:end;
  return `<svg class="adv-map" viewBox="0 0 ${W} ${H}" role="img" aria-label="Sarguzasht xaritasi">${sea}${route}${isl}
    <g transform="translate(${end[0].toFixed(0)} ${end[1].toFixed(0)})"><circle r="44" fill="#ffd43b" opacity=".35"/><text y="14" text-anchor="middle" font-size="46">${done>=N?'🏆':'💰'}</text></g>
    <g transform="translate(${(ship[0]-30).toFixed(0)} ${(ship[1]-62).toFixed(0)})"><g class="adv-ship"><text font-size="44">⛵</text></g></g></svg>`}
function advBoard(a){const T=a.teams.slice().sort((x,y)=>y.s-x.s),mx=Math.max(1,...T.map(t=>t.s));
  return `<div class="adv-lb">${T.map((t,i)=>`<div class="adv-t" style="--tc:${t.c}"><span class="pl">${i<3?`<img src="rasmlar/o/md${i}.webp" alt="" draggable="false" style="height:1.3em;width:auto;vertical-align:-.25em">`:i+1}</span><b>${E(t.n)}</b><div class="bar"><i style="width:${Math.round(t.s/mx*100)}%"></i></div><span class="st">${t.s} ⭐</span></div>`).join('')}</div>`}
PAGES.sarguzasht=sub=>{const A=ADV.get(),a=advCur();
  if(sub==='yangi'||!a)return `<section><div class="wrap fade"><div class="sh"><div><h2>🗺 Sinf sarguzashti</h2><p class="sub">Butun chorak davom etadigan oʻyin: har darsda guruhlar bitta orolni zabt etadi, yulduz yigʻadi. Chorak oxirida — xazina va gʻolib guruh!</p></div></div>
    <div class="adv-new card"><h3>Yangi sarguzasht</h3>
     <label class="f"><span>Sinf nomi</span><input id="avN" maxlength="30" placeholder="Masalan: 5-A sinf" value=""></label>
     <div class="m2"><label class="f"><span>Sinf (oʻyinlar shu sinfga mos)</span><select id="avS">${[1,2,3,4,5,6,7].map(n=>`<option value="${n}"${n===6?' selected':''}>${n}-sinf</option>`).join('')}</select></label>
     <label class="f"><span>Orollar soni (darslar)</span><select id="avK">${[6,8,10,12,16].map(n=>`<option value="${n}"${n===10?' selected':''}>${n} ta orol</option>`).join('')}</select></label></div>
     <label class="f"><span>Guruhlar soni</span><select id="avG">${[2,3,4].map(n=>`<option value="${n}">${n} guruh</option>`).join('')}</select></label>
     <div class="adv-names" id="avT"></div>
     <button class="btn gold big" id="avGo">⛵ Sarguzashtni boshlash</button>
     <p class="small">Natijalar shu brauzerda (doska kompyuterida) saqlanadi. Telegram orqali kirgan boʻlsangiz, har bir orol natijasi botga ham keladi.</p></div>
    ${A.list.length?`<div class="sh" style="margin-top:26px"><div><h2>Mening sarguzashtlarim</h2></div></div><div class="tools">${A.list.map(x=>`<a class="tool tlink no-fav" href="#/sarguzasht" data-adv="${x.id}"><div class="ic">🗺</div><div><h3>${E(x.name)}</h3><p>${x.done.length}/${x.stops} orol · ${x.teams.map(t=>E(t.n)+' '+t.s+'⭐').join(' · ')}</p><span class="tag new">Davom etish →</span></div></a>`).join('')}</div>`:''}
   </div></section>`;
  const fin=a.done.length>=a.stops,nx=ADV_GAMES();
  return `<section><div class="wrap fade"><div class="adv-h"><div><h2>🗺 ${E(a.name)} · sarguzasht</h2><p class="sub">${a.sinf}-sinf · ${a.done.length}/${a.stops} orol zabt etildi${fin?' · 🏆 Sarguzasht tugadi!':''}</p></div>
     <div class="mrow"><button class="btn ghost sm" id="avFs">⛶ Toʻliq ekran</button><a class="btn ghost sm" href="#/sarguzasht/yangi">➕ Yangi / boshqa sinf</a></div></div>
   <div class="adv-grid"><div class="adv-mapw">${advMap(a)}</div>
    <div class="adv-side">${advBoard(a)}
     ${fin?`<div class="adv-fin card"><h3>🏆 Gʻolib: ${E(a.teams.slice().sort((x,y)=>y.s-x.s)[0].n)}</h3><p>Barcha orollar zabt etildi! Gʻoliblarni taqdirlang.</p><a class="btn gold" href="#/material/diplom">🏅 Diplom chop etish</a></div>`
      :`<div class="adv-next card"><h3>${ISL[a.done.length%ISL.length]} ${a.done.length+1}-orol: bugungi dars</h3><p class="small">Oʻyinni tanlang — guruh nomlari oʻzi qoʻyiladi. Oʻyin tugagach «🗺 Sarguzashtga qaytish» ni bosing: yulduzlar avtomatik qoʻshiladi.</p>
        <div class="adv-gs">${nx.map(g=>`<a class="adv-g" href="${E(advGameUrl(a,g))}" style="--a:${g.c[0]};--b:${g.c[1]}"><span>${g.e}</span>${E(g.n)}</a>`).join('')}</div>
        <button class="link" id="avMan">✍️ Natijani qoʻlda kiritish (boshqa oʻyin yoki faoliyat boʻlsa)</button></div>`}
     ${a.done.length?`<details class="adv-log"><summary>📜 Orollar tarixi</summary><ol>${a.done.map((d,i)=>`<li><b>${i+1}-orol</b> · ${E(d.g||'')} · ${new Date(d.t).toLocaleDateString('uz-UZ')}<br><small>${(d.r||[]).map(r=>E(r.n)+' +'+r.d+'⭐').join(' · ')}</small></li>`).join('')}</ol>${a.done.length?'<button class="link" id="avUndo">↶ Oxirgi orolni bekor qilish</button>':''}</details>`:''}
    </div></div></div></section>`};
function advGameUrl(a,g){const tn=a.teams.map(t=>t.n).join('|');
  return gameUrl(g,(g.f==='toplam'?`&sinf=${a.sinf}&robo=0`:'')+`&n=${a.teams.length}&adv=1&tn=${encodeURIComponent(tn)}&gn=${encodeURIComponent(g.n)}`)}
function advApply(a,rows,gname){// rows: [{n,s}] — oʻrin boʻyicha yulduz: 1-oʻrin 3, 2-oʻrin 2, keyingilar 1 (teng ball — teng yulduz)
  const sorted=rows.slice().sort((x,y)=>y.s-x.s);let place=0,prev=null;const R=[];
  sorted.forEach((r,i)=>{if(r.s!==prev){place=i;prev=r.s}const d=place===0?3:place===1?2:1;const t=a.teams.find(t=>t.n===r.n)||a.teams[rows.indexOf(r)];if(t){t.s+=d;R.push({n:t.n,d})}});
  a.done.push({t:Date.now(),g:gname||'',r:R,w:R.length?R[0].n:''});return R}
function advReport(a,gname,R){if(!AUTH.tok)return;try{api('/api/adv/report',{token:AUTH.tok,name:a.name,stage:a.done.length,total:a.stops,game:gname,
  teams:a.teams.map(t=>({n:t.n,s:t.s,d:(R.find(r=>r.n===t.n)||{}).d||0}))},30000).catch(()=>{})}catch(e){}}
function advCelebrate(a,R){const i=a.done.length-1;modal(`<div class="adv-cel"><div class="big">${a.done.length>=a.stops?'🏆':ISL[i%ISL.length]}</div><h3>${i+1}-orol zabt etildi!</h3><p>${E(REW[i%REW.length])}</p>
  <div class="adv-gain">${R.map(r=>`<div><b>${E(r.n)}</b><span>+${r.d} ⭐</span></div>`).join('')}</div>${a.done.length>=a.stops?'<p><b>Sarguzasht tugadi — xazina topildi! 🎉</b></p>':''}</div>`);
  try{const b=document.querySelector('.adv-cel .big');b&&burstAt(b,110)}catch(e){}}
document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('[data-adv]');if(!c)return;e.preventDefault();const A=ADV.get();A.cur=c.dataset.adv;ADV.set(A);
  if(location.hash==='#/sarguzasht')route();else location.hash='#/sarguzasht'});
BINDR.sarguzasht=parts=>{
  const tn=document.getElementById('avT');
  if(tn){const NM=['Lochinlar','Burgutlar','Sherlar','Delfinlar'];const draw=()=>{const n=+document.getElementById('avG').value;
      tn.innerHTML=Array.from({length:n},(_,i)=>`<input data-i="${i}" maxlength="18" style="--tc:${TC[i]}" value="${NM[i]}" aria-label="${i+1}-guruh nomi">`).join('')};
    document.getElementById('avG').onchange=draw;draw();
    document.getElementById('avGo').onclick=()=>{const name=(document.getElementById('avN').value||'').trim()||'Mening sinfim';
      const teams=[...tn.querySelectorAll('input')].map((x,i)=>({n:(x.value||'').trim().slice(0,18)||`${i+1}-guruh`,c:TC[i],s:0}));
      if(new Set(teams.map(t=>t.n)).size!==teams.length){toast('Guruh nomlari har xil boʻlsin');return}
      const A=ADV.get(),a={id:Date.now().toString(36),name,sinf:+document.getElementById('avS').value,stops:+document.getElementById('avK').value,teams,done:[],created:Date.now()};
      A.list.unshift(a);A.list=A.list.slice(0,12);A.cur=a.id;ADV.set(A);hit('adv',{m:'new'});if(location.hash==='#/sarguzasht')route();else location.hash='#/sarguzasht'};return}
  const a=advCur();if(!a)return;
  // oʻyindan qaytgan natija
  try{const r=JSON.parse(localStorage.getItem('bk_adv_res')||'null');if(r&&r.a===a.id&&!a.done.some(d=>d.t>=r.t)&&Date.now()-r.t<6*3600e3&&a.done.length<a.stops){
    localStorage.removeItem('bk_adv_res');const R=advApply(a,r.rows||[],r.g||'');const A=ADV.get();A.list=A.list.map(x=>x.id===a.id?a:x);ADV.set(A);advReport(a,r.g||'',R);
    route();setTimeout(()=>advCelebrate(a,R),350);return}}catch(e){}
  document.querySelectorAll('.adv-g').forEach(l=>l.addEventListener('click',()=>{try{localStorage.setItem('bk_adv_go',JSON.stringify({a:a.id,t:Date.now()}))}catch(e){}}));
  const fs=document.getElementById('avFs');if(fs)fs.onclick=()=>{const w=document.querySelector('.adv-grid');try{document.fullscreenElement?document.exitFullscreen():w.requestFullscreen()}catch(e){}};
  const man=document.getElementById('avMan');if(man)man.onclick=()=>{const m=modal(`<h3>✍️ ${a.done.length+1}-orol natijasi</h3><p class="small">Har bir guruh ballini yozing (yoki 1, 2, 3 — oʻrin boʻyicha emas, ball boʻyicha).</p>
      <div class="adv-mn">${a.teams.map((t,i)=>`<label style="--tc:${t.c}"><b>${E(t.n)}</b><input type="number" min="0" max="999" value="0" data-i="${i}"></label>`).join('')}</div>
      <label class="f"><span>Faoliyat nomi (ixtiyoriy)</span><input id="avMg" maxlength="30" placeholder="Masalan: Ogʻzaki savol-javob"></label><button class="btn gold" id="avMs">✅ Saqlash</button>`);
    m.querySelector('#avMs').onclick=()=>{const rows=[...m.querySelectorAll('input[data-i]')].map(x=>({n:a.teams[+x.dataset.i].n,s:+x.value||0}));const g=(m.querySelector('#avMg').value||'').trim()||'Qoʻlda';
      const R=advApply(a,rows,g);const A=ADV.get();A.list=A.list.map(x=>x.id===a.id?a:x);ADV.set(A);advReport(a,g,R);closeModal();route();setTimeout(()=>advCelebrate(a,R),350)}};
  const und=document.getElementById('avUndo');if(und)und.onclick=()=>{if(!confirm('Oxirgi orol natijasini bekor qilamizmi?'))return;const d=a.done.pop();(d.r||[]).forEach(r=>{const t=a.teams.find(t=>t.n===r.n);if(t)t.s=Math.max(0,t.s-r.d)});
    const A=ADV.get();A.list=A.list.map(x=>x.id===a.id?a:x);ADV.set(A);route()}};

/* ======================= umumiy: sahifa chizilgandan keyin ======================= */
window.afterRoute=function(r,parts){favMark();
  if(r===''){const h=document.querySelector('#app .hstats');if(h&&!document.getElementById('favHome')){h.insertAdjacentHTML('afterend','<div id="favHome"></div>');favHome()}}
  if(r==='materiallar'){const w=document.querySelector('#app .mtools');if(w&&!document.querySelector('.feat-st'))w.insertAdjacentHTML('beforebegin',`<a class="feat-new feat-st" href="#/studiya"><span class="nw">YANGI</span><span class="fi">🧩</span><span><b>Varaq studiyasi — bir nechta varaqni bitta toʻplamga yigʻing</b><small>«5-sinf, kasrlar, 3 bet» deb yozing — AI misollar, krossvord va mantiqiy topshiriqdan aralash toʻplam yigʻadi. Javoblar oxirida.</small></span><span class="go">Ochish →</span></a>`)}
  if(r==='oyinlar'){const g=document.querySelector('#app #ggrid');if(g&&!document.querySelector('.feat-adv'))g.insertAdjacentHTML('beforebegin',`<a class="feat-new feat-adv" href="#/sarguzasht"><span class="nw">YANGI</span><span class="fi">🗺</span><span><b>Sinf sarguzashti — butun chorak davom etadigan oʻyin</b><small>Har darsda guruhlar bitta orolni zabt etadi va yulduz yigʻadi. Istalgan oʻyin natijasi xaritaga oʻzi yoziladi.</small></span><span class="go">Boshlash →</span></a>`)}};
new MutationObserver(()=>{clearTimeout(favMark.t);favMark.t=setTimeout(()=>favMark(),60)}).observe(document.getElementById('app'),{childList:true,subtree:true});
})();
