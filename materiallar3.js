/* Bilim Kaliti — Materiallar: ona tili, oʻqish, topishmoq va maqol, hisobot, ragʻbat, rasmli kartochkalar.
   Matnlar (diktant, oʻqish, topishmoq, maqol) nashrdan oldin muallif tomonidan oʻqib chiqilishi kerak. */
(function(){
'use strict';
if(typeof MATS==='undefined'||!window.MAT2)return;
const {reg,mkF}=window.MAT2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pick=(R,a)=>a[Math.floor(R()*a.length)];
const shuf=(R,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const num=(v,d,a,b)=>clamp(parseInt(v)||d,a,b);
const E=s=>esc(String(s));
const CSS=(sel,body)=>sel.split(',').map(s=>`.a4 ${s.trim()},.a4p ${s.trim()}`).join(',')+`{${body}}`;
const st=document.createElement('style');
st.textContent=[
 CSS('.y-tile','display:inline-block;border:2px solid #1d2433;border-radius:10px;padding:2px 11px;margin:0 5px 4px 0;font-size:21px;font-weight:900;background:#fff7d6'),
 CSS('.y-ln','border-bottom:1.6px solid #555;height:34px'),
 CSS('.y-txt','font-size:21px;line-height:1.75;font-weight:600;margin:0;text-align:justify'),
 CSS('.y-q','font-size:17px;font-weight:800;margin:14px 0 0'),
 CSS('.y-cut','border:2px dashed #999;border-radius:14px;break-inside:avoid;position:relative'),
 CSS('.y-st','display:grid;gap:0'),
 CSS('.y-tb','width:100%;border-collapse:collapse;font-size:15px;font-weight:700'),
 CSS('.y-tb th,.y-tb td','border:1.6px solid #555;padding:4px 6px;vertical-align:middle'),
 CSS('.y-tb th','background:#f1ecdf;font-weight:900')
].join('\n');
document.head.appendChild(st);
const lines=(n,h)=>Array.from({length:n},()=>`<div class="y-ln"${h?` style="height:${h}px"`:''}></div>`).join('');

/* =====================================================================
   1. BOʻGʻINLARDAN SOʻZ TUZ / SOʻZDAGI XATONI TOP
   ===================================================================== */
const SYL=[['o','na'],['o','ta'],['mak','tab'],['ki','tob'],['daf','tar'],['qa','lam'],['ol','ma'],['tar','vuz'],['u','zum'],['sab','zi'],['po','mi','dor'],['ba','liq'],['kap','tar'],['may','mun'],['sich','qon'],['tul','ki'],['oʻ','qi','tuv','chi'],['oʻ','quv','chi'],['us','toz'],['dos','ka'],['port','fel'],['chiz','gʻich'],['oʻ','chir','gʻich'],['ruch','ka'],['ba','hor'],['qu','yosh'],['yul','duz'],['dar','yo'],['sha','har'],['qish','loq'],['ma','shi','na'],['av','to','bus'],['ve','lo','si','ped'],['choy','nak'],['pi','yo','la'],['qoʻ','shiq'],['bu','lut'],['gi','lam'],['qo','vun'],['a','nor'],['be','hi'],['shaf','to','li'],['ku','chuk'],['mu','shuk'],['to','vuq'],['qoʻ','zi','choq'],['lay','lak'],['da','raxt'],['qa','lam','pir'],['ka','ram'],['bod','ring'],['pi','yoz']];
function wrongWord(R,w){const c=w.split(''),ok=i=>c[i]&&c[i]!=='ʻ'&&c[i+1]!=='ʻ'&&c[i-1]!=='ʻ',V='aeiou',sw=[],vw=[],db=[],dr=[];
  for(let i=1;i<c.length-1;i++)if(ok(i)&&ok(i+1)&&c[i]!==c[i+1])sw.push(()=>{const d=c.slice();[d[i],d[i+1]]=[d[i+1],d[i]];return d.join('')});
  for(let i=0;i<c.length;i++)if(V.includes(c[i])&&ok(i))vw.push(()=>{const d=c.slice();d[i]=pick(R,V.split('').filter(x=>x!==c[i]));return d.join('')});
  for(let i=1;i<c.length;i++)if(!V.includes(c[i])&&ok(i))db.push(()=>{const d=c.slice();d.splice(i,0,c[i]);return d.join('')});
  if(c.length>4)for(let i=1;i<c.length-1;i++)if(ok(i))dr.push(()=>{const d=c.slice();d.splice(i,1);return d.join('')});
  const groups=[[vw,.4],[db,.25],[dr,.25],[sw,.1]].filter(g=>g[0].length);let out=w,t=0;
  while(out===w&&t++<10){let x=R()*groups.reduce((a,g)=>a+g[1],0),g=groups[groups.length-1][0];for(const q of groups){if((x-=q[1])<=0){g=q[0];break}}out=pick(R,g)()}
  return out}
function genBogin(o){const R=matRng(o.seed),n=num(o.soni,16,6,20),tur=o.tur==='xato'?'xato':'tuz';
  let pool=SYL.filter(w=>o.uzun==='qisqa'?w.length===2:o.uzun==='uzun'?w.length>=3:true);if(pool.length<n)pool=SYL;
  const items=shuf(R,pool).slice(0,n).map(sy=>{const word=sy.join('');let sh=sy.slice(),t=0;if(tur==='tuz')do{sh=shuf(R,sy)}while(sh.join('')===word&&t++<6);return{sy,word,sh,wrong:tur==='xato'?wrongWord(R,word):''}});
  const card=(x,i)=>tur==='tuz'?`<div class="z-card"><b>${i+1}.</b> ${x.sh.map(s=>`<span class="y-tile">${E(s)}</span>`).join('')}<div style="margin-top:2px;font-size:14px;color:#444">Soʻz: <span class="bl" style="min-width:210px"></span></div></div>`
    :`<div class="z-card"><b>${i+1}.</b> <span style="font-size:23px;font-weight:900;letter-spacing:.5px">${E(x.wrong)}</span><div style="margin-top:4px;font-size:14px;color:#444">Toʻgʻrisi: <span class="bl" style="min-width:190px"></span></div></div>`;
  const sub=(tur==='tuz'?'Boʻgʻinlardan soʻz tuzing':'Xatoni toping')+' · Variant № '+o.seed;
  const pages=[matHead(tur==='tuz'?'Boʻgʻinlardan soʻz tuz':'Soʻzdagi xatoni top',sub)+`<p class="z-note">${tur==='tuz'?'Boʻgʻinlarni tartib bilan joylab, soʻzni yozing.':'Har bir soʻzda bitta xato bor. Xatoni toping va soʻzni toʻgʻri yozing.'}</p><div class="z-grid2">${items.map(card).join('')}</div>`+matName(true)];
  if(o.kalit==='1')pages.push(matHead('Javoblar',sub)+`<ol class="z-ans">${items.map(x=>`<li><b>${E(tur==='tuz'?x.sy.join(' – '):x.word)}</b>${tur==='tuz'?` → ${E(x.word)}`:` <span style="color:#777">(xato: ${E(x.wrong)})</span>`}</li>`).join('')}</ol>`);
  return pages}
reg('bogin',{e:'🔤',n:'Boʻgʻinlardan soʻz / xatoni top',d:'Aralash boʻgʻinlardan soʻz tuzish yoki soʻzdagi xatoni topib toʻgʻri yozish. 1–4-sinflar uchun.',c:'#2f9e44'},
  {tur:'tuz',uzun:'aralash',soni:'16',kalit:'1'},genBogin,
  (o,F)=>F.two(F.sel('tur','Topshiriq',[['tuz','Boʻgʻinlardan soʻz tuz'],['xato','Soʻzdagi xatoni top']]),F.sel('uzun','Soʻz uzunligi',[['aralash','Aralash'],['qisqa','2 boʻgʻinli (1-sinf)'],['uzun','3–4 boʻgʻinli']]))+F.num('soni','Soʻzlar soni',6,20)+F.chk('kalit','2-betda javoblar')+F.seed()+F.note('Boʻgʻin boʻlinishini nashrdan oldin tekshirib oling.'),
  o=>o.tur==='xato'?'Soʻzdagi xatoni top':'Boʻgʻinlardan soʻz tuz');

/* =====================================================================
   2. OʻQISH MATNI + SAVOLLAR / DIKTANT
   ===================================================================== */
const TX=[
 {id:'bahor',t:'Bahor',g:'1–2',x:'Bahor keldi. Quyosh issiq nur sochadi. Qorlar erib, daryolarga qoʻshildi. Daraxtlar kurtak chiqardi. Qaldirgʻochlar issiq yurtlardan qaytib keldi. Bogʻlarda gullar ochildi. Dehqonlar dalaga chiqdi. Bolalar bahordan quvonmoqda.',
  q:[['Bahorda quyosh qanday nur sochadi?','Issiq nur sochadi.'],['Qorlar erib, qayerga qoʻshildi?','Daryolarga.'],['Qaysi qushlar qaytib keldi?','Qaldirgʻochlar.'],['Dehqonlar qayerga chiqdi?','Dalaga.'],['Matnga boshqa sarlavha oʻylab toping.','Javob erkin.']]},
 {id:'oila',t:'Mening oilam',g:'1–2',x:'Mening oilam katta. Oilamizda besh kishimiz: dadam, oyim, akam, singlim va men. Dadam shifokor, oyim oʻqituvchi. Akam maktabda oʻqiydi. Singlim hali kichkina. Kechqurun hammamiz birga ovqatlanamiz. Men oilamni juda yaxshi koʻraman.',
  q:[['Oilada necha kishi bor?','Besh kishi.'],['Dadasi kim boʻlib ishlaydi?','Shifokor.'],['Oyisi kim boʻlib ishlaydi?','Oʻqituvchi.'],['Singlisi nega maktabga bormaydi?','Hali kichkina.'],['Kechqurun oila nima qiladi?','Birga ovqatlanadi.']]},
 {id:'kuz',t:'Kuz',g:'1–2',x:'Kuz keldi. Barglar sargʻaydi va yerga toʻkildi. Osmonni bulut qopladi, yomgʻir yogʻadi. Qushlar issiq yurtlarga uchib ketmoqda. Bogʻlarda meva-chevalar pishdi. Dehqonlar hosil yigʻmoqda. Bolalar issiq kiyim kiyib maktabga boradi.',
  q:[['Kuzda barglar qanday rangga kiradi?','Sargʻayadi.'],['Osmonni nima qopladi?','Bulut.'],['Qushlar qayerga uchib ketmoqda?','Issiq yurtlarga.'],['Dehqonlar nima qilmoqda?','Hosil yigʻmoqda.'],['Bolalar nima kiyadi?','Issiq kiyim.']]},
 {id:'kitob',t:'Kitob — doʻstim',g:'1–2',x:'Kitob eng yaxshi doʻst. U sizga yangi narsalarni oʻrgatadi. Kitob oʻqigan bola koʻp biladi. Men har kuni kamida oʻn bet kitob oʻqiyman. Kitoblarimni toza saqlayman, ularni yirtmayman. Sizga ham kitob oʻqishni maslahat beraman.',
  q:[['Kitob kim bilan taqqoslangan?','Eng yaxshi doʻst bilan.'],['Kitob nimani oʻrgatadi?','Yangi narsalarni.'],['Bola har kuni nechta bet oʻqiydi?','Kamida oʻn bet.'],['Kitoblarni qanday saqlash kerak?','Toza saqlash, yirtmaslik.'],['Siz qaysi kitobni yaxshi koʻrasiz? Nima uchun?','Javob erkin.']]},
 {id:'quyon',t:'Quyon va toshbaqa',g:'3–4',x:'Bir kuni quyon toshbaqani masxara qildi: — Sen juda sekin yurasan! Toshbaqa jilmaydi: — Keling, musobaqalashamiz. Hayvonlar yigʻildi. Musobaqa boshlandi. Quyon tez yugurib ketdi va yoʻlda uxlab qoldi. Toshbaqa esa toʻxtamay, sekin-asta yurdi. U marraga birinchi yetib keldi. Quyon uygʻonib, uyalib qoldi.',
  q:[['Quyon toshbaqani nega masxara qildi?','Sekin yurgani uchun.'],['Toshbaqa quyonga nima taklif qildi?','Musobaqalashishni.'],['Quyon nega yutqazdi?','Yoʻlda uxlab qoldi.'],['Toshbaqa qanday yurdi?','Toʻxtamay, sekin-asta.'],['Bu hikoya bizga nimani oʻrgatadi?','Magʻrur boʻlmaslikni, tinmay harakat qilishni.']]},
 {id:'suv',t:'Suv — hayot manbai',g:'3–4',x:'Suv — hayot manbai. Suvsiz hech bir tirik jon yashay olmaydi. Odamlar suvni ichadi, yuvinadi, ekinlarni sugʻoradi. Suv sekin-asta kamayib bormoqda, shuning uchun uni tejash kerak. Yuvinib boʻlgach, kranni mahkam yoping. Suvni isrof qilmang! Har bir tomchi qadrlidir.',
  q:[['Suvsiz kimlar yashay olmaydi?','Hech bir tirik jon.'],['Odamlar suvni nima uchun ishlatadi?','Ichadi, yuvinadi, ekinlarni sugʻoradi.'],['Suvni nima uchun tejash kerak?','Chunki u kamayib bormoqda.'],['Yuvinib boʻlgach nima qilish kerak?','Kranni yopish.'],['Suvni tejash uchun yana qanday maslahat berasiz?','Javob erkin.']]},
 {id:'vatan',t:'Oʻzbekiston — Vatanim',g:'3–4',x:'Oʻzbekiston — mening Vatanim. Poytaxtimiz — Toshkent shahri. Mamlakatimizda ulkan togʻlar, keng dalalar va mehnatsevar odamlar bor. Bizning yurtimizda koʻp millat vakillari tinch-totuv yashaydi. Oʻzbek xalqi mehmondoʻst. Vatanni sevish va asrash — har bir insonning burchi.',
  q:[['Oʻzbekistonning poytaxti qaysi shahar?','Toshkent.'],['Mamlakatimizda qanday tabiat bor?','Togʻlar va keng dalalar.'],['Yurtimizda qanday xalqlar yashaydi?','Koʻp millat vakillari tinch-totuv yashaydi.'],['Oʻzbek xalqi qanday xalq?','Mehmondoʻst.'],['Vatanni sevish nima degani? Oʻz fikringizni yozing.','Javob erkin.']]},
 {id:'sayohat',t:'Ekskursiya',g:'3–4',x:'Bugun sinfimiz bilan botanika bogʻiga ekskursiyaga bordik. Bogʻda turli daraxtlar va gullar bor edi. Oʻqituvchimiz har bir oʻsimlik haqida qiziqarli maʼlumot berdi. Biz rasmga tushdik va daftarlarimizga yozib oldik. Qaytishda hammamiz charchadik, lekin juda xursand edik.',
  q:[['Sinf qayerga ekskursiyaga bordi?','Botanika bogʻiga.'],['Bogʻda nimalar bor edi?','Turli daraxtlar va gullar.'],['Oʻqituvchi nima qildi?','Oʻsimliklar haqida maʼlumot berdi.'],['Bolalar nima qildi?','Rasmga tushdi, daftarga yozib oldi.'],['Qaytishda bolalar qanday edi?','Charchagan, lekin xursand.']]}
];
function genMatn(o){const T=TX.find(t=>t.id===o.id)||TX[0],sub=`${T.g}-sinflar · Variant: ${T.t}`;
  if(o.tur==='diktant'){const words=T.x.split(/\s+/).length;
    const teach=matHead('Diktant — oʻqituvchi uchun',`${T.t} · ${words} ta soʻz`)+`<p class="z-note">Matnni 3 marta oʻqing: birinchi marta — butun matn, ikkinchi marta — gaplab, uchinchi marta — tekshirish uchun.</p><p class="y-txt" style="font-size:24px">${E(T.x)}</p>`;
    const stu=matHead('Diktant',T.t)+`<div style="display:flex;justify-content:space-between;font-size:15px;font-weight:700"><span>Ism: ________________________</span><span>Sana: ____________</span><span>Baho: ______</span></div>${lines(22,40)}`;
    return[teach,stu]}
  const pages=[matHead('Oʻqish va tushunish',T.t+' · '+T.g+'-sinf')+`<p class="y-txt">${E(T.x)}</p><div style="height:6px"></div>${T.q.map((q,i)=>`<p class="y-q">${i+1}. ${E(q[0])}</p>${lines(2,32)}`).join('')}`+matName(true)];
  if(o.kalit==='1')pages.push(matHead('Javoblar',T.t)+`<ol class="z-ans" style="columns:1">${T.q.map(q=>`<li>${E(q[0])}<br><b>${E(q[1])}</b></li>`).join('')}</ol>`);
  return pages}
reg('matn',{e:'📖',n:'Oʻqish matni va diktant',d:'Qisqa matn + 5 ta savol (matnni tushunish) yoki diktant: oʻqituvchi varagʻi va yozish uchun chiziqli varaq. 8 ta matn.',c:'#d6336c'},
  {id:'bahor',tur:'oqish',kalit:'1'},genMatn,
  (o,F)=>F.sel('id','Matn',TX.map(t=>[t.id,`${t.t} (${t.g}-sinf)`]))+F.sel('tur','Varaq turi',[['oqish','Oʻqish va savollar'],['diktant','Diktant']])+(o.tur==='diktant'?'':F.chk('kalit','2-betda javoblar'))+F.note('Matnlar sodda, 1–4-sinflar uchun yozilgan. Ishlatishdan oldin oʻzingiz oʻqib chiqing.'),
  o=>`${o.tur==='diktant'?'Diktant':'Oʻqish matni'}: ${(TX.find(t=>t.id===o.id)||TX[0]).t}`);

/* =====================================================================
   3. TOPISHMOQ, MAQOL VA HA/YOʻQ KARTOCHKALARI
   ===================================================================== */
const RID=[['Yumaloq, qizil yoki sariq, shoxda oʻsadi, ichida urugʻi bor. Yeb koʻring — shirin!','Olma'],['Uyi yoʻq, lekin yelkasida uy koʻtarib yuradi. Juda sekin yuradi.','Toshbaqa'],['Tik-tik deydi, lekin jonli emas. Strelkalari bor, vaqtni koʻrsatadi.','Soat'],['Varaqlari bor, ammo daraxt emas. Gapiradi, ogʻzi yoʻq. Uni oʻqisang, koʻp narsa bilib olasan.','Kitob'],['Kunduzi osmonda porlaydi va issiq beradi. Kechasi koʻrinmaydi.','Quyosh'],['Yashil, yirik, ichi qizil, urugʻi qora. Yozda yeyiladi.','Tarvuz'],['Osmonda suzadi, yomgʻir yogʻdiradi, shakli oʻzgarib turadi.','Bulut'],['Uchi uchli, yupqa va uzun. U bilan yozaman, ammo siyohi yoʻq.','Qalam'],['Toʻrtta oyogʻi bor, lekin yurmaydi. Ustiga kitob va daftar qoʻyaman.','Stol'],['Kechasi uchadi, kunduzi uxlaydi. Koʻzlari katta, boshini aylantira oladi.','Boyqush'],['Ikki gʻildiragi bor. Pedal bosaman, yoqilgʻisi kerak emas.','Velosiped'],['Qishda yogʻadi, oppoq va sovuq. Bolalar undan odam yasaydi.','Qor']];
const MAQ=[['Birlashgan oʻzar,','birlashmagan toʻzar.'],['Mehnatning tagi —','rohat.'],['Yaxshi soʻz — jon ozigʻi,','yomon soʻz — jon qozigʻi.'],['Ona yurting omon boʻlsa,','rangi-roʻying somon boʻlmas.'],['Qush uyasida','koʻrganini qiladi.'],['Sabr tagi —','sariq oltin.'],['Bir yigitga yetmish hunar','ham oz.']];
const HY=[['Quyosh — yulduz.',1],['Baliqlar suvda yashaydi.',1],['Bir haftada 7 kun bor.',1],['Toshkent — Oʻzbekistonning poytaxti.',1],['Kapalak — hasharot.',1],['Yer Quyosh atrofida aylanadi.',1],['Uchburchakning 3 ta tomoni bor.',1],['Yilda 12 oy bor.',1],['Ari asal beradi.',1],['Suv 100 gradusda qaynaydi.',1],['Barcha qushlar uchadi.',0],['Baliq — sutemizuvchi hayvon.',0],['Yozdan keyin bahor keladi.',0],['Oy — yulduz.',0],['Kvadratning 5 ta tomoni bor.',0],['Dengiz suvi chuchuk.',0],['Hafta 10 kundan iborat.',0],['Barcha mevalar shirin.',0],['Samolyot suvda suzadi.',0],['Pingvin uchadi.',0]];
function genKarta(o){const R=matRng(o.seed),tur=['topishmoq','maqol','hayyo'].includes(o.tur)?o.tur:'topishmoq',sub='Variant № '+o.seed;
  if(tur==='topishmoq'){const n=num(o.soni,8,4,12),it=shuf(R,RID).slice(0,n),per=8,pages=[];
    for(let k=0;k<n;k+=per)pages.push(matHead('Topishmoqlar',sub)+`<div class="z-grid2" style="gap:12px">${it.slice(k,k+per).map((x,i)=>`<div class="y-cut" style="padding:14px 16px;min-height:200px"><b style="font-size:19px">${k+i+1}-topishmoq</b><p style="font-size:19px;font-weight:700;line-height:1.5;margin:8px 0">${E(x[0])}</p><div style="font-size:15px;color:#444">Javob: <span class="bl" style="min-width:150px"></span></div></div>`).join('')}</div>`);
    if(o.kalit==='1')pages.push(matHead('Topishmoqlar — javoblar',sub)+`<ol class="z-ans">${it.map(x=>`<li><b>${E(x[1])}</b></li>`).join('')}</ol>`);
    return pages}
  if(tur==='maqol'){const it=MAQ;return[matHead('Maqolni tugat',sub)+`<p class="z-note">Maqolning davomini eslab yozing.</p>${it.map((x,i)=>`<div class="y-cut" style="padding:12px 16px;margin:0 0 10px"><b style="font-size:19px">${i+1}.</b> <span style="font-size:20px;font-weight:800">${E(x[0])}</span><div class="y-ln" style="height:36px"></div></div>`).join('')}`+matName(true),
     ...(o.kalit==='1'?[matHead('Maqollar — javoblar',sub)+`<ol class="z-ans" style="columns:1">${it.map(x=>`<li>${E(x[0])} <b>${E(x[1])}</b></li>`).join('')}</ol>`]:[])]}
  const n=num(o.soni,12,6,16),it=shuf(R,HY).slice(0,n);
  return[matHead('Ha yoki yoʻq?',sub)+`<p class="z-note">Gapni oʻqing. Toʻgʻri boʻlsa «HA», notoʻgʻri boʻlsa «YOʻQ» ni aylantiring.</p>${it.map((x,i)=>`<div style="display:flex;align-items:center;gap:14px;border-bottom:1.5px solid #cfd5e3;padding:12px 2px"><b style="width:28px;font-size:19px">${i+1}.</b><span style="flex:1;font-size:20px;font-weight:700">${E(x[0])}</span><span style="border:2.4px solid #1d2433;border-radius:20px;padding:2px 16px;font-weight:900;font-size:17px">HA</span><span style="border:2.4px solid #1d2433;border-radius:20px;padding:2px 16px;font-weight:900;font-size:17px">YOʻQ</span></div>`).join('')}`+matName(true),
    ...(o.kalit==='1'?[matHead('Ha yoki yoʻq? — javoblar',sub)+`<ol class="z-ans" style="columns:1">${it.map(x=>`<li>${E(x[0])} — <b>${x[1]?'HA':'YOʻQ'}</b></li>`).join('')}</ol>`]:[])]}
reg('kartochka',{e:'🎴',n:'Topishmoq, maqol va «Ha/yoʻq»',d:'Topishmoq kartochkalari, maqolni tugatish va «Ha yoki yoʻq?» mantiqiy savollari. Javoblari bilan.',c:'#862e9c'},
  {tur:'topishmoq',soni:'8',kalit:'1'},genKarta,
  (o,F)=>F.sel('tur','Varaq turi',[['topishmoq','Topishmoq kartochkalari'],['maqol','Maqolni tugat'],['hayyo','Ha yoki yoʻq? (mantiqiy savollar)']])+(o.tur==='maqol'?'':F.num('soni','Soni',4,16))+F.chk('kalit','Javoblar varagʻi')+F.seed()+F.note('Topishmoq va savollar sodda qilib yozilgan. Nashrdan oldin oʻqib chiqing.'),
  o=>({topishmoq:'Topishmoq kartochkalari',maqol:'Maqolni tugat',hayyo:'Ha yoki yoʻq?'}[o.tur]||'Kartochkalar'));

/* =====================================================================
   4. MENING HISOBOTIM (haftalik oʻqish va oʻrganish)
   ===================================================================== */
function genHisobot(o){const days=['Dushanba','Seshanba','Chorshanba','Payshanba','Juma','Shanba','Yakshanba'],kit=o.tur!=='umumiy';
  const head=kit?['Kun','Oʻqigan kitobim','Betlar','Yangi nimani oʻrgandim?','Kayfiyatim']:['Kun','Bugun nima qildim?','Yangi nimani oʻrgandim?','Kayfiyatim'];
  const row=d=>`<tr style="height:62px"><th style="width:96px">${d}</th>${kit?'<td></td><td style="width:62px"></td><td></td>':'<td></td><td></td>'}<td style="width:96px;text-align:center;font-size:22px;letter-spacing:4px">☺ ☹</td></tr>`;
  return[matHead('Mening haftalik hisobotim',kit?'Kitob oʻqish va oʻrganish':'Oʻrganganlarim')+`<div style="display:flex;justify-content:space-between;font-size:16px;font-weight:700"><span>Ism: ______________________</span><span>Sinf: ______</span><span>Hafta: ____ dan ____ gacha</span></div>
   <table class="y-tb"><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr>${days.map(row).join('')}</table>
   <div style="font-size:16px;font-weight:800">Shu haftaning eng yaxshi ishim:</div>${lines(2,32)}<div style="font-size:16px;font-weight:800">Kelgusi hafta rejam:</div>${lines(2,32)}
   <div style="display:flex;justify-content:space-between;font-size:15px;font-weight:700;margin-top:auto"><span>Oʻqituvchi imzosi: ______________</span><span>Ota-ona imzosi: ______________</span></div>`]}
reg('hisobot',{e:'📒',n:'Mening hisobotim',d:'Haftalik varaq: kunlar boʻyicha oʻqigan kitob, yangi oʻrganganlari va kayfiyat. Oʻqituvchi va ota-ona imzosi bilan.',c:'#1c7ed6'},
  {tur:'kitob'},genHisobot,
  (o,F)=>F.sel('tur','Varaq turi',[['kitob','Kitob oʻqish hisoboti'],['umumiy','Umumiy: nimalarni oʻrgandim']])+F.note('Har hafta yangi nusxa chop eting — oʻquvchilar toʻldirib, dushanba kuni topshiradi.'),
  o=>'Mening haftalik hisobotim');

/* =====================================================================
   5. RAGʻBAT VOSITALARI
   ===================================================================== */
const STAR='<polygon points="0,-1 .2245,-.309 .951,-.309 .363,.118 .588,.809 0,.382 -.588,.809 -.363,.118 -.951,-.309 -.2245,-.309" ';
const starSvg=(x,y,r,fill,sw)=>`<g transform="translate(${x} ${y}) scale(${r})">${STAR}fill="${fill}" stroke="#1d2433" stroke-width="${(sw||2.5)/r}" stroke-linejoin="round"/></g>`;
const PRAISE=['Aʼlo!','Barakalla!','Zoʻr!','Aqlli!','Faol!','Ajoyib!','Mehnatsevar!','Tartibli!','Odobli!','Doʻstona!','Ijodkor!','Tirishqoq!'];
function genRagbat(o){const tur=['yulduz','sertifikat','stiker'].includes(o.tur)?o.tur:'yulduz';
  if(tur==='yulduz'){const N=num(o.kun,30,10,35),cols=7,rows=Math.ceil(N/cols),S=704/cols;let s=`<svg class="z-svg" viewBox="0 0 704 ${rows*S}" aria-hidden="true">`;
    for(let i=0;i<N;i++){const c=i%cols,r=Math.floor(i/cols),x=c*S+S/2,y=r*S+S/2;s+=starSvg(x,y-4,S*.4,'#fff',3)+`<text x="${x}" y="${y+S*.36}" text-anchor="middle" font-size="16" font-weight="800" font-family="Nunito,Arial,sans-serif" fill="#333">${i+1}</text>`}
    return[matHead('Yulduzcha jadvali',`${N} kunlik`)+`<div style="display:flex;justify-content:space-between;font-size:17px;font-weight:700"><span>Ism: ________________________</span><span>Oy: ____________</span></div><p class="z-note">Maqsadim: ______________________________________________</p><p class="z-note">Har bir yaxshi kun uchun yulduzchani boʻyang. Yulduzchalar koʻpaygan sari mukofot yaqinlashadi!</p>${s}</svg><p class="z-note" style="margin-top:auto">Mukofotim: ______________________________________________</p>`]}
  if(tur==='sertifikat'){const nm=String(o.ism||'').trim().slice(0,40),why=String(o.sabab||'').trim().slice(0,70)||'faolligi va tirishqoqligi uchun';
    return[`<div style="border:10px double #f5b301;border-radius:18px;padding:34px 36px;height:100%;display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px"><svg viewBox="-60 -60 120 120" width="190" height="190" aria-hidden="true">${starSvg(0,0,52,'#ffe066',4)}<text x="0" y="8" text-anchor="middle" font-size="26" font-weight="900" font-family="Nunito,Arial,sans-serif" fill="#1d2433">#1</text></svg>
      <div style="font-size:44px;font-weight:900;letter-spacing:1px">HAFTANING YULDUZI</div><div style="font-size:20px;font-weight:700;color:#555">sertifikati bilan taqdirlanadi</div>
      <div style="font-size:38px;font-weight:900;border-bottom:3px solid #333;min-width:70%;padding:30px 0 4px;margin-top:20px">${nm?E(nm):'&nbsp;'}</div><div style="font-size:15px;color:#666">(oʻquvchining ismi)</div>
      <div style="font-size:22px;font-weight:700;margin-top:14px;max-width:85%">${E(why)}</div>
      <div style="margin-top:auto;display:flex;justify-content:space-between;width:100%;font-size:17px;font-weight:700"><span>Sana: ______________</span><span>Oʻqituvchi: ______________</span></div></div>`]}
  const cells=PRAISE.map((p,i)=>`<div style="text-align:center"><svg viewBox="-60 -60 120 120" width="100%" style="max-width:200px" aria-hidden="true"><circle r="56" fill="#fff" stroke="#1d2433" stroke-width="3" stroke-dasharray="5 4"/>${starSvg(0,-14,26,'#ffe066',2.4)}<text x="0" y="34" text-anchor="middle" font-size="${p.length>10?13:p.length>7?16:19}" font-weight="900" font-family="Nunito,Arial,sans-serif" fill="#1d2433">${E(p)}</text></svg></div>`).join('');
  return[matHead('Ragʻbat stikerlari','Kesib oling va daftarga yopishtiring')+`<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px 10px;justify-items:center">${cells}</div>`]}
reg('ragbat',{e:'🏅',n:'Ragʻbat vositalari',d:'Yulduzcha jadvali, «Haftaning yulduzi» sertifikati va kesib olinadigan ragʻbat stikerlari.',c:'#f08c00'},
  {tur:'yulduz',kun:'30',ism:'',sabab:''},genRagbat,
  (o,F)=>F.sel('tur','Varaq turi',[['yulduz','Yulduzcha jadvali'],['sertifikat','«Haftaning yulduzi» sertifikati'],['stiker','Ragʻbat stikerlari (kesib olish uchun)']])+(o.tur==='yulduz'?F.num('kun','Kunlar soni',10,35):'')+(o.tur==='sertifikat'?F.txt('ism','Oʻquvchi ismi <em>(boʻsh qolsa — qoʻlda yoziladi)</em>',40)+F.txt('sabab','Nima uchun <em>(ixtiyoriy)</em>',70):'')+F.note('Alohida diplom kerak boʻlsa, oʻyinlar oxiridagi «diplom» tugmasidan foydalaning.'),
  o=>({yulduz:'Yulduzcha jadvali',sertifikat:'«Haftaning yulduzi» sertifikati',stiker:'Ragʻbat stikerlari'}[o.tur]||'Ragʻbat'));

/* =====================================================================
   6. RASMLI KARTOCHKALAR (emoji bilan)
   ===================================================================== */
const KT={
 hayvon:['Yovvoyi hayvonlar',[['🐘','fil'],['🦁','sher'],['🐻','ayiq'],['🦊','tulki'],['🐺','boʻri'],['🐒','maymun'],['🦒','jirafa'],['🐅','yoʻlbars'],['🦓','zebra'],['🐰','quyon'],['🐼','panda'],['🦘','kenguru']]],
 uyhayvon:['Uy hayvonlari',[['🐄','sigir'],['🐑','qoʻy'],['🐐','echki'],['🐴','ot'],['🐫','tuya'],['🐈','mushuk'],['🐕','it'],['🐓','xoʻroz'],['🐔','tovuq'],['🦆','oʻrdak']]],
 qush:['Qushlar',[['🦅','burgut'],['🦉','boyqush'],['🕊️','kaptar'],['🦜','toʻti'],['🦢','oqqush'],['🐧','pingvin'],['🦆','oʻrdak'],['🐦','chumchuq']]],
 meva:['Mevalar',[['🍎','olma'],['🍐','nok'],['🍇','uzum'],['🍊','apelsin'],['🍋','limon'],['🍉','tarvuz'],['🍓','qulupnay'],['🍒','gilos'],['🍑','shaftoli'],['🍌','banan'],['🍍','ananas'],['🥭','mango']]],
 sabzavot:['Sabzavotlar',[['🥕','sabzi'],['🍅','pomidor'],['🥒','bodring'],['🍆','baqlajon'],['🥔','kartoshka'],['🌽','makkajoʻxori'],['🧅','piyoz'],['🧄','sarimsoq'],['🌶️','qalampir']]],
 transport:['Transport',[['🚗','mashina'],['🚌','avtobus'],['🚆','poyezd'],['✈️','samolyot'],['🚢','kema'],['🚲','velosiped'],['🚁','vertolyot'],['🚜','traktor'],['🚑','tez yordam'],['🚒','yongʻin mashinasi'],['🚀','raketa']]],
 kiyim:['Kiyimlar',[['👕','futbolka'],['👖','shim'],['🧥','kurtka'],['🧦','paypoq'],['🧤','qoʻlqop'],['🧢','kepka'],['👗','koʻylak'],['👟','krossovka']]],
 fasl:['Fasllar',[['🌸','bahor'],['☀️','yoz'],['🍂','kuz'],['❄️','qish']]],
 kasb:['Kasblar',[['👩‍🏫','oʻqituvchi'],['🧑‍⚕️','shifokor'],['👨‍🍳','oshpaz'],['🧑‍🌾','dehqon'],['👷','quruvchi'],['🧑‍🚒','yongʻinchi'],['🧑‍✈️','uchuvchi'],['🎨','rassom']]],
 maktab:['Maktab buyumlari',[['📚','kitob'],['✏️','qalam'],['🎒','portfel'],['📏','chizgʻich'],['✂️','qaychi'],['🖍️','rangli qalam'],['📓','daftar']]]
};
function genRasmKarta(o){const T=KT[o.mavzu]||KT.hayvon,items=T[1],show=o.soz!=='0',per=8,pages=[],f="'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif";
  for(let k=0;k<items.length;k+=per){const part=items.slice(k,k+per);
    pages.push(matHead('Kartochkalar: '+T[0],'Kesib oling')+`<div style="display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:226px;gap:0;border:2px dashed #999">${part.map(x=>`<div style="border:1px dashed #999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px"><div style="font-size:112px;line-height:1.1;font-family:${f}">${x[0]}</div>${show?`<div style="font-size:34px;font-weight:900">${E(x[1])}</div>`:''}</div>`).join('')}</div>`)}
  return pages}
reg('rasmkarta',{e:'🃏',n:'Rasmli kartochkalar',d:'Hayvonlar, mevalar, sabzavotlar, transport, fasllar va boshqa mavzular boʻyicha rasmli soʻz kartochkalari.',c:'#0b7285'},
  {mavzu:'hayvon',soz:'1'},genRasmKarta,
  (o,F)=>F.sel('mavzu','Mavzu',Object.entries(KT).map(([k,v])=>[k,v[0]]))+F.chk('soz','Rasm tagida soʻz ham yozilsin')+F.note('Rasmlar qurilmangizdagi emoji shriftidan olinadi. Soʻzsiz variantda kartochkalar «rasmni soʻz bilan ula» oʻyini uchun ishlatiladi.'),
  o=>`Kartochkalar: ${(KT[o.mavzu]||KT.hayvon)[0]}`);
})();
