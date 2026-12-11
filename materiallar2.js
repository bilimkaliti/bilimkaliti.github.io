/* Bilim Kaliti — Materiallar: mantiq, diqqat va matematika varaqlari (materiallar boʻlimiga qoʻshimcha).
   Hammasi brauzerda yaratiladi: server ham, AI ham kerak emas. Har bir «Variant №» aynan bir xil varaq beradi. */
(function(){
'use strict';
if(typeof MATS==='undefined'||typeof MATGEN==='undefined')return;

/* ---------- umumiy yordamchilar ---------- */
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ri=(R,a,b)=>a+Math.floor(R()*(b-a+1));
const pick=(R,a)=>a[Math.floor(R()*a.length)];
const shuf=(R,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const num=(v,d,a,b)=>clamp(parseInt(v)||d,a,b);
const E=s=>esc(String(s));

// A4 ichidagi uslublar (.a4 — koʻrinish, .a4p — chop etish)
const CSS=(sel,body)=>sel.split(',').map(s=>`.a4 ${s.trim()},.a4p ${s.trim()}`).join(',')+`{${body}}`;
const st=document.createElement('style');
st.textContent=[
 CSS('.z-row','display:flex;align-items:center;gap:10px;margin:0'),
 CSS('.z-row>b','font-size:20px;font-weight:900;width:26px;text-align:center'),
 CSS('.z-svg','width:100%;height:auto;display:block'),
 CSS('.z-note','margin:0;font-size:15px;font-weight:700;color:#333'),
 CSS('.z-grid2','display:grid;grid-template-columns:1fr 1fr;gap:14px 18px'),
 CSS('.z-card','border:2px solid #1d2433;border-radius:12px;padding:8px 12px;font-size:15px;font-weight:700;break-inside:avoid'),
 CSS('.z-ans','columns:2;column-gap:36px;font-size:16px;font-weight:700;line-height:1.5;margin:6px 0 0;padding-left:26px'),
 CSS('.z-ans li','margin:0 0 6px'),
 CSS('.z-t','width:100%;border-collapse:collapse;text-align:center;font-weight:800')
].join('\n');
document.head.appendChild(st);

/* ---------- roʻyxatdan oʻtkazish ---------- */
const MAT2=window.MAT2={forms:{},titles:{}};
function mkF(o){return{
 sel:(k,lab,opts)=>`<label class="f"><span>${lab}</span><select data-k="${k}">${opts.map(([v,t])=>`<option value="${v}"${String(o[k])===String(v)?' selected':''}>${t}</option>`).join('')}</select></label>`,
 num:(k,lab,min,max)=>`<label class="f"><span>${lab}</span><input type="number" inputmode="numeric" min="${min}" max="${max}" data-k="${k}" value="${E(o[k])}"></label>`,
 txt:(k,lab,ml)=>`<label class="f"><span>${lab}</span><input data-k="${k}" maxlength="${ml}" value="${E(o[k])}"></label>`,
 chk:(k,lab)=>`<label class="mchk"><input type="checkbox" data-k="${k}"${o[k]==='1'?' checked':''}> ${lab}</label>`,
 seed:()=>`<div class="mseed"><span>Variant № <b>${E(o.seed)}</b></span><button class="btn ghost sm" type="button" id="matNew">🔄 Yangi variant</button></div>`,
 two:(a,b)=>`<div class="m2">${a}${b}</div>`,
 note:t=>`<p class="small">${t}</p>`}}
MAT2.mkF=mkF;
function reg(id,meta,def,gen,form,title){
  const gi=MATS.findIndex(x=>x.id==='galereya');
  MATS.splice(gi<0?MATS.length:gi,0,{id,e:meta.e,n:meta.n,d:meta.d,c:meta.c,href:'#/material/'+id});
  MATGEN[id]=gen;MGNAME[id]=meta.n;
  MATST[id]=Object.assign({seed:String(1+Math.floor(Math.random()*999))},def);
  try{const sv=store.get('matst',null);if(sv&&sv[id])Object.assign(MATST[id],sv[id])}catch(e){}
  MAT2.forms[id]=form;MAT2.titles[id]=title}
MAT2.reg=reg;
const _mf=matForm;matForm=function(id,o){return MAT2.forms[id]?MAT2.forms[id](o,mkF(o)):_mf(id,o)};
const _mt=matAutoTitle;matAutoTitle=function(id,o){return MAT2.titles[id]?MAT2.titles[id](o):_mt(id,o)};

/* ---------- shakllar (SVG) ---------- */
const KINDS=['circle','square','tri','star','heart','diamond','flower'];
const PAL=['#e03131','#1c7ed6','#f59f00','#2f9e44','#9c36b5','#f06595','#0ca678','#868e96'];
function shp(k,x,y,r,fill,rot,sw){
  const a=`fill="${fill||'#fff'}" stroke="#1d2433" stroke-width="${sw||2.4}" stroke-linejoin="round"`,w=s=>`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot||0})">${s}</g>`;
  if(k==='circle')return w(`<circle r="${r}" ${a}/>`);
  if(k==='square')return w(`<rect x="${-r*.88}" y="${-r*.88}" width="${r*1.76}" height="${r*1.76}" rx="${r*.14}" ${a}/>`);
  if(k==='tri')return w(`<polygon points="0,${-r} ${r*.97},${r*.78} ${-r*.97},${r*.78}" ${a}/>`);
  if(k==='diamond')return w(`<polygon points="0,${-r} ${r*.78},0 0,${r} ${-r*.78},0" ${a}/>`);
  if(k==='star'){let p='';for(let i=0;i<10;i++){const q=i%2?r*.46:r,t=(-90+36*i)*Math.PI/180;p+=`${(q*Math.cos(t)).toFixed(1)},${(q*Math.sin(t)).toFixed(1)} `}return w(`<polygon points="${p}" ${a}/>`)}
  if(k==='heart')return w(`<path d="M0 ${r*.92}C${-r*1.5} ${-r*.1} ${-r*.7} ${-r*1.05} 0 ${-r*.36}C${r*.7} ${-r*1.05} ${r*1.5} ${-r*.1} 0 ${r*.92}Z" ${a}/>`);
  let s='';for(let i=0;i<5;i++){const t=(-90+72*i)*Math.PI/180;s+=`<circle cx="${(r*.52*Math.cos(t)).toFixed(1)}" cy="${(r*.52*Math.sin(t)).toFixed(1)}" r="${r*.42}" ${a}/>`}
  return w(s+`<circle r="${r*.26}" fill="#f59f00" stroke="#1d2433" stroke-width="${sw||2.4}"/>`)}
MAT2.shp=shp;MAT2.KINDS=KINDS;MAT2.PAL=PAL;

/* =====================================================================
   1. MANTIQIY QATOR
   ===================================================================== */
const CN=[['Q','Qizil','#e03131','#fff'],['K','Koʻk','#1c7ed6','#fff'],['S','Sariq','#fcc419','#111'],['Y','Yashil','#40c057','#111'],['B','Binafsha','#9c36b5','#fff'],['T','Toʻq sariq','#fd7e14','#111']];
const PATS={oson:['AB','AB','ABC'],orta:['ABC','AAB','ABB','AABB'],qiyin:['AABB','ABCB','AABC','ABAC','ABCCBA']};
function seqNum(R,lv){let s=[];
  if(lv==='oson'){const d=pick(R,[1,2,3,4,5,10]),st0=ri(R,1,20),dn=R()<.3&&st0>7*d;for(let i=0;i<8;i++)s.push(st0+(dn?-1:1)*d*i)}
  else if(lv==='orta'){const t=ri(R,0,3);
    if(t===0){const a=ri(R,1,6),b=ri(R,1,6),st0=ri(R,1,30);let v=st0;for(let i=0;i<8;i++){s.push(v);v+=i%2?b:a}if(a===b)s=s.map((x,i)=>st0+a*i)}
    else if(t===1){const d=ri(R,6,12),st0=ri(R,7*d+1,7*d+30);for(let i=0;i<8;i++)s.push(st0-d*i)}
    else if(t===2){const st0=ri(R,1,5);let v=st0;for(let i=0;i<7;i++){s.push(v);v*=2}s.push(v)}
    else{const d=ri(R,6,15),st0=ri(R,1,40);for(let i=0;i<8;i++)s.push(st0+d*i)}}
  else{const t=ri(R,0,4);
    if(t===0){let v=ri(R,1,10),d=ri(R,1,3);for(let i=0;i<8;i++){s.push(v);v+=d;d++}}
    else if(t===1){for(let i=1;i<=8;i++)s.push(i*i)}
    else if(t===2){let a=ri(R,1,4),b=ri(R,1,4);s=[a,b];while(s.length<8)s.push(s[s.length-1]+s[s.length-2])}
    else if(t===3){let v=0;for(let i=1;i<=8;i++){v+=i;s.push(v)}}
    else{const k=ri(R,2,4);let v=ri(R,1,6);for(let i=0;i<8;i++){s.push(v);v*=k;if(v>5000){v=1}}}}
  return s.map(String)}
function seqPat(R,lv,kind){const p=pick(R,PATS[lv]),ks=kind==='rang'?shuf(R,CN).slice(0,4):shuf(R,KINDS).slice(0,4),L=[...new Set(p.split(''))];
  const m={};L.forEach((c,i)=>m[c]=ks[i]);const s=[];for(let i=0;i<8;i++)s.push(m[p[i%p.length]]);return s}
function qRow(R,t,lv,ans,idx,H){
  const W=704,cw=W/8;let s=`<svg class="z-svg" viewBox="0 0 ${W} ${H}" aria-hidden="true">`;
  if(t==='son'){const q=seqNum(R,lv);for(let i=0;i<8;i++){const x=i*cw+5,blank=i>=6;
      s+=`<rect x="${x}" y="8" width="${cw-10}" height="${H-16}" rx="12" fill="${blank&&ans?'#d3f9d8':'#fff'}" stroke="#1d2433" stroke-width="2.4"${blank&&!ans?' stroke-dasharray="6 5"':''}/>`;
      if(!blank||ans)s+=`<text x="${x+(cw-10)/2}" y="${H/2+1}" text-anchor="middle" dominant-baseline="central" font-size="${q[i].length>3?24:30}" font-weight="900" font-family="Nunito,Arial,sans-serif" fill="#111">${q[i]}</text>`}}
  else{const q=seqPat(R,lv,t);for(let i=0;i<8;i++){const x=i*cw+cw/2,blank=i>=6;
      if(blank&&!ans)s+=`<rect x="${x-cw/2+8}" y="8" width="${cw-16}" height="${H-16}" rx="12" fill="#fff" stroke="#1d2433" stroke-width="2.4" stroke-dasharray="6 5"/>`;
      else if(t==='rang'){const c=q[i];s+=`<circle cx="${x}" cy="${H/2}" r="${Math.min(cw/2-9,H/2-9)}" fill="${c[2]}" stroke="#1d2433" stroke-width="2.4"/><text x="${x}" y="${H/2+1}" text-anchor="middle" dominant-baseline="central" font-size="24" font-weight="900" font-family="Nunito,Arial,sans-serif" fill="${c[3]}">${c[0]}</text>`}
      else{if(blank&&ans)s+=`<rect x="${x-cw/2+8}" y="8" width="${cw-16}" height="${H-16}" rx="12" fill="#d3f9d8" stroke="#2f9e44" stroke-width="2"/>`;s+=shp(q[i],x,H/2,Math.min(cw/2-12,H/2-12),'#fff')}}}
  return s+'</svg>'}
function genQator(o){const R=matRng(o.seed),n=num(o.soni,8,4,9),lv=["oson","orta","qiyin"].includes(o.daraja)?o.daraja:"oson",H=n>8?80:92,rows=[];
  for(let i=0;i<n;i++)rows.push(o.tur==='aralash'?pick(R,['son','shakl','rang']):o.tur);
  // bir xil qatorni ikki marta chizish uchun tasodifni qayta tiklaymiz
  const seeds=rows.map((_,i)=>+o.seed*131+i*7),draw=ans=>rows.map((t,i)=>`<div class="z-row"><b>${i+1}</b>${qRow(matRng(seeds[i]),t,lv,ans,i,H)}</div>`).join('');
  const sub={oson:'Oson',orta:'Oʻrta',qiyin:'Qiyin'}[lv]+' daraja · Variant № '+o.seed;
  const hint=o.tur==='son'?'Qatorning qonuniyatini toping va boʻsh kataklarga keyingi 2 ta sonni yozing.':o.tur==='rang'?'Qonuniyatni toping. Boʻsh doiralarni boʻyang yoki rang harfini yozing (Q — qizil, K — koʻk, S — sariq, Y — yashil, B — binafsha, T — toʻq sariq).':o.tur==='shakl'?'Qonuniyatni toping va boʻsh kataklarga keyingi 2 ta shaklni chizing.':'Qonuniyatni toping va boʻsh kataklarni toʻldiring (son yozing, shakl chizing yoki doirani boʻyang).';
  const pages=[matHead('Mantiqiy qator',sub)+`<p class="z-note">${hint}</p>`+draw(false)+matName(true)];
  if(o.kalit==='1')pages.push(matHead('Mantiqiy qator — javoblar',sub)+draw(true));
  return pages}
reg('qator',{e:'🔗',n:'Mantiqiy qator',d:'Davomini top: sonlar, shakllar yoki ranglar qatori. Oson, oʻrta va qiyin daraja; javoblari bilan.',c:'#7048e8'},
  {tur:'aralash',daraja:'oson',soni:'8',kalit:'1'},genQator,
  (o,F)=>F.sel('tur','Qator turi',[['aralash','Aralash'],['son','Sonlar'],['shakl','Shakllar'],['rang','Ranglar']])+F.two(F.sel('daraja','Daraja',[['oson','Oson'],['orta','Oʻrta'],['qiyin','Qiyin']]),F.num('soni','Qatorlar soni',4,9))+F.chk('kalit','2-betda javoblar')+F.seed()+F.note('Ranglar harf bilan ham yozilgan, shuning uchun oq-qora printerda ham ishlaydi.'),
  o=>`Mantiqiy qator (${{aralash:'aralash',son:'sonlar',shakl:'shakllar',rang:'ranglar'}[o.tur]||''}, ${{oson:'oson',orta:'oʻrta',qiyin:'qiyin'}[o.daraja]||''})`);

/* =====================================================================
   2. ORTIQCHASINI TOP
   ===================================================================== */
const CAT={
 meva:['olma','nok','behi','uzum','shaftoli','anor','oʻrik','gilos','qovun','tarvuz','anjir','xurmo','banan','limon','apelsin'],
 sabzavot:['sabzi','piyoz','kartoshka','pomidor','bodring','baqlajon','karam','lavlagi','rediska','qalampir','sholgʻom','qovoq','sarimsoq'],
 hayvon:['sher','fil','tulki','boʻri','ayiq','zebra','jirafa','maymun','yolbars','karkidon','bugʻu','begemot','panda','kenguru','gepard'],
 uyhayvon:['sigir','qoʻy','echki','ot','eshak','tuya','mushuk','it'],
 qush:['chumchuq','qaldirgʻoch','kaptar','burgut','toʻti','laylak','qargʻa','oʻrdak','bulbul','musicha','qizilishton','kakku','qirgʻovul','bedana'],
 hasharot:['chumoli','ari','kapalak','pashsha','qoʻngʻiz','ninachi','chivin','chigirtka'],
 transport:['mashina','avtobus','poyezd','samolyot','kema','velosiped','tramvay','vertolyot','metro','taksi','traktor','mototsikl'],
 kiyim:['koʻylak','shim','palto','kepka','qoʻlqop','paypoq','etik','roʻmol','kofta','shalvar','yubka','sviter'],
 maktab:['qalam','daftar','kitob','oʻchirgʻich','chizgʻich','portfel','ruchka','boʻr','pargar','jadval','globus','xarita'],
 kasb:['oʻqituvchi','shifokor','haydovchi','oshpaz','quruvchi','sartarosh','tikuvchi','dehqon','uchuvchi','muhandis','dasturchi','yozuvchi','rassom'],
 mebel:['stol','stul','shkaf','karavot','divan','javon','kreslo','tumba'],
 idish:['piyola','qoshiq','likopcha','choynak','kosa','vilka','stakan','qozon','tovoq'],
 fasl:['bahor','yoz','kuz','qish'],
 hafta:['dushanba','seshanba','chorshanba','payshanba','juma','shanba','yakshanba'],
 suvhayvon:['baliq','delfin','kit','akula','qisqichbaqa','meduza'],
 gul:['atirgul','lola','boychechak','nargiz','binafsha','chinnigul','kungaboqar'],
 sport:['futbol','basketbol','suzish','kurash','tennis','voleybol'],
 shahar:['Toshkent','Samarqand','Buxoro','Xiva','Namangan','Andijon','Qarshi'],
 rang:['qizil','sariq','yashil','koʻk','oq','qora','binafsha'],
 sayyora:['Merkuriy','Venera','Yer','Mars','Yupiter','Saturn','Neptun'],
 ichimlik:['suv','sut','choy','sharbat','kompot'],
 musiqa:['doira','dutor','nay','gitara','pianino','karnay','rubob']
};
const CATN={gul:'gul',sport:'sport turi',shahar:'shahar',rang:'rang nomi',sayyora:'sayyora',ichimlik:'ichimlik',musiqa:'musiqa asbobi',meva:'meva',sabzavot:'sabzavot',hayvon:'yovvoyi hayvon',uyhayvon:'uy hayvoni',qush:'qush',hasharot:'hasharot',transport:'transport',kiyim:'kiyim',maktab:'maktab buyumi',kasb:'kasb',mebel:'mebel',idish:'idish',fasl:'fasl nomi',hafta:'hafta kuni',suvhayvon:'suv hayvoni'};
const ODD={
 oson:[['meva','transport'],['qush','kiyim'],['hayvon','maktab'],['kasb','mebel'],['idish','fasl'],['transport','sabzavot'],['kiyim','qush'],['maktab','hayvon'],['mebel','meva'],['sabzavot','kasb'],['meva','kiyim'],['uyhayvon','transport'],['gul','transport'],['sport','meva'],['shahar','hayvon'],['rang','mebel'],['ichimlik','kiyim'],['musiqa','sabzavot'],['sayyora','idish']],
 orta:[['meva','sabzavot'],['sabzavot','meva'],['uyhayvon','hayvon'],['hayvon','uyhayvon'],['qush','hasharot'],['hasharot','qush'],['qush','hayvon'],['hayvon','qush'],['suvhayvon','hayvon'],['kiyim','maktab'],['idish','mebel'],['gul','meva'],['rang','shahar'],['sport','musiqa'],['ichimlik','meva'],['gul','sabzavot']],
 qiyin:[['hayvon','qush'],['qush','suvhayvon'],['uyhayvon','qush'],['hasharot','suvhayvon'],['suvhayvon','hasharot'],['qush','uyhayvon'],['fasl','hafta'],['hafta','fasl'],['sayyora','shahar'],['shahar','sayyora'],['musiqa','sport']]
};
function oddNum(R){const t=ri(R,0,3),g=[];let odd,why;
  if(t===0){while(g.length<3){const v=ri(R,1,24)*2;if(!g.includes(v))g.push(v)}odd=ri(R,1,24)*2+1;why=`${odd} — toq son, qolganlari — juft sonlar.`}
  else if(t===1){while(g.length<3){const v=ri(R,1,24)*2+1;if(!g.includes(v))g.push(v)}odd=ri(R,1,24)*2;why=`${odd} — juft son, qolganlari — toq sonlar.`}
  else if(t===2){while(g.length<3){const v=ri(R,1,19)*5;if(!g.includes(v))g.push(v)}do{odd=ri(R,6,98)}while(odd%5===0);why=`${odd} — 5 ga karrali emas, qolganlari — 5 ga karrali.`}
  else{while(g.length<3){const v=ri(R,11,99);if(!g.includes(v))g.push(v)}odd=ri(R,1,9);why=`${odd} — bir xonali son, qolganlari — ikki xonali.`}
  return{items:g.map(String),odd:String(odd),why}}
function oddCat(R,lv){const [a,b]=pick(R,ODD[lv]),A=shuf(R,CAT[a]).slice(0,3),Bw=pick(R,CAT[b]);return{items:A,odd:Bw,why:`${Bw} — ${CATN[b]}, qolganlari — ${CATN[a]}.`}}
function genOrtiqcha(o){const R=matRng(o.seed),lv=['oson','orta','qiyin'].includes(o.daraja)?o.daraja:'oson',n=num(o.soni,10,4,10),cards=[];
  for(let i=0;i<n;i++){const c=(lv==='qiyin'&&R()<.4)?oddNum(R):oddCat(R,lv);const all=shuf(R,[...c.items,c.odd]);cards.push({all,odd:c.odd,why:c.why})}
  const card=(c,i)=>`<div class="z-card"><b>${i+1}.</b> <span style="display:inline-grid;grid-template-columns:1fr 1fr;gap:4px 12px;font-size:18px;font-weight:800;width:calc(100% - 26px);vertical-align:top">${c.all.map(w=>`<span>○ ${E(w)}</span>`).join('')}</span><div style="margin-top:6px;font-size:14px;color:#444">Nima uchun? <span class="bl" style="min-width:230px"></span></div></div>`;
  const sub={oson:'Oson',orta:'Oʻrta',qiyin:'Qiyin'}[lv]+' daraja · Variant № '+o.seed;
  const pages=[matHead('Ortiqchasini top',sub)+`<p class="z-note">Har bir guruhdan ortiqchasini toping va aylana ichiga oling. Nima uchun ortiqcha ekanini yozing.</p><div class="z-grid2">${cards.map(card).join('')}</div>`+matName(true)];
  if(o.kalit==='1')pages.push(matHead('Ortiqchasini top — javoblar',sub)+`<ol class="z-ans" style="columns:1">${cards.map(c=>`<li><b>${E(c.odd)}</b> — ${E(c.why.split('—').slice(1).join('—').trim())}</li>`).join('')}</ol>`);
  return pages}
reg('ortiqcha',{e:'🧩',n:'Ortiqchasini top',d:'4 ta soʻz yoki sondan biri ortiqcha: nima uchun ekanini yozadi. Javoblar kaliti bilan.',c:'#e8590c'},
  {daraja:'oson',soni:'10',kalit:'1'},genOrtiqcha,
  (o,F)=>F.two(F.sel('daraja','Daraja',[['oson','Oson (turli toifalar)'],['orta','Oʻrta (yaqin toifalar)'],['qiyin','Qiyin (yaqin toifa va sonlar)']]),F.num('soni','Kartochkalar soni',4,10))+F.chk('kalit','2-betda javoblar va izoh')+F.seed()+F.note('Soʻzlarni nashrdan oldin oʻqib chiqing.'),
  o=>`Ortiqchasini top (${{oson:'oson',orta:'oʻrta',qiyin:'qiyin'}[o.daraja]||''})`);

/* =====================================================================
   3. SUDOKU 4×4 va 6×6 (raqamli yoki shaklli)
   ===================================================================== */
function sdSolve(g,N,bw,bh,limit,R){let count=0,sol=null;const cand=(r,c)=>{const used=new Set();for(let i=0;i<N;i++){used.add(g[r][i]);used.add(g[i][c])}const r0=r-r%bh,c0=c-c%bw;for(let i=0;i<bh;i++)for(let j=0;j<bw;j++)used.add(g[r0+i][c0+j]);const res=[];for(let v=1;v<=N;v++)if(!used.has(v))res.push(v);return res};
  (function rec(){if(count>=limit)return;let br=-1,bc=-1,bl=null;
    for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(!g[r][c]){const cs=cand(r,c);if(!bl||cs.length<bl.length){br=r;bc=c;bl=cs;if(!cs.length)return}}
    if(br<0){count++;if(!sol)sol=g.map(x=>x.slice());return}
    for(const v of(R?shuf(R,bl):bl)){g[br][bc]=v;rec();g[br][bc]=0;if(count>=limit)return}})();
  return{count,sol}}
function sdMake(R,N,bw,bh,clues){const g=Array.from({length:N},()=>Array(N).fill(0)),full=sdSolve(g,N,bw,bh,1,R).sol,p=full.map(x=>x.slice());
  const cells=shuf(R,Array.from({length:N*N},(_,i)=>i));let left=N*N;
  for(const i of cells){if(left<=clues)break;const r=Math.floor(i/N),c=i%N,v=p[r][c];p[r][c]=0;
    if(sdSolve(p.map(x=>x.slice()),N,bw,bh,2).count!==1)p[r][c]=v;else left--}
  return{p,full}}
function sdSvg(p,full,N,bw,bh,shapes,ans,S){const W=N*S;let s=`<svg viewBox="0 0 ${W+4} ${W+4}" width="${W+4}" height="${W+4}" style="max-width:100%;height:auto" aria-hidden="true"><g transform="translate(2 2)">`;
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const given=p[r][c],v=given||(ans?full[r][c]:0);
    s+=`<rect x="${c*S}" y="${r*S}" width="${S}" height="${S}" fill="${given?'#f1ecdf':'#fff'}" stroke="#8d99b3" stroke-width="1"/>`;
    if(v){if(shapes)s+=shp(KINDS[v-1],c*S+S/2,r*S+S/2,S*.32,given||!ans?PAL[(v-1)%PAL.length]+'55':'#d3f9d8',0,2);
      else s+=`<text x="${c*S+S/2}" y="${r*S+S/2+1}" text-anchor="middle" dominant-baseline="central" font-size="${S*.55}" font-weight="900" font-family="Nunito,Arial,sans-serif" fill="${given||!ans?'#111':'#1971c2'}">${v}</text>`}}
  for(let i=0;i<=N;i++){const th=(i%bh===0)?3.4:0;if(th)s+=`<line x1="0" x2="${W}" y1="${i*S}" y2="${i*S}" stroke="#1d2433" stroke-width="${th}"/>`;
    if(i%bw===0)s+=`<line y1="0" y2="${W}" x1="${i*S}" x2="${i*S}" stroke="#1d2433" stroke-width="3.4"/>`}
  return s+'</g></svg>'}
function genSudoku(o){const R=matRng(o.seed),N=+o.olcham===9?9:+o.olcham===6?6:4,bw=N===4?2:3,bh=N===9?3:2,shapes=o.belgi==='shakl'&&N<9,lv=['oson','orta','qiyin'].includes(o.daraja)?o.daraja:'oson',
    clues=N===4?{oson:10,orta:8,qiyin:6}[lv]:N===6?{oson:22,orta:18,qiyin:15}[lv]:{oson:42,orta:36,qiyin:30}[lv],n=num(o.soni,N===9?2:4,2,8),S=N===4?80:N===6?60:40,puz=[];
  for(let i=0;i<n;i++)puz.push(sdMake(R,N,bw,bh,clues));
  const sub=`${N}×${N} · ${{oson:'Oson',orta:'Oʻrta',qiyin:'Qiyin'}[lv]} · Variant № ${o.seed}`,rule=shapes?`Har bir qator, ustun va qalin chiziqli katakda ${N} xil shakl bir martadan boʻlsin.`:`Har bir qator, ustun va qalin chiziqli katakda 1 dan ${N} gacha sonlar bir martadan boʻlsin.`;
  const legend=shapes?`<div class="z-row" style="justify-content:center;gap:14px">${KINDS.slice(0,N).map((k,i)=>`<svg viewBox="0 0 40 40" width="40" height="40">${shp(k,20,20,13,PAL[i%PAL.length]+'55',0,2)}</svg><b style="width:auto">${i+1}</b>`).join('')}</div>`:'';
  const pages=[],per=N===9?2:4,box=(x,i,ans)=>`<div style="text-align:center"><b style="font-size:16px">${i+1}-masala</b><br>${sdSvg(x.p,x.full,N,bw,bh,shapes,ans,S)}</div>`;
  for(let k=0;k<n;k+=per)pages.push((k?matHead('Sudoku',sub):matHead('Sudoku',sub)+`<p class="z-note">${rule}</p>${legend}`)+`<div class="z-grid2" style="justify-items:center${N===9?';grid-template-columns:1fr':''}">${puz.slice(k,k+per).map((x,j)=>box(x,k+j,false)).join('')}</div>`+(k+per>=n?matName(true):''));
  if(o.kalit==='1')for(let k=0;k<n;k+=per)pages.push(matHead('Sudoku — javoblar',sub)+`<div class="z-grid2" style="justify-items:center${N===9?';grid-template-columns:1fr':''}">${puz.slice(k,k+per).map((x,j)=>box(x,k+j,true)).join('')}</div>`);
  return pages}
reg('sudoku',{e:'🔢',n:'Sudoku 4×4, 6×6 va 9×9',d:'Kichiklar uchun sudoku: raqamli yoki shaklli. Har bir masalaning bitta toʻgʻri javobi bor.',c:'#1971c2'},
  {olcham:'4',belgi:'raqam',daraja:'oson',soni:'4',kalit:'1'},genSudoku,
  (o,F)=>F.two(F.sel('olcham','Oʻlcham',[['4','4×4 (1–2-sinf)'],['6','6×6 (3–4-sinf)'],['9','9×9 (4-sinf va yuqori)']]),F.sel('belgi','Belgilar',[['raqam','Raqamlar'],['shakl','Shakllar (eng kichiklar uchun)']]))+F.two(F.sel('daraja','Daraja',[['oson','Oson'],['orta','Oʻrta'],['qiyin','Qiyin']]),F.num('soni','Masalalar soni',2,8))+F.chk('kalit','Javoblar varagʻi')+F.seed(),
  o=>`Sudoku ${o.olcham}×${o.olcham} (${o.belgi==='shakl'?'shaklli':'raqamli'})`);

/* =====================================================================
   4. SHIFR (kodlash)
   ===================================================================== */
const TOK=['a','b','d','e','f','g','h','i','j','k','l','m','n','o','p','q','r','s','t','u','v','x','y','z','oʻ','gʻ','sh','ch'];
const SIFR_MSG=['bilim kuch','kitob oʻqing','men maktabga boraman','oʻqish nur','doʻst bilan quvonch','ona yurt muqaddas','mehnat rohat','sinfimiz doʻstona','aqlli bola','har kuni yangi bilim','men mohir shifrchiman','tinch osmon','sinfdoshlarim mening doʻstlarim','bugun dars qiziq boʻldi','matematika fanlar malikasi','quyosh nur sochadi','bahor keldi','kitob oʻqish foydali','toʻgʻri javobni toping','yer bizning uyimiz','tabiatni asrang','oʻzbekiston vatanim','kichik qadam katta yutuq','halol mehnat baxt'];
function tokenize(t){t=String(t).toLowerCase().replace(/[ʻʼ‘’`']/g,'ʻ');const out=[];for(let i=0;i<t.length;){const two=t.slice(i,i+2);
    if(['oʻ','gʻ','sh','ch'].includes(two)){out.push(two);i+=2}else if(t[i]===' '){out.push(' ');i++}else if(TOK.includes(t[i])){out.push(t[i]);i++}else i++}
  return out}
function genShifr(o){const R=matRng(o.seed),codes=shuf(R,Array.from({length:TOK.length},(_,i)=>i+1)),map={};TOK.forEach((t,i)=>map[t]=codes[i]);
  let msgs=o.matn&&String(o.matn).trim()?[String(o.matn).trim().slice(0,60)]:shuf(R,SIFR_MSG).slice(0,num(o.soni,5,1,8));
  // kalit: harf — raqam (2 qator × 14)
  const kr=a=>`<tr>${a.map(t=>`<td style="border:1.5px solid #555;padding:3px 0;background:#f1ecdf"><span style="font-size:19px;font-weight:900">${E(t)}</span></td>`).join('')}</tr><tr>${a.map(t=>`<td style="border:1.5px solid #555;padding:5px 0"><b style="font-size:18px">${map[t]}</b></td>`).join('')}</tr>`;
  const key=`<table class="z-t" style="table-layout:fixed">${kr(TOK.slice(0,14))}${kr(TOK.slice(14))}</table>`;
  const wordsOf=m=>{const tk=tokenize(m),words=[];let cur=[];tk.forEach(t=>{if(t===' '){if(cur.length)words.push(cur);cur=[]}else cur.push(t)});if(cur.length)words.push(cur);return words};
  const dim=sc=>({W:Math.round(38*sc),fs:Math.round(19*sc),H:Math.round(30*sc),G:Math.round(22*sc),g:Math.max(2,Math.round(4*sc)),rg:Math.round(8*sc),mb:Math.round(16*sc),af:Math.round(21*sc)});
  let SC=1;
  const line=(m,ans)=>{const d=dim(SC);
    return `<div style="display:flex;flex-wrap:wrap;gap:${d.rg}px ${d.G}px;margin:0 0 ${d.mb}px">${wordsOf(m).map(w=>`<div style="display:flex;gap:${d.g}px">${w.map(t=>`<div style="text-align:center;width:${d.W}px"><div style="font-weight:900;font-size:${d.fs}px;border:1.5px solid #333;border-radius:6px;padding:2px 0">${map[t]}</div><div style="border-bottom:1.5px solid #333;height:${d.H}px;font-size:${d.af}px;font-weight:900;line-height:${d.H}px;color:#1971c2">${ans?E(t):''}</div></div>`).join('')}</div>`).join('')}</div>`};
  // xabar balandligini taxminlab masshtabni tanlaymiz: hammasi bitta varaqqa sigʻsin
  const rowsOf=(m,d)=>{let r=1,x=0;wordsOf(m).forEach(ws=>{const c=ws.length,w=c*(d.W+d.g)-d.g;if(x&&x+d.G+w>650){r++;x=w}else x+=(x?d.G:0)+w});return r};
  const mh=(m,sc)=>{const d=dim(sc);return rowsOf(m,d)*(d.fs+d.H+9+d.rg)+d.mb+6};
  const tot=sc=>msgs.reduce((a,m)=>a+mh(m,sc),0);
  for(const c of [1,.92,.85,.78,.72,.66,.6]){SC=c;if(tot(c)<=650)break}
  const blk=(m,i)=>`<div style="display:flex;gap:10px"><b style="font-size:20px">${i+1}.</b><div style="flex:1">${line(m,false)}</div></div>`;
  const sub="Variant № "+o.seed,groups=[[]];let used=0,cap=650;
  msgs.forEach((m,i)=>{const h=mh(m,SC);if(groups[groups.length-1].length&&used+h>cap){groups.push([]);used=0;cap=870}groups[groups.length-1].push(i);used+=h});
  const pages=groups.map((g,k)=>(k?matHead('Shifr: xabarni yeching (davomi)',sub):matHead('Shifr: xabarni yeching',sub)+`<p class="z-note">Jadvaldan har bir raqamga mos harfni toping va xabarni toʻliq yozing.</p>${key}<div style="height:6px"></div>`)+g.map(i=>blk(msgs[i],i)).join('')+(k===groups.length-1?matName(true):''));
  if(o.kalit==='1')pages.push(matHead('Shifr — javoblar',sub)+`<ol class="z-ans" style="columns:1">${msgs.map(m=>`<li>${E(m)}</li>`).join('')}</ol>`);
  return pages}
reg('shifr',{e:'🕵️',n:'Shifr (kodlash)',d:'Har bir harf oʻrniga raqam: bolalar jadval boʻyicha yashirin xabarni yechadi. Oʻz xabaringizni ham yozish mumkin.',c:'#37b24d'},
  {matn:'',soni:'5',kalit:'1'},genShifr,
  (o,F)=>F.txt('matn','Oʻz xabaringiz <em>(boʻsh qolsa — tayyor xabarlar)</em>',60)+F.num('soni','Xabarlar soni (tayyor xabarlar uchun)',1,8)+F.chk('kalit','Javoblar varagʻi')+F.seed()+F.note('Jadvaldagi raqamlar har variantda boshqacha — bolalar uni yod olib qoʻya olmaydi.'),
  o=>o.matn?`Shifr: ${String(o.matn).slice(0,40)}`:'Shifr: xabarni yeching');

/* =====================================================================
   5. DIQQAT: FARQNI TOP, XOTIRA, SANAB KOʻR  (umumiy sahna)
   ===================================================================== */
function mkScene(R,cols,rows,cnt,color,sizeMul){const cells=shuf(R,Array.from({length:cols*rows},(_,i)=>i)),items=[];
  for(let i=0;i<cnt;i++){const c=cells[i];items.push({slot:c,kind:pick(R,KINDS),col:color?pick(R,PAL.slice(0,7)):'#fff',s:1,rot:0,jx:(R()-.5)*.22,jy:(R()-.5)*.22})}
  return{cols,rows,items,free:cells.slice(cnt),sizeMul:sizeMul||.34}}
function drawScene(sc,W,Hh,opt){opt=opt||{};const cw=W/sc.cols,ch=Hh/sc.rows,r0=Math.min(cw,ch)*sc.sizeMul;
  let s=`<svg class="z-svg" viewBox="0 0 ${W} ${Hh}" aria-hidden="true"><rect x="2" y="2" width="${W-4}" height="${Hh-4}" rx="16" fill="${opt.bg||'#fffdf5'}" stroke="#1d2433" stroke-width="2.6"/>`;
  sc.items.forEach(it=>{const cx=(it.slot%sc.cols+.5+it.jx)*cw,cy=(Math.floor(it.slot/sc.cols)+.5+it.jy)*ch;s+=shp(it.kind,cx,cy,r0*it.s,it.col,it.rot,2.2)});
  (opt.rings||[]).forEach(p=>{const cx=(p%sc.cols+.5)*cw,cy=(Math.floor(p/sc.cols)+.5)*ch;s+=`<circle cx="${cx}" cy="${cy}" r="${r0*1.35}" fill="none" stroke="#e03131" stroke-width="4" stroke-dasharray="7 4"/>`});
  return s+'</svg>'}
function sceneDiff(R,sc,k,color){const b={cols:sc.cols,rows:sc.rows,items:sc.items.map(x=>({...x})),free:sc.free.slice(),sizeMul:sc.sizeMul},slots=[],idx=shuf(R,b.items.map((_,i)=>i)),types=['yoq','shakl','olcham','burish','qosh'];if(color)types.push('rang','rang');
  let added=0;for(let n=0,j=0;n<k&&j<idx.length+k;j++){const t=pick(R,types);let ok=false;
    if(t==='qosh'){if(!b.free.length||added>=2)continue;const slot=b.free.shift();b.items.push({slot,kind:pick(R,KINDS),col:color?pick(R,PAL.slice(0,7)):'#fff',s:1,rot:0,jx:0,jy:0,add:1});slots.push(slot);added++;n++;continue}
    const i=idx.shift();if(i===undefined)break;const it=b.items[i];if(it.add)continue;slots.push(it.slot);
    if(t==='yoq')it.gone=1;else if(t==='shakl')it.kind=pick(R,KINDS.filter(x=>x!==it.kind));else if(t==='olcham')it.s=.6;
    else if(t==='burish'){if(['tri','heart','star'].includes(it.kind))it.rot=180;else it.kind=pick(R,KINDS.filter(x=>x!==it.kind))}
    else if(t==='rang')it.col=pick(R,PAL.slice(0,7).filter(x=>x!==it.col));n++}
  b.items=b.items.filter(x=>!x.gone);return{b,slots:[...new Set(slots)]}}
function genFarq(o){const R=matRng(o.seed),max=window.SAHNA?15:10,k=num(o.soni,7,3,max),color=o.rang==='rangli',mem=o.rejim==='xotira',t=num(o.vaqt,20,10,60);
  if(window.SAHNA){
    const keys=SAHNA.KEYS,pool=(color&&SAHNA.imgKeys&&SAHNA.imgKeys.length)?SAHNA.imgKeys:(SAHNA.vecKeys||keys),key=keys.includes(o.sahna)?o.sahna:pool[Math.floor(R()*pool.length)],sc=SAHNA.build(R,key,color,k),n=sc.rings.length,
      vb='0 0 704 420',wd=sc.img?(mem?80:88):(mem?89:0),sub=`${SAHNA.names[sc.key]} · ${n} ta farq · Variant № ${o.seed}`;
    const cut=`<div style="display:flex;align-items:center;gap:8px;margin:10px 0 8px;color:#868e96;font-size:13px;font-weight:700"><span style="font-size:18px">✂</span><span style="flex:1;border-top:2px dashed #adb5bd"></span><span>shu yerdan qirqing yoki buklang</span><span style="flex:1;border-top:2px dashed #adb5bd"></span></div>`;
    const pages=[mem
      ?matHead('Xotira: nima oʻzgardi?',sub)+`<p class="z-note" style="margin:4px 0 6px"><b>1. Eslab qoling.</b> Rasmga ${t} soniya diqqat bilan qarang va nimalar qayerda turganini eslab qoling. Soʻng bu qismni berkiting.</p>${SAHNA.draw(sc,{vb,w:wd})}`+cut+`<p class="z-note" style="margin:4px 0 6px"><b>2. Nima oʻzgardi?</b> Rasm biroz oʻzgardi. ${n} ta oʻzgarishni toping va aylana ichiga oling.</p>${SAHNA.draw(sc,{vb,second:1,w:wd})}`+matName(true)
      :matHead('Ikki rasm orasidagi farqni top',sub)+`<p class="z-note">Pastdagi rasm yuqoridagisidan ${n} ta joyi bilan farq qiladi. Farqlarni topib, aylana ichiga oling.</p>${SAHNA.draw(sc,{vb})}${SAHNA.draw(sc,{vb,second:1})}`+matName(true)];
    if(o.kalit==='1')pages.push(matHead('Farqni top — javob',sub)+`<p class="z-note">Qizil aylana — farq joyi (${n} ta).</p>${SAHNA.draw(sc,{})}${SAHNA.draw(sc,{second:1,rings:sc.rings})}`);
    return pages}
  /* zaxira: SAHNA yuklanmasa — oddiy shakllar */
  const sc=mkScene(R,7,4,19,color),d=sceneDiff(R,sc,Math.min(k,10),color),W=704,Hh=420,sub=`${k} ta farq · Variant № ${o.seed}`;
  return [matHead('Ikki rasm orasidagi farqni top',sub)+`<p class="z-note">Pastdagi rasm yuqoridagisidan ${k} ta joyi bilan farq qiladi.</p>${drawScene(sc,W,Hh)}${drawScene(d.b,W,Hh)}`+matName(true)]}
reg('farq',{e:'🔍',n:'Farqni top',d:'Ikki rasm orasidagi farqlarni toping: jonli, professional rasmlar (piknik, dengiz boʻyi, ferma, sinfxona) va multfilm sahnalar (bogʻ, kosmos, oʻrmon, qish, shahar, bayram, hayvonot bogʻi). Rangli yoki oq-qora (boʻyash uchun). «Xotira» rejimida rasmni eslab qolib, nima oʻzgarganini topadilar.',c:'#e03131'},
  {soni:'7',rang:'rangli',sahna:'',rejim:'oddiy',vaqt:'20',kalit:'1'},genFarq,
  (o,F)=>F.two(F.sel('rejim','Rejim',[['oddiy','Oddiy: ikki rasm yonma-yon'],['xotira','Xotira: yuqorisini eslab qoling, pastkisida topiladi']]),F.sel('sahna','Rasm mavzusi',[['','🎲 Tasodifiy'],...(window.SAHNA?SAHNA.KEYS.map(k=>[k,SAHNA.names[k]]):[])]))
   +F.two(F.num('soni','Farqlar soni',3,15),F.sel('rang','Rasm',[['rangli','Rangli'],['oqqora','Oq-qora (boʻyash uchun)']]))
   +F.num('vaqt','Xotira rejimida: qarash vaqti (soniya)',10,60)+F.chk('kalit','2-betda javob')+F.seed()+F.note('Jonli rasmlar faqat rangli rejimda; oq-qora tanlansa, multfilm sahna olinadi. Oq-qora rasmda rang farqi boʻlmaydi — farqlar shakl, oʻlcham, tafsilot va yoʻnalish boʻyicha boʻladi. Xotira rejimida varaq oʻrtasidan qirqiladi yoki buklanadi.'),
  o=>o.rejim==='xotira'?`Xotira: nima oʻzgardi? (${o.soni} ta)`:`Farqni top (${o.soni} ta farq)`);
MATGEN.xotira=o=>genFarq(Object.assign({},o,{rejim:'xotira',soni:o.soni||5}));

/* «Sanab koʻr» uchun jonli belgilar: 100×100 birlikda chizilgan, (0,0) markazda. Oq-qorada — boʻyashga qulay qalin chiziq, rangli variantda — yumshoq ranglar. */
const SNK={yulduz:['#ffd43b','Yulduz'],yurak:['#f783ac','Yurak'],olma:['#ff6b6b','Olma'],baliq:['#4dabf7','Baliq'],gul:['#b197fc','Gul'],quyosh:['#ffa94d','Quyosh'],shar:['#38d9a9','Shar'],qoziqorin:['#ff8787','Qoʻziqorin'],barg:['#8ce99a','Barg']};
const SNKIND=Object.keys(SNK);
function snShape(k,cx,cy,r,color,rot,flip){const I='#1d2433',W=5.5,f=c=>color?c:'#fff',col=f(SNK[k][0]),S=`stroke="${I}" stroke-width="${W}" stroke-linejoin="round" stroke-linecap="round"`;
  const face=(y,sc)=>`<g transform="translate(0 ${y}) scale(${sc||1})"><circle cx="-11" cy="-3" r="4.6" fill="${I}"/><circle cx="11" cy="-3" r="4.6" fill="${I}"/><circle cx="-9.6" cy="-4.6" r="1.5" fill="#fff"/><circle cx="12.4" cy="-4.6" r="1.5" fill="#fff"/><path d="M-9 8 Q0 16 9 8" fill="none" ${S}/>${color?'<circle cx="-21" cy="6" r="5" fill="#ff8fab" opacity=".55"/><circle cx="21" cy="6" r="5" fill="#ff8fab" opacity=".55"/>':''}</g>`;
  const shine=d=>color?`<path d="${d}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/>`:'';
  let b='';
  if(k==='yulduz'){let p='';for(let i=0;i<10;i++){const rr=i%2?21:47,t=(-90+36*i)*Math.PI/180;p+=(i?'L':'M')+(rr*Math.cos(t)).toFixed(1)+' '+(rr*Math.sin(t)+3).toFixed(1)}b=`<path d="${p}Z" fill="${col}" ${S}/>`+face(8,.78)}
  else if(k==='yurak')b=`<path d="M0 42 C-62 2 -44 -46 0 -18 C44 -46 62 2 0 42Z" fill="${col}" ${S}/>`+shine('M-30 -14 Q-30 -26 -20 -28')+face(0,.8);
  else if(k==='olma')b=`<path d="M2 -30 Q4 -42 10 -47" fill="none" ${S}/><path d="M5 -38 Q24 -54 32 -38 Q18 -29 5 -38Z" fill="${f('#69db7c')}" ${S}/><path d="M0 -27 C-22 -40 -47 -28 -45 2 C-43 31 -20 47 0 38 C20 47 43 31 45 2 C47 -28 22 -40 0 -27Z" fill="${col}" ${S}/>`+shine('M-31 -6 Q-32 -19 -22 -24');
  else if(k==='baliq')b=`<path d="M28 0 L48 -19 Q44 0 48 19Z" fill="${col}" ${S}/><path d="M-42 0 C-24 -30 18 -30 30 0 C18 30 -24 30 -42 0Z" fill="${col}" ${S}/><path d="M-2 -18 Q8 0 -2 18" fill="none" ${S}/><circle cx="-22" cy="-5" r="7" fill="#fff" stroke="${I}" stroke-width="4"/><circle cx="-21" cy="-5" r="3.2" fill="${I}"/><path d="M-36 7 Q-32 10 -29 7" fill="none" ${S}/>`;
  else if(k==='gul'){for(let i=0;i<5;i++){const t=(-90+72*i)*Math.PI/180;b+=`<circle cx="${(25*Math.cos(t)).toFixed(1)}" cy="${(25*Math.sin(t)).toFixed(1)}" r="18" fill="${col}" ${S}/>`}b+=`<circle r="17" fill="${f('#ffe066')}" ${S}/>`+face(2,.55)}
  else if(k==='quyosh'){for(let i=0;i<8;i++){const t=i*45*Math.PI/180;b+=`<path d="M${(35*Math.cos(t)).toFixed(1)} ${(35*Math.sin(t)).toFixed(1)}L${(47*Math.cos(t)).toFixed(1)} ${(47*Math.sin(t)).toFixed(1)}" ${S}/>`}b+=`<circle r="29" fill="${col}" ${S}/>`+face(1,.82)}
  else if(k==='shar')b=`<path d="M0 28 Q-9 37 0 44 Q8 50 2 50" fill="none" ${S}/><path d="M-6 31 L6 31 L0 24Z" fill="${col}" ${S}/><ellipse cy="-8" rx="28" ry="34" fill="${col}" ${S}/>`+shine('M-17 -20 Q-16 -32 -7 -35');
  else if(k==='qoziqorin')b=`<path d="M-15 2 L-13 34 Q0 41 13 34 L15 2Z" fill="${f('#fff4e6')}" ${S}/><path d="M-46 4 C-46 -42 46 -42 46 4Z" fill="${col}" ${S}/><circle cx="-21" cy="-16" r="7" fill="#fff" stroke="${I}" stroke-width="3.5"/><circle cx="7" cy="-25" r="6" fill="#fff" stroke="${I}" stroke-width="3.5"/><circle cx="26" cy="-8" r="5" fill="#fff" stroke="${I}" stroke-width="3.5"/>`;
  else if(k==='barg')b=`<path d="M-40 34 C-42 -18 -2 -44 42 -40 C38 2 10 40 -40 34Z" fill="${col}" ${S}/><path d="M-40 34 L26 -28 M-14 10 L-18 -6 M2 -6 L0 -22 M-14 10 L2 14 M2 -6 L18 -2" fill="none" ${S} stroke-width="3.6"/>`;
  return `<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${rot||0}) scale(${(flip?-1:1)*r/50} ${r/50})">${b}</g>`}
function snScene(R,items,W,H,color){const cols=8,rows=4,cw=(W-24)/cols,ch=(H-20)/rows,rr=Math.min(cw,ch)*.49;
  const g=items.map(it=>{const c=it.slot%cols,rw=Math.floor(it.slot/cols),s=.86+R()*.2;
    return snShape(it.kind,12+cw*(c+.5)+(R()-.5)*cw*.16,10+ch*(rw+.5)+(R()-.5)*ch*.1,rr*s,color,it.kind==='quyosh'||it.kind==='gul'?Math.round((R()-.5)*30):Math.round((R()-.5)*26),it.kind==='baliq'&&R()<.5)}).join('');
  return `<svg viewBox="0 0 ${W} ${H}" style="display:block;width:100%;height:auto;flex:none" role="img" aria-label="Sanash rasmi"><rect x="2" y="2" width="${W-4}" height="${H-4}" rx="22" fill="${color?'#fffaf0':'#fff'}" stroke="#1d2433" stroke-width="3"/>${g}</svg>`}
/* Rasmli sanash sahnalari: tayyor rasm + har bir narsaning aniq soni */
const SNIMG=[
 {key:'sehrli',n:'Sehrli bogʻ',kinds:[['kapalak','Kapalak',7],['qush','Qush',5],['pari','Pari',4],['qoziqorin','Qoʻziqorin',6],['kungaboqar','Kungaboqar',10],['yulduz','Yulduz',8],['xonimqongiz','Xonim qoʻngʻizi',6],['shilliqqurt','Shilliqqurt',9],['chelak','Chelak',10]]},
 {key:'ferma',n:'Ferma hovlisi',kinds:[['olma','Olma',10],['sigir','Sigir',3],['tovuq','Tovuq',6],['qoy','Qoʻy',5],['kungaboqar','Kungaboqar',7],['pichan','Pichan uyumi',4],['chelak','Chelak',3],['ordak','Oʻrdak',8]]},
 {key:'tun',n:'Tungi qishloq',kinds:[['boyqush','Boyqush',4],['raketa','Raketa',3],['kometa','Kometa',3],['kolon','Ko\u02bbrshapalak',5],['bulut','Bulut',5],['yulduz','Yulduz',8],['varrak','Varrak',3],['uy','Uy',5]]},
 {key:'dengiz',n:'Dengiz tubi',kinds:[['baliq','Baliq',5],['pufak','Pufak',9],['meduza','Meduza',4],['dengizot','Dengiz oti',3],['qisqichbaqa','Qisqichbaqa',5],['dengizyulduz','Dengiz yulduzi',5],['chiganoq','Chigʻanoq',5],['marjon','Marjon',6]]},
 {key:'oyinchoq',n:'Oʻyinchoq javoni',kinds:[['ayiq','Ayiqcha',4],['mashina','Mashina',5],['koptok','Koptok',6],['robot','Robot',4],['qogirchoq','Qoʻgʻirchoq',3],['yula','Yula',5],['ordak','Oʻrdakcha',6],['kubik','Kubikli inshoot',6]]},
 {key:'bayram',n:'Tugʻilgan kun stoli',kinds:[['shar','Shar',6],['yulduz','Yulduzcha',8],['sham','Sham',5],['keks','Keks',6],['qalpoq','Bayram qalpogʻi',4],['lolipop','Lolipop',5],['sovga','Sovgʻa',5],['krujka','Piyola',4]]}];
function genSanashRasm(o){const R=matRng(o.seed),lv=['oson','orta','qiyin'].includes(o.daraja)?o.daraja:'oson',nk={oson:4,orta:6,qiyin:9}[lv],sc=SNIMG.find(x=>x.key===o.sahna)||SNIMG[Math.floor(R()*SNIMG.length)],ks=shuf(R,sc.kinds).slice(0,nk),sub=`${sc.n} · Variant № ${o.seed}`;
  const cell=(k,ans)=>`<td style="border:2.5px solid #1d2433;border-radius:16px;padding:6px 4px 8px;text-align:center;background:#fffaf0"><img src="rasmlar/sanash/${sc.key}_i/${k[0]}.webp" width="44" height="44" alt="" style="display:block;margin:0 auto"><div style="font-size:11.5px;font-weight:800;color:#495057;margin:2px 0 4px">${k[1]}</div><div style="border:2.5px solid #1d2433;border-radius:10px;height:30px;line-height:30px;font-size:21px;font-weight:900;color:#1971c2;background:#fff">${ans?k[2]:''}</div></td>`;
  const tbl=ans=>{const rows=[];for(let i=0;i<ks.length;i+=5)rows.push(ks.slice(i,i+5));return rows.map(r=>`<table class="z-t" style="table-layout:fixed;width:${r.length*20}%;border-collapse:separate;border-spacing:8px 0;margin:4px 0 4px"><tr>${r.map(k=>cell(k,ans)).join('')}</tr></table>`).join('')};
  const img=`<img src="rasmlar/sanash/${sc.key}.webp" alt="Sanash rasmi" style="display:block;width:100%;height:auto;border:3px solid #1d2433;border-radius:22px;box-sizing:border-box">`;
  const pages=[matHead('Sanab koʻr',{oson:'Oson',orta:'Oʻrta',qiyin:'Qiyin'}[lv]+' daraja · '+sub)+`<p class="z-note">Rasmdagi har bir narsadan nechtadan borligini sanang va katakka yozing.</p>`+img+tbl(false)+matName(true)];
  if(o.kalit==='1')pages.push(matHead('Sanab koʻr — javoblar',sub)+img+tbl(true));
  return pages}
function genSanash(o){if(o.tur==='rasm')return genSanashRasm(o);const R=matRng(o.seed),lv=['oson','orta','qiyin'].includes(o.daraja)?o.daraja:'oson',nk={oson:3,orta:4,qiyin:5}[lv],mx={oson:6,orta:8,qiyin:9}[lv],color=o.rang==='rangli',pages=[],sub=`Variant № ${o.seed}`;
  const pool=shuf(R,SNKIND),sets=[];
  for(let s=0;s<2;s++){const kinds=(s?shuf(R,SNKIND):pool).slice(0,nk);let cnt=kinds.map(()=>ri(R,2,mx));while(cnt.reduce((a,b)=>a+b,0)>28){const i=cnt.indexOf(Math.max(...cnt));cnt[i]--}
    const slots=shuf(R,Array.from({length:8*4},(_,i)=>i)),items=[];let p=0;kinds.forEach((k,i)=>{for(let c=0;c<cnt[i];c++)items.push({slot:slots[p++],kind:k})});
    sets.push({items,kinds,cnt,svg:snScene(R,items,704,256,color)})}
  const tbl=(x,ans)=>`<table class="z-t" style="table-layout:fixed;width:100%;border-collapse:separate;border-spacing:8px 0;margin:2px 0 4px"><tr>${x.kinds.map((k,i)=>`<td style="border:2.5px solid #1d2433;border-radius:16px;padding:6px 6px 8px;text-align:center;background:${color?SNK[k][0]+'22':'#fff'}"><svg viewBox="-55 -55 110 110" width="40" height="40" aria-hidden="true">${snShape(k,0,0,48,color,0)}</svg><div style="font-size:12px;font-weight:800;color:#495057;margin:-2px 0 4px">${SNK[k][1]}</div><div style="border:2.5px solid #1d2433;border-radius:10px;height:32px;line-height:32px;font-size:22px;font-weight:900;color:#1971c2;background:#fff">${ans?x.cnt[i]:''}</div></td>`).join('')}</tr></table>`;
  pages.push(matHead('Sanab koʻr',{oson:'Oson',orta:'Oʻrta',qiyin:'Qiyin'}[lv]+' daraja · '+sub)+`<p class="z-note">Rasmdagi har bir narsadan nechtadan borligini sanang va katakka yozing.${color?'':' Keyin rasmni boʻyashingiz mumkin.'}</p>`+sets.map(x=>x.svg+tbl(x,false)).join('<div style="height:8px"></div>')+matName(true));
  if(o.kalit==='1')pages.push(matHead('Sanab koʻr — javoblar',sub)+sets.map((x,i)=>`<p class="z-note"><b>${i+1}-rasm</b></p>`+tbl(x,true)).join(''));
  return pages}
reg('sanash',{e:'🔢',n:'Sanab koʻr',d:'Rasmda nechta olma, baliq, yulduz yoki gul bor? Sanab, katakka yozing. Jonli rasmlar, uch daraja, javoblari bilan.',c:'#f08c00'},
  {daraja:'oson',rang:'oqqora',tur:'chizma',kalit:'1'},genSanash,
  (o,F)=>F.two(F.sel('daraja','Daraja',[['oson','Oson (3 xil shakl)'],['orta','Oʻrta (4 xil)'],['qiyin','Qiyin (5 xil)']]),F.sel('rang','Rasm',[['oqqora','Oq-qora'],['rangli','Rangli']]))+F.sel('tur','Sahna turi',[['chizma','Tasodifiy chizma (har safar yangi)'],['rasm','Jonli rasmli sahna (bogʻ, ferma, tungi qishloq)']])+F.chk('kalit','2-betda javoblar')+F.seed(),
  o=>`Sanab koʻr (${{oson:'oson',orta:'oʻrta',qiyin:'qiyin'}[o.daraja]||''})`);

/* =====================================================================
   6. NUQTALARNI BIRLASHTIR
   ===================================================================== */
const DOTP={
 yulduz:{n:'Yulduz',v:(()=>{const a=[];for(let i=0;i<10;i++){const r=i%2?19:46,t=(-90+36*i)*Math.PI/180;a.push([50+r*Math.cos(t),54+r*Math.sin(t)])}return a})()},
 uy:{n:'Uy',v:[[14,52],[50,16],[86,52],[74,52],[74,88],[26,88],[26,52]]},
 baliq:{n:'Baliq',v:[[8,52],[22,36],[42,28],[62,34],[76,48],[92,32],[88,52],[92,72],[76,56],[62,68],[42,74],[22,66]]},
 raketa:{n:'Raketa',v:[[50,6],[62,22],[64,56],[78,72],[78,90],[60,78],[56,94],[44,94],[40,78],[22,90],[22,72],[36,56],[38,22]]},
 archa:{n:'Archa',v:[[50,6],[66,30],[58,30],[76,54],[62,54],[86,78],[56,78],[56,94],[44,94],[44,78],[14,78],[38,54],[24,54],[42,30],[34,30]]},
 kema:{n:'Kema',v:[[50,6],[84,52],[56,52],[56,60],[92,60],[76,90],[24,90],[8,60],[44,60],[44,52],[16,52]]},
 olmos:{n:'Olmos',v:[[28,22],[72,22],[92,44],[50,92],[8,44]]},
 qoziqorin:{n:'Qoʻziqorin',v:[[8,50],[18,28],[36,12],[64,12],[82,28],[92,50],[62,50],[66,90],[34,90],[38,50]]},
 quyosh:{n:'Quyosh',v:(()=>{const a=[];for(let i=0;i<16;i++){const r=i%2?29:40,t=(-90+22.5*i)*Math.PI/180;a.push([50+r*Math.cos(t),50+r*Math.sin(t)])}return a})()},
 gul:{n:'Gul',v:(()=>{const a=[];for(let i=0;i<16;i++){const r=i%2?19:40,t=(-90+22.5*i)*Math.PI/180;a.push([50+r*Math.cos(t),50+r*Math.sin(t)])}return a})()},
 mashina:{n:'Mashina',v:[[6,62],[6,48],[22,44],[34,26],[64,26],[76,44],[94,48],[94,62],[82,62],[78,74],[64,74],[60,62],[40,62],[36,74],[22,74],[18,62]]},
 yurak:{n:'Yurak',heart:true,v:[]}
};
function dotPts(P,N){if(P.heart){const a=[];for(let i=0;i<N;i++){const t=i/N*2*Math.PI;a.push([50+2.75*16*Math.pow(Math.sin(t),3),46-2.75*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*1.0+8])}return a}
  const v=P.v,M=v.length,len=v.map((p,i)=>Math.hypot(v[(i+1)%M][0]-p[0],v[(i+1)%M][1]-p[1])),tot=len.reduce((a,b)=>a+b,0),extra=N-M,share=len.map(l=>extra*l/tot),add=share.map(Math.floor);
  let rest=extra-add.reduce((a,b)=>a+b,0);share.map((s,i)=>[s-Math.floor(s),i]).sort((a,b)=>b[0]-a[0]).slice(0,rest).forEach(([,i])=>add[i]++);
  const out=[];v.forEach((p,i)=>{const q=v[(i+1)%M];out.push(p);for(let k=1;k<=add[i];k++){const t=k/(add[i]+1);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}});return out}
function genNuqta(o){const P=DOTP[o.rasm]||DOTP.yulduz,N=Math.max(P.heart?8:P.v.length,num(o.soni,20,8,60)),pts=dotPts(P,N),K=7,cx=50*K,cy=50*K;
  const cen=pts.reduce((a,p)=>[a[0]+p[0]/pts.length,a[1]+p[1]/pts.length],[0,0]);
  const svg=ans=>{let s=`<svg class="z-svg" viewBox="0 0 700 700" aria-hidden="true">`;
    if(ans)s+=`<polygon points="${pts.map(p=>(p[0]*K).toFixed(1)+','+(p[1]*K).toFixed(1)).join(' ')}" fill="#fff3bf" stroke="#1d2433" stroke-width="4" stroke-linejoin="round"/>`;
    pts.forEach((p,i)=>{const x=p[0]*K,y=p[1]*K,dx=p[0]-cen[0],dy=p[1]-cen[1],d=Math.hypot(dx,dy)||1,lx=x+dx/d*22,ly=y+dy/d*22;
      s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5" fill="#1d2433"/><text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="19" font-weight="900" font-family="Nunito,Arial,sans-serif" fill="#111">${i+1}</text>`});
    return s+'</svg>'};
  const sub=`${P.n} · ${N} ta nuqta`,pages=[matHead('Nuqtalarni birlashtir',sub)+`<p class="z-note">Nuqtalarni 1 dan boshlab tartib bilan chiziq bilan birlashtiring. Oxirgi nuqtani 1-nuqta bilan ulang, soʻng rasmni boʻyang.</p>${svg(false)}`+matName(true)];
  if(o.kalit==='1')pages.push(matHead('Nuqtalarni birlashtir — javob',sub)+svg(true));
  return pages}
reg('nuqta',{e:'✏️',n:'Nuqtalarni birlashtir',d:'Nuqtalarni 1 dan boshlab birlashtirib, yashirin rasmni toping. 12 ta rasm, 10 dan 60 gacha nuqta.',c:'#1098ad'},
  {rasm:'yulduz',soni:'20',kalit:'1'},genNuqta,
  (o,F)=>F.two(F.sel('rasm','Rasm',Object.entries(DOTP).map(([k,v])=>[k,v.n])),F.num('soni','Nuqtalar soni (8–60)',8,60))+F.chk('kalit','2-betda javob')+F.note('Kichik sinflar uchun 10–20 ta, 3–4-sinflar uchun 30–60 ta nuqta qulay. Nuqta soni rasm burchaklaridan kam boʻlsa, avtomatik oshiriladi.'),
  o=>`Nuqtalarni birlashtir: ${(DOTP[o.rasm]||{}).n||''}`);

/* =====================================================================
   7. SOAT VA VAQT
   ===================================================================== */
function clockSvg(h,m,hands){const c=150,r=128;let s=`<svg viewBox="0 0 300 300" width="100%" style="max-width:228px;height:auto" aria-hidden="true"><circle cx="${c}" cy="${c}" r="${r+10}" fill="#fff" stroke="#1d2433" stroke-width="5"/>`;
  for(let i=0;i<60;i++){const a=i*6*Math.PI/180,big=i%5===0,r1=r-(big?12:6),r2=r;s+=`<line x1="${c+r1*Math.sin(a)}" y1="${c-r1*Math.cos(a)}" x2="${c+r2*Math.sin(a)}" y2="${c-r2*Math.cos(a)}" stroke="#1d2433" stroke-width="${big?3:1.2}"/>`}
  for(let i=1;i<=12;i++){const a=i*30*Math.PI/180;s+=`<text x="${c+(r-30)*Math.sin(a)}" y="${c-(r-30)*Math.cos(a)+1}" text-anchor="middle" dominant-baseline="central" font-size="26" font-weight="900" font-family="Nunito,Arial,sans-serif" fill="#111">${i}</text>`}
  if(hands){const ha=((h%12)+m/60)*30*Math.PI/180,ma=m*6*Math.PI/180;
    s+=`<line x1="${c}" y1="${c}" x2="${c+62*Math.sin(ha)}" y2="${c-62*Math.cos(ha)}" stroke="#e03131" stroke-width="9" stroke-linecap="round"/><line x1="${c}" y1="${c}" x2="${c+92*Math.sin(ma)}" y2="${c-92*Math.cos(ma)}" stroke="#1971c2" stroke-width="5.5" stroke-linecap="round"/>`}
  return s+`<circle cx="${c}" cy="${c}" r="7" fill="#1d2433"/></svg>`}
function genSoat(o){const R=matRng(o.seed),lv=o.daraja,n=num(o.soni,6,2,6),mode=o.tur==='oqi'?'oqi':'chiz',times=[];
  const mins={soat:[0],yarim:[30],chorak:[15,45],besh:[0,5,10,15,20,25,30,35,40,45,50,55],aralash:[0,15,30,45,5,10,20,25,35,40,50,55,0,30,15,45]}[lv]||[0];
  while(times.length<n){const t=[ri(R,1,12),pick(R,mins)];if(!times.some(x=>x[0]===t[0]&&x[1]===t[1]))times.push(t)}
  const fmt=t=>`${t[0]}:${String(t[1]).padStart(2,'0')}`,pad=['0','',''];
  const cell=(t,i,ans)=>`<div style="text-align:center;position:relative"><b style="position:absolute;left:0;top:4px;width:30px;height:30px;line-height:30px;border-radius:50%;background:#1d2433;color:#fff;font-size:16px">${i+1}</b>${clockSvg(t[0],t[1],mode==='oqi'||ans)}<div style="font-size:24px;font-weight:900;height:30px;line-height:30px">${mode==='chiz'?(`Vaqt: ${fmt(t)}`):(ans?`<span style="color:#1971c2">${fmt(t)}</span>`:'___ : ___')}</div></div>`;
  const sub=`${{soat:'Butun soat',yarim:'Yarim soat',chorak:'Chorak soat',besh:'5 daqiqa aniqligida',aralash:'Aralash'}[lv]||''} · Variant № ${o.seed}`;
  const pages=[matHead(mode==='chiz'?'Soat: strelkalarni chiz':'Soat: vaqtni yoz',sub)+`<p class="z-note">${mode==='chiz'?'Yozilgan vaqtga qarab soat va daqiqa strelkalarini chizing (qisqa — soat, uzun — daqiqa).':'Soat nechchi ekanini koʻrib, vaqtni yozing (qisqa strelka — soat, uzun — daqiqa).'}</p><div class="z-grid2" style="justify-items:center;row-gap:0">${times.map((t,i)=>cell(t,i,false)).join('')}</div>`+matName(true)];
  if(o.kalit==='1')pages.push(matHead('Soat — javoblar',sub)+`<p class="z-note"><span style="color:#e03131">■</span> Qizil qisqa strelka — soat, <span style="color:#1971c2">■</span> koʻk uzun strelka — daqiqa.</p><div class="z-grid2" style="justify-items:center;row-gap:10px">${times.map((t,i)=>cell(t,i,true)).join('')}</div>`);
  return pages}
reg('soat',{e:'🕒',n:'Soat va vaqt',d:'Soat yuzalari: vaqtga qarab strelka chizish yoki strelkaga qarab vaqtni yozish. Butun soatdan 5 daqiqagacha.',c:'#0c8599'},
  {tur:'chiz',daraja:'aralash',soni:'6',kalit:'1'},genSoat,
  (o,F)=>F.two(F.sel('tur','Topshiriq',[['chiz','Vaqt berilgan — strelka chizing'],['oqi','Strelka berilgan — vaqtni yozing']]),F.sel('daraja','Daraja',[['soat','Butun soat (1-sinf)'],['yarim','Yarim soat'],['chorak','Chorak soat'],['besh','5 daqiqa aniqligida'],['aralash','Aralash']]))+F.num('soni','Soatlar soni',2,6)+F.chk('kalit','2-betda javoblar')+F.seed(),
  o=>`Soat: ${o.tur==='oqi'?'vaqtni yozing':'strelkalarni chizing'}`);

/* =====================================================================
   8. RANG-MISOL (KONTUR): katta boʻlaklarga boʻlingan silliq rasm
   ===================================================================== */
const RKP={K:['Qora','#495057'],R:['Qizil','#e03131'],O:['Toʻq sariq','#fd7e14'],Y:['Sariq','#fcc419'],G:['Yashil','#51cf66'],E:['Toʻq yashil','#2b8a3e'],B:['Koʻk','#339af0'],S:['Havorang','#a5d8ff'],V:['Binafsha','#ae3ec9'],P:['Pushti','#f783ac'],N:['Jigarrang','#a0693a'],W:['Oq','#ffffff']};
const rg=(c,tag,a,tx,ty,w,d)=>({c,tag,a,tx,ty,w,decor:!!d});
const RKPIC={
 baliq:{n:'Baliq',defs:'<clipPath id="rkb"><path d="M70 300Q230 130 430 300Q230 470 70 300Z"/></clipPath>',
  top:'<path d="M70 300Q230 130 430 300Q230 470 70 300Z" fill="none" stroke="#1d2433" stroke-width="4" stroke-linejoin="round"/><circle cx="125" cy="268" r="22" fill="#fff" stroke="#1d2433" stroke-width="4"/><circle cx="130" cy="268" r="9" fill="#1d2433"/>',
  r:[rg('Y','path','d="M0 545Q150 505 300 545T600 545V600H0Z"',300,580,260),
     rg('O','path','d="M425 300L560 205Q535 300 560 395Z"',500,300,70),
     rg('R','path','d="M205 232C235 132 300 128 340 244Z"',274,196,86),
     rg('R','path','d="M205 372C235 470 300 474 340 360Z"',274,426,86),
     rg('B','rect','x="40" y="100" width="175" height="400" clip-path="url(#rkb)"',152,328,72),
     rg('Y','rect','x="215" y="100" width="110" height="400" clip-path="url(#rkb)"',270,300,100),
     rg('B','rect','x="325" y="100" width="130" height="400" clip-path="url(#rkb)"',378,300,90),
     rg('S','circle','cx="70" cy="150" r="36"',70,150,56),
     rg('S','circle','cx="155" cy="74" r="42"',155,74,64),
     rg('S','circle','cx="490" cy="120" r="36"',490,120,56)]},
 gul:{n:'Gul',defs:'',top:'',
  r:[rg('N','path','d="M0 600V525Q150 470 300 515T600 505V600Z"',300,572,280),
     rg('G','rect','x="288" y="330" width="24" height="200"',0,0,0,1),
     rg('E','ellipse','cx="212" cy="450" rx="72" ry="30" transform="rotate(-22 212 450)"',212,450,110),
     rg('E','ellipse','cx="388" cy="450" rx="72" ry="30" transform="rotate(22 388 450)"',388,450,110),
     ...[0,1,2,3,4,5].map(k=>{const t=(-90+60*k)*Math.PI/180,x=Math.round(300+108*Math.cos(t)),y=Math.round(250+108*Math.sin(t));return rg(k%2?'P':'R','ellipse',`cx="${x}" cy="${y}" rx="64" ry="40" transform="rotate(${-90+60*k} ${x} ${y})"`,x,y,92)}),
     rg('Y','circle','cx="300" cy="250" r="48"',300,250,80),
     rg('Y','circle','cx="525" cy="82" r="50"',525,82,80),
     rg('S','ellipse','cx="92" cy="88" rx="72" ry="36"',92,88,112)]},
 uy:{n:'Uy',defs:'',top:'',
  r:[rg('N','rect','x="522" y="480" width="26" height="80"',0,0,0,1),
     rg('E','circle','cx="535" cy="430" r="62"',535,426,100),
     rg('Y','circle','cx="520" cy="80" r="48"',520,80,76),
     rg('S','ellipse','cx="100" cy="95" rx="75" ry="38"',100,95,120),
     rg('K','rect','x="385" y="170" width="46" height="110"',0,0,0,1),
     rg('Y','rect','x="150" y="300" width="300" height="235"',300,328,200),
     rg('R','path','d="M120 305L300 150L480 305Z"',300,268,160),
     rg('N','rect','x="255" y="400" width="90" height="135"',300,470,76),
     rg('S','rect','x="168" y="345" width="80" height="70"',208,380,72),
     rg('S','rect','x="352" y="345" width="80" height="70"',392,380,72),
     rg('G','path','d="M0 600V548Q150 518 300 548T600 542V600Z"',300,580,300)]},
 kapalak:{n:'Kapalak',defs:'',top:'<path d="M292 180Q262 112 238 96M308 180Q338 112 362 96" fill="none" stroke="#1d2433" stroke-width="4" stroke-linecap="round"/>',
  r:[rg('G','path','d="M0 600V540Q150 508 300 545T600 535V600Z"',300,578,290),
     rg('V','ellipse','cx="225" cy="388" rx="88" ry="62" transform="rotate(22 225 388)"',222,390,120),
     rg('V','ellipse','cx="375" cy="388" rx="88" ry="62" transform="rotate(-22 375 388)"',378,390,120),
     rg('O','ellipse','cx="200" cy="228" rx="115" ry="82" transform="rotate(-25 200 228)"',190,226,150),
     rg('O','ellipse','cx="400" cy="228" rx="115" ry="82" transform="rotate(25 400 228)"',410,226,150),
     rg('K','ellipse','cx="300" cy="300" rx="20" ry="125"',0,0,0,1),
     rg('Y','circle','cx="525" cy="80" r="50"',525,80,80),
     rg('S','ellipse','cx="92" cy="80" rx="72" ry="34"',92,80,112)]},
 mashina:{n:'Mashina',defs:'',top:'',
  r:[rg('K','rect','x="0" y="480" width="600" height="120"',300,568,300),
     rg('Y','circle','cx="520" cy="85" r="50"',520,85,80),
     rg('S','ellipse','cx="95" cy="90" rx="75" ry="36"',95,90,115),
     rg('B','path','d="M175 345L232 245H372L430 345Z"',0,0,0,1),
     rg('S','rect','x="214" y="268" width="72" height="62" rx="6"',250,299,58),
     rg('S','rect','x="314" y="268" width="72" height="62" rx="6"',350,299,58),
     rg('R','rect','x="100" y="340" width="400" height="104" rx="26"',300,392,230),
     rg('O','circle','cx="205" cy="448" r="48"',205,448,66),
     rg('O','circle','cx="395" cy="448" r="48"',395,448,66)]},
 kema:{n:'Kema',defs:'',top:'<path d="M300 120V170" stroke="#1d2433" stroke-width="4"/>',
  r:[rg('Y','circle','cx="510" cy="90" r="52"',510,90,84),
     rg('S','ellipse','cx="95" cy="95" rx="75" ry="36"',95,95,115),
     rg('R','rect','x="252" y="170" width="96" height="86"',300,213,80),
     rg('Y','rect','x="215" y="255" width="170" height="85"',300,298,130),
     rg('B','path','d="M0 600V440Q75 410 150 440T300 440T450 440T600 440V600Z"',300,540,320),
     rg('N','path','d="M95 340H505L435 470H165Z"',300,405,250)]},
 raketa:{n:'Raketa',defs:'',top:'',
  r:[rg('V','circle','cx="505" cy="125" r="58"',505,125,90),
     rg('Y','circle','cx="90" cy="110" r="42"',90,110,64),
     rg('Y','circle','cx="140" cy="290" r="37"',140,290,58),
     rg('R','path','d="M222 315L84 505L222 450Z"',175,445,80),
     rg('R','path','d="M378 315L516 505L378 450Z"',425,445,80),
     rg('O','path','d="M248 440Q300 580 352 440Z"',300,485,70),
     rg('S','path','d="M300 85Q385 170 385 345V440H215V345Q215 170 300 85Z"',300,370,130),
     rg('R','path','d="M300 85Q342 125 364 185H236Q258 125 300 85Z"',300,165,80),
     rg('B','circle','cx="300" cy="258" r="40"',300,258,64)]},
 archa:{n:'Archa',defs:'',top:'',
  r:[rg('S','rect','x="0" y="548" width="600" height="52"',300,574,300),
     rg('N','rect','x="255" y="480" width="90" height="80"',300,525,70),
     rg('E','path','d="M95 500L300 300L505 500Z"',300,452,200),
     rg('G','path','d="M130 385L300 190L470 385Z"',300,342,150),
     rg('E','path','d="M175 270L300 100L425 270Z"',300,228,106),
     rg('Y','circle','cx="300" cy="72" r="40"',300,72,62),
     rg('R','circle','cx="200" cy="466" r="39"',200,466,62),
     rg('B','circle','cx="400" cy="466" r="39"',400,466,62),
     rg('R','circle','cx="300" cy="368" r="39"',300,368,62),
     rg('O','circle','cx="300" cy="252" r="38"',300,252,60)]},
 daraxt:{n:'Olma daraxti',defs:'',top:'',
  r:[rg('G','path','d="M0 600V520Q150 480 300 515T600 505V600Z"',300,568,290),
     rg('Y','circle','cx="520" cy="85" r="50"',520,85,80),
     rg('S','ellipse','cx="90" cy="90" rx="72" ry="34"',90,90,110),
     rg('N','rect','x="250" y="330" width="100" height="195"',300,440,84),
     rg('E','circle','cx="200" cy="260" r="98"',150,285,100),
     rg('E','circle','cx="400" cy="260" r="98"',450,285,100),
     rg('G','circle','cx="300" cy="185" r="105"',300,150,120),
     rg('R','circle','cx="222" cy="335" r="39"',222,335,62),
     rg('R','circle','cx="378" cy="335" r="39"',378,335,62),
     rg('R','circle','cx="300" cy="255" r="39"',300,255,62)]},
 qoziqorin:{n:'Qoʻziqorin',defs:'',top:'',
  r:[rg('G','path','d="M0 600V515Q150 480 300 510T600 505V600Z"',300,568,290),
     rg('Y','circle','cx="520" cy="85" r="50"',520,85,80),
     rg('S','ellipse','cx="90" cy="90" rx="72" ry="34"',90,90,110),
     rg('N','path','d="M235 330H365L382 520H218Z"',300,430,110),
     rg('R','path','d="M105 335Q115 105 300 100Q485 105 495 335Z"',300,300,230),
     rg('W','circle','cx="195" cy="225" r="38"',195,225,58),
     rg('W','circle','cx="405" cy="225" r="38"',405,225,58),
     rg('Y','circle','cx="300" cy="165" r="39"',300,165,62)]},
 kamalak:{n:'Kamalak',defs:'',top:'',
  r:[rg('G','rect','x="0" y="500" width="600" height="100"',300,560,300),
     rg('Y','circle','cx="520" cy="85" r="48"',520,85,76),
     ...[['R',270],['O',226],['Y',182],['G',138],['B',94]].map(([c,R],i)=>{const r=R-44;return rg(c,'path',`d="M${300-R} 460A${R} ${R} 0 0 1 ${300+R} 460H${300+r}A${r} ${r} 0 0 0 ${300-r} 460Z"`,300,460-(R+r)/2,96)}),
     rg('S','ellipse','cx="85" cy="465" rx="85" ry="45"',85,465,120),
     rg('S','ellipse','cx="515" cy="465" rx="85" ry="45"',515,465,120)]},
 qorodam:{n:'Qor odam',defs:'',top:'<circle cx="270" cy="170" r="6" fill="#1d2433"/><circle cx="330" cy="170" r="6" fill="#1d2433"/><path d="M300 185L335 198L300 205Z" fill="#fd7e14" stroke="#1d2433" stroke-width="3" stroke-linejoin="round"/><circle cx="300" cy="320" r="7" fill="#1d2433"/><circle cx="300" cy="360" r="7" fill="#1d2433"/><circle cx="300" cy="400" r="7" fill="#1d2433"/>',
  r:[rg('S','rect','x="0" y="520" width="600" height="80"',300,562,300),
     rg('W','circle','cx="300" cy="425" r="120"',300,470,130),
     rg('W','circle','cx="300" cy="295" r="92"',210,300,60),
     rg('W','circle','cx="300" cy="180" r="68"',300,128,60),
     rg('R','path','d="M232 232Q300 268 368 232V272Q300 308 232 272Z"',300,262,70),
     rg('K','rect','x="248" y="62" width="104" height="58" rx="6"',300,92,84),
     rg('B','circle','cx="105" cy="100" r="42"',105,100,66),
     rg('B','circle','cx="500" cy="150" r="42"',500,150,66)]}
};
// Har bir boʻlakning haqiqatda koʻrinadigan qismini oʻlchaymiz (ustidagi boʻlaklar, chiziqlar va bezaklar chiqarib tashlanadi),
// keyin misolni chiziqlarga tegmaydigan eng yaqin joyga qoʻyamiz. Natija rasm boʻyicha keshlanadi.
const RKMASK={},RKST=5,RKN=120;
function rkMask(P){const key=P.n;if(RKMASK[key])return RKMASK[key];if(typeof document==='undefined'||!document.body)return null;
  const host=document.createElement('div');host.style.cssText='position:absolute;left:-3000px;top:0;width:600px;height:600px;visibility:hidden;pointer-events:none';
  host.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><defs>${P.defs||''}</defs>${P.r.map(r=>`<${r.tag} ${r.a} fill="#fff" stroke="#000" stroke-width="4"/>`).join('')}<g>${P.top||''}</g></svg>`;
  document.body.appendChild(host);const svg=host.firstChild,els=[...svg.children].filter(e=>e.tagName!=='defs'&&e.tagName!=='g'),deco=[...svg.querySelector('g').querySelectorAll('*')].filter(e=>e.isPointInFill),pt=svg.createSVGPoint();
  const clipOf=e=>{const m=(e.getAttribute('clip-path')||'').match(/#([^)]+)\)/);return m?[...svg.querySelectorAll('clipPath')].find(c=>c.id===m[1]).firstElementChild:null},clips=els.map(clipOf);
  const inClip=i=>!clips[i]||clips[i].isPointInFill(pt),fat=(e,w)=>{const o=e.getAttribute('stroke-width');e.setAttribute('stroke-width',w);const k=e.isPointInStroke(pt);e.setAttribute('stroke-width',o);return k};
  const own=new Int8Array(RKN*RKN).fill(-1);
  for(let gy=0;gy<RKN;gy++)for(let gx=0;gx<RKN;gx++){pt.x=gx*RKST+RKST/2;pt.y=gy*RKST+RKST/2;if(pt.x<14||pt.y<14||pt.x>586||pt.y>586)continue;
    let top=-1;els.forEach((e,i)=>{if(e.isPointInFill(pt)&&inClip(i))top=i});if(top<0)continue;let bad=false;
    for(let j=top;j<els.length&&!bad;j++)if(fat(els[j],15)&&inClip(j))bad=true;
    for(const d of deco){if(bad)break;if(d.isPointInFill(pt)&&d.getAttribute('fill')!=='none')bad=true;else if(d.getAttribute('stroke')&&fat(d,(+d.getAttribute('stroke-width')||3)+8))bad=true}
    if(!bad)own[gy*RKN+gx]=top}
  host.remove();return RKMASK[key]=own}
function rkPlace(own,ri,tw,th,hx,hy){const W=Math.ceil(tw/RKST),H=Math.ceil(th/RKST);let best=null;
  // prefiks-summa bilan toʻrtburchak toʻliq shu boʻlakniki ekanini tez tekshiramiz
  const sat=new Int32Array((RKN+1)*(RKN+1));
  for(let y=0;y<RKN;y++)for(let x=0;x<RKN;x++)sat[(y+1)*(RKN+1)+x+1]=(own[y*RKN+x]===ri?1:0)+sat[y*(RKN+1)+x+1]+sat[(y+1)*(RKN+1)+x]-sat[y*(RKN+1)+x];
  for(let y=0;y+H<=RKN;y++)for(let x=0;x+W<=RKN;x++){const v=sat[(y+H)*(RKN+1)+x+W]-sat[y*(RKN+1)+x+W]-sat[(y+H)*(RKN+1)+x]+sat[y*(RKN+1)+x];if(v!==W*H)continue;
    const cx=(x+W/2)*RKST,cy=(y+H/2)*RKST,d=(cx-hx)**2+(cy-hy)**2;if(!best||d<best[2])best=[cx,cy,d]}
  return best}
const RKPOS={};
function rkLabel(P,i,r,t){const own=rkMask(P),mx=clamp(r.w/(t.length*.58),13,28);if(!own)return[r.tx,r.ty,mx];const k=P.n+'|'+i+'|'+t.length+'|'+Math.round(mx);if(RKPOS[k])return RKPOS[k];
  const cx=rkLabel.cx||(rkLabel.cx=document.createElement('canvas').getContext('2d'));
  for(let fs=Math.round(Math.max(mx,15));fs>=11;fs--){cx.font=`800 ${fs}px Nunito,Arial,sans-serif`;const tw=Math.max(cx.measureText(t).width*1.06,fs*.6*t.length*.8)+6,th=fs*.95+4,b=rkPlace(own,i,tw,th,r.tx,r.ty);if(b)return RKPOS[k]=[Math.round(b[0]),Math.round(b[1]),fs]}
  return RKPOS[k]=[r.tx,r.ty,mx]}
function rkSvg(P,val,R,lv,ans){let s=`<svg class="z-svg" viewBox="0 0 600 600" aria-hidden="true"><rect x="2" y="2" width="596" height="596" rx="18" fill="#fff" stroke="#1d2433" stroke-width="3"/>${P.defs?`<defs>${P.defs}</defs>`:''}`;
  P.r.forEach((r,i)=>{const fill=ans?(RKP[r.c]||RKP.W)[1]:'#fff';s+=`<${r.tag} ${r.a} fill="${fill}" stroke="#1d2433" stroke-width="4" stroke-linejoin="round"/>`;
    if(!ans&&!r.decor){const t=matRangQ(val[r.c],lv,R),[lx,ly,fs]=rkLabel(P,i,r,t);s+=`<text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="central" font-size="${fs.toFixed(1)}" font-weight="800" font-family="Nunito,Arial,sans-serif" fill="#111">${E(t)}</text>`}});
  return s+(P.top||'')+'</svg>'}
function genRangKontur(o){const P=RKPIC[o.rasm]||RKPIC.baliq,lv=MLEV[o.daraja]?o.daraja:'q10',R=matRng(o.seed),cnt={};
  P.r.forEach(r=>{if(!r.decor)cnt[r.c]=(cnt[r.c]||0)+1});const codes=Object.keys(cnt),val=matRangVals(codes,lv,R,cnt);
  const leg=`<div class="rl">${codes.map(c=>`<div><i style="background:${RKP[c][1]}"></i><b>${val[c]}</b><span>${RKP[c][0]}</span></div>`).join('')}</div>`,sub=`${MLEV[lv]} · Variant № ${o.seed}`;
  const pages=[matHead('Rang-misol: '+P.n,sub)+`<p class="rp">Har bir boʻlakdagi misolni yeching va javobiga mos rang bilan boʻyang. Misol yozilmagan boʻlaklarni oʻzingiz xohlagan rangda boʻyang.</p>${leg}${rkSvg(P,val,R,lv,false)}`+matName(true)];
  if(o.kalit==='1')pages.push(matHead('Rang-misol: '+P.n+' — javob',sub)+leg+rkSvg(P,val,R,lv,true));
  return pages}
reg('rangkontur',{e:'🖍️',n:'Rang-misol (konturli rasm)',d:'Chiroyli konturli rasm: har bir boʻlakda misol, javobiga qarab boʻyaladi. 12 ta rasm, 5 ta daraja.',c:'#f76707'},
  {rasm:'baliq',daraja:'q10',kalit:'1'},genRangKontur,
  (o,F)=>F.two(F.sel('rasm','Rasm',Object.entries(RKPIC).map(([k,v])=>[k,v.n])),F.sel('daraja','Misollar',Object.entries(MLEV)))+F.chk('kalit','2-betda rangli javob')+F.seed()+F.note('Rang nomi va javobi jadvalda yozilgan, shuning uchun oq-qora printerda ham ishlaydi.'),
  o=>`Rang-misol: ${(RKPIC[o.rasm]||{}).n||''} — ${MLEV[o.daraja]||''}`);

})();
