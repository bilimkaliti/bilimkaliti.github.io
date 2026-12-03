/* Materiallar — 3-qism: yashirin buyumlar, diplom, ingliz va rus tili soʻzlari */
(function(){
'use strict';
if(!window.MAT2||typeof MATS==='undefined')return;
const {reg,shp,KINDS,PAL}=window.MAT2;
const ri=(R,a,b)=>a+Math.floor(R()*(b-a+1));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pick=(R,a)=>a[Math.floor(R()*a.length)];
const shuf=(R,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const num=(v,d,a,b)=>clamp(parseInt(v)||d,a,b);
const E=s=>esc(String(s));
const EMO="'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif";

/* ===================== 1. YASHIRIN BUYUMLARNI TOP ===================== */
const HID=[['🔑','kalit'],['🍎','olma'],['🎈','shar'],['✂️','qaychi'],['🦋','kapalak'],['🔔','qoʻngʻiroq'],['🍄','qoʻziqorin'],['🎁','sovgʻa'],['⚽','toʻp'],['🍪','pechenye'],['📌','knopka'],['🐞','xonqizi'],['🍓','qulupnay'],['🎩','shlyapa'],['🪁','varaq'],['🧲','magnit'],['🥕','sabzi'],['🕯️','sham']];
function genYashirinShakl(o){const R=matRng(o.seed),lv=['oson','orta','qiyin'].includes(o.daraja)?o.daraja:'orta',n=num(o.soni,6,3,10),
  cfg={oson:[70,34,40],orta:[120,28,34],qiyin:[190,22,28]}[lv],W=640,H=640,tg=shuf(R,HID).slice(0,n),pos=[];
  let guard=0;while(pos.length<n&&guard++<2000){const x=ri(R,36,W-36),y=ri(R,36,H-36);if(pos.every(p=>Math.hypot(p[0]-x,p[1]-y)>80))pos.push([x,y,ri(R,-45,45)])}
  while(pos.length<n)pos.push([ri(R,36,W-36),ri(R,36,H-36),0]);
  let cl='';for(let i=0;i<cfg[0];i++){const x=ri(R,10,W-10),y=ri(R,10,H-10),r=cfg[1]*(.5+R()*.6);cl+=shp(pick(R,KINDS),x,y,r,PAL[ri(R,0,PAL.length-1)]+'cc',ri(R,0,359),1.5)}
  const base=ans=>`<svg class="z-svg" viewBox="0 0 ${W} ${H}" aria-hidden="true"><rect x="2" y="2" width="${W-4}" height="${H-4}" rx="16" fill="#fffdf6" stroke="#1d2433" stroke-width="3"/><defs><clipPath id="yc"><rect x="3" y="3" width="${W-6}" height="${H-6}" rx="15"/></clipPath></defs><g clip-path="url(#yc)">${cl}</g>`+
    tg.map((t,i)=>`<text x="${pos[i][0]}" y="${pos[i][1]}" text-anchor="middle" dominant-baseline="central" font-size="${cfg[2]}" font-family="${EMO}" transform="rotate(${pos[i][2]} ${pos[i][0]} ${pos[i][1]})">${t[0]}</text>`).join('')+
    (ans?tg.map((t,i)=>`<circle cx="${pos[i][0]}" cy="${pos[i][1]}" r="${cfg[2]*.95}" fill="none" stroke="#e03131" stroke-width="3.5"/>`).join(''):'')+'</svg>';
  const list=`<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px 8px;font-size:17px;font-weight:800;margin:6px 0 8px">${tg.map(t=>`<span>☐ <span style="font-family:${EMO}">${t[0]}</span> ${E(t[1])}</span>`).join('')}</div>`;
  const sub={oson:'Oson',orta:'Oʻrta',qiyin:'Qiyin'}[lv]+' daraja · Variant № '+o.seed;
  const pages=[matHead('Yashirin buyumlarni top',sub)+`<p class="z-note">Rasmdagi shakllar orasiga ${n} ta buyum yashiringan. Ularni toping va aylana ichiga oling.</p>${list}${base(false)}`+matName(true)];
  if(o.kalit==='1')pages.push(matHead('Yashirin buyumlar — javob',sub)+base(true));
  return pages}

/* ===================== 1b. YASHIRIN BUYUMLAR — chiziqli sahna (Pinterest uslubida) ===================== */
const INK='#1d2433',PASTEL=['#ffd8a8','#a5d8ff','#b2f2bb','#ffc9c9','#eebefa','#fff3bf','#99e9f2','#ffdeeb'];
const SW=(c)=>`fill="${c}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;
const tube=(d,c,w)=>`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w+5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ST=`fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"`;
const DOO={
 baliq:c=>`<path d="M-40 0Q-12 -34 28 -8L48 -26V26L28 8Q-12 34 -40 0Z" ${SW(c)}/><path d="M-4 -18Q6 0 -4 18" ${ST}/><path d="M10 -14Q18 0 10 14" ${ST}/><circle cx="-24" cy="-4" r="4" fill="${INK}"/>`,
 meduza:c=>`<path d="M-36 8A36 36 0 0 1 36 8Q18 14 0 8Q-18 14 -36 8Z" ${SW(c)}/><path d="M-22 12Q-30 26 -20 36T-22 56M-6 12Q-14 26 -4 36T-6 56M10 12Q2 26 12 36T10 56M26 12Q18 26 28 36" ${ST}/><circle cx="-10" cy="-12" r="3" fill="${INK}"/><circle cx="10" cy="-12" r="3" fill="${INK}"/>`,
 suvoʻt:c=>tube('M0 56Q-26 30 0 4T0 -56',c,9)+`<path d="M-1 24Q-24 18 -26 6M1 -10Q24 -16 26 -28" ${ST}/>`,
 marjon:c=>tube('M0 56V0M0 28L-24 -4M0 10L26 -26M-24 -4L-30 -22',c,9),
 dengizyulduz:c=>`<path d="M0 -44L12 -14L44 -12L19 8L28 40L0 22L-28 40L-19 8L-44 -12L-12 -14Z" ${SW(c)}/><circle cx="0" cy="-2" r="3" fill="${INK}"/><circle cx="-14" cy="6" r="2.5" fill="${INK}"/><circle cx="14" cy="6" r="2.5" fill="${INK}"/>`,
 chigʻanoq:c=>`<path d="M0 40L-40 -6A44 44 0 0 1 40 -6Z" ${SW(c)}/><path d="M0 40L-18 -18M0 40V-22M0 40L18 -18" ${ST}/>`,
 pufak:c=>`<circle r="26" ${SW(c==='#fff'?'#fff':c)}/><path d="M-12 -10A15 15 0 0 1 -2 -18" ${ST}/>`,
 gul:c=>[0,1,2,3,4,5].map(k=>`<ellipse cx="0" cy="-26" rx="13" ry="20" transform="rotate(${k*60})" ${SW(c)}/>`).join('')+`<circle r="12" ${SW('#fff')}/>`,
 kapalak:c=>`<path d="M0 0Q-46 -50 -44 -6Q-42 26 0 6Z" ${SW(c)}/><path d="M0 0Q46 -50 44 -6Q42 26 0 6Z" ${SW(c)}/><path d="M0 8Q-30 40 -20 46Q-6 40 0 8Z" ${SW(c)}/><path d="M0 8Q30 40 20 46Q6 40 0 8Z" ${SW(c)}/><path d="M0 -14V20" ${ST}/><path d="M0 -14Q-6 -30 -14 -32M0 -14Q6 -30 14 -32" ${ST}/>`,
 qoziqorin:c=>`<path d="M-8 4H8L10 40H-10Z" ${SW('#fff')}/><path d="M-40 6Q-38 -40 0 -42Q38 -40 40 6Z" ${SW(c)}/><circle cx="-16" cy="-18" r="6" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="14" cy="-24" r="5" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="18" cy="-6" r="4" fill="#fff" stroke="${INK}" stroke-width="2"/>`,
 daraxt:c=>`<path d="M-6 50V8H6V50Z" ${SW('#fff')}/><circle cx="-18" cy="-4" r="22" ${SW(c)}/><circle cx="18" cy="-4" r="22" ${SW(c)}/><circle cx="0" cy="-24" r="24" ${SW(c)}/>`,
 oʻt:c=>`<path d="M-20 44Q-22 10 -30 -14M-8 44Q-6 4 -8 -30M6 44Q8 6 18 -22M20 44Q20 20 32 6" ${ST}/>`,
 xonqizi:c=>`<circle cx="0" cy="8" r="30" ${SW(c)}/><path d="M0 -22V38" ${ST}/><circle cx="0" cy="-26" r="12" ${SW('#fff')}/><circle cx="-14" cy="6" r="4" fill="${INK}"/><circle cx="14" cy="6" r="4" fill="${INK}"/><circle cx="-14" cy="24" r="3" fill="${INK}"/><circle cx="14" cy="24" r="3" fill="${INK}"/>`,
 ari:c=>`<ellipse rx="30" ry="20" ${SW(c)}/><path d="M-6 -19V19M8 -19V19" ${ST}/><ellipse cx="-10" cy="-26" rx="12" ry="16" transform="rotate(-24 -10 -26)" ${SW('#fff')}/><ellipse cx="8" cy="-28" rx="12" ry="16" transform="rotate(20 8 -28)" ${SW('#fff')}/><circle cx="-24" cy="-3" r="3" fill="${INK}"/>`,
 bulut:c=>`<path d="M-40 20Q-52 20 -50 6T-30 -6Q-28 -26 -6 -24Q10 -34 24 -18Q50 -16 46 6Q52 20 38 20Z" ${SW(c)}/>`,
 quyosh:c=>`<circle r="22" ${SW(c)}/>`+[0,1,2,3,4,5,6,7].map(k=>`<path d="M0 -30V-44" transform="rotate(${k*45})" ${ST}/>`).join('')+`<path d="M-8 4Q0 12 8 4" ${ST}/><circle cx="-8" cy="-6" r="2.5" fill="${INK}"/><circle cx="8" cy="-6" r="2.5" fill="${INK}"/>`,
 sayyora:c=>`<circle r="26" ${SW(c)}/><path d="M-44 10Q0 -22 44 -10" ${ST}/><path d="M-36 16Q0 40 36 12" ${ST}/><path d="M-14 -14Q-4 -18 4 -12M-4 4Q8 0 16 8" ${ST}/>`,
 yulduz:c=>`<path d="M0 -40L10 -12L40 -12L16 6L25 36L0 18L-25 36L-16 6L-40 -12L-10 -12Z" ${SW(c)}/>`,
 oy:c=>`<path d="M12 -40A40 40 0 1 0 12 40A30 30 0 1 1 12 -40Z" ${SW(c)}/><circle cx="-14" cy="-6" r="3" fill="${INK}"/>`,
 ufo:c=>`<path d="M-18 -4A18 18 0 0 1 18 -4Z" ${SW('#fff')}/><ellipse cy="2" rx="42" ry="12" ${SW(c)}/><circle cx="-24" cy="4" r="3" fill="${INK}"/><circle cx="0" cy="6" r="3" fill="${INK}"/><circle cx="24" cy="4" r="3" fill="${INK}"/>`,
 raketa:c=>`<path d="M0 -46Q20 -22 18 24H-18Q-20 -22 0 -46Z" ${SW(c)}/><circle cy="-8" r="8" ${SW('#fff')}/><path d="M-18 8L-32 32L-18 24ZM18 8L32 32L18 24Z" ${SW('#fff')}/><path d="M-8 24Q0 48 8 24" ${ST}/>`,
 kometa:c=>`<circle cx="22" cy="-18" r="16" ${SW(c)}/><path d="M10 -8L-40 30M16 -2L-26 40M6 -14L-44 12" ${ST}/>`
};
const THM={
 dengiz:{n:'Dengiz tubi',types:['baliq','baliq','baliq','meduza','suvoʻt','suvoʻt','marjon','dengizyulduz','chigʻanoq','pufak','pufak','pufak'],icons:['langar','kalit','etik','shisha','piyola','toj','qalam','yurak','shlyapa','paypoq','qaychi','soyabon','muzqaymoq','varaq','qoʻngʻiroq','olma'],ground:'sand'},
 bogh:{n:'Bogʻda',types:['gul','gul','gul','kapalak','qoziqorin','daraxt','oʻt','oʻt','xonqizi','ari','bulut'],icons:['kalit','olma','qoʻngʻiroq','soyabon','qaychi','barg','varaq','yurak','muzqaymoq','etik','shlyapa','piyola','toj','qalam','paypoq','shisha'],ground:'grass'},
 kosmos:{n:'Kosmosda',types:['yulduz','yulduz','yulduz','sayyora','sayyora','oy','ufo','raketa','kometa','quyosh'],icons:['kalit','olma','qoʻngʻiroq','qaychi','etik','piyola','toj','shisha','yurak','barg','muzqaymoq','soyabon','qalam','shlyapa','paypoq','varaq'],ground:null}
};
const ICO={
 kalit:['<circle cx="-5" cy="-5" r="5"/><path d="M-1 -1L10 10M6 6l3 -3M9 9l3 -3"/>','kalit'],
 piyola:['<path d="M-8 -6H6V4Q6 10 0 10H-2Q-8 10 -8 4Z"/><path d="M6 -3H9Q11 -3 11 0T9 3H6"/>','piyola'],
 etik:['<path d="M-6 -11H2V2L10 5V10H-6Z"/>','etik'],
 soyabon:['<path d="M-11 0A11 11 0 0 1 11 0Z"/><path d="M0 0V9Q0 12 -3 12"/>','soyabon'],
 olma:['<path d="M0 -6Q-12 -10 -10 2T0 11Q10 11 10 2T0 -6Z"/><path d="M0 -6Q1 -10 3 -11"/>','olma'],
 'qoʻngʻiroq':['<path d="M-8 6Q-6 -10 0 -10T8 6Z"/><circle cx="0" cy="9" r="2"/>','qoʻngʻiroq'],
 qaychi:['<circle cx="-5" cy="8" r="3.5"/><circle cx="5" cy="8" r="3.5"/><path d="M-3 5L6 -11M3 5L-6 -11"/>','qaychi'],
 muzqaymoq:['<path d="M-6 0L0 12L6 0Z"/><circle cx="0" cy="-3" r="7"/>','muzqaymoq'],
 shisha:['<path d="M-2 -11H2V-5L6 0V11H-6V0L-2 -5Z"/>','shisha'],
 shlyapa:['<path d="M-6 -10H6V4H-6Z"/><rect x="-11" y="4" width="22" height="3"/>','shlyapa'],
 langar:['<circle cx="0" cy="-8" r="2.5"/><path d="M0 -5V10M-4 -2H4M-9 3Q-8 10 0 10T9 3"/>','langar'],
 yurak:['<path d="M0 10L-10 0Q-12 -9 -5 -8Q-1 -7 0 -3Q1 -7 5 -8Q12 -9 10 0Z"/>','yurak'],
 barg:['<path d="M-10 8Q-10 -8 10 -10Q10 8 -10 8Z"/><path d="M-10 8L4 -4"/>','barg'],
 qalam:['<path d="M-10 8L-8 3L5 -10L9 -6L-4 7Z"/><path d="M-8 3L-4 7"/>','qalam'],
 varaq:['<path d="M0 -11L8 0L0 11L-8 0Z"/><path d="M-8 0H8M0 -11V11"/>','varaq'],
 toj:['<path d="M-10 8V-4L-5 2L0 -8L5 2L10 -4V8Z"/>','toj'],
 paypoq:['<path d="M-4 -11H4V3L10 9Q10 12 6 12H-2Q-6 12 -6 8V3Z"/>','paypoq']
};
const icoSvg=(k,x,y,sz,rot)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sz/24})" fill="#fff" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">${ICO[k][0]}</g>`;
function genSahna(o){const R=matRng(o.seed),T=THM[o.mavzu]||THM.dengiz,lv=['oson','orta','qiyin'].includes(o.daraja)?o.daraja:'orta',n=num(o.soni,12,6,16),col=o.rang==='1',
  W=470,H=700,cfg={oson:[48,1.15],orta:[70,1],qiyin:[100,.82]}[lv],items=[];
  const fillc=()=>col?pick(R,PASTEL):'#fff';let body='';
  if(T.ground==='sand')body+=`<path d="M0 ${H-60}Q80 ${H-90} 160 ${H-62}T320 ${H-60}T470 ${H-72}V${H}H0Z" ${SW(col?'#ffe8a3':'#fff')}/>`;
  if(T.ground==='grass')body+=`<path d="M0 ${H-56}Q100 ${H-96} 200 ${H-60}T470 ${H-70}V${H}H0Z" ${SW(col?'#b2f2bb':'#fff')}/>`;
  for(let i=0;i<cfg[0];i++){const t=pick(R,T.types),sc=(22+R()*26)*cfg[1],r=sc*.85;let ok=false,x=0,y=0;
    for(let k=0;k<40&&!ok;k++){x=ri(R,10,W-10);y=ri(R,10,H-10);ok=items.every(q=>Math.hypot(q.x-x,q.y-y)>(r+q.r)*.62)}
    if(!ok)continue;items.push({x,y,r});const tall=['suvoʻt','marjon','oʻt'].includes(t),rot=tall?ri(R,-14,14):ri(R,0,359),flip=R()<.5?-1:1;
    body+=`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${(sc/50)*flip} ${sc/50})">${DOO[t](fillc())}</g>`}
  const ks=shuf(R,T.icons).slice(0,n),pos=[];let g=0;
  while(pos.length<n&&g++<4000){const x=ri(R,24,W-24),y=ri(R,24,H-24);if(pos.every(q=>Math.hypot(q[0]-x,q[1]-y)>58))pos.push([x,y,ri(R,-40,40)])}
  const sz=lv==='oson'?36:lv==='orta'?30:25,ic=pos.map((q,i)=>icoSvg(ks[i],q[0],q[1],sz,q[2])).join('');
  const svg=ans=>`<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" aria-hidden="true"><defs><clipPath id="yq"><rect x="3" y="3" width="${W-6}" height="${H-6}" rx="14"/></clipPath></defs><rect x="1.5" y="1.5" width="${W-3}" height="${H-3}" rx="15" fill="#fff" stroke="${INK}" stroke-width="3"/><g clip-path="url(#yq)">${body}${ic}</g>${ans?pos.map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="${sz*.85}" fill="none" stroke="#e03131" stroke-width="3.5"/>`).join(''):''}</svg>`;
  const strip=`<div style="width:132px;border:2.5px solid ${INK};border-radius:14px;padding:8px 8px;display:flex;flex-direction:column;justify-content:space-between;background:#fff"><div style="font-weight:900;font-size:15px;text-align:center;border-bottom:2px solid ${INK};padding-bottom:4px">Topilsin!</div>${ks.map(k=>`<div style="display:flex;align-items:center;gap:6px;font-size:14px;font-weight:800"><span style="width:14px;height:14px;border:2px solid ${INK};border-radius:3px;flex:none"></span><svg viewBox="-13 -13 26 26" width="26" height="26" aria-hidden="true"><g fill="#fff" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">${ICO[k][0]}</g></svg>${E(ICO[k][1])}</div>`).join('')}</div>`;
  const sub=`${T.n} · ${{oson:'Oson',orta:'Oʻrta',qiyin:'Qiyin'}[lv]} · Variant № ${o.seed}`,wrap=(a,b)=>`<div style="display:flex;gap:10px;align-items:stretch">${a}${b}</div>`;
  const pages=[matHead('Yashirin buyumlarni top',sub)+`<div style="display:flex;gap:10px;align-items:stretch;margin-top:6px"><div style="flex:1">${svg(false)}</div>${strip}</div>`+matName(true)];
  if(o.kalit==='1')pages.push(matHead('Yashirin buyumlar — javob',sub)+`<div style="display:flex;gap:10px;align-items:stretch;margin-top:6px"><div style="flex:1">${svg(true)}</div>${strip}</div>`);
  return pages}
function genYashirin(o){return o.mavzu==='shakllar'?genYashirinShakl(o):genSahna(o)}
reg('yashirin',{e:'🕵️',n:'Yashirin buyumlarni top',d:'Chiziqli sahna (dengiz tubi, bogʻ, kosmos) ichiga yashiringan buyumlarni topish. Oq-qora yoki rangli, 3 daraja, javoblar bilan.',c:'#862e9c'},
  {mavzu:'dengiz',rang:'0',daraja:'orta',soni:'12',kalit:'1'},genYashirin,
  (o,F)=>F.two(F.sel('mavzu','Sahna',[['dengiz','Dengiz tubi'],['bogh','Bogʻda'],['kosmos','Kosmosda'],['shakllar','Rangli shakllar (oddiy)']]),F.sel('daraja','Daraja',[['oson','Oson'],['orta','Oʻrta'],['qiyin','Qiyin']]))+F.two(F.num('soni','Buyumlar soni (6–16)',3,16),F.sel('rang','Rasm',[['0','Oq-qora (boʻyash uchun)'],['1','Rangli']]))+F.chk('kalit','2-betda javob')+F.seed(),
  o=>`Yashirin buyumlarni top (${{oson:'oson',orta:'oʻrta',qiyin:'qiyin'}[o.daraja]||''})`);

/* ===================== 2. DIPLOM ===================== */
const DIP={diplom:['DIPLOM','bilan taqdirlanadi'],minnat:['MINNATDORCHILIK XATI','ga minnatdorchilik bildiriladi'],yorliq:['FAXRIY YORLIQ','bilan taqdirlanadi']};
const DCOL={oltin:['#d4a017','#fff8e1'],kok:['#1c7ed6','#e7f5ff'],yashil:['#2f9e44','#ebfbee'],qizil:['#c92a2a','#fff5f5']};
function genDiplom(o){const T=DIP[o.tur]||DIP.diplom,[c,bg]=DCOL[o.rang]||DCOL.oltin,nm=(o.ism||'').trim(),why=(o.sabab||'').trim()||'a’lo oʻqishi va faolligi uchun',sch=(o.maktab||'').trim(),yr=(o.yil||'').trim();
  const star=`<svg viewBox="-60 -60 120 120" width="150" height="150" aria-hidden="true"><circle r="52" fill="${c}"/><circle r="44" fill="none" stroke="#fff" stroke-width="3"/><polygon points="0,-34 8,-11 32,-11 13,4 20,28 0,14 -20,28 -13,4 -32,-11 -8,-11" fill="#fff"/></svg>`;
  return[`<div style="box-sizing:border-box;height:985px;border:10px double ${c};background:${bg};padding:44px 40px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px">
    ${sch?`<div style="font-size:20px;font-weight:800;color:#555">${E(sch)}</div>`:'<div style="height:24px"></div>'}
    ${star}
    <div style="font-size:${T[0].length>10?36:56}px;font-weight:900;color:${c};letter-spacing:2px;line-height:1.1;margin-top:8px">${T[0]}</div>
    <div style="font-size:20px;font-weight:700;color:#555;margin-top:10px">${o.tur==='minnat'?'Hurmatli':'Ushbu hujjat'}</div>
    <div style="font-size:42px;font-weight:900;border-bottom:3px solid #333;min-width:78%;padding:26px 0 4px;margin-top:6px">${nm?E(nm):'&nbsp;'}</div>
    <div style="font-size:15px;color:#666">(ism va familiya)</div>
    <div style="font-size:22px;font-weight:700;color:#555;margin-top:18px">${T[1]}</div>
    <div style="font-size:26px;font-weight:800;max-width:84%;margin-top:6px">${E(why)}</div>
    <div style="margin-top:auto;display:flex;justify-content:space-between;width:100%;font-size:18px;font-weight:700"><span>Sana: ______________</span><span>${yr?E(yr)+' oʻquv yili':''}</span><span>Oʻqituvchi: ______________</span></div></div>`]}
reg('diplom',{e:'🏆',n:'Diplom va minnatdorchilik',d:'Chop etishga tayyor diplom, minnatdorchilik xati va faxriy yorliq. Ism, sabab, maktab va rangni oʻzingiz kiritasiz.',c:'#e67700'},
  {tur:'diplom',rang:'oltin',ism:'',sabab:'',maktab:'',yil:''},genDiplom,
  (o,F)=>F.two(F.sel('tur','Hujjat',[['diplom','Diplom'],['minnat','Minnatdorchilik xati'],['yorliq','Faxriy yorliq']]),F.sel('rang','Rang',[['oltin','Oltin'],['kok','Koʻk'],['yashil','Yashil'],['qizil','Qizil']]))+F.txt('ism','Ism va familiya <em>(boʻsh qolsa — qoʻlda yoziladi)</em>',50)+F.txt('sabab','Nima uchun',90)+F.two(F.txt('maktab','Maktab',50),F.txt('yil','Oʻquv yili',12)),
  o=>`${(DIP[o.tur]||DIP.diplom)[0].charAt(0)+(DIP[o.tur]||DIP.diplom)[0].slice(1).toLowerCase()}${o.ism?': '+o.ism:''}`);

/* ===================== 3. INGLIZ VA RUS TILI SOʻZLARI ===================== */
const TH={
 hayvon:['Hayvonlar',[['🐱','mushuk','cat','кошка'],['🐶','it','dog','собака'],['🐰','quyon','rabbit','кролик'],['🐘','fil','elephant','слон'],['🦁','sher','lion','лев'],['🐻','ayiq','bear','медведь'],['🐵','maymun','monkey','обезьяна'],['🐴','ot','horse','лошадь'],['🐄','sigir','cow','корова'],['🐑','qoʻy','sheep','овца'],['🐔','tovuq','chicken','курица'],['🐟','baliq','fish','рыба']]],
 meva:['Mevalar',[['🍎','olma','apple','яблоко'],['🍌','banan','banana','банан'],['🍇','uzum','grapes','виноград'],['🍊','apelsin','orange','апельсин'],['🍉','tarvuz','watermelon','арбуз'],['🍓','qulupnay','strawberry','клубника'],['🍐','nok','pear','груша'],['🍋','limon','lemon','лимон'],['🍒','gilos','cherry','вишня'],['🍑','shaftoli','peach','персик']]],
 sabzavot:['Sabzavotlar',[['🥕','sabzi','carrot','морковь'],['🍅','pomidor','tomato','помидор'],['🥒','bodring','cucumber','огурец'],['🥔','kartoshka','potato','картофель'],['🧅','piyoz','onion','лук'],['🌽','makkajoʻxori','corn','кукуруза']]],
 rang:['Ranglar',[['🔴','qizil','red','красный'],['🟠','toʻq sariq','orange','оранжевый'],['🟡','sariq','yellow','жёлтый'],['🟢','yashil','green','зелёный'],['🔵','koʻk','blue','синий'],['🟣','binafsha','purple','фиолетовый'],['⚫','qora','black','чёрный'],['⚪','oq','white','белый'],['🟤','jigarrang','brown','коричневый']]],
 maktab:['Maktab',[['📚','kitob','book','книга'],['✏️','qalam','pencil','карандаш'],['🎒','portfel','bag','рюкзак'],['📏','chizgʻich','ruler','линейка'],['✂️','qaychi','scissors','ножницы'],['📓','daftar','notebook','тетрадь'],['🏫','maktab','school','школа']]],
 oila:['Oila',[['👩','ona','mother','мама'],['👨','ota','father','папа'],['👵','buvi','grandmother','бабушка'],['👴','bobo','grandfather','дедушка'],['👦','oʻgʻil bola','boy','мальчик'],['👧','qiz bola','girl','девочка'],['👶','chaqaloq','baby','малыш']]],
 tana:['Tana aʼzolari',[['👁️','koʻz','eye','глаз'],['👃','burun','nose','нос'],['👂','quloq','ear','ухо'],['✋','qoʻl','hand','рука'],['🦶','oyoq','foot','нога'],['👄','ogʻiz','mouth','рот'],['🦷','tish','tooth','зуб']]],
 tabiat:['Tabiat',[['☀️','quyosh','sun','солнце'],['🌙','oy','moon','луна'],['⭐','yulduz','star','звезда'],['☁️','bulut','cloud','облако'],['🌧️','yomgʻir','rain','дождь'],['❄️','qor','snow','снег'],['🌳','daraxt','tree','дерево'],['🌸','gul','flower','цветок']]],
 transport:['Transport',[['🚗','mashina','car','машина'],['🚌','avtobus','bus','автобус'],['🚲','velosiped','bicycle','велосипед'],['✈️','samolyot','plane','самолёт'],['🚆','poyezd','train','поезд'],['🚢','kema','ship','корабль']]],
 uy:['Uy va buyumlar',[['🏠','uy','house','дом'],['🪑','stul','chair','стул'],['🛏️','karavot','bed','кровать'],['🚪','eshik','door','дверь'],['🪟','deraza','window','окно'],['🍽️','likopcha','plate','тарелка']]],
 son:['Sonlar 1–10',[['1','bir','one','один'],['2','ikki','two','два'],['3','uch','three','три'],['4','toʻrt','four','четыре'],['5','besh','five','пять'],['6','olti','six','шесть'],['7','yetti','seven','семь'],['8','sakkiz','eight','восемь'],['9','toʻqqiz','nine','девять'],['10','oʻn','ten','десять']]]
};
function genLang(lang){const li=lang==='en'?2:3,LN=lang==='en'?'Ingliz tili':'Rus tili',LB=lang==='en'?'inglizcha':'ruscha';
  return function(o){const R=matRng(o.seed),all=Object.values(TH).flatMap(v=>v[1]),th=o.mavzu==='aralash'?['Aralash',all]:(TH[o.mavzu]||TH.hayvon),
    n=num(o.soni,8,4,12),it=shuf(R,th[1]).slice(0,n),tur=['moslash','yoz','tarjima'].includes(o.tur)?o.tur:'moslash',sub=`${th[0]} · Variant № ${o.seed}`,L='ABCDEFGHIJKL',big=x=>/^\d+$/.test(x)?`<b style="font-size:34px;line-height:1">${x}</b>`:`<span style="font-size:36px;line-height:1;font-family:${EMO}">${x}</span>`;
    const order=shuf(R,it.map((_,i)=>i)),pages=[];
    if(tur==='moslash'){
      const left=it.map((x,i)=>`<div style="display:flex;align-items:center;gap:12px;height:62px;border-bottom:1.5px dashed #bbb"><b style="width:26px;font-size:19px">${i+1}.</b>${big(x[0])}<span style="margin-left:auto;font-size:19px;font-weight:800;color:#777">harf: _____</span></div>`).join(''),
        right=order.map((j,k)=>`<div style="display:flex;align-items:center;gap:10px;height:62px;border-bottom:1.5px dashed #bbb;font-size:25px;font-weight:800"><b style="width:30px;color:#1971c2">${L[k]}</b>${E(it[j][li])}</div>`).join('');
      pages.push(matHead(LN+': rasmni soʻz bilan ula',sub)+`<p class="z-note">Har bir rasmga mos ${LB} soʻzni toping va uning harfini yozing.</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:26px">${'<div>'+left+'</div><div>'+right+'</div>'}</div>`+matName(true));
      if(o.kalit==='1')pages.push(matHead(LN+' — javoblar',sub)+`<ol class="z-ans" style="columns:2">${it.map((x,i)=>`<li>${i+1} — <b>${L[order.indexOf(i)]}</b>: ${E(x[li])} (${E(x[1])})</li>`).join('')}</ol>`)}
    else if(tur==='yoz'){
      const cell=(x,ans)=>{const w=x[li],boxes=[...w].map((ch,k)=>ch===' '?'<span style="width:12px"></span>':`<span style="display:inline-block;width:30px;height:38px;border-bottom:3px solid #333;margin-right:4px;text-align:center;font-size:26px;font-weight:900;line-height:38px;color:${ans?'#1971c2':'#111'}">${(k===0||ans)?E(ch):''}</span>`).join('');return `<div style="border:2px solid #1d2433;border-radius:14px;padding:10px 12px;display:flex;align-items:center;gap:14px;break-inside:avoid">${big(x[0])}<div style="flex:1;overflow:hidden">${boxes}</div></div>`};
      pages.push(matHead(LN+': rasm tagiga soʻzni yoz',sub)+`<p class="z-note">Rasmga mos ${LB} soʻzni yozing. Birinchi harf berilgan.</p><div style="display:grid;gap:10px">${it.map(x=>cell(x,false)).join('')}</div>`+matName(true));
      if(o.kalit==='1')pages.push(matHead(LN+' — javoblar',sub)+`<div style="display:grid;gap:10px">${it.map(x=>cell(x,true)).join('')}</div>`)}
    else{
      pages.push(matHead(LN+': tarjima qil',sub)+`<p class="z-note">Oʻzbekcha soʻzlarni ${LB} yozing.</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 26px">${it.map((x,i)=>`<div style="display:flex;align-items:baseline;gap:8px;font-size:22px;font-weight:800;padding:10px 0"><b style="width:28px">${i+1}.</b><span style="min-width:110px">${E(x[1])}</span><span style="flex:1;border-bottom:2px solid #555;height:24px"></span></div>`).join('')}</div>`+matName(true));
      if(o.kalit==='1')pages.push(matHead(LN+' — javoblar',sub)+`<ol class="z-ans" style="columns:2">${it.map(x=>`<li>${E(x[1])} — <b>${E(x[li])}</b></li>`).join('')}</ol>`)}
    return pages}}
const langForm=(o,F)=>F.two(F.sel('mavzu','Mavzu',[['aralash','🎲 Aralash'],...Object.entries(TH).map(([k,v])=>[k,v[0]])]),F.sel('tur','Topshiriq',[['moslash','Rasmni soʻz bilan ula'],['yoz','Rasm tagiga soʻzni yoz'],['tarjima','Oʻzbekchadan tarjima']]))+F.num('soni','Soʻzlar soni',4,12)+F.chk('kalit','2-betda javoblar')+F.seed();
reg('ingliz',{e:'🔤',n:'Ingliz tili: soʻzlar',d:'Rasmli ingliz tili soʻzlari: rasmni soʻz bilan ulash, soʻz yozish, tarjima. 11 ta mavzu, javoblar bilan.',c:'#1864ab'},
  {mavzu:'hayvon',tur:'moslash',soni:'8',kalit:'1'},genLang('en'),langForm,o=>`Ingliz tili: ${(TH[o.mavzu]||['aralash'])[0]}`);
reg('rus',{e:'🔡',n:'Rus tili: soʻzlar',d:'Rasmli rus tili soʻzlari: rasmni soʻz bilan ulash, soʻz yozish, tarjima. 11 ta mavzu, javoblar bilan.',c:'#c92a2a'},
  {mavzu:'hayvon',tur:'moslash',soni:'8',kalit:'1'},genLang('ru'),langForm,o=>`Rus tili: ${(TH[o.mavzu]||['aralash'])[0]}`);
})();
