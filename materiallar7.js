/* Bilim Kaliti — Materiallar, 3-bosqich:
   Mantiqiy jadval («Kimda qaysi hayvon?») va Rasmli soʻz krossvordi.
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
const INK='#1d2433',FONT='Nunito,Arial,sans-serif',EMO=MAT2.EMO||"'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif";
const LV={oson:'Oson',orta:'Oʻrta',qiyin:'Qiyin'};
const lvOf=o=>LV[o.daraja]?o.daraja:'oson';
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const perms=a=>a.length<=1?[a]:a.flatMap((x,i)=>perms(a.slice(0,i).concat(a.slice(i+1))).map(p=>[x,...p]));

/* =====================================================================
   1. MANTIQIY JADVAL — «Kimda qaysi hayvon bor?»
   ===================================================================== */
const NAMES=['Ali','Vali','Malika','Nilufar','Jasur','Zarina','Sardor','Dilnoza','Bekzod','Madina','Aziz','Shahzoda','Doniyor','Mohira','Timur','Lola'];
const CATS={
 hayvon:{t:'Uy hayvoni',v:[['it','🐶'],['mushuk','🐱'],['quyon','🐰'],['baliq','🐟'],['toʻtiqush','🦜'],['toshbaqa','🐢']],
   pred:(S,v,neg)=>`${S}da ${v} ${neg?'yoʻq':'bor'}`,hold:v=>`${v} egasi`,holdLoc:v=>`${v} egasida`},
 rang:{t:'Sevimli rang',v:[['qizil','🟥'],['koʻk','🟦'],['yashil','🟩'],['sariq','🟨'],['binafsha','🟪']],
   pred:(S,v,neg)=>`${S} ${v} rangni ${neg?'yoqtirmaydi':'yaxshi koʻradi'}`,hold:v=>`${v} rangni yoqtiradigan bola`,holdLoc:v=>`${v} rangni yoqtiradigan bolada`},
 meva:{t:'Sevimli meva',v:[['olma','🍎'],['banan','🍌'],['uzum','🍇'],['nok','🍐'],['gilos','🍒']],
   pred:(S,v,neg)=>`${S} ${v}ni ${neg?'yoqtirmaydi':'yaxshi koʻradi'}`,hold:v=>`${v}ni yoqtiradigan bola`,holdLoc:v=>`${v}ni yoqtiradigan bolada`},
 sport:{t:'Toʻgarak',v:[['futbol','⚽'],['shaxmat','♟️'],['suzish','🏊'],['raqs','💃'],['rasm','🎨']],
   pred:(S,v,neg)=>`${S} ${v} toʻgaragiga ${neg?'qatnashmaydi':'qatnashadi'}`,hold:v=>`${v} toʻgaragiga qatnashadigan bola`,holdLoc:v=>`${v} toʻgaragiga qatnashadigan bolada`}
};
// bayon: S — kim (ism yoki «… bola»); hayvon kategoriyasida «-da» qoʻshimchasi kerak
// «-da» qoʻshimchasini hayvon bayonining oʻzi qoʻshadi
const mqLg=()=>window.I18N?I18N.get():'uz';
const LGM={
 en:{hayvon:{t:'Pet',m:{it:'dog',mushuk:'cat',quyon:'rabbit',baliq:'fish',toʻtiqush:'parrot',toshbaqa:'turtle'},
    pred:(S,v,neg,m)=>`${S} has ${neg?'no':'a'} ${m[v]}`,hold:(v,m)=>`the child who has the ${m[v]}`},
  rang:{t:'Favorite color',m:{qizil:'red',koʻk:'blue',yashil:'green',sariq:'yellow',binafsha:'purple'},
    pred:(S,v,neg,m)=>`${S} ${neg?'does not like':'likes'} ${m[v]}`,hold:(v,m)=>`the child who likes ${m[v]}`},
  meva:{t:'Favorite fruit',m:{olma:'apples',banan:'bananas',uzum:'grapes',nok:'pears',gilos:'cherries'},
    pred:(S,v,neg,m)=>`${S} ${neg?'does not like':'likes'} ${m[v]}`,hold:(v,m)=>`the child who likes ${m[v]}`},
  sport:{t:'Club',m:{futbol:'football',shaxmat:'chess',suzish:'swimming',raqs:'dance',rasm:'art'},
    pred:(S,v,neg,m)=>`${S} ${neg?'does not go':'goes'} to the ${m[v]} club`,hold:(v,m)=>`the child who goes to the ${m[v]} club`}},
 ru:{hayvon:{t:'Питомец',m:{it:'собака',mushuk:'кошка',quyon:'кролик',baliq:'рыбка',toʻtiqush:'попугай',toshbaqa:'черепаха'},
    pred:(S,v,neg,m)=>`${S}: питомец — ${neg?'не ':''}${m[v]}`,hold:(v,m)=>`Ребёнок, у которого питомец — ${m[v]}`},
  rang:{t:'Любимый цвет',m:{qizil:'красный',koʻk:'синий',yashil:'зелёный',sariq:'жёлтый',binafsha:'фиолетовый'},
    pred:(S,v,neg,m)=>`${S}: любимый цвет — ${neg?'не ':''}${m[v]}`,hold:(v,m)=>`Ребёнок, у которого любимый цвет — ${m[v]}`},
  meva:{t:'Любимый фрукт',m:{olma:'яблоко',banan:'банан',uzum:'виноград',nok:'груша',gilos:'вишня'},
    pred:(S,v,neg,m)=>`${S}: любимый фрукт — ${neg?'не ':''}${m[v]}`,hold:(v,m)=>`Ребёнок, у которого любимый фрукт — ${m[v]}`},
  sport:{t:'Кружок',m:{futbol:'футбол',shaxmat:'шахматы',suzish:'плавание',raqs:'танцы',rasm:'рисование'},
    pred:(S,v,neg,m)=>`${S}: кружок — ${neg?'не ':''}${m[v]}`,hold:(v,m)=>`Ребёнок, который ходит в кружок «${m[v]}»`}}};
const CT=c=>{const g=LGM[mqLg()];if(!g)return CATS[c];const x=g[c];return{t:x.t,v:CATS[c].v,pred:(S,v,neg)=>x.pred(S,v,neg,x.m),hold:v=>x.hold(v,x.m),holdLoc:v=>x.hold(v,x.m)}};
const tw=(c,w)=>{const g=LGM[mqLg()];return g?g[c].m[w]:w};
function sayPred(cat,subj,subjLoc,v,neg){return CT(cat).pred(subj,v,neg).replace(/^(.)/,m=>m.toUpperCase())+'.'}
function genMantiq(o){const R=matRng(o.seed),lv=lvOf(o),n=lv==='qiyin'?4:3,cats=lv==='oson'?[pick(R,['hayvon','meva','sport'])]:shuf(R,['hayvon','rang','meva','sport']).slice(0,2);
  const kids=shuf(R,NAMES).slice(0,n),vals={};cats.forEach(c=>vals[c]=shuf(R,CATS[c].v).slice(0,n));
  const sol={};cats.forEach(c=>sol[c]=shuf(R,[...Array(n).keys()]));   // sol[c][bola] = qiymat indeksi
  // barcha ehtimollar va maslahatlar
  const P=perms([...Array(n).keys()]),all=cats.length===1?P.map(p=>({[cats[0]]:p})):P.flatMap(p=>P.map(q=>({[cats[0]]:p,[cats[1]]:q})));
  const clues=[];
  kids.forEach((k,i)=>cats.forEach(c=>vals[c].forEach((v,j)=>{const t=sol[c][i]===j;
    clues.push({s:sayPred(c,k,k,v[0],!t),f:a=>(a[c][i]===j)===t,w:t?3:1})})));
  if(cats.length===2){const [A,B]=cats;vals[A].forEach((va,ja)=>vals[B].forEach((vb,jb)=>{const i=sol[A].indexOf(ja),t=sol[B][i]===jb;
    clues.push({s:sayPred(B,cap(CT(A).hold(va[0])),cap(CT(A).holdLoc(va[0])),vb[0],!t),f:a=>{const ii=a[A].indexOf(ja);return(a[B][ii]===jb)===t},w:2})}))}
  // maslahatlarni tanlaymiz: yagona yechim qolguncha, keyin ortiqchasini olib tashlaymiz
  let pool=shuf(R,clues).sort((x,y)=>(R()<.35?0:x.w-y.w)),chosen=[];const left=sel=>all.filter(a=>sel.every(c=>c.f(a))).length;
  for(const c of pool){if(left(chosen)===1)break;const before=left(chosen);chosen.push(c);if(left(chosen)===before)chosen.pop()}
  for(let i=chosen.length-1;i>=0;i--){const t=chosen.slice(0,i).concat(chosen.slice(i+1));if(left(t)===1)chosen=t}
  chosen=shuf(R,chosen);
  const cw=lv==='qiyin'?50:66,head=cats.map(c=>`<th colspan="${n}" style="background:#fff3bf;font-size:14px">${CT(c).t}</th>`).join('');
  const row2=cats.map(c=>vals[c].map(v=>`<th style="width:${cw}px;padding:4px 2px;font-size:12.5px;line-height:1.1"><div style="font-size:26px;font-family:${EMO}">${v[1]}</div>${E(tw(c,v[0]))}</th>`).join('')).join('');
  const table=ans=>`<table class="q-tbl" style="margin:0 auto;font-size:16px"><tr><th rowspan="2" style="min-width:110px;background:#f1f3f5">Bola</th>${head}</tr><tr>${row2}</tr>${kids.map((k,i)=>`<tr><th style="text-align:left;padding:8px 12px;font-size:17px">${E(k)}</th>${cats.map((c,ci)=>vals[c].map((v,j)=>`<td style="height:${cw}px;${ci&&j===0?'border-left:3.5px solid #1d2433;':''}font-size:26px;font-weight:900;color:${sol[c][i]===j?'#2f9e44':'#e03131'}">${ans?(sol[c][i]===j?'✓':'✗'):''}</td>`).join('')).join('')}</tr>`).join('')}</table>`;
  const sub=`${LV[lv]} · ${n} bola · Variant № ${o.seed}`,title=cats.length===1?(mqLg()==='en'?`Who has which ${CT(cats[0]).t.toLowerCase()}?`:mqLg()==='ru'?`Кто что выбрал: ${CT(cats[0]).t.toLowerCase()}?`:`Kim qaysi ${CT(cats[0]).t.toLowerCase()}ni tanladi?`):'Mantiqiy jadval';
  const ansLine=`<div class="q-box" style="font-size:15px;font-weight:800;line-height:1.7">${kids.map((k,i)=>`${E(k)} — ${cats.map(c=>`${vals[c][sol[c][i]][1]} ${E(tw(c,vals[c][sol[c][i]][0]))}`).join(', ')}`).join('<br>')}</div>`;
  const pages=[matHead('Mantiqiy jadval',sub,'jumboq')+`<p class="q-note">Maslahatlarni oʻqing. Toʻgʻri boʻlsa katakka <b style="color:#2f9e44">✓</b>, notoʻgʻri boʻlsa <b style="color:#e03131">✗</b> qoʻying. Har bir bolada har turdan faqat bittasi bor va hammasi har xil.</p>
    <div class="q-box" style="background:#f8f9fa"><span class="q-tag" style="margin-bottom:8px">🔎 Maslahatlar</span><ol style="margin:8px 0 0;padding-left:24px;font-size:${chosen.length>8?15:16.5}px;font-weight:700;line-height:${chosen.length>8?1.45:1.65};${chosen.length>8?'columns:2;column-gap:28px':''}">${chosen.map(c=>`<li>${E(c.s)}</li>`).join('')}</ol></div>${table(false)}
    <div class="q-box"><b style="font-size:15px">Javob:</b><div style="display:grid;gap:10px 24px;margin-top:8px;${n>3?'grid-template-columns:1fr 1fr':''}">${kids.map(k=>`<div style="display:flex;gap:10px;align-items:end;font-size:16px;font-weight:800">${E(k)} — <span style="flex:1;border-bottom:2px solid #adb5bd;height:20px"></span></div>`).join('')}</div></div>`+matName(true)];
  if(o.kalit==='1')pages.push(matHead('Mantiqiy jadval — javoblar',sub,'kalit')+table(true)+ansLine);
  return pages}
reg('mantiq',{e:'🧩',n:'Mantiqiy jadval',d:'«Kimda qaysi hayvon bor?» Maslahatlarni oʻqib, jadvalga ✓ va ✗ qoʻyib yechiladi. Har masalaning yagona yechimi bor.',c:'#7048e8'},
  {daraja:'oson',kalit:'1'},genMantiq,
  (o,F)=>F.sel('daraja','Daraja',[['oson','Oson (3 bola, 1 tur)'],['orta','Oʻrta (3 bola, 2 tur)'],['qiyin','Qiyin (4 bola, 2 tur)']])+F.chk('kalit','2-betda javoblar')+F.seed()+F.note('Dastur har bir masalaning faqat bitta toʻgʻri yechimi borligini tekshiradi va ortiqcha maslahatlarni olib tashlaydi.'),
  o=>`Mantiqiy jadval (${(LV[o.daraja]||'').toLowerCase()})`);

/* =====================================================================
   2. RASMLI SOʻZ KROSSVORDI — rasm (emoji) savol, soʻz javob
   ===================================================================== */
function cells(w,lang){w=String(w).toUpperCase().replace(/[ʻʼ‘’`']/g,'ʻ').replace(/Ё/g,'Е');const out=[];
  for(let i=0;i<w.length;i++){const c=w[i],nx=w[i+1];if(lang==='uz'&&(c==='O'||c==='G')&&nx==='ʻ'){out.push(c+'ʻ');i++}else if(/[A-ZА-ЯЁ]/.test(c))out.push(c)}
  return out}
function runsOk(G,words){const N=G.length,set=new Set(words.map(w=>w.d+':'+w.r+':'+w.c+':'+w.L));
  for(let d=0;d<2;d++)for(let i=0;i<N;i++){let L=0,st=0;for(let j=0;j<=N;j++){const v=j<N?(d?G[j][i]:G[i][j]):null;if(v){if(!L)st=j;L++}else{
      if(L>1&&!set.has(d+':'+(d?st:i)+':'+(d?i:st)+':'+L))return false;L=0}}}return true}
function buildWords(R,list,N,want){let best=null;
  for(let t=0;t<30;t++){const G=Array.from({length:N},()=>Array(N).fill(null)),pl=[],items=shuf(R,list).sort((a,b)=>b.c.length-a.c.length);
    const at=(r,c)=>r>=0&&c>=0&&r<N&&c<N?G[r][c]:null;
    const can=(w,r,c,d)=>{const dr=d,dc=1-d,L=w.length;if(r<0||c<0||r+dr*(L-1)>=N||c+dc*(L-1)>=N)return-1;if(at(r-dr,c-dc)||at(r+dr*L,c+dc*L))return-1;let x=0;
      for(let k=0;k<L;k++){const rr=r+dr*k,cc=c+dc*k,v=G[rr][cc];if(v){if(v!==w[k])return-1;x++;continue}if(at(rr+dc,cc+dr)||at(rr-dc,cc-dr))return-1}return x===L?-1:x};
    const put=(it,r,c,d)=>{it.c.forEach((ch,k)=>G[r+d*k][c+(1-d)*k]=ch);pl.push({it,r,c,d,L:it.c.length})};
    const f=items[0];put(f,Math.floor(N/2),Math.floor((N-f.c.length)/2),0);
    for(const it of items.slice(1)){if(pl.length>=want)break;const opts=[];
      pl.forEach(p=>p.it.c.forEach((ch,k)=>it.c.forEach((ch2,k2)=>{if(ch!==ch2)return;const d=1-p.d,r=p.d?p.r+k:p.r-k2,c=p.d?p.c-k2:p.c+k;const x=can(it.c,r,c,d);if(x>0)opts.push([x,r,c,d])})));
      if(opts.length){const mx=Math.max(...opts.map(q=>q[0])),o=pick(R,opts.filter(q=>q[0]===mx));put(it,o[1],o[2],o[3])}}
    if(!runsOk(G,pl))continue;if(!best||pl.length>best.pl.length)best={G,pl};if(pl.length>=want)break}
  return best}
function genSozKross(o){const R=matRng(o.seed),lv=lvOf(o),lang=['uz','en','ru'].includes(o.til)?o.til:'uz',li={uz:1,en:2,ru:3}[lang],TH=Object.assign({},MAT2.TH||{},MAT2.THS||{});
  const keys=Object.keys(TH).filter(k=>/^stiker/.test(k)),thk=o.mavzu==='aralash'||!TH[o.mavzu]||!/^stiker/.test(o.mavzu)?'aralash':o.mavzu;
  const src=thk==='aralash'?keys.flatMap(k=>TH[k][1]):TH[thk][1];
  const list=src.filter(x=>x[li]&&!/[\s-]/.test(x[li])&&!/^\d+$/.test(x[0])).map(x=>({e:x[0],w:x[li],c:cells(x[li],lang)})).filter(x=>x.c.length>=3&&x.c.length<=9).filter((x,i,A)=>A.findIndex(y=>y.w.toLowerCase()===x.w.toLowerCase())===i);
  const want={oson:6,orta:8,qiyin:10}[lv],N=15,b=buildWords(R,list,N,want);
  let minR=N,maxR=0,minC=N,maxC=0;b.G.forEach((row,r)=>row.forEach((v,c)=>{if(v){minR=Math.min(minR,r);maxR=Math.max(maxR,r);minC=Math.min(minC,c);maxC=Math.max(maxC,c)}}));
  // raqamlash: oʻqish tartibida
  const starts={};let k=0;for(let r=minR;r<=maxR;r++)for(let c=minC;c<=maxC;c++){if(b.pl.some(p=>p.r===r&&p.c===c)){starts[r+','+c]=++k}}
  const across=b.pl.filter(p=>p.d===0).sort((x,y)=>starts[x.r+','+x.c]-starts[y.r+','+y.c]),down=b.pl.filter(p=>p.d===1).sort((x,y)=>starts[x.r+','+x.c]-starts[y.r+','+y.c]);
  const rows=maxR-minR+1,cols=maxC-minC+1,S=Math.floor(Math.min(56,690/cols,560/rows));
  const svg=ans=>{let s=`<svg viewBox="-2 -2 ${cols*S+4} ${rows*S+4}" style="width:${cols*S+4}px;max-width:100%;height:auto;display:block;margin:0 auto" aria-hidden="true">`;
    b.G.forEach((row,r)=>row.forEach((v,c)=>{if(!v)return;const x=(c-minC)*S,y=(r-minR)*S,no=starts[r+','+c];
      s+=`<rect x="${x+1}" y="${y+1}" width="${S-2}" height="${S-2}" rx="5" fill="${ans?'#ebfbee':'#fff'}" stroke="${INK}" stroke-width="2.2"/>`;
      if(no)s+=`<text x="${x+5}" y="${y+14}" font-size="12" font-weight="900" font-family="${FONT}" fill="#1971c2">${no}</text>`;
      if(ans)s+=`<text x="${x+S/2}" y="${y+S/2+3}" text-anchor="middle" dominant-baseline="central" font-size="${(S*(v.length>1?.4:.5)).toFixed(1)}" font-weight="900" font-family="${FONT}" fill="#111">${E(v)}</text>`}));
    return s+'</svg>'};
  const skE=e=>window.skImg?skImg(e):e,clue=p=>`<div style="display:flex;align-items:center;gap:8px;break-inside:avoid;margin:0 0 6px"><b style="min-width:22px;color:#1971c2;font-size:16px">${starts[p.r+','+p.c]}.</b><span style="font-size:${lv==='oson'?34:30}px;line-height:1;font-family:${EMO}">${skE(p.it.e)}</span><span style="font-size:13px;color:#868e96;font-weight:800">(${p.L} katak)</span></div>`;
  const clues=`<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><div class="q-box"><span class="q-tag" style="margin-bottom:8px">→ Eniga</span><div style="margin-top:8px;columns:2">${across.map(clue).join('')}</div></div><div class="q-box"><span class="q-tag" style="margin-bottom:8px">↓ Boʻyiga</span><div style="margin-top:8px;columns:2">${down.map(clue).join('')}</div></div></div>`;
  const thName=thk==='aralash'?'Aralash':TH[thk][0],LN={uz:'Oʻzbekcha',en:'Inglizcha',ru:'Ruscha'}[lang];
  const sub=`${LN} · ${thName} · ${LV[lv]} · Variant № ${o.seed}`;
  const pages=[matHead('Rasmli krossvord',sub,'abc')+`<p class="q-note">Har bir rasm nima ekanini ${lang==='uz'?'':lang==='en'?'<b>inglizcha</b> ':'<b>ruscha</b> '}yozing: raqamli katakdan boshlab, → eniga yoki ↓ boʻyiga.</p>${svg(false)}${clues}`+matName(true)];
  if(o.kalit==='1')pages.push(matHead('Rasmli krossvord — javoblar',sub,'kalit')+svg(true)+`<div class="q-box" style="font-size:15px;font-weight:800;line-height:1.7;columns:2">${[...across.map(p=>['→',p]),...down.map(p=>['↓',p])].map(([d,p])=>`${starts[p.r+','+p.c]}${d} <span style="font-family:${EMO}">${skE(p.it.e)}</span> ${E(p.it.w)}`).join('<br>')}</div>`);
  return pages}
reg('sozkross',{e:'✏️',n:'Rasmli krossvord',d:'Rasmga qarab soʻzni toping va krossvordga yozing. Oʻzbek, ingliz va rus tilida; hayvonlar, mevalar, maktab, tabiat va boshqa mavzular.',c:'#e64980'},
  {til:'uz',mavzu:'aralash',daraja:'oson',kalit:'1'},genSozKross,
  (o,F)=>{const TH=Object.assign({},MAT2.TH||{},MAT2.THS||{});return F.two(F.sel('til','Til',[['uz','Oʻzbekcha'],['en','Inglizcha'],['ru','Ruscha']]),F.sel('mavzu','Mavzu',[['aralash','Aralash'],...Object.keys(TH).filter(k=>/^stiker/.test(k)).map(k=>[k,String(TH[k][0]).replace(/\s*\(rasmli stikerlar\)/,'')])]))+F.sel('daraja','Daraja',[['oson','Oson (6 ta soʻz)'],['orta','Oʻrta (8 ta)'],['qiyin','Qiyin (10 ta)']])+F.chk('kalit','2-betda javoblar')+F.seed()},
  o=>`Rasmli krossvord (${({uz:'oʻzbekcha',en:'inglizcha',ru:'ruscha'})[o.til]||''})`);
})();
