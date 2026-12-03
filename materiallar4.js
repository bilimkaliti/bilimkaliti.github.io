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
function genYashirin(o){const R=matRng(o.seed),lv=['oson','orta','qiyin'].includes(o.daraja)?o.daraja:'orta',n=num(o.soni,6,3,10),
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
reg('yashirin',{e:'🕵️',n:'Yashirin buyumlarni top',d:'Rangli shakllar orasiga yashiringan buyumlarni topish. 3 daraja, javob varagʻi bilan. Diqqat va kuzatuvchanlik uchun.',c:'#862e9c'},
  {daraja:'orta',soni:'6',kalit:'1'},genYashirin,
  (o,F)=>F.two(F.sel('daraja','Daraja',[['oson','Oson'],['orta','Oʻrta'],['qiyin','Qiyin']]),F.num('soni','Buyumlar soni',3,10))+F.chk('kalit','2-betda javob')+F.seed(),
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
