/* Bilim Kaliti — Materiallar, 2-bosqich:
   Matematik krossvord, Summa qutilari, Misol yoʻlagi.
   Hammasi brauzerda yaratiladi; bir xil «Variant №» — aynan bir xil varaq. */
(function(){
'use strict';
if(typeof MAT2==='undefined'||!MAT2.reg)return;
const reg=MAT2.reg;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ri=(R,a,b)=>a+Math.floor(R()*(b-a+1));
const pick=(R,a)=>a[Math.floor(R()*a.length)];
const shuf=(R,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const num=(v,d,a,b)=>clamp(parseInt(v)||d,a,b);
const E=s=>esc(String(s));
const M='−',INK='#1d2433',FONT='Nunito,Arial,sans-serif';
const LV={oson:'Oson',orta:'Oʻrta',qiyin:'Qiyin'};
const lvOf=o=>LV[o.daraja]?o.daraja:'oson';

/* =====================================================================
   1. MATEMATIK KROSSVORD — tenglamalar toʻri
   ===================================================================== */
const OPS={oson:['+','−'],orta:['+','−','×'],qiyin:['+','−','×',':']};
const calc=(a,op,b)=>op==='+'?a+b:op==='−'?a-b:op==='×'?a*b:a/b;
// tenglama: [a, op, b, '=', c]; pos — qaysi son katagi (0, 2 yoki 4) v ga teng boʻlishi kerak
function mkEq(R,lv,pos,v){const lim=lv==='oson'?20:lv==='orta'?60:100;
  for(let t=0;t<400;t++){const op=pick(R,OPS[lv]);let a,b;
    if(op==='×'){a=ri(R,2,lv==='orta'?9:12);b=ri(R,2,9)}else if(op===':'){b=ri(R,2,9);a=b*ri(R,2,12)}
    else if(op==='+'){a=ri(R,1,lim-1);b=ri(R,1,lim-a)}else{a=ri(R,2,lim);b=ri(R,1,a-1)}
    if(pos!=null){ // berilgan son mos kelishi uchun moslaymiz
      if(pos===0){a=v;if(op==='+'){if(lim-a<1)continue;b=ri(R,1,lim-a)}else if(op==='−'){if(a<2)continue;b=ri(R,1,a-1)}else if(op==='×'){if(a>12||a<2)continue;b=ri(R,2,9)}else{const ds=[2,3,4,5,6,7,8,9].filter(d=>a%d===0&&a/d>=2);if(!ds.length)continue;b=pick(R,ds)}}
      else if(pos===2){b=v;if(op==='+'){if(lim-b<1)continue;a=ri(R,1,lim-b)}else if(op==='−'){a=b+ri(R,1,Math.max(1,lim-b))}else if(op==='×'){if(b>12||b<2)continue;a=ri(R,2,9)}else{if(b<2||b>12)continue;a=b*ri(R,2,10)}}
      else{const c=v;if(op==='+'){if(c<2)continue;a=ri(R,1,c-1);b=c-a}else if(op==='−'){b=ri(R,1,Math.max(1,lim-c));a=c+b}else if(op==='×'){const ds=[2,3,4,5,6,7,8,9,10,11,12].filter(d=>c%d===0&&c/d>=2&&c/d<=12);if(!ds.length)continue;a=pick(R,ds);b=c/a}else{b=ri(R,2,9);a=c*b}}}
    const c=calc(a,op,b);if(!Number.isInteger(c)||c<0||a<1||b<1)continue;if(lv!=='oson'&&c>(op==='×'?144:lim*2))continue;
    return[a,op,b,'=',c]}
  return null}
function buildCross(R,lv,N,want){const G=Array.from({length:N},()=>Array(N).fill(null)),eqs=[];
  const at=(r,c)=>r>=0&&c>=0&&r<N&&c<N?G[r][c]:undefined;
  const canPlace=(eq,r,c,d)=>{const dr=d?1:0,dc=d?0:1;if(r<0||c<0||r+dr*4>=N||c+dc*4>=N)return false;
    if(at(r-dr,c-dc)||at(r+dr*5,c+dc*5))return false;let cross=0;
    for(let k=0;k<5;k++){const rr=r+dr*k,cc=c+dc*k,v=G[rr][cc];
      if(v){if(v.t!==eq[k]||k%2||v.d.includes(d))return false;cross++;continue}
      // yon tomonlari boʻsh boʻlsin (faqat kesishmada tegishi mumkin)
      if(at(rr+dc,cc+dr)||at(rr-dc,cc-dr))return false}
    return cross>0||!eqs.length};
  const put=(eq,r,c,d)=>{const dr=d?1:0,dc=d?0:1,cs=[];for(let k=0;k<5;k++){const rr=r+dr*k,cc=c+dc*k;if(!G[rr][cc])G[rr][cc]={t:eq[k],d:[]};G[rr][cc].d.push(d);cs.push([rr,cc])}eqs.push({eq,cs})};
  const first=mkEq(R,lv,null,0);put(first,ri(R,1,3),ri(R,0,N-6),0);
  for(let tries=0;tries<1500&&eqs.length<want;tries++){const e=pick(R,eqs),k=pick(R,[0,2,4]),[r0,c0]=e.cs[k],cell=G[r0][c0];if(cell.d.length>1)continue;
    const d=cell.d[0]?0:1,pos=pick(R,[0,2,4]),eq=mkEq(R,lv,pos,cell.t);if(!eq)continue;
    const r=d?r0-pos:r0,c=d?c0:c0-pos;if(canPlace(eq,r,c,d))put(eq,r,c,d)}
  return{G,eqs}}
// yakuniy tekshiruv: har bir qator va ustundagi uzluksiz kataklar 1 ta (kesishma) yoki aynan 5 ta (bitta tenglama) boʻlsin
function runsOk(G){const N=G.length;for(let d=0;d<2;d++)for(let i=0;i<N;i++){let L=0;for(let j=0;j<=N;j++){const v=j<N?(d?G[j][i]:G[i][j]):null;if(v)L++;else{if(L!==0&&L!==1&&L!==5)return false;L=0}}}return true}
// yechilishi tekshiruvi: bitta nomaʼlumli tenglamalardan boshlab ketma-ket topiladi
function solvable(eqs,blank){const known=new Set();eqs.forEach(e=>e.cs.forEach(([r,c],k)=>{if(k%2===0&&!blank.has(r+','+c))known.add(r+','+c)}));
  let ch=true;while(ch){ch=false;for(const e of eqs){const un=[0,2,4].filter(k=>!known.has(e.cs[k].join(',')));if(un.length===1){known.add(e.cs[un[0]].join(','));ch=true}}}
  return[...blank].every(k=>known.has(k))}
function crossSvg(G,blank,ans,S){const N=G.length;let minR=N,maxR=0,minC=N,maxC=0;G.forEach((row,r)=>row.forEach((v,c)=>{if(v){minR=Math.min(minR,r);maxR=Math.max(maxR,r);minC=Math.min(minC,c);maxC=Math.max(maxC,c)}}));
  const w=(maxC-minC+1)*S,h=(maxR-minR+1)*S;let s=`<svg viewBox="-3 -3 ${w+6} ${h+6}" style="width:${w+6}px;max-width:100%;height:auto;display:block;margin:0 auto" aria-hidden="true">`;
  G.forEach((row,r)=>row.forEach((v,c)=>{if(!v)return;const x=(c-minC)*S,y=(r-minR)*S,isNum=typeof v.t==='number',bl=blank.has(r+','+c);
    s+=`<rect x="${x+1.5}" y="${y+1.5}" width="${S-3}" height="${S-3}" rx="7" fill="${bl?(ans?'#d3f9d8':'#fff'):isNum?'#f8f9fa':'#fff3bf'}" stroke="${INK}" stroke-width="${bl?3:2}"/>`;
    const txt=isNum?(bl?(ans?v.t:''):v.t):v.t;const fs=String(txt).length>=3?S*.38:S*.48;
    if(txt!=='')s+=`<text x="${x+S/2}" y="${y+S/2+1}" text-anchor="middle" dominant-baseline="central" font-size="${fs.toFixed(1)}" font-weight="900" font-family="${FONT}" fill="${bl&&ans?'#1971c2':'#111'}">${E(txt)}</text>`}));
  return s+'</svg>'}
function genKrossvord(o){const R=matRng(o.seed),lv=lvOf(o),N=13,want={oson:9,orta:11,qiyin:13}[lv],ratio={oson:.4,orta:.55,qiyin:.7}[lv];
  let best=null;for(let t=0;t<40;t++){const b=buildCross(R,lv,N,want);if(!runsOk(b.G))continue;if(!best||b.eqs.length>best.eqs.length)best=b;if(b.eqs.length>=want)break}
  const {G,eqs}=best,numCells=[];G.forEach((row,r)=>row.forEach((v,c)=>{if(v&&typeof v.t==='number')numCells.push(r+','+c)}));
  const blank=new Set(),target=Math.round(numCells.length*ratio);
  for(const k of shuf(R,numCells)){if(blank.size>=target)break;blank.add(k);if(!solvable(eqs,blank))blank.delete(k)}
  const bank=shuf(R,[...blank].map(k=>{const [r,c]=k.split(',').map(Number);return G[r][c].t})).sort((a,b)=>a-b);
  const span=(()=>{let a=N,b=0,c=N,d=0;G.forEach((row,r)=>row.forEach((v,cc)=>{if(v){a=Math.min(a,r);b=Math.max(b,r);c=Math.min(c,cc);d=Math.max(d,cc)}}));return[b-a+1,d-c+1]})(),S=Math.floor(Math.min(66,690/span[1],(o.bank==='1'?700:780)/span[0])),sub=`${LV[lv]} · ${eqs.length} ta tenglama · Variant № ${o.seed}`;
  const bankHtml=o.bank==='1'?`<div class="q-box" style="padding:8px 14px"><span class="q-tag" style="margin-right:10px">Yordamchi sonlar</span><span style="font-size:18px;font-weight:900;letter-spacing:.5px">${bank.join(' &nbsp; ')}</span><div style="font-size:12.5px;color:#666;font-weight:700;margin-top:4px">Har bir son bir marta ishlatiladi.</div></div>`:'';
  const pages=[matHead('Matematik krossvord',sub,'katak')+`<p class="q-note">Boʻsh kataklarga sonlarni yozing: har bir qator (→) va ustun (↓) toʻgʻri tenglik boʻlsin. Avval bitta noma’lumli tengliklardan boshlang.</p>${crossSvg(G,blank,false,S)}${bankHtml}`+matName(true)];
  if(o.kalit==='1')pages.push(matHead('Matematik krossvord — javoblar',sub,'kalit')+crossSvg(G,blank,true,S));
  return pages}
reg('krossmat',{e:'🧮',n:'Matematik krossvord',d:'Tenglamalar toʻri: boʻsh kataklarga sonlarni toping — har bir qator va ustun toʻgʻri tenglik boʻlsin. 3 daraja, yordamchi sonlar bilan.',c:'#2b8a3e'},
  {daraja:'oson',bank:'1',kalit:'1'},genKrossvord,
  (o,F)=>F.sel('daraja','Daraja',[['oson','Oson (+, −, 20 ichida)'],['orta','Oʻrta (+, −, ×)'],['qiyin','Qiyin (4 amal, 100 ichida)']])+F.chk('bank','Pastda yordamchi sonlar roʻyxati')+F.chk('kalit','2-betda javoblar')+F.seed()+F.note('Har bir krossvordning yagona yechimi bor: dastur buni tekshiradi.'),
  o=>`Matematik krossvord (${(LV[o.daraja]||'').toLowerCase()})`);

/* =====================================================================
   2. SUMMA QUTILARI — 3×3, qator va ustun yigʻindilari
   ===================================================================== */
// yechimlar sonini sanash (orqaga qaytish bilan, tez): har son bir marta, qator va ustun yigʻindilari mos
function countSol(rs,cs,given,lim){const g=Array(9).fill(0),used=Array(10).fill(false),fix={};given.forEach(([i,v])=>fix[i]=v);let n=0;
  const go=i=>{if(n>=lim)return;if(i===9){n++;return}const r=Math.floor(i/3),c=i%3;
    const try1=v=>{if(used[v])return;g[i]=v;
      if(c===2&&g[i-2]+g[i-1]+v!==rs[r])return;if(c<2&&g.slice(r*3,i).reduce((a,b)=>a+b,0)+v>=rs[r])return;
      if(r===2&&g[c]+g[c+3]+v!==cs[c])return;if(r<2&&(r?g[c]:0)+v>=cs[c])return;
      used[v]=true;go(i+1);used[v]=false};
    if(fix[i]!=null)try1(fix[i]);else for(let v=1;v<=9;v++)try1(v)};
  go(0);return n}
function mkBox(R,lv){const g=shuf(R,[1,2,3,4,5,6,7,8,9]),rs=[0,1,2].map(r=>g[r*3]+g[r*3+1]+g[r*3+2]),cs=[0,1,2].map(c=>g[c]+g[c+3]+g[c+6]);
  const minG={oson:5,orta:4,qiyin:3}[lv];let given=[];const order=shuf(R,[0,1,2,3,4,5,6,7,8]);
  for(const i of order){if(given.length>=minG&&countSol(rs,cs,given,2)===1)break;given.push([i,g[i]])}
  while(countSol(rs,cs,given,2)>1){const i=order.find(k=>!given.some(x=>x[0]===k));given.push([i,g[i]])}
  return{g,rs,cs,gv:new Set(given.map(x=>x[0]))}}
function boxSvg(b,ans,S){const W=S*4+10,H=S*4+10;let s=`<svg viewBox="0 0 ${W} ${H}" style="width:${W}px;height:auto;display:block;margin:0 auto" aria-hidden="true">`;
  for(let i=0;i<9;i++){const r=Math.floor(i/3),c=i%3,x=c*S+2,y=r*S+2,gv=b.gv.has(i);
    s+=`<rect x="${x}" y="${y}" width="${S}" height="${S}" fill="${gv?'#f1f3f5':ans?'#d3f9d8':'#fff'}" stroke="${INK}" stroke-width="2.4"/>`;
    if(gv||ans)s+=`<text x="${x+S/2}" y="${y+S/2+1}" text-anchor="middle" dominant-baseline="central" font-size="${S*.48}" font-weight="900" font-family="${FONT}" fill="${gv?'#111':'#1971c2'}">${b.g[i]}</text>`}
  s+=`<rect x="2" y="2" width="${S*3}" height="${S*3}" fill="none" stroke="${INK}" stroke-width="3.6"/>`;
  b.rs.forEach((v,r)=>s+=`<text x="${S*3+S*.55}" y="${r*S+2+S/2+1}" text-anchor="middle" dominant-baseline="central" font-size="${S*.42}" font-weight="900" font-family="${FONT}" fill="#c92a2a">${v}</text>`);
  b.cs.forEach((v,c)=>s+=`<text x="${c*S+2+S/2}" y="${S*3+S*.55}" text-anchor="middle" dominant-baseline="central" font-size="${S*.42}" font-weight="900" font-family="${FONT}" fill="#c92a2a">${v}</text>`);
  return s+'</svg>'}
function genSumma(o){const R=matRng(o.seed),lv=lvOf(o),n=num(o.soni,6,2,6),bx=Array.from({length:n},()=>mkBox(R,lv)),S=n<=2?78:n<=4?62:54;
  const sub=`${LV[lv]} · ${n} ta masala · Variant № ${o.seed}`,cell=(b,i,ans)=>`<div style="text-align:center"><div class="q-tag" style="margin-bottom:6px">${i+1}-masala</div>${boxSvg(b,ans,S)}</div>`;
  const grid=ans=>`<div style="display:grid;grid-template-columns:repeat(${n<=2?1:2},1fr);gap:${n<=4?26:14}px 30px;align-items:start">${bx.map((b,i)=>cell(b,i,ans)).join('')}</div>`;
  const pages=[matHead('Summa qutilari',sub,'katak')+`<p class="q-note">Boʻsh kataklarga 1 dan 9 gacha sonlarni yozing — har bir son bir marta. <span style="color:#c92a2a">Qizil sonlar</span> — qator (oʻngda) va ustun (pastda) yigʻindisi.</p>${grid(false)}`+matName(true)];
  if(o.kalit==='1')pages.push(matHead('Summa qutilari — javoblar',sub,'kalit')+grid(true));
  return pages}
reg('summa',{e:'🔢',n:'Summa qutilari',d:'3×3 katak: qator va ustun yigʻindisi berilgan, 1–9 sonlaridan boʻsh kataklarni toping. Har bir masalaning yagona yechimi bor.',c:'#e8590c'},
  {daraja:'oson',soni:'6',kalit:'1'},genSumma,
  (o,F)=>F.two(F.sel('daraja','Daraja',[['oson','Oson (5 ta son berilgan)'],['orta','Oʻrta (4 ta)'],['qiyin','Qiyin (3 ta)']]),F.sel('soni','Masalalar soni',[['2','2 ta (katta)'],['4','4 ta'],['6','6 ta']]))+F.chk('kalit','2-betda javoblar')+F.seed(),
  o=>`Summa qutilari (${(LV[o.daraja]||'').toLowerCase()})`);

/* =====================================================================
   3. MISOL YOʻLAGI — Startdan Marragacha toʻgʻri javoblar boʻylab
   ===================================================================== */
function mazeQ(R,lv){if(lv==='oson'){if(R()<.5){const a=ri(R,2,12),b=ri(R,2,20-a<2?2:20-a);return[`${a} + ${b}`,a+b]}const a=ri(R,6,20),b=ri(R,1,a-2);return[`${a} ${M} ${b}`,a-b]}
  if(lv==='orta'){const a=ri(R,2,9),b=ri(R,2,9);return[`${a} × ${b}`,a*b]}
  const t=pick(R,['×',':','+','−']);if(t==='×'){const a=ri(R,3,12),b=ri(R,3,9);return[`${a} × ${b}`,a*b]}if(t===':'){const b=ri(R,3,9),a=ri(R,3,12);return[`${a*b} : ${b}`,a]}
  if(t==='+'){const a=ri(R,15,60),b=ri(R,12,39);return[`${a} + ${b}`,a+b]}const a=ri(R,40,99),b=ri(R,11,a-12);return[`${a} ${M} ${b}`,a-b]}
function mazePath(R,n){// tasodifiy uzun yoʻl (chuqurlikka qidiruv)
  const goal=n*n-1,minL=Math.floor(n*n*.55);let best=null;
  for(let t=0;t<200&&!best;t++){const seen=new Set([0]),path=[0];const dfs=()=>{const cur=path[path.length-1];if(cur===goal)return path.length>=minL;
      const r=Math.floor(cur/n),c=cur%n,nb=shuf(R,[[r-1,c],[r+1,c],[r,c-1],[r,c+1]]).filter(([a,b])=>a>=0&&b>=0&&a<n&&b<n).map(([a,b])=>a*n+b).filter(x=>!seen.has(x));
      for(const x of nb){seen.add(x);path.push(x);if(dfs())return true;path.pop();seen.delete(x)}return false};
    if(dfs())best=path.slice()}
  return best}
function genYolak(o){const R=matRng(o.seed),lv=lvOf(o),n=lv==='oson'?4:5,path=mazePath(R,n),Q=[];
  for(let i=0;i<n*n;i++)Q.push(mazeQ(R,lv));
  // yoʻldagi har bir qadam: chiqish chizigʻidagi son = shu katak javobi; boshqa chiziqlar chalgʻituvchi
  const edge={},key=(a,b)=>a<b?a+'-'+b:b+'-'+a,onPath=new Set();
  for(let i=0;i<path.length-1;i++){edge[key(path[i],path[i+1])]=Q[path[i]][1];onPath.add(key(path[i],path[i+1]))}
  const res=Q.map(q=>q[1]);
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){const a=r*n+c;[[r,c+1],[r+1,c]].forEach(([rr,cc])=>{if(rr>=n||cc>=n)return;const b=rr*n+cc,k=key(a,b);if(onPath.has(k))return;
      let v,g=0;do{v=Math.max(1,res[pick(R,[a,b])]+pick(R,[-3,-2,-1,1,2,3,10,-10]))}while((v===res[a]||v===res[b])&&g++<50);edge[k]=v})}
  // yoʻldagi katakdan faqat bitta chiziq uning javobiga teng boʻlsin
  path.forEach((p,i)=>{if(i===path.length-1)return;const r=Math.floor(p/n),c=p%n;[[r-1,c],[r+1,c],[r,c-1],[r,c+1]].forEach(([rr,cc])=>{if(rr<0||cc<0||rr>=n||cc>=n)return;const k=key(p,rr*n+cc);if(!onPath.has(k)&&edge[k]===res[p])edge[k]=res[p]+11})});
  const W=704,pad=36,cw=(W-pad*2)/n,ch=Math.min(cw,(830-pad*2)/n),H=ch*n+pad*2,bw=cw*.6,bh=ch*.44;
  const cx=i=>pad+(i%n)*cw+cw/2,cy=i=>pad+Math.floor(i/n)*ch+ch/2;
  const svg=ans=>{let s=`<svg class="q-svg" viewBox="0 0 ${W} ${H}" aria-hidden="true">`;
    for(let r=0;r<n;r++)for(let c=0;c<n;c++){const a=r*n+c;[[r,c+1],[r+1,c]].forEach(([rr,cc])=>{if(rr>=n||cc>=n)return;const b=rr*n+cc,k=key(a,b),on=ans&&onPath.has(k);
        s+=`<line x1="${cx(a)}" y1="${cy(a)}" x2="${cx(b)}" y2="${cy(b)}" stroke="${on?'#2f9e44':'#adb5bd'}" stroke-width="${on?9:3}" stroke-linecap="round"/>`;
        const mx=(cx(a)+cx(b))/2,my=(cy(a)+cy(b))/2;s+=`<circle cx="${mx}" cy="${my}" r="${Math.min(cw,ch)*.16}" fill="${on?'#d3f9d8':'#fff'}" stroke="${on?'#2f9e44':INK}" stroke-width="2"/><text x="${mx}" y="${my+1}" text-anchor="middle" dominant-baseline="central" font-size="${(Math.min(cw,ch)*.15).toFixed(1)}" font-weight="900" font-family="${FONT}" fill="#111">${edge[k]}</text>`})}
    for(let i=0;i<n*n;i++){const st=i===0,en=i===n*n-1,x=cx(i)-bw/2,y=cy(i)-bh/2;
      s+=`<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="12" fill="${st?'#d0ebff':en?'#ffe3e3':ans&&path.includes(i)?'#ebfbee':'#fff'}" stroke="${INK}" stroke-width="2.6"/>`;
      if(st||en)s+=`<text x="${cx(i)}" y="${en?y+bh+17:y-8}" text-anchor="middle" font-size="14" font-weight="900" font-family="${FONT}" fill="${st?'#1864ab':'#c92a2a'}">${st?'START':'MARRA'}</text>`;
      s+=`<text x="${cx(i)}" y="${cy(i)+1}" text-anchor="middle" dominant-baseline="central" font-size="${(bh*.4).toFixed(1)}" font-weight="900" font-family="${FONT}" fill="#111">${en?'🏁':E(Q[i][0])}</text>`}
    return s+'</svg>'};
  const sub=`${LV[lv]} · ${n}×${n} · Variant № ${o.seed}`;
  const pages=[matHead('Misol yoʻlagi',sub,'raketa')+`<p class="q-note">START katagidagi misolni yeching. Javobi yozilgan doirachani toping va shu chiziq boʻylab keyingi katakka oʻting. Shunday qilib MARRAgacha yetib boring!</p>${svg(false)}`+matName(true)];
  if(o.kalit==='1')pages.push(matHead('Misol yoʻlagi — javob',sub,'kalit')+`<p class="q-note">Yashil chiziq — toʻgʻri yoʻl (${path.length-1} qadam).</p>${svg(true)}`);
  return pages}
reg('yolak',{e:'🧭',n:'Misol yoʻlagi',d:'STARTdan MARRAgacha: misolni yeching va javobi yozilgan chiziq boʻylab yuring. Har safar yangi labirint, javobi bilan.',c:'#1971c2'},
  {daraja:'orta',kalit:'1'},genYolak,
  (o,F)=>F.sel('daraja','Daraja',[['oson','Oson (4×4, 20 ichida + −)'],['orta','Oʻrta (5×5, karra jadvali)'],['qiyin','Qiyin (5×5, 4 amal)']])+F.chk('kalit','2-betda javob')+F.seed()+F.note('Yoʻldagi har bir katakdan faqat bitta toʻgʻri chiqish bor — adashgan oʻquvchi xatosini oʻzi sezadi.'),
  o=>`Misol yoʻlagi (${(LV[o.daraja]||'').toLowerCase()})`);
})();
