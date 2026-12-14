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
const MAT2=window.MAT2={forms:{},titles:{},
 pk(b){const w=b.closest('.pickf'),i=w.querySelector('input[type=hidden]');w.querySelectorAll('.pc').forEach(x=>x.classList.toggle('on',x===b));i.value=b.dataset.v;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));if(i.dataset.k==='sahna'){const m=document.querySelector('#matForm .mseed');if(m)m.style.display=i.value?'none':''}},
 pi(im){const w=im.closest('.pickf'),c=w.querySelector('.pc.on'),g=w.querySelector('.pcs');if(c&&g)g.scrollTop=Math.max(0,c.offsetTop-8);im.remove()}};
function mkF(o){return{
 sel:(k,lab,opts)=>`<label class="f"><span>${lab}</span><select data-k="${k}">${opts.map(([v,t])=>`<option value="${v}"${String(o[k])===String(v)?' selected':''}>${t}</option>`).join('')}</select></label>`,
 pick:(k,lab,opts)=>{const cur=opts.some(x=>String(x[0])===String(o[k]))?String(o[k]):String(opts[0]?opts[0][0]:'');return `<div class="f pickf"><span>${lab}</span><input type="hidden" data-k="${k}" value="${E(cur)}"><div class="pcs">${opts.map(([v,t,th])=>`<button type="button" class="pc${String(v)===cur?' on':''}" data-v="${E(v)}" onclick="MAT2.pk(this)" title="${E(t)}"><i>${th?(th[0]==='<'?th:`<img src="${th}" alt="" loading="lazy" decoding="async">`):''}</i><b>${t}</b></button>`).join('')}</div><img alt="" width="1" height="1" style="display:none" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" onload="MAT2.pi(this)"></div>`},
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
function genFarq(o){const R=matRng(o.seed),max=window.SAHNA?15:10,k=num(o.soni,7,3,max),color=true,mem=o.rejim==='xotira',t=num(o.vaqt,20,10,60);
  if(window.SAHNA){
    const keys=SAHNA.KEYS,pool=SAHNA.imgKeys,key=keys.includes(o.sahna)?o.sahna:pool[Math.floor(R()*pool.length)],sc=SAHNA.build(R,key,color,k),n=sc.rings.length,
      vb='0 0 704 420',wd=sc.img?(mem?80:88):(mem?89:0),sub=`${SAHNA.names[sc.key]} · ${n} ta farq`+(keys.includes(o.sahna)?'':` · Variant № ${o.seed}`);
    const cut=`<div style="display:flex;align-items:center;gap:8px;margin:10px 0 8px;color:#868e96;font-size:13px;font-weight:700"><span style="font-size:18px">✂</span><span style="flex:1;border-top:2px dashed #adb5bd"></span><span>shu yerdan qirqing yoki buklang</span><span style="flex:1;border-top:2px dashed #adb5bd"></span></div>`;
    const pages=[mem
      ?matHead('Xotira: nima oʻzgardi?',sub)+`<p class="z-note" style="margin:4px 0 6px"><b>1. Eslab qoling.</b> Rasmga ${t} soniya diqqat bilan qarang va nimalar qayerda turganini eslab qoling. Soʻng bu qismni berkiting.</p>${SAHNA.draw(sc,{vb,w:wd})}`+cut+`<p class="z-note" style="margin:4px 0 6px"><b>2. Nima oʻzgardi?</b> Rasm biroz oʻzgardi. ${n} ta oʻzgarishni toping va aylana ichiga oling.</p>${SAHNA.draw(sc,{vb,second:1,w:wd})}`+matName(true)
      :matHead('Ikki rasm orasidagi farqni top',sub)+`<p class="z-note">Pastdagi rasm yuqoridagisidan ${n} ta joyi bilan farq qiladi. Farqlarni topib, aylana ichiga oling.</p>${SAHNA.draw(sc,{vb})}${SAHNA.draw(sc,{vb,second:1})}`+matName(true)];
    if(o.kalit==='1')pages.push(matHead('Farqni top — javob',sub)+`<p class="z-note">Qizil aylana — farq joyi (${n} ta).</p>${SAHNA.draw(sc,{})}${SAHNA.draw(sc,{second:1,rings:sc.rings})}`);
    return pages}
  return [matHead('Ikki rasm orasidagi farqni top','')+`<p class="z-note">Rasmlar yuklanmadi. Sahifani yangilab, qayta urinib koʻring.</p>`+matName(true)]}
reg('farq',{e:'🔍',n:'Farqni top',d:'Ikki rasm orasidagi farqlarni toping: tayyor rangli rasmlar (piknik, dengiz boʻyi, ferma, sinfxona, ertaklar va boshqalar). «Xotira» rejimida rasmni eslab qolib, nima oʻzgarganini topadilar.',c:'#e03131'},
  {soni:'15',rang:'rangli',sahna:'',rejim:'oddiy',vaqt:'20',kalit:'1'},genFarq,
  (o,F)=>F.sel('rejim','Rejim',[['oddiy','Oddiy: ikki rasm yonma-yon'],['xotira','Xotira: yuqorisini eslab qoling, pastkisida topiladi']])+'<div class="pcfull">'+F.pick('sahna','Rasm mavzusi',[['','🎲 Tasodifiy','<span class="pcx">🎲</span>'],...(window.SAHNA?SAHNA.KEYS.map(k=>[k,SAHNA.names[k],SAHNA.isImg(k)?'rasmlar/farq/'+k.slice(2)+'_t.webp':'']):[])])+'</div>'
   +(o.rejim==='xotira'?F.num('vaqt','Xotira rejimida: qarash vaqti (soniya)',10,60)+F.note('Xotira rejimida varaq oʻrtasidan qirqiladi yoki buklanadi.'):'')+F.chk('kalit','2-betda javob')+(o.sahna?'':F.seed()),
  o=>o.rejim==='xotira'?'Xotira: nima oʻzgardi?':'Farqni top');
MATGEN.xotira=o=>genFarq(Object.assign({},o,{rejim:'xotira',soni:o.soni||5}));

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
function genSanash(o){return genSanashRasm(o)}
reg('sanash',{e:'🔢',n:'Sanab koʻr',d:'Rasmda nechta olma, baliq, yulduz yoki gul bor? Sanab, katakka yozing. Jonli rasmlar, uch daraja, javoblari bilan.',c:'#f08c00'},
  {daraja:'oson',tur:'rasm',kalit:'1'},genSanash,
  (o,F)=>F.sel('daraja','Daraja',[['oson','Oson'],['orta','Oʻrta'],['qiyin','Qiyin']])+F.chk('kalit','2-betda javoblar')+F.seed(),
  o=>`Sanab koʻr (${{oson:'oson',orta:'oʻrta',qiyin:'qiyin'}[o.daraja]||''})`);

/* =====================================================================
   6. NUQTALARNI BIRLASHTIR
   ===================================================================== */
// Siluetlar — Bekhruzbey Mashrapov rasmlaridan olingan tashqi chiziq (0–100 maydonda, soat yoʻnalishi boʻyicha)
const DOTP={
 yulduz:{n:'Yulduz',v:[[47.7,9.8],[53.7,11.5],[63.3,34.5],[94.0,39.2],[72.6,60.0],[75.1,90.2],[51.0,78.9],[20.5,89.1],[24.6,60.0],[6.0,39.7],[35.1,34.5]]},
 uy:{n:'Uy',v:[[48.0,8.8],[60.8,17.6],[69.3,10.5],[82.9,12.8],[82.9,38.6],[94.0,52.0],[82.6,54.8],[80.1,91.2],[17.4,89.2],[17.1,54.8],[6.0,49.7]]},
 baliq:{n:'Baliq',v:[[62.8,15.2],[68.8,18.3],[63.9,33.1],[70.1,39.6],[94.0,29.8],[89.6,54.9],[94.0,73.9],[68.8,63.2],[59.0,71.3],[60.5,83.0],[48.6,84.8],[15.9,67.1],[6.0,50.5],[21.8,30.8]]},
 raketa:{n:'Raketa',v:[[86.8,6.0],[86.6,31.4],[69.6,58.6],[65.3,81.0],[55.5,88.6],[52.6,71.3],[47.4,71.1],[40.1,86.4],[20.7,94.0],[18.6,75.9],[25.6,59.7],[13.2,60.8],[20.4,46.8],[39.3,38.7],[62.0,12.5]]},
 archa:{n:'Archa',v:[[48.9,6.0],[73.0,31.0],[69.7,40.4],[82.8,55.1],[77.5,63.7],[89.4,77.3],[58.9,81.2],[57.5,94.0],[41.9,93.7],[41.1,81.2],[10.6,79.3],[22.2,63.7],[17.2,54.6],[29.5,40.4],[25.8,31.5]]},
 kema:{n:'Kema',v:[[48.8,6.0],[79.4,13.9],[71.8,21.4],[58.0,20.4],[58.0,28.5],[78.0,49.9],[87.0,69.1],[93.2,70.4],[79.1,89.9],[20.4,94.0],[6.8,72.1],[22.5,38.0],[36.9,24.4],[46.9,20.6]]},
 olmos:{n:'Olmos',v:[[28.1,11.2],[73.9,11.5],[94.0,35.1],[51.5,88.8],[6.0,37.8]]},
 qoziqorin:{n:'Qoʻziqorin',v:[[48.6,6.0],[76.2,15.1],[93.2,41.2],[88.7,50.9],[67.4,54.6],[69.6,84.3],[52.0,94.0],[29.2,86.1],[31.6,54.6],[12.2,51.8],[6.8,45.4],[21.9,17.8]]},
 quyosh:{n:'Quyosh',v:[[48.4,8.3],[52.9,27.5],[66.3,30.4],[79.3,19.7],[68.7,32.3],[72.4,46.1],[94.0,47.2],[72.4,52.5],[69.5,66.4],[80.7,78.4],[67.1,68.8],[52.7,72.5],[50.3,91.7],[45.7,72.8],[36.4,69.1],[18.8,79.7],[28.9,66.4],[26.0,52.5],[6.0,49.6],[26.3,45.9],[29.7,32.3],[19.6,19.2],[32.1,30.4],[45.5,27.5]]},
 gul:{n:'Gul',v:[[48.3,6.0],[59.1,8.8],[63.3,20.8],[76.7,19.9],[83.8,29.0],[81.8,37.8],[72.7,43.5],[75.8,52.0],[74.4,59.4],[65.6,65.6],[54.0,63.1],[53.7,78.1],[73.8,66.5],[83.5,66.5],[82.4,73.6],[71.3,86.6],[54.0,90.3],[27.3,85.5],[16.2,68.5],[30.1,67.3],[46.6,78.1],[46.3,63.1],[34.7,65.6],[26.4,59.9],[24.7,53.1],[28.1,43.8],[19.6,38.9],[17.1,29.8],[24.7,19.9],[37.8,20.8],[40.6,10.5]]},
 mashina:{n:'Mashina',v:[[60.1,20.1],[72.3,27.2],[80.1,43.1],[94.0,51.1],[94.0,63.8],[72.8,79.9],[63.0,77.7],[58.2,68.6],[37.4,68.6],[32.6,77.4],[22.6,79.9],[13.3,68.6],[6.0,67.7],[6.0,46.0],[17.9,43.1],[33.3,21.8]]},
 yurak:{n:'Yurak',v:[[33.1,11.6],[52.2,20.7],[63.1,12.5],[76.6,11.6],[92.8,25.4],[94.0,39.6],[87.2,54.9],[50.4,88.4],[26.9,72.2],[7.2,47.2],[6.0,26.3],[18.9,12.8]]},
};
function dotPts(P,N){if(P.heart){const a=[];for(let i=0;i<N;i++){const t=i/N*2*Math.PI;a.push([50+2.75*16*Math.pow(Math.sin(t),3),46-2.75*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*1.0+8])}return a}
  const v=P.v,M=v.length,len=v.map((p,i)=>Math.hypot(v[(i+1)%M][0]-p[0],v[(i+1)%M][1]-p[1])),tot=len.reduce((a,b)=>a+b,0),extra=N-M,share=len.map(l=>extra*l/tot),add=share.map(Math.floor);
  let rest=extra-add.reduce((a,b)=>a+b,0);share.map((s,i)=>[s-Math.floor(s),i]).sort((a,b)=>b[0]-a[0]).slice(0,rest).forEach(([,i])=>add[i]++);
  const out=[];v.forEach((p,i)=>{const q=v[(i+1)%M];out.push(p);for(let k=1;k<=add[i];k++){const t=k/(add[i]+1);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}});return out}
function genNuqta(o){const P=DOTP[o.rasm]||DOTP.yulduz,N=Math.max(P.heart?8:P.v.length,num(o.soni,20,8,60)),pts=dotPts(P,N),K=7,cx=50*K,cy=50*K;
  const cen=pts.reduce((a,p)=>[a[0]+p[0]/pts.length,a[1]+p[1]/pts.length],[0,0]);
  const svg=ans=>{let s=`<svg class="z-svg" viewBox="0 0 700 700" aria-hidden="true">`;
    if(ans)s+=`<polygon points="${pts.map(p=>(p[0]*K).toFixed(1)+','+(p[1]*K).toFixed(1)).join(' ')}" fill="#fff3bf" stroke="#1d2433" stroke-width="4" stroke-linejoin="round"/>`;
    const LB=[];const inP=(x,y)=>{let c=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const[a,b]=pts[i],[e,f]=pts[j];if((b>y)!==(f>y)&&x<(e-a)*(y-b)/(f-b)+a)c=!c}return c};
    pts.forEach((p,i)=>{const pr=pts[(i-1+pts.length)%pts.length],nx=pts[(i+1)%pts.length];let dx=nx[1]-pr[1],dy=pr[0]-nx[0],d=Math.hypot(dx,dy);
      if(d<1e-6){dx=p[0]-cen[0];dy=p[1]-cen[1];d=Math.hypot(dx,dy)||1}dx/=d;dy/=d;if(inP(p[0]+dx*2,p[1]+dy*2)){dx=-dx;dy=-dy}
      const x=p[0]*K,y=p[1]*K;let lx=x+dx*21,ly=y+dy*21;
      // raqam boshqa raqam yoki nuqtaga tegsa, atrofidan boʻsh joy qidiramiz
      const free=(ax,ay)=>LB.every(([bx,by])=>Math.hypot(ax-bx,ay-by)>22)&&pts.every(q=>Math.hypot(ax-q[0]*K,ay-q[1]*K)>14);
      if(!free(lx,ly))for(const a of [.6,-.6,1.2,-1.2,1.8,-1.8,Math.PI]){const c=Math.cos(a),sn=Math.sin(a),ex=dx*c-dy*sn,ey=dx*sn+dy*c;
        let hit=false;for(const r of [21,28]){if(free(x+ex*r,y+ey*r)){lx=x+ex*r;ly=y+ey*r;hit=true;break}}if(hit)break}
      LB.push([lx,ly]);
      s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5" fill="#1d2433"/><text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="19" font-weight="900" font-family="Nunito,Arial,sans-serif" fill="#111">${i+1}</text>`});
    return s+'</svg>'};
  const sub=`${P.n} · ${N} ta nuqta`,pages=[matHead('Nuqtalarni birlashtir',sub)+`<p class="z-note">Nuqtalarni 1 dan boshlab tartib bilan chiziq bilan birlashtiring. Oxirgi nuqtani 1-nuqta bilan ulang, soʻng rasmni boʻyang.</p>${svg(false)}`+matName(true)];
  if(o.kalit==='1')pages.push(matHead('Nuqtalarni birlashtir — javob',sub)+svg(true));
  return pages}
reg('nuqta',{e:'✏️',n:'Nuqtalarni birlashtir',d:'Nuqtalarni 1 dan boshlab birlashtirib, yashirin rasmni toping. 12 ta rasm, 10 dan 60 gacha nuqta.',c:'#1098ad'},
  {rasm:'yulduz',soni:'20',kalit:'1'},genNuqta,
  (o,F)=>F.pick('rasm','Rasm',Object.entries(DOTP).map(([k,v])=>[k,v.n,`<svg viewBox="0 0 100 100"><polygon points="${v.v.map(p=>p.join(',')).join(' ')}" fill="#fff3bf" stroke="#e67700" stroke-width="3" stroke-linejoin="round"/>${v.v.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#e03131"/>`).join('')}</svg>`]))+F.num('soni','Nuqtalar soni (8–60)',8,60)+F.chk('kalit','2-betda javob')+F.note('Kichik sinflar uchun 10–20 ta, 3–4-sinflar uchun 30–60 ta nuqta qulay. Nuqta soni rasm burchaklaridan kam boʻlsa, avtomatik oshiriladi.'),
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
// Konturli rasmlar — Bekhruzbey Mashrapov rasmlari (hududlar rasmdan avtomatik aniqlangan). Har bir boʻlak: [rang, markaz x, markaz y, misol qutisi balandligi (eni 3,6 baravar); 0 — misol yozilmaydi]
const RKPIC={
 baliq:{n:'Baliq',r:[["O",304,103,33],["Y",349,416,17],["B",420,319,30],["S",265,228,18],["O",104,373,24],["Y",192,312,19],["K",463,248,0],["R",516,352,0],["O",298,483,29]]},
 gul:{n:'Gul',r:[["P",298,91,27],["P",396,144,25],["P",204,145,25],["Y",298,188,24],["P",234,260,28],["P",362,260,28],["G",297,296,0],["E",379,370,21],["E",223,376,21],["G",324,410,0],["G",269,411,0],["O",266,449,41],["N",299,511,48]]},
 uy:{n:'Uy',r:[["O",437,64,26],["R",296,115,28],["O",438,116,19],["Y",295,288,60],["S",178,368,0],["S",408,369,0],["S",454,362,0],["S",133,369,0],["N",294,511,32],["S",135,416,0],["S",180,416,0],["S",410,416,0],["S",453,421,0]]},
 kapalak:{n:'Kapalak',r:[["K",218,71,11],["K",389,74,11],["V",174,293,45],["V",428,295,44],["Y",143,225,16],["N",303,235,19],["Y",461,227,16],["O",301,371,19],["P",411,385,31],["P",188,386,31],["Y",167,445,16],["Y",437,445,16]]},
 mashina:{n:'Mashina',r:[["R",296,298,60],["S",230,223,29],["S",377,220,28],["Y",530,302,10],["K",178,367,21],["K",419,471,21],["Y",62,397,14],["Y",539,392,14],["W",423,419,14],["W",177,419,14]]},
 kema:{n:'Kema',r:[["N",304,379,0],["R",369,87,22],["Y",209,335,39],["O",400,325,39],["B",297,465,60]]},
 raketa:{n:'Raketa',r:[["R",305,108,30],["S",302,325,46],["B",304,231,27],["R",167,369,21],["R",433,370,21],["Y",300,391,33],["O",301,463,35]]},
 qorbobo:{n:'Qorbobo',r:[["K",296,77,36],["R",300,130,23],["W",254,232,32],["O",356,226,14],["N",133,304,14],["N",468,303,13],["R",308,336,29],["W",285,521,43],["R",221,422,20],["K",332,403,0],["K",333,479,0]]}
};
function rkSvg(k,P,val,R,lv,ans){let s=`<svg class="z-svg" viewBox="0 0 600 600" aria-hidden="true"><rect x="2" y="2" width="596" height="596" rx="18" fill="#fff" stroke="#1d2433" stroke-width="3"/><image href="rasmlar/kontur/${k}${ans?'_j':''}.webp" x="0" y="0" width="600" height="600"/>`;
  if(!ans)P.r.forEach(([c,x,y,h])=>{if(!h)return;const t=matRangQ(val[c],lv,R),fs=Math.min(h*.86,26,3.6*h/(t.length*.56));if(fs<8.5)return;
    s+=`<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="${fs.toFixed(1)}" font-weight="800" font-family="Nunito,Arial,sans-serif" fill="#111">${E(t)}</text>`});
  return s+'</svg>'}
function genRangKontur(o){const k=RKPIC[o.rasm]?o.rasm:'baliq',P=RKPIC[k],lv=MLEV[o.daraja]?o.daraja:'q10',R=matRng(o.seed),cnt={};
  P.r.forEach(r=>{if(r[3])cnt[r[0]]=(cnt[r[0]]||0)+1});const codes=Object.keys(cnt),val=matRangVals(codes,lv,R,cnt);
  const leg=`<div class="rl">${codes.map(c=>`<div><i style="background:${RKP[c][1]}"></i><b>${val[c]}</b><span>${RKP[c][0]}</span></div>`).join('')}</div>`,sub=`${MLEV[lv]} · Variant № ${o.seed}`;
  const pages=[matHead('Rang-misol: '+P.n,sub)+`<p class="rp">Har bir boʻlakdagi misolni yeching va javobiga mos rang bilan boʻyang. Misol yozilmagan boʻlaklarni oʻzingiz xohlagan rangda boʻyang.</p>${leg}${rkSvg(k,P,val,R,lv,false)}`+matName(true)];
  if(o.kalit==='1')pages.push(matHead('Rang-misol: '+P.n+' — javob',sub)+leg+rkSvg(k,P,val,R,lv,true));
  return pages}
reg('rangkontur',{e:'🖍️',n:'Rang-misol (konturli rasm)',d:'Chiroyli konturli rasm: har bir boʻlakda misol, javobiga qarab boʻyaladi. 8 ta rasm, 5 ta daraja.',c:'#f76707'},
  {rasm:'baliq',daraja:'q10',kalit:'1'},genRangKontur,
  (o,F)=>F.pick('rasm','Rasm',Object.entries(RKPIC).map(([k,v])=>[k,v.n,`rasmlar/kontur/${k}.webp`]))+F.sel('daraja','Misollar',Object.entries(MLEV))+F.chk('kalit','2-betda rangli javob')+F.seed()+F.note('Rang nomi va javobi jadvalda yozilgan, shuning uchun oq-qora printerda ham ishlaydi.'),
  o=>`Rang-misol: ${(RKPIC[o.rasm]||{}).n||''} — ${MLEV[o.daraja]||''}`);

})();
