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
 dengiz:{n:'Dengiz tubi',img:'rasmlar/yashirin/dengiz.webp',types:['baliq','baliq','baliq','meduza','suvoʻt','suvoʻt','marjon','dengizyulduz','chigʻanoq','pufak','pufak','pufak'],icons:['langar','kalit','etik','shisha','piyola','toj','qalam','yurak','shlyapa','paypoq','qaychi','soyabon','muzqaymoq','varaq','qoʻngʻiroq','olma'],ground:'sand'},
 bogh:{n:'Bogʻda',img:'rasmlar/yashirin/bogh.webp',imgQ:'rasmlar/yashirin/bogh_q.webp',types:['gul','gul','gul','kapalak','qoziqorin','daraxt','oʻt','oʻt','xonqizi','ari','bulut'],icons:['kalit','olma','qoʻngʻiroq','soyabon','qaychi','barg','varaq','yurak','muzqaymoq','etik','shlyapa','piyola','toj','qalam','paypoq','shisha'],ground:'grass'},
 xona:{n:'Bolalar xonasi',img:'rasmlar/yashirin/xona.webp',imgBW:'rasmlar/yashirin/xona_bw.webp',fxBW:[["kalit",323,294],["yurak",138,175],["toj",164,93],["paypoq",168,504],["qalam",213,299],["varaq",424,64],["olma",236,638],["piyola",179,160],["soyabon",80,533],["qaychi",374,631],["qoʻngʻiroq",76,160],["shlyapa",411,121]],fx:[["kalit",259,211],["yurak",427,159],["toj",73,116],["paypoq",259,374],["qalam",219,564],["varaq",319,23],["olma",90,185],["piyola",278,245],["soyabon",408,340],["qaychi",314,230],["qoʻngʻiroq",436,62],["shlyapa",69,57]],types:['yulduz','yulduz','yulduz','sayyora','sayyora','oy','ufo','raketa','kometa','quyosh'],icons:['kalit','olma','qoʻngʻiroq','qaychi','etik','piyola','toj','shisha','yurak','barg','muzqaymoq','soyabon','qalam','shlyapa','paypoq','varaq'],ground:null},
 xona2:{n:'Bolalar xonasi (yorqin)',img:'rasmlar/yashirin/xona2.webp',fx:[["kalit", 326, 295], ["yurak", 139, 157], ["toj", 164, 91], ["paypoq", 172, 506], ["qalam", 212, 301], ["varaq", 425, 52], ["olma", 234, 645], ["piyola", 177, 163], ["soyabon", 80, 545], ["qaychi", 374, 631], ["qoʻngʻiroq", 76, 157], ["shlyapa", 408, 125]],types:['yulduz','yulduz','yulduz','sayyora','sayyora','oy','ufo','raketa','kometa','quyosh'],icons:['kalit','olma','qoʻngʻiroq','qaychi','etik','piyola','toj','shisha','yurak','barg','muzqaymoq','soyabon','qalam','shlyapa','paypoq','varaq'],ground:null},
 piknik:{n:'Bogʻda piknik',img:'rasmlar/yashirin/piknik.webp',fx:[["toj", 78, 45], ["kalit", 390, 630], ["langar", 68, 611], ["soyabon", 450, 270], ["etik", 438, 340], ["yurak", 36, 319], ["barg", 249, 636], ["qalam", 236, 592], ["varaq", 269, 57], ["paypoq", 281, 524], ["shisha", 162, 515], ["olma", 312, 422]],types:['yulduz','yulduz','yulduz','sayyora','sayyora','oy','ufo','raketa','kometa','quyosh'],icons:['kalit','olma','qoʻngʻiroq','qaychi','etik','piyola','toj','shisha','yurak','barg','muzqaymoq','soyabon','qalam','shlyapa','paypoq','varaq'],ground:null},
 ertak:{n:'Ertak oʻrmoni',img:'rasmlar/yashirin/ertak.webp',fx:[["toj", 118, 32], ["qoʻngʻiroq", 119, 87], ["shlyapa", 421, 30], ["muzqaymoq", 317, 114], ["piyola", 69, 289], ["soyabon", 441, 310], ["shisha", 411, 426], ["etik", 257, 488], ["paypoq", 67, 563], ["kalit", 340, 535], ["qaychi", 115, 633], ["olma", 436, 529]],types:['yulduz','yulduz','yulduz','sayyora','sayyora','oy','ufo','raketa','kometa','quyosh'],icons:['kalit','olma','qoʻngʻiroq','qaychi','etik','piyola','toj','shisha','yurak','barg','muzqaymoq','soyabon','qalam','shlyapa','paypoq','varaq'],ground:null},
 dengizosti:{n:'Dengiz osti shahri',img:'rasmlar/yashirin/dengizosti.webp',fx:[["shlyapa", 50, 68], ["varaq", 312, 43], ["yurak", 69, 187], ["qoʻngʻiroq", 443, 137], ["muzqaymoq", 436, 248], ["soyabon", 32, 346], ["qaychi", 367, 415], ["shisha", 425, 479], ["qalam", 271, 482], ["langar", 53, 563], ["olma", 151, 563], ["barg", 289, 592]],types:['yulduz','yulduz','yulduz','sayyora','sayyora','oy','ufo','raketa','kometa','quyosh'],icons:['kalit','olma','qoʻngʻiroq','qaychi','etik','piyola','toj','shisha','yurak','barg','muzqaymoq','soyabon','qalam','shlyapa','paypoq','varaq'],ground:null},
 qala:{n:'Sehrli qalʼa',img:'rasmlar/yashirin/qala.webp',fx:[["varaq", 158, 46], ["shlyapa", 28, 91], ["yurak", 301, 166], ["kalit", 415, 378], ["piyola", 44, 554], ["shisha", 106, 517], ["olma", 190, 567], ["paypoq", 335, 554], ["etik", 290, 597], ["qalam", 418, 575], ["langar", 390, 643], ["barg", 280, 666]],types:['yulduz','yulduz','yulduz','sayyora','sayyora','oy','ufo','raketa','kometa','quyosh'],icons:['kalit','olma','qoʻngʻiroq','qaychi','etik','piyola','toj','shisha','yurak','barg','muzqaymoq','soyabon','qalam','shlyapa','paypoq','varaq'],ground:null},
 kosmos:{n:'Kosmosda',img:'rasmlar/yashirin/kosmos.webp',fx:[["kalit",186,64],["piyola",404,185],["etik",252,622],["soyabon",112,444],["olma",41,125],["qoʻngʻiroq",413,123],["qaychi",46,330],["muzqaymoq",96,376],["shisha",314,390],["shlyapa",190,401],["langar",402,606],["yurak",438,257]],img:'rasmlar/yashirin/kosmos.webp',types:['yulduz','yulduz','yulduz','sayyora','sayyora','oy','ufo','raketa','kometa','quyosh'],icons:['kalit','olma','qoʻngʻiroq','qaychi','etik','piyola','toj','shisha','yurak','barg','muzqaymoq','soyabon','qalam','shlyapa','paypoq','varaq'],ground:null}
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
  let ks=shuf(R,T.icons).slice(0,n),pos=[];let g=0;
  while(pos.length<n&&g++<4000){const x=ri(R,24,W-24),y=ri(R,24,H-24);if(pos.every(q=>Math.hypot(q[0]-x,q[1]-y)>58))pos.push([x,y,ri(R,-40,40)])}
  const IM=col?T.img:T.imgBW,FX=col?T.fx:T.fxBW;if(FX){ks=FX.map(a=>a[0]);pos=FX.map(a=>[a[1],a[2],0])}
  const sz=lv==='oson'?36:lv==='orta'?30:25,ic=FX?'':pos.map((q,i)=>icoSvg(ks[i],q[0],q[1],sz,q[2])).join('');
  const IMG=IM&&(col||FX)?`<image href="${(col&&o.daraja==='qiyin'&&T.imgQ)||IM}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>`:'';
  const svg=ans=>`<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" aria-hidden="true"><defs><clipPath id="yq"><rect x="3" y="3" width="${W-6}" height="${H-6}" rx="14"/></clipPath></defs><rect x="1.5" y="1.5" width="${W-3}" height="${H-3}" rx="15" fill="#fff" stroke="${INK}" stroke-width="3"/><g clip-path="url(#yq)">${IMG||body}${ic}</g>${ans?pos.map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="${FX?24:sz*.85}" fill="none" stroke="#e03131" stroke-width="3.5"/>`).join(''):''}</svg>`;
  const strip=`<div style="width:146px;border:2.5px solid ${INK};border-radius:14px;padding:8px 8px;display:flex;flex-direction:column;justify-content:space-between;background:#fff"><div style="font-weight:900;font-size:15px;text-align:center;border-bottom:2px solid ${INK};padding-bottom:4px">Topilsin!</div>${ks.map(k=>`<div style="display:flex;align-items:center;gap:6px;font-size:14px;font-weight:800"><span style="width:14px;height:14px;border:2px solid ${INK};border-radius:3px;flex:none"></span><svg viewBox="-13 -13 26 26" width="26" height="26" aria-hidden="true"><g fill="#fff" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">${ICO[k][0]}</g></svg>${E(ICO[k][1])}</div>`).join('')}</div>`;
  const stripFX=`<div style="width:158px;border:3px ${col?'solid #3b5bdb':'dashed '+INK};border-radius:16px;overflow:hidden;display:flex;flex-direction:column;background:${col?'linear-gradient(#eef3ff,#fff7e0)':'#fff'}"><div style="background:${col?'#3b5bdb':INK};color:#fff;font-weight:900;font-size:16px;text-align:center;padding:8px 4px;letter-spacing:.5px">TOPILSIN!</div><div style="flex:1;display:flex;flex-direction:column;justify-content:space-around;padding:6px 8px">${ks.map((k,i)=>`<div style="display:flex;align-items:center;gap:5px;font-size:13px;font-weight:800;color:${INK};white-space:nowrap"><span style="width:14px;height:14px;border:2.5px solid ${col?'#3b5bdb':INK};border-radius:4px;background:#fff;flex:none"></span><img src="${IM.replace('.webp','_i/')+i}.webp" width="36" height="36" alt="" style="flex:none;border-radius:50%;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.3);background:#fff">${E(ICO[k][1])}</div>`).join('')}</div></div>`;
  const sub=`${T.n} · ${{oson:'Oson',orta:'Oʻrta',qiyin:'Qiyin'}[lv]} · Variant № ${o.seed}`,wrap=(a,b)=>`<div style="display:flex;gap:10px;align-items:stretch">${a}${b}</div>`;
  const pages=[matHead('Yashirin buyumlarni top',sub)+`<div style="display:flex;gap:10px;align-items:stretch;margin-top:6px"><div style="flex:1">${svg(false)}</div>${(FX?stripFX:strip)}</div>`+matName(true)];
  if(o.kalit==='1')pages.push(matHead('Yashirin buyumlar — javob',sub)+`<div style="display:flex;gap:10px;align-items:stretch;margin-top:6px"><div style="flex:1">${svg(true)}</div>${FX?stripFX:strip}</div>`);
  return pages}
const yScenes=c=>Object.keys(THM).filter(k=>c?(THM[k].img&&THM[k].fx):THM[k].imgBW);
function genYashirin(o){if(o.mavzu==='shakllar')return genYashirinShakl(o);const L=yScenes(o.rang==='1');if(L.length&&!L.includes(o.mavzu))o=Object.assign({},o,{mavzu:L[0]});return genSahna(o)}
reg('yashirin',{e:'🕵️',n:'Yashirin buyumlarni top',d:'Chiziqli sahna (dengiz tubi, bogʻ, kosmos) ichiga yashiringan buyumlarni topish. Oq-qora yoki rangli, 3 daraja, javoblar bilan.',c:'#862e9c'},
  {mavzu:'kosmos',rang:'1',daraja:'orta',soni:'12',kalit:'1'},genYashirin,
  (o,F)=>F.two(F.sel('mavzu','Sahna',yScenes(o.rang==='1').map(k=>[k,THM[k].n]).concat([['shakllar','Rangli shakllar (oddiy)']])),F.sel('daraja','Daraja',[['oson','Oson'],['orta','Oʻrta'],['qiyin','Qiyin']]))+F.two((o.mavzu==='shakllar'?F.num('soni','Buyumlar soni (3–10)',3,10):F.num('soni','Buyumlar soni (6–16)',6,16)),F.sel('rang','Rasm',[['0','Oq-qora (boʻyash uchun)'],['1','Rangli']]))+F.chk('kalit','2-betda javob')+F.seed(),
  o=>`Yashirin buyumlarni top (${{oson:'oson',orta:'oʻrta',qiyin:'qiyin'}[o.daraja]||''})`);

/* ===================== 2. DIPLOM ===================== */
const DIP={diplom:['DIPLOM','Ushbu diplom bilan','taqdirlanadi.'],minnat:['MINNATDORCHILIK XATI','Hurmatli',''],yorliq:['FAXRIY YORLIQ','Ushbu faxriy yorliq bilan','taqdirlanadi.']};
const DIPWHY={diplom:'aʼlo oʻqishi va faolligi uchun',minnat:'faol ishtirokingiz va beminnat yordamingiz uchun',yorliq:'oʻqishdagi yuqori natijalari va namunali xulqi uchun'};
const DCOL={oltin:['#b8860b','#fffaeb','#e8c766'],kok:['#1864ab','#f1f8ff','#74c0fc'],yashil:['#2b8a3e','#f2fcf4','#8ce99a'],qizil:['#a61e1e','#fff6f6','#ffa8a8']};
function genDiplom(o){const tur=DIP[o.tur]?o.tur:'diplom',T=DIP[tur],[c,bg,lt]=DCOL[o.rang]||DCOL.oltin,nm=(o.ism||'').trim(),sch=(o.maktab||'').trim(),yr=(o.yil||'').trim();
  const why=((o.sabab||'').trim()||DIPWHY[tur]).replace(/[’'`]/g,'ʼ');
  // burchak naqshi
  const corner=(tr)=>`<svg viewBox="0 0 100 100" width="92" height="92" style="position:absolute;${tr}" aria-hidden="true"><path d="M6 94 V30 Q6 6 30 6 H94" fill="none" stroke="${c}" stroke-width="3"/><path d="M16 94 V36 Q16 16 36 16 H94" fill="none" stroke="${lt}" stroke-width="2"/><circle cx="30" cy="30" r="7" fill="${c}"/><path d="M30 18 L33 27 L42 30 L33 33 L30 42 L27 33 L18 30 L27 27Z" fill="${bg}"/></svg>`;
  const medal=`<svg viewBox="-70 -70 140 170" width="128" height="155" aria-hidden="true">
    <path d="M-30 30 L-48 96 L-26 84 L-14 104 L4 40Z" fill="${c}" opacity=".85"/><path d="M30 30 L48 96 L26 84 L14 104 L-4 40Z" fill="${c}"/>
    ${Array.from({length:24},(_,i)=>{const t=i*Math.PI/12;return `<circle cx="${(58*Math.cos(t)).toFixed(1)}" cy="${(58*Math.sin(t)).toFixed(1)}" r="9" fill="${c}"/>`}).join('')}
    <circle r="56" fill="${c}"/><circle r="47" fill="none" stroke="${bg}" stroke-width="3"/><circle r="41" fill="none" stroke="${lt}" stroke-width="1.5"/>
    <polygon points="0,-30 7,-9 29,-9 11,4 18,26 0,13 -18,26 -11,4 -29,-9 -7,-9" fill="${bg}"/></svg>`;
  const nameLine=`<div style="font-size:${nm.length>28?34:42}px;font-weight:900;color:#1d2433;border-bottom:2.5px solid #1d2433;min-width:80%;padding:18px 0 4px;line-height:1.15">${nm?E(nm)+(tur==='minnat'?'!':''):'&nbsp;'}</div>${nm?'':'<div style="font-size:14px;color:#777;margin-top:4px">(ism va familiya)</div>'}`;
  const body=tur==='minnat'
    ?`<div style="font-size:21px;font-weight:600;color:#444;line-height:1.55;max-width:86%;margin-top:22px">Sizga <b style="color:#1d2433">${E(why)}</b><br>samimiy minnatdorchilik bildiramiz.</div>`
    :`<div style="font-size:25px;font-weight:800;color:#1d2433;line-height:1.4;max-width:86%;margin-top:22px">${E(why)}</div><div style="font-size:21px;font-weight:700;color:#555;margin-top:8px">${T[2]}</div>`;
  return[`<div style="position:relative;box-sizing:border-box;height:985px;border:3px solid ${c};outline:1.5px solid ${c};outline-offset:-12px;background:${bg};padding:56px 56px 44px;display:flex;flex-direction:column;align-items:center;text-align:center;overflow:hidden">
    ${corner('left:14px;top:14px')}${corner('right:14px;top:14px;transform:scaleX(-1)')}${corner('left:14px;bottom:14px;transform:scaleY(-1)')}${corner('right:14px;bottom:14px;transform:scale(-1,-1)')}
    <svg viewBox="-50 -50 100 100" width="520" height="520" style="position:absolute;left:50%;top:52%;transform:translate(-50%,-50%);opacity:.05" aria-hidden="true"><polygon points="0,-46 11,-15 44,-14 18,6 27,38 0,19 -27,38 -18,6 -44,-14 -11,-15" fill="${c}"/></svg>
    <div style="position:relative;display:flex;flex-direction:column;align-items:center;width:100%;height:100%">
    <div style="font-size:18px;font-weight:800;color:#555;letter-spacing:.5px;min-height:24px">${E(sch)}</div>
    <div style="margin-top:10px">${medal}</div>
    <div style="font-size:${T[0].length>10?40:64}px;font-weight:900;color:${c};letter-spacing:${T[0].length>10?2:6}px;line-height:1.05;margin-top:6px">${T[0]}</div>
    <div style="width:180px;height:3px;background:linear-gradient(90deg,transparent,${c},transparent);margin:14px 0 4px"></div>
    <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;padding-bottom:30px">
    <div style="font-size:22px;font-weight:700;color:#555">${T[1]}</div>
    ${nameLine}${body}</div>
    <div style="width:100%;display:grid;grid-template-columns:1fr auto 1fr;align-items:end;gap:16px;font-size:16px;font-weight:700;color:#333">
      <div style="text-align:left;line-height:2.1">Sana: ______________<br>${yr?E(yr)+' oʻquv yili':''}</div>
      <div style="width:84px;height:84px;border:2px dashed #999;border-radius:50%;display:grid;place-items:center;color:#999;font-size:14px">M.Oʻ.</div>
      <div style="text-align:right;line-height:2.1">Sinf rahbari: ______________<br>Direktor: ______________</div>
    </div></div></div>`]}
reg('diplom',{e:'🏆',n:'Diplom va minnatdorchilik',d:'Chop etishga tayyor diplom, minnatdorchilik xati va faxriy yorliq. Ism, sabab, maktab va rangni oʻzingiz kiritasiz.',c:'#e67700'},
  {tur:'diplom',rang:'oltin',ism:'',sabab:'',maktab:'',yil:''},genDiplom,
  (o,F)=>F.two(F.sel('tur','Hujjat',[['diplom','Diplom'],['minnat','Minnatdorchilik xati'],['yorliq','Faxriy yorliq']]),F.sel('rang','Rang',[['oltin','Oltin'],['kok','Koʻk'],['yashil','Yashil'],['qizil','Qizil']]))+F.txt('ism','Ism va familiya <em>(boʻsh qolsa — qoʻlda yoziladi)</em>',50)+F.txt('sabab','Nima uchun <em>(boʻsh qolsa — tayyor matn)</em>',90)+F.two(F.txt('maktab','Maktab',50),F.txt('yil','Oʻquv yili',12)),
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
/* ---- soʻzlar bankini kengaytirish: har mavzuda 15–40 tagacha ---- */
const THX={
 hayvon:[['🐯','yoʻlbars','tiger','тигр'],['🐼','panda','panda','панда'],['🐺','boʻri','wolf','волк'],['🦊','tulki','fox','лиса'],['🐸','baqa','frog','лягушка'],['🐐','echki','goat','коза'],['🐪','tuya','camel','верблюд'],['🐍','ilon','snake','змея'],['🐢','toshbaqa','turtle','черепаха'],['🦒','jirafa','giraffe','жираф'],['🦓','zebra','zebra','зебра'],['🐊','timsoh','crocodile','крокодил'],['🦘','kenguru','kangaroo','кенгуру'],['🐿️','olmaxon','squirrel','белка'],['🦔','kirpi','hedgehog','ёж'],['🦌','kiyik','deer','олень'],['🐓','xoʻroz','rooster','петух'],['🦆','oʻrdak','duck','утка'],['🦢','oqqush','swan','лебедь'],['🦅','burgut','eagle','орёл'],['🦉','boyoʻgʻli','owl','сова'],['🐝','asalari','bee','пчела'],['🦋','kapalak','butterfly','бабочка'],['🐌','shilliqqurt','snail','улитка'],['🐬','delfin','dolphin','дельфин'],['🐙','sakkizoyoq','octopus','осьминог'],['🦈','akula','shark','акула'],['🐁','sichqon','mouse','мышь'],['🐧','pingvin','penguin','пингвин'],['🐨','koala','koala','коала'],['🦛','begemot','hippo','бегемот'],['🦏','karkidon','rhino','носорог'],['🐜','chumoli','ant','муравей'],['🐳','kit','whale','кит'],['🦜','toʻtiqush','parrot','попугай'],['🐞','xonqizi','ladybug','божья коровка']],
 meva:[['🍍','ananas','pineapple','ананас'],['🥭','mango','mango','манго'],['🥝','kivi','kiwi','киви'],['🍈','qovun','melon','дыня'],['🥥','kokos','coconut','кокос'],['🍏','yashil olma','green apple','зелёное яблоко'],['🥑','avokado','avocado','авокадо'],['🥜','yeryongʻoq','peanut','арахис'],['🌰','kashtan','chestnut','каштан'],['🍅x','','','']].filter(x=>x[1]),
 sabzavot:[['🌶️','achchiq qalampir','chili pepper','острый перец'],['🥬','karam','cabbage','капуста'],['🥦','brokkoli','broccoli','брокколи'],['🍆','baqlajon','eggplant','баклажан'],['🧄','sarimsoq','garlic','чеснок'],['🍄','qoʻziqorin','mushroom','гриб'],['🍠','shirin kartoshka','sweet potato','батат'],['🎃','qovoq','pumpkin','тыква'],['🥗','salat','salad','салат']],
 rang:[['💗','pushti','pink','розовый'],['🥇','oltin','gold','золотой'],['🥈','kumush','silver','серебряный'],['🌫️','kulrang','gray','серый']],
 maktab:[['🖊️','ruchka','pen','ручка'],['🖍️','rangli qalam','crayon','цветной карандаш'],['🧮','hisoblagich','abacus','счёты'],['🔬','mikroskop','microscope','микроскоп'],['🌍','globus','globe','глобус'],['🗺️','xarita','map','карта'],['📐','burchaklik','set square','угольник'],['📎','skrepka','paper clip','скрепка'],['📌','knopka','pin','кнопка'],['📖','darslik','textbook','учебник'],['🔔','qoʻngʻiroq','bell','звонок'],['🎨','boʻyoqlar','paints','краски'],['🧑‍🏫','oʻqituvchi','teacher','учитель'],['📅','kalendar','calendar','календарь'],['💻','kompyuter','computer','компьютер']],
 oila:[['🧒','bola','child','ребёнок'],['👪','oila','family','семья'],['🧑‍🤝‍🧑','doʻst','friend','друг']],
 tana:[['💪','muskul','muscle','мышца'],['🧠','miya','brain','мозг'],['❤️','yurak','heart','сердце'],['🦴','suyak','bone','кость'],['👅','til','tongue','язык'],['☝️','barmoq','finger','палец'],['👍','bosh barmoq','thumb','большой палец'],['🙂','yuz','face','лицо'],['🧔','soqol','beard','борода']],
 tabiat:[['🌈','kamalak','rainbow','радуга'],['⚡','chaqmoq','lightning','молния'],['🌊','toʻlqin','wave','волна'],['🌋','vulqon','volcano','вулкан'],['🏔️','togʻ','mountain','гора'],['🌲','qaragʻay','pine tree','сосна'],['🍂','xazon','autumn leaves','листопад'],['🍃','barg','leaf','листок'],['🌷','lola','tulip','тюльпан'],['🌻','kungaboqar','sunflower','подсолнух'],['🌵','kaktus','cactus','кактус'],['🏜️','choʻl','desert','пустыня'],['🏝️','orol','island','остров'],['🌍','yer','Earth','Земля'],['🔥','olov','fire','огонь'],['💧','tomchi','drop','капля'],['🌪️','dovul','tornado','торнадо'],['⛄','qorboʻron','snowman','снеговик']],
 transport:[['🚕','taksi','taxi','такси'],['🚑','tez yordam','ambulance','скорая помощь'],['🚒','yongʻin mashinasi','fire truck','пожарная машина'],['🚓','politsiya mashinasi','police car','полицейская машина'],['🚜','traktor','tractor','трактор'],['🚁','vertolyot','helicopter','вертолёт'],['🚀','raketa','rocket','ракета'],['🏍️','mototsikl','motorcycle','мотоцикл'],['🛴','samokat','scooter','самокат'],['🚚','yuk mashinasi','truck','грузовик'],['🚤','katyor','motorboat','катер'],['⛵','yelkanli kema','sailboat','парусник'],['🚋','tramvay','tram','трамвай'],['🚇','metro','metro','метро'],['🛶','qayiq','canoe','лодка']],
 uy:[['🛋️','divan','sofa','диван'],['📺','televizor','television','телевизор'],['🔑','kalit','key','ключ'],['🕰️','devor soati','clock','часы'],['💡','lampochka','light bulb','лампочка'],['🚿','dush','shower','душ'],['🛁','vanna','bathtub','ванна'],['🥄','qoshiq','spoon','ложка'],['🍴','vilka','fork','вилка'],['☕','piyola','cup','чашка'],['🍳','tova','frying pan','сковорода'],['🧹','supurgi','broom','метла'],['🧺','savat','basket','корзина'],['📞','telefon','telephone','телефон'],['⏰','budilnik','alarm clock','будильник'],['🖼️','surat','picture','картина'],['🧸','oʻyinchoq','toy','игрушка']],
 son:[['0','nol','zero','ноль'],['11','oʻn bir','eleven','одиннадцать'],['12','oʻn ikki','twelve','двенадцать'],['13','oʻn uch','thirteen','тринадцать'],['14','oʻn toʻrt','fourteen','четырнадцать'],['15','oʻn besh','fifteen','пятнадцать'],['16','oʻn olti','sixteen','шестнадцать'],['17','oʻn yetti','seventeen','семнадцать'],['18','oʻn sakkiz','eighteen','восемнадцать'],['19','oʻn toʻqqiz','nineteen','девятнадцать'],['20','yigirma','twenty','двадцать'],['30','oʻttiz','thirty','тридцать'],['40','qirq','forty','сорок'],['50','ellik','fifty','пятьдесят'],['100','yuz','one hundred','сто']]
};
const THN={
 kiyim:['Kiyimlar',[['👕','futbolka','T-shirt','футболка'],['👖','shim','trousers','брюки'],['👗','koʻylak','dress','платье'],['🧥','kurtka','jacket','куртка'],['🧦','paypoq','socks','носки'],['👟','krossovka','sneakers','кроссовки'],['👞','tufli','shoes','туфли'],['🧢','kepka','cap','кепка'],['🎩','shlyapa','hat','шляпа'],['🧣','sharf','scarf','шарф'],['🧤','qoʻlqop','gloves','перчатки'],['👜','sumka','handbag','сумка'],['👓','koʻzoynak','glasses','очки'],['👔','kostyum koʻylagi','shirt','рубашка'],['👢','etik','boots','сапоги'],['💍','uzuk','ring','кольцо']]],
 kasb:['Kasblar',[['👨‍⚕️','shifokor','doctor','врач'],['👩‍🏫','oʻqituvchi (ayol)','teacher','учительница'],['👨‍🍳','oshpaz','cook','повар'],['👨‍🚒','oʻt oʻchiruvchi','firefighter','пожарный'],['👮','politsiyachi','police officer','полицейский'],['👨‍✈️','uchuvchi','pilot','лётчик'],['👨‍🌾','dehqon','farmer','фермер'],['👷','quruvchi','builder','строитель'],['👨‍🎨','rassom','artist','художник'],['👨‍🚀','kosmonavt','astronaut','космонавт'],['👨‍🔧','chilangar','mechanic','механик'],['👩‍🔬','olim','scientist','учёная'],['👨‍💻','dasturchi','programmer','программист'],['🕵️','detektiv','detective','детектив']]],
 ovqat:['Taomlar va ichimliklar',[['🍞','non','bread','хлеб'],['🍚','guruch','rice','рис'],['🍜','lagʻmon','noodles','лапша'],['🍲','shoʻrva','soup','суп'],['🥛','sut','milk','молоко'],['🧀','pishloq','cheese','сыр'],['🥚','tuxum','egg','яйцо'],['🍯','asal','honey','мёд'],['🍰','tort','cake','торт'],['🍪','pechenye','cookie','печенье'],['🍬','konfet','candy','конфета'],['🍦','muzqaymoq','ice cream','мороженое'],['🍕','pitsa','pizza','пицца'],['🍔','gamburger','hamburger','гамбургер'],['🍟','kartoshka fri','french fries','картофель фри'],['🥩','goʻsht','meat','мясо'],['🍗','tovuq goʻshti','chicken leg','куриная ножка'],['🧃','sharbat','juice','сок'],['🍵','choy','tea','чай'],['🥐','kruassan','croissant','круассан'],['🍫','shokolad','chocolate','шоколад'],['🥟','manti','dumplings','пельмени']]],
 sport:['Sport',[['⚽','futbol','football','футбол'],['🏀','basketbol','basketball','баскетбол'],['🏐','voleybol','volleyball','волейбол'],['🎾','tennis','tennis','теннис'],['🏓','stol tennisi','table tennis','настольный теннис'],['🥊','boks','boxing','бокс'],['🏊','suzish','swimming','плавание'],['🚴','velosport','cycling','велоспорт'],['🏋️','ogʻir atletika','weightlifting','тяжёлая атлетика'],['🤸','gimnastika','gymnastics','гимнастика'],['⛸️','konkida uchish','ice skating','катание на коньках'],['🎿','changʻi','skiing','лыжи'],['🥋','jang sanʼati','martial arts','боевые искусства'],['♟️','shaxmat','chess','шахматы'],['🏹','kamondan otish','archery','стрельба из лука'],['🏸','badminton','badminton','бадминтон'],['🏆','kubok','trophy','кубок'],['🥇x','','','']].filter(x=>x[1]).concat([['🏃','yugurish','running','бег'],['🤾','gandbol','handball','гандбол'],['⚾','beysbol','baseball','бейсбол'],['🏒','xokkey','hockey','хоккей']])]
};
(()=>{const seenE=new Set();Object.values(TH).forEach(v=>v[1].forEach(x=>seenE.add(x[0])));
  const add=(k,arr)=>{const th=TH[k];const have=new Set(th[1].map(x=>x[1]));arr.forEach(x=>{if(have.has(x[1])||seenE.has(x[0])&&!/^\d+$/.test(x[0]))return;have.add(x[1]);seenE.add(x[0]);th[1].push(x)})};
  Object.entries(THX).forEach(([k,a])=>add(k,a));
  Object.entries(THN).forEach(([k,v])=>{TH[k]=[v[0],[]];add(k,v[1])})})();

MAT2.TH=TH;MAT2.EMO=EMO;
function genLang(lang){const li=lang==='en'?2:3,LN=lang==='en'?'Ingliz tili':'Rus tili',LB=lang==='en'?'inglizcha':'ruscha';
  return function(o){const R=matRng(o.seed),all=Object.values(TH).flatMap(v=>v[1]),th=o.mavzu==='aralash'?['Aralash',all]:(TH[o.mavzu]||TH.hayvon),
    n=Math.min(num(o.soni,8,4,20),th[1].length),it=shuf(R,th[1]).slice(0,n),tur=['moslash','yoz','tarjima'].includes(o.tur)?o.tur:'moslash',sub=`${th[0]} · Variant № ${o.seed}`,L='ABCDEFGHIJKLMNOPQRST',big=x=>/^\d+$/.test(x)?`<b style="font-size:34px;line-height:1">${x}</b>`:`<span style="font-size:36px;line-height:1;font-family:${EMO}">${x}</span>`;
    const order=shuf(R,it.map((_,i)=>i)),pages=[];
    if(tur==='moslash'){const rh=Math.min(92,Math.floor(760/n)),bg=x=>/^\d+$/.test(x)?big(x):`<span style="font-size:${Math.round(rh*.62)}px;line-height:1;font-family:${EMO}">${x}</span>`;
      const left=it.map((x,i)=>`<div style="display:flex;align-items:center;gap:12px;height:${rh}px;border-bottom:1.5px dashed #bbb"><b style="width:26px;font-size:19px">${i+1}.</b>${bg(x[0])}<span style="margin-left:auto;font-size:19px;font-weight:800;color:#777">harf: _____</span></div>`).join(''),
        right=order.map((j,k)=>`<div style="display:flex;align-items:center;gap:10px;height:${rh}px;border-bottom:1.5px dashed #bbb;font-size:26px;font-weight:800"><b style="width:30px;color:#1971c2">${L[k]}</b>${E(it[j][li])}</div>`).join('');
      pages.push(matHead(LN+': rasmni soʻz bilan ula',sub)+`<p class="z-note">Har bir rasmga mos ${LB} soʻzni toping va uning harfini yozing.</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:26px">${'<div>'+left+'</div><div>'+right+'</div>'}</div>`+matName(true));
      if(o.kalit==='1')pages.push(matHead(LN+' — javoblar',sub)+`<ol class="z-ans" style="columns:2">${it.map((x,i)=>`<li><b>${L[order.indexOf(i)]}</b> — ${E(x[li])} (${E(x[1])})</li>`).join('')}</ol>`)}
    else if(tur==='yoz'){
      const cell=(x,ans)=>{const w=x[li],boxes=[...w].map((ch,k)=>ch===' '?'<span style="width:12px"></span>':`<span style="display:inline-block;width:30px;height:38px;border-bottom:3px solid #333;margin-right:4px;text-align:center;font-size:26px;font-weight:900;line-height:38px;color:${ans?'#1971c2':'#111'}">${(k===0||ans)?E(ch):''}</span>`).join('');return `<div style="border:2px solid #1d2433;border-radius:14px;padding:10px 12px;display:flex;align-items:center;gap:14px;break-inside:avoid">${big(x[0])}<div style="flex:1;overflow:hidden">${boxes}</div></div>`};
      const PP=10,chunks=[];for(let k=0;k<it.length;k+=PP)chunks.push(it.slice(k,k+PP));
      chunks.forEach((c,ci)=>pages.push(matHead(LN+': rasm tagiga soʻzni yoz'+(ci?' (davomi)':''),sub)+(ci?'':`<p class="z-note">Rasmga mos ${LB} soʻzni yozing. Birinchi harf berilgan.</p>`)+`<div style="display:grid;gap:10px">${c.map(x=>cell(x,false)).join('')}</div>`+(ci===chunks.length-1?matName(true):'')));
      if(o.kalit==='1')chunks.forEach((c,ci)=>pages.push(matHead(LN+' — javoblar'+(ci?' (davomi)':''),sub)+`<div style="display:grid;gap:10px">${c.map(x=>cell(x,true)).join('')}</div>`))}
    else{
      pages.push(matHead(LN+': tarjima qil',sub)+`<p class="z-note">Oʻzbekcha soʻzlarni ${LB} yozing.</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 26px">${it.map((x,i)=>`<div style="display:flex;align-items:baseline;gap:8px;font-size:22px;font-weight:800;padding:10px 0"><b style="width:28px">${i+1}.</b><span style="min-width:110px">${E(x[1])}</span><span style="flex:1;border-bottom:2px solid #555;height:24px"></span></div>`).join('')}</div>`+matName(true));
      if(o.kalit==='1')pages.push(matHead(LN+' — javoblar',sub)+`<ol class="z-ans" style="columns:2">${it.map(x=>`<li>${E(x[1])} — <b>${E(x[li])}</b></li>`).join('')}</ol>`)}
    return pages}}
const langForm=(o,F)=>F.two(F.sel('mavzu','Mavzu',[['aralash','🎲 Aralash'],...Object.entries(TH).map(([k,v])=>[k,v[0]])]),F.sel('tur','Topshiriq',[['moslash','Rasmni soʻz bilan ula'],['yoz','Rasm tagiga soʻzni yoz'],['tarjima','Oʻzbekchadan tarjima']]))+(()=>{const mx=o.mavzu==='aralash'||!TH[o.mavzu]?20:Math.min(20,TH[o.mavzu][1].length);return F.num('soni',`Soʻzlar soni (4–${mx})`,4,mx)+(mx<20?F.note(`Bu mavzuda ${mx} ta soʻz bor. Koʻproq kerak boʻlsa «Aralash»ni tanlang (20 tagacha).`):'')})()+F.chk('kalit','2-betda javoblar')+F.seed();
reg('ingliz',{e:'🔤',n:'Ingliz tili: soʻzlar',d:'Rasmli ingliz tili soʻzlari: rasmni soʻz bilan ulash, soʻz yozish, tarjima. 11 ta mavzu, javoblar bilan.',c:'#1864ab'},
  {mavzu:'hayvon',tur:'moslash',soni:'8',kalit:'1'},genLang('en'),langForm,o=>`Ingliz tili: ${(TH[o.mavzu]||['aralash'])[0]}`);
reg('rus',{e:'🔡',n:'Rus tili: soʻzlar',d:'Rasmli rus tili soʻzlari: rasmni soʻz bilan ulash, soʻz yozish, tarjima. 11 ta mavzu, javoblar bilan.',c:'#c92a2a'},
  {mavzu:'hayvon',tur:'moslash',soni:'8',kalit:'1'},genLang('ru'),langForm,o=>`Rus tili: ${(TH[o.mavzu]||['aralash'])[0]}`);
})();
