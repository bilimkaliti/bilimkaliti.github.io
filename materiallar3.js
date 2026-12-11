/* Bilim Kaliti — Materiallar: ona tili, oʻqish, topishmoq va maqol, hisobot, ragʻbat, rasmli kartochkalar.
   Matnlar (diktant, oʻqish, topishmoq, maqol) nashrdan oldin muallif tomonidan oʻqib chiqilishi kerak. */
(function(){
'use strict';
if(typeof MATS==='undefined'||!window.MAT2)return;
const {reg,mkF}=window.MAT2;
const ri=(R,a,b)=>a+Math.floor(R()*(b-a+1));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pick=(R,a)=>a[Math.floor(R()*a.length)];
const shuf=(R,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const num=(v,d,a,b)=>clamp(parseInt(v)||d,a,b);
const E=s=>esc(String(s));
const CSS=(sel,body)=>sel.split(',').map(s=>`.a4 ${s.trim()},.a4p ${s.trim()}`).join(',')+`{${body}}`;
const st=document.createElement('style');
st.textContent=[
 CSS('.y-tile','display:inline-block;border:2px solid #1d2433;border-radius:10px;padding:2px 11px;margin:0 5px 4px 0;font-size:21px;font-weight:900;background:#fff7d6'),
 CSS('.y-sm .y-tile','font-size:17px;padding:0 8px;margin:0 4px 2px 0'),
 CSS('.y-sm .z-card','padding:5px 10px'),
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
const SYL=[['o','na'],['o','ta'],['mak','tab'],['ki','tob'],['daf','tar'],['qa','lam'],['ol','ma'],['tar','vuz'],['u','zum'],['sab','zi'],['po','mi','dor'],['ba','liq'],['kap','tar'],['may','mun'],['sich','qon'],['tul','ki'],['oʻ','qi','tuv','chi'],['oʻ','quv','chi'],['us','toz'],['dos','ka'],['port','fel'],['chiz','gʻich'],['oʻ','chir','gʻich'],['ruch','ka'],['ba','hor'],['qu','yosh'],['yul','duz'],['dar','yo'],['sha','har'],['qish','loq'],['ma','shi','na'],['av','to','bus'],['ve','lo','si','ped'],['choy','nak'],['pi','yo','la'],['qoʻ','shiq'],['bu','lut'],['gi','lam'],['qo','vun'],['a','nor'],['be','hi'],['shaf','to','li'],['ku','chuk'],['mu','shuk'],['to','vuq'],['qoʻ','zi','choq'],['lay','lak'],['da','raxt'],['qa','lam','pir'],['ka','ram'],['bod','ring'],['pi','yoz'],['ra','qam'],['mi','sol'],['ja','vob'],['to','pish','moq'],['ha','yot'],['tu','xum'],['bo','la','lar'],['oʻ','yin'],['sa','mo','lyot'],['ke','ma'],['de','vor'],['pax','ta'],['chi','roq']];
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
  const pages=[matHead(tur==='tuz'?'Boʻgʻinlardan soʻz tuz':'Soʻzdagi xatoni top',sub)+`<p class="z-note">${tur==='tuz'?'Boʻgʻinlarni tartib bilan joylab, soʻzni yozing.':'Har bir soʻzda bitta xato bor. Xatoni toping va soʻzni toʻgʻri yozing.'}</p><div class="z-grid2${n>14?' y-sm':''}" style="${n>14?'gap:8px 14px':''}">${items.map(card).join('')}</div>`+matName(true)];
  if(o.kalit==='1')pages.push(matHead((tur==='tuz'?'Boʻgʻinlardan soʻz tuz':'Soʻzdagi xatoni top')+' — javoblar',sub)+`<ol class="z-ans">${items.map(x=>`<li><b>${E(tur==='tuz'?x.sy.join(' – '):x.word)}</b>${tur==='tuz'?` → ${E(x.word)}`:` <span style="color:#777">(xato: ${E(x.wrong)})</span>`}</li>`).join('')}</ol>`);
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
  q:[['Sinf qayerga ekskursiyaga bordi?','Botanika bogʻiga.'],['Bogʻda nimalar bor edi?','Turli daraxtlar va gullar.'],['Oʻqituvchi nima qildi?','Oʻsimliklar haqida maʼlumot berdi.'],['Bolalar nima qildi?','Rasmga tushdi, daftarga yozib oldi.'],['Qaytishda bolalar qanday edi?','Charchagan, lekin xursand.']]},
 {id:'qish',t:'Qish',g:'1–2',x:'Qish keldi. Havo sovuq. Koʻchalarga oppoq qor yogʻdi. Daraxtlar yalangʻoch qoldi. Bolalar qalin kiyim kiyib, maydonda qor odam yasadi. Ayrim qushlar issiq yurtlarga uchib ketdi. Biz uyda issiq choy ichdik.',
  q:[['Qishda havo qanday boʻladi?','Sovuq.'],['Koʻchalarga nima yogʻdi?','Oppoq qor.'],['Bolalar maydonda nima yasadi?','Qor odam.'],['Daraxtlar qanday boʻlib qoldi?','Yalangʻoch.'],['Matnga boshqa sarlavha oʻylab toping.','Javob erkin.']]},
 {id:'maktab',t:'Mening maktabim',g:'1–2',x:'Mening maktabim katta va chiroyli. Unda koʻp sinf xonalari bor. Men har kuni ertalab maktabga boraman. Oʻqituvchimiz bizga yangi narsalarni oʻrgatadi. Tanaffusda bolalar hovlida oʻynaydi. Men maktabimni yaxshi koʻraman.',
  q:[['Maktabim qanday?','Katta va chiroyli.'],['Men maktabga qachon boraman?','Har kuni ertalab.'],['Oʻqituvchi bizga nima oʻrgatadi?','Yangi narsalarni.'],['Tanaffusda bolalar qayerda oʻynaydi?','Hovlida.'],['Muallif maktabini qanday koʻradi?','Yaxshi koʻradi.']]},
 {id:'mushuk',t:'Mushukcha',g:'1–2',x:'Bizning uyimizda mushukcha bor. Uning ismi Duldul. U oq va yumshoq. Mushukcha sut ichishni yaxshi koʻradi. Kunduzi u quyoshda yotadi. Kechasi esa sichqon ovlaydi. Biz uni yaxshi koʻramiz va parvarish qilamiz.',
  q:[['Mushukchaning ismi nima?','Duldul.'],['U qanday rangda?','Oq.'],['U nimani ichishni yaxshi koʻradi?','Sut.'],['Kunduzi u nima qiladi?','Quyoshda yotadi.'],['Kechasi nima qiladi?','Sichqon ovlaydi.']]},
 {id:'dost',t:'Haqiqiy doʻst',g:'1–2',x:'Bobur va Sardor doʻst. Ular bir sinfda oʻqiydi. Bir kuni Bobur qalamini yoʻqotdi. Sardor oʻz qalamini unga berdi. Bobur xursand boʻldi va rahmat aytdi. Haqiqiy doʻst qiyin paytda yordam beradi.',
  q:[['Bobur va Sardor kim?','Doʻstlar.'],['Bobur nimasini yoʻqotdi?','Qalamini.'],['Sardor nima qildi?','Oʻz qalamini berdi.'],['Bobur nima dedi?','Rahmat dedi.'],['Haqiqiy doʻst qanday boʻladi?','Qiyin paytda yordam beradi.']]},
 {id:'navroz',t:'Navroʻz bayrami',g:'3–4',x:'Navroʻz — bahor bayrami. U har yili 21-martda nishonlanadi. Bu kuni kecha va kunduz teng boʻladi. Odamlar uylarni tozalaydi, bayram dasturxoni yozadi. Dasturxonda sumalak, halim va boshqa taomlar boʻladi. Maydonlarda sayillar oʻtkaziladi. Navroʻz xalqimizni birlashtiradi.',
  q:[['Navroʻz qaysi fasl bayrami?','Bahor bayrami.'],['U qachon nishonlanadi?','21-martda.'],['Navroʻzda dasturxonda qanday taomlar boʻladi?','Sumalak, halim va boshqalar.'],['Maydonlarda nima oʻtkaziladi?','Sayillar.'],['Navroʻz xalqni nima qiladi?','Birlashtiradi.']]},
 {id:'quyoshtizimi',t:'Quyosh tizimi',g:'3–4',x:'Quyosh tizimining markazida Quyosh joylashgan. Uning atrofida sakkizta sayyora aylanadi. Biz yashayotgan Yer Quyoshdan uchinchi oʻrinda turadi. Eng katta sayyora — Yupiter. Yerning bitta yoʻldoshi bor, u Oy deb ataladi. Sayyoralar Quyosh atrofida oʻz yoʻli boʻylab harakatlanadi.',
  q:[['Quyosh tizimining markazida nima bor?','Quyosh.'],['Nechta sayyora Quyosh atrofida aylanadi?','Sakkizta.'],['Yer Quyoshdan nechanchi oʻrinda?','Uchinchi.'],['Eng katta sayyora qaysi?','Yupiter.'],['Yerning yoʻldoshi nima deb ataladi?','Oy.']]},
 {id:'ari',t:'Mehnatkash ari',g:'3–4',x:'Ari — foydali hasharot. U gullardan shira yigʻib, asal tayyorlaydi. Arilar katta oilada yashaydi. Oilada ona ari, ishchi arilar va erkak arilar bor. Ishchi arilar uya quradi, asal yigʻadi va qurtlarni boqadi. Arilar gullarni changlatib, hosilni oshiradi.',
  q:[['Ari gullardan nima yigʻadi?','Shira.'],['Ari nima tayyorlaydi?','Asal.'],['Oilada qanday arilar bor?','Ona, ishchi va erkak arilar.'],['Ishchi arilar nima qiladi?','Uya quradi, asal yigʻadi, qurtlarni boqadi.'],['Arilar hosilga qanday foyda keltiradi?','Gullarni changlatib hosilni oshiradi.']]},
 {id:'ormon',t:'Oʻrmon — yer oʻpkasi',g:'3–4',x:'Oʻrmon — tabiatning boyligi. Daraxtlar havoni kislorod bilan toʻldiradi. Oʻrmonda koʻplab hayvonlar va qushlar yashaydi. Daraxt ildizlari tuproqni mustahkam ushlab turadi. Shuning uchun oʻrmonni asrash kerak. Biz har bahorda koʻchat ekishimiz mumkin.',
  q:[['Daraxtlar havoni nima bilan toʻldiradi?','Kislorod bilan.'],['Oʻrmonda kimlar yashaydi?','Hayvonlar va qushlar.'],['Daraxt ildizlari nima qiladi?','Tuproqni mustahkam ushlab turadi.'],['Nima uchun oʻrmonni asrash kerak?','U tabiatning boyligi, havoni tozalaydi.'],['Biz har bahorda nima ekishimiz mumkin?','Koʻchat.']]},
 {id:'uyim',t:'Mening uyim',g:'1–2',x:'Mening uyim katta emas, lekin juda shinam. Uyimizda toʻrtta xona bor. Hovlimizda olma daraxti oʻsadi. Bahorda u oppoq gul ochadi. Kuzda esa mazali olma beradi. Men uyimizni juda yaxshi koʻraman.',
  q:[['Uyimizda nechta xona bor?','Toʻrtta.'],['Hovlida qanday daraxt oʻsadi?','Olma daraxti.'],['Olma daraxti bahorda nima qiladi?','Oppoq gul ochadi.'],['Olma qachon pishadi?','Kuzda.'],['Muallif uyini qanday koʻradi?','Juda yaxshi koʻradi.']]},
 {id:'sabzi',t:'Sabzi',g:'1–2',x:'Dadam bogʻda sabzi ekdi. Biz uni har kuni sugʻordik. Bir necha hafta oʻtdi. Sabzining yashil barglari koʻrindi. Kuzda biz sabzini qazib oldik. Oyim undan mazali palov pishirdi.',
  q:[['Dadam bogʻda nima ekdi?','Sabzi.'],['Biz sabzini qanday parvarish qildik?','Har kuni sugʻordik.'],['Sabzining nimasi koʻrindi?','Yashil barglari.'],['Sabzini qachon qazib oldik?','Kuzda.'],['Oyim sabzidan nima pishirdi?','Palov.']]},
 {id:'tong',t:'Tong',g:'1–2',x:'Tong otdi. Osmon qizgʻish tusga kirdi. Qushlar chiyillay boshladi. Xoʻroz qichqirdi. Hamma uygʻondi. Yangi kun boshlandi.',
  q:[['Tong otganda osmon qanday tusga kirdi?','Qizgʻish.'],['Kim chiyillay boshladi?','Qushlar.'],['Kim qichqirdi?','Xoʻroz.'],['Hamma nima qildi?','Uygʻondi.'],['Nima boshlandi?','Yangi kun.']]},
 {id:'qaldirgoch',t:'Qaldirgʻoch',g:'1–2',x:'Bahorda qaldirgʻochlar issiq yurtdan qaytib keladi. Ular uy shiftiga loydan uya quradi. Uyada tuxum qoʻyadi. Tuxumdan jajji polaponlar chiqadi. Qaldirgʻochlar hasharotlarni tutib, polaponlarini boqadi.',
  q:[['Qaldirgʻochlar qachon qaytib keladi?','Bahorda.'],['Ular uyani nimadan quradi?','Loydan.'],['Tuxumdan kimlar chiqadi?','Polaponlar.'],['Qaldirgʻochlar polaponlarini nima bilan boqadi?','Hasharotlar bilan.'],['Ular uyani qayerga quradi?','Uy shiftiga.']]},
 {id:'non',t:'Non',g:'1–2',x:'Non — bizning aziz taomimiz. Uni bugʻdoydan olingan undan pishiradilar. Dehqon bugʻdoy ekadi va hosilini yigʻadi. Novvoy xamir qoradi va tandirda non yopadi. Nonni isrof qilmaslik kerak.',
  q:[['Non nimadan pishiriladi?','Bugʻdoy unidan.'],['Bugʻdoyni kim ekadi?','Dehqon.'],['Xamir qoradigan kim?','Novvoy.'],['Non qayerda yopiladi?','Tandirda.'],['Nonni nima qilmaslik kerak?','Isrof qilmaslik kerak.']]},
 {id:'navbatchi',t:'Sinf navbatchisi',g:'1–2',x:'Bugun Dilnoza sinf navbatchisi. U ertalab erta keldi. Doskani artdi va gullarga suv quydi. Boʻrni stolga qoʻydi. Tanaffusda derazani ochdi. Oʻqituvchi unga rahmat aytdi.',
  q:[['Bugun sinf navbatchisi kim?','Dilnoza.'],['Doskani kim artdi?','Dilnoza.'],['U gullarga nima qildi?','Suv quydi.'],['Tanaffusda nimani ochdi?','Derazani.'],['Oʻqituvchi nima dedi?','Rahmat dedi.']]},
 {id:'yomgir',t:'Yomgʻirli kun',g:'1–2',x:'Bugun osmonni qora bulut qopladi. Yomgʻir yogʻa boshladi. Bolalar soyabon ochdi. Koʻchada kichik koʻlmaklar paydo boʻldi. Yomgʻirdan keyin osmonda kamalak chiqdi. Hammaning kayfiyati chogʻ boʻldi.',
  q:[['Osmonni nima qopladi?','Qora bulut.'],['Bolalar nima ochdi?','Soyabon.'],['Koʻchada nima paydo boʻldi?','Koʻlmaklar.'],['Yomgʻirdan keyin osmonda nima chiqdi?','Kamalak.'],['Hammaning kayfiyati qanday boʻldi?','Chogʻ.']]},
 {id:'bobom',t:'Bobom',g:'1–2',x:'Bobom juda mehribon. U har kuni ertalab hovlini supuradi. Menga qiziqarli ertaklar aytib beradi. Bobom bilan bogʻda sayr qilamiz. Men katta boʻlsam, bobomga oʻxshashni xohlayman.',
  q:[['Bobom qanday inson?','Mehribon.'],['Bobom ertalab nima qiladi?','Hovlini supuradi.'],['U menga nima aytib beradi?','Ertaklar.'],['Biz qayerda sayr qilamiz?','Bogʻda.'],['Muallif kimga oʻxshashni xohlaydi?','Bobosiga.']]},
 {id:'hayvonot',t:'Hayvonot bogʻi',g:'1–2',x:'Biz sinf bilan hayvonot bogʻiga bordik. U yerda fil, sher va maymunlarni koʻrdik. Fil katta va ogʻir ekan. Maymunlar daraxtda sakrab oʻynardi. Biz hayvonlarni oziqlantirmadik, chunki bu mumkin emas. Hammamiz juda xursand boʻldik.',
  q:[['Biz qayerga bordik?','Hayvonot bogʻiga.'],['U yerda qaysi hayvonlarni koʻrdik?','Fil, sher va maymunlarni.'],['Maymunlar nima qilardi?','Daraxtda sakrab oʻynardi.'],['Nega hayvonlarni oziqlantirmadik?','Bu mumkin emas.'],['Bolalar qanday boʻldi?','Xursand.']]},
 {id:'top',t:'Toʻp oʻyini',g:'1–2',x:'Maktab hovlisida bolalar toʻp oʻynadi. Sardor toʻpni uzoqqa tepdi. Madina uni tutib oldi. Hamma qiziqib oʻynadi. Qoʻngʻiroq chalindi. Bolalar sinfga kirdi.',
  q:[['Bolalar qayerda toʻp oʻynadi?','Maktab hovlisida.'],['Toʻpni kim uzoqqa tepdi?','Sardor.'],['Toʻpni kim tutib oldi?','Madina.'],['Nima chalindi?','Qoʻngʻiroq.'],['Bolalar keyin nima qildi?','Sinfga kirdi.']]},
 {id:'buxoro',t:'Buxoro',g:'3–4',x:'Buxoro — Oʻzbekistonning qadimiy shaharlaridan biri. Uning ikki ming yildan ortiq tarixi bor. Shaharda qadimiy madrasalar, masjidlar va minoralar saqlanib qolgan. Kalon minorasi eng mashhur yodgorliklardan biri hisoblanadi. Buxoroga dunyoning turli mamlakatlaridan sayyohlar keladi.',
  q:[['Buxoro qanday shahar?','Qadimiy shahar.'],['Uning tarixi necha yildan ortiq?','Ikki ming yildan ortiq.'],['Shaharda qanday yodgorliklar saqlangan?','Madrasalar, masjidlar va minoralar.'],['Qaysi minora mashhur?','Kalon minorasi.'],['Buxoroga kimlar keladi?','Sayyohlar.']]},
 {id:'daryolar',t:'Daryolarimiz',g:'3–4',x:'Oʻzbekistonning ikkita katta daryosi bor: Amudaryo va Sirdaryo. Ular togʻlardan boshlanib, choʻl tomon oqadi. Daryo suvi dalalarni sugʻorishda ishlatiladi. Suv hayotimiz uchun juda zarur. Shuning uchun uni tejab ishlatish kerak.',
  q:[['Oʻzbekistonning katta daryolari qaysilar?','Amudaryo va Sirdaryo.'],['Daryolar qayerdan boshlanadi?','Togʻlardan.'],['Daryo suvi nima uchun ishlatiladi?','Dalalarni sugʻorish uchun.'],['Suv nima uchun zarur?','Hayotimiz uchun.'],['Suvni qanday ishlatish kerak?','Tejab.']]},
 {id:'paxta',t:'Paxta',g:'3–4',x:'Paxta — oʻlkamizning qimmatli oʻsimligi. Uning urugʻi bahorda ekiladi. Yozda paxta gullaydi, kuzda esa koʻsaklar ochiladi. Odamlar paxtani terib oladi. Undan mato va ip tayyorlanadi. Paxtakorlarning mehnati juda ulugʻ.',
  q:[['Paxta urugʻi qachon ekiladi?','Bahorda.'],['Yozda paxta nima qiladi?','Gullaydi.'],['Paxta qachon terib olinadi?','Kuzda.'],['Paxtadan nima tayyorlanadi?','Mato va ip.'],['Paxtakorlarning mehnati qanday?','Ulugʻ.']]},
 {id:'kutubxona',t:'Kutubxona',g:'3–4',x:'Bizning maktabimizda katta kutubxona bor. Unda minglab kitoblar saqlanadi. Kutubxonachi bizga qiziqarli kitoblarni tavsiya qiladi. Kitobni oʻqib boʻlgach, uni oʻz joyiga qaytarish kerak. Kutubxonada baland ovozda gaplashmaydilar. Kitob oʻqigan bola koʻp narsani biladi.',
  q:[['Maktabda nima bor?','Katta kutubxona.'],['Kutubxonada nima saqlanadi?','Minglab kitoblar.'],['Kitobni kim tavsiya qiladi?','Kutubxonachi.'],['Kitobni oʻqib boʻlgach nima qilish kerak?','Joyiga qaytarish kerak.'],['Kutubxonada nima qilmaydilar?','Baland ovozda gaplashmaydilar.']]},
 {id:'sogliq',t:'Sogʻlom boʻlish',g:'3–4',x:'Sogʻlom boʻlish uchun har kuni ertalab badan tarbiya bilan shugʻullanish kerak. Ovqatdan oldin qoʻlni yuvish zarur. Meva va sabzavotlarni koʻproq yeyish foydali. Kechasi oʻz vaqtida uxlash lozim. Sogʻlom tanda sogʻlom aql boʻladi.',
  q:[['Ertalab nima bilan shugʻullanish kerak?','Badan tarbiya bilan.'],['Ovqatdan oldin nima qilish zarur?','Qoʻlni yuvish.'],['Qaysi taomlar foydali?','Meva va sabzavotlar.'],['Kechasi nima qilish lozim?','Oʻz vaqtida uxlash.'],['Sogʻlom tanda nima boʻladi?','Sogʻlom aql.']]},
 {id:'havo',t:'Havo',g:'3–4',x:'Havo bizni hamma joyda oʻrab turadi. Biz uni koʻrmaymiz, lekin nafas olamiz. Havoda kislorod bor. Kislorod odamlar va hayvonlar uchun zarur. Daraxtlar havoni toza qiladi. Havoni ifloslantirmaslik kerak.',
  q:[['Havo bizni qayerda oʻrab turadi?','Hamma joyda.'],['Biz havoni koʻramizmi?','Yoʻq, koʻrmaymiz.'],['Havoda nima bor?','Kislorod.'],['Havoni kim toza qiladi?','Daraxtlar.'],['Havo bilan nima qilmaslik kerak?','Ifloslantirmaslik.']]},
 {id:'fasllar',t:'Fasllar',g:'3–4',x:'Yilda toʻrt fasl bor: bahor, yoz, kuz va qish. Bahorda tabiat uygʻonadi. Yozda havo issiq boʻladi va meva pishadi. Kuzda barglar sargʻayadi va hosil yigʻiladi. Qishda sovuq tushadi va qor yogʻadi. Har bir fasl oʻz goʻzalligi bilan yaxshi.',
  q:[['Yilda nechta fasl bor?','Toʻrtta.'],['Bahorda tabiat nima qiladi?','Uygʻonadi.'],['Yozda nima pishadi?','Meva.'],['Kuzda barglar qanday boʻladi?','Sargʻayadi.'],['Qishda nima yogʻadi?','Qor.']]},
 {id:'navoiy',t:'Alisher Navoiy',g:'3–4',x:'Alisher Navoiy — buyuk oʻzbek shoiri va mutafakkiri. U 1441-yilda Hirot shahrida tugʻilgan. Navoiy koʻplab sheʼr va dostonlar yozgan. Uning «Xamsa» asari butun dunyoga mashhur. Navoiy ilmni, mehnatni va adolatni ulugʻlagan. Xalqimiz uni hurmat bilan eslaydi.',
  q:[['Alisher Navoiy kim?','Buyuk oʻzbek shoiri va mutafakkiri.'],['U qachon tugʻilgan?','1441-yilda.'],['U qaysi shaharda tugʻilgan?','Hirotda.'],['Qaysi asari mashhur?','«Xamsa».'],['Navoiy nimalarni ulugʻlagan?','Ilm, mehnat va adolatni.']]},
 {id:'tejamkor',t:'Tejamkorlik',g:'3–4',x:'Tejamkor odam hech narsani isrof qilmaydi. U suvni keraksiz oqizmaydi. Xonadan chiqqanda chiroqni oʻchiradi. Daftarning har bir varagʻidan unumli foydalanadi. Ovqatni keragicha oladi va qoldirmaydi. Tejamkorlik — yaxshi odat.',
  q:[['Tejamkor odam nima qilmaydi?','Hech narsani isrof qilmaydi.'],['U xonadan chiqqanda nima qiladi?','Chiroqni oʻchiradi.'],['Suvni qanday ishlatadi?','Keraksiz oqizmaydi.'],['Ovqatni qanday oladi?','Keragicha.'],['Tejamkorlik qanday odat?','Yaxshi odat.']]},
 {id:'boylik',t:'Yurtimiz boyligi',g:'3–4',x:'Oʻzbekiston tabiiy boyliklarga boy. Yerimizda paxta, meva va sabzavotlar yetishtiriladi. Yer ostida gaz, neft va oltin bor. Togʻlarimiz va daryolarimiz goʻzal. Eng katta boylik esa — mehnatsevar va bilimli odamlardir.',
  q:[['Oʻzbekiston nimalarga boy?','Tabiiy boyliklarga.'],['Yerimizda nimalar yetishtiriladi?','Paxta, meva va sabzavotlar.'],['Yer ostida nimalar bor?','Gaz, neft va oltin.'],['Qaysi tabiat obyektlari goʻzal?','Togʻlar va daryolar.'],['Eng katta boylik nima?','Mehnatsevar va bilimli odamlar.']]}
];

/* Tasodifiy hikoyalar: ism, joy, hayvon, son va boshqalar har safar oʻzgaradi */
const RN=['Ali','Vali','Laylo','Madina','Sardor','Dilnoza','Jasur','Zilola','Bobur','Nigora','Aziz','Malika','Otabek','Sevara','Hasan','Husan','Kamola','Rustam','Gulnora','Sherzod'];
const RL=['bogʻda','hovlida','daryo boʻyida','oʻrmonda','tepalikda','maydonda','dalada','bogʻchada'];
const RA=[['mushuk','sut'],['it','suyak'],['quyon','sabzi'],['qushcha','don'],['toshbaqa','barg'],['qoʻzichoq','oʻt']];
const RC=['oq','qora','sariq','kulrang','jigarrang','xoldor'];
const RF=['olma','nok','anor','behi','shaftoli','gilos','uzum','qovun'];
const RT=['olma','nok','oʻrik','gilos','tut','shaftoli'];
const RACT=['kitob oʻqidi','rasm chizdi','doʻstlari bilan oʻynadi','uy vazifasini bajardi','oyisiga yordam berdi'];
const cap=x=>x.charAt(0).toUpperCase()+x.slice(1);
function rndStory(R){const N=pick(R,RN),k=Math.floor(R()*5);
  if(k===0){const L=pick(R,RL),[an,fd]=pick(R,RA),c=pick(R,RC);
    return{t:'Uchrashuv',g:'1–2',x:`Bir kuni ${N} ${L} sayr qilayotgan edi. U yoʻlda ${c} ${an} koʻrdi. ${cap(an)} juda chiroyli edi. ${N} unga ${fd} berdi. ${cap(an)} xursand boʻldi. ${N} ham quvonib uyiga qaytdi.`,
      q:[['Kim sayr qilayotgan edi?',N+'.'],['Sayr qayerda boʻldi?',cap(L)+'.'],['U qanday hayvonni koʻrdi?',`${cap(c)} ${an}ni.`],[`${N} hayvonga nima berdi?`,cap(fd)+'.'],['Oxirida kim xursand boʻldi?',cap(an)+' va '+N+'.']]}}
  if(k===1){const a=ri(R,2,9),b=ri(R,2,9),f=shuf(R,RF);
    return{t:'Bozorda',g:'1–2',x:`${N} oyisi bilan bozorga bordi. Ular ${a} ta ${f[0]} va ${b} ta ${f[1]} sotib oldi. Hammasi boʻlib ${a+b} ta meva boʻldi. ${N} xaridlarni savatga soldi va uyga olib keldi.`,
      q:[['Kim bozorga bordi?',`${N} va oyisi.`],[`Necha ta ${f[0]} sotib olishdi?`,a+' ta.'],[`Necha ta ${f[1]} sotib olishdi?`,b+' ta.'],['Hammasi boʻlib nechta meva boʻldi?',(a+b)+' ta.'],['Xaridlarni nimaga soldi?','Savatga.']]}}
  if(k===2){const sn=ri(R,1,4),n=ri(R,20,30),a=ri(R,9,n-8);
    return{t:'Mening sinfim',g:'1–2',x:`${N} ${sn}-sinfda oʻqiydi. Uning sinfida ${n} ta oʻquvchi bor. Ulardan ${a} tasi oʻgʻil bola, ${n-a} tasi qiz bola. Hamma doʻstona va inoq. Ular birga oʻqiydi va birga oʻynaydi.`,
      q:[[`${N} nechanchi sinfda oʻqiydi?`,sn+'-sinfda.'],['Sinfda nechta oʻquvchi bor?',n+' ta.'],['Nechtasi oʻgʻil bola?',a+' ta.'],['Nechtasi qiz bola?',(n-a)+' ta.'],['Sinfdagilar qanday?','Doʻstona va inoq.']]}}
  if(k===3){const h=ri(R,6,7),h2=ri(R,9,10),ac=pick(R,RACT);
    return{t:'Mening kunim',g:'1–2',x:`${N} ertalab soat ${h} da turdi. Yuz-qoʻlini yuvdi va nonushta qildi. Soat ${h+1} da maktabga yoʻl oldi. Darsdan keyin ${ac}. Kechqurun soat ${h2} da uxlashga yotdi.`,
      q:[[`${N} soat nechada turdi?`,h+' da.'],['Turgach nima qildi?','Yuz-qoʻlini yuvdi va nonushta qildi.'],['Maktabga soat nechada chiqdi?',(h+1)+' da.'],['Darsdan keyin nima qildi?',cap(ac)+'.'],['Soat nechada uxladi?',h2+' da.']]}}
  const L=pick(R,RL),a=ri(R,2,9),tr=pick(R,RT);
  return{t:'Koʻchat',g:'1–2',x:`${N} ${L} ${a} ta ${tr} koʻchati ekdi. Har kuni unga suv quydi. Bir oy oʻtgach koʻchatlar oʻsdi va yashil barg chiqardi. ${N} juda xursand boʻldi.`,
    q:[['Kim koʻchat ekdi?',N+'.'],['Koʻchatlar qayerda ekildi?',cap(L)+'.'],['Nechta koʻchat ekildi?',a+' ta.'],['Koʻchatlarga har kuni nima qildi?','Suv quydi.'],['Bir oydan keyin nima boʻldi?','Koʻchatlar oʻsdi, yashil barg chiqardi.']]}}
function genMatn(o){const T=o.id==='tasodif'?rndStory(matRng(o.seed||1)):(TX.find(t=>t.id===o.id)||TX[0]),sub=`${T.g}-sinflar · Variant: ${T.t}`;
  if(o.tur==='diktant'){const words=T.x.split(/\s+/).length;
    const teach=matHead('Diktant — oʻqituvchi uchun',`${T.t} · ${words} ta soʻz`)+`<p class="z-note">Matnni 3 marta oʻqing: birinchi marta — butun matn, ikkinchi marta — gaplab, uchinchi marta — tekshirish uchun.</p><p class="y-txt" style="font-size:24px">${E(T.x)}</p>`;
    const stu=matHead('Diktant',T.t)+`<div style="display:flex;justify-content:space-between;font-size:15px;font-weight:700"><span>Ism: ________________________</span><span>Sana: ____________</span><span>Baho: ______</span></div>${lines(22,40)}`;
    return[teach,stu]}
  const pages=[matHead('Oʻqish va tushunish',T.t+' · '+T.g+'-sinf')+`<p class="y-txt">${E(T.x)}</p><div style="height:6px"></div>${T.q.map((q,i)=>`<p class="y-q">${i+1}. ${E(q[0])}</p>${lines(2,32)}`).join('')}`+matName(true)];
  if(o.kalit==='1')pages.push(matHead('Oʻqish va tushunish — javoblar',T.t+' · '+T.g+'-sinf')+`<ol class="z-ans" style="columns:1">${T.q.map(q=>`<li>${E(q[0])}<br><b>${E(q[1])}</b></li>`).join('')}</ol>`);
  return pages}
reg('matn',{e:'📖',n:'Oʻqish matni va diktant',d:'Qisqa matn + 5 ta savol (matnni tushunish) yoki diktant: oʻqituvchi varagʻi va yozish uchun chiziqli varaq. 36 ta tayyor matn va cheksiz tasodifiy hikoyalar.',c:'#d6336c'},
  {id:'bahor',tur:'oqish',kalit:'1',seed:String(1+Math.floor(Math.random()*999))},genMatn,
  (o,F)=>F.sel('id','Matn',[['tasodif','🎲 Tasodifiy hikoya (har safar yangi)'],...TX.map(t=>[t.id,`${t.t} (${t.g}-sinf)`])])+(o.id==='tasodif'?F.seed():'')+F.sel('tur','Varaq turi',[['oqish','Oʻqish va savollar'],['diktant','Diktant']])+(o.tur==='diktant'?'':F.chk('kalit','2-betda javoblar'))+F.note('Matnlar sodda, 1–4-sinflar uchun yozilgan. Ishlatishdan oldin oʻzingiz oʻqib chiqing.'),
  o=>`${o.tur==='diktant'?'Diktant':'Oʻqish matni'}: ${o.id==='tasodif'?'tasodifiy hikoya':(TX.find(t=>t.id===o.id)||TX[0]).t}`);

/* =====================================================================
   3. TOPISHMOQ, MAQOL VA HA/YOʻQ KARTOCHKALARI
   ===================================================================== */
const RID=[['Yumaloq, qizil yoki sariq, shoxda oʻsadi, ichida urugʻi bor. Yeb koʻring — shirin!','Olma'],['Uyi yoʻq, lekin yelkasida uy koʻtarib yuradi. Juda sekin yuradi.','Toshbaqa'],['Tik-tik deydi, lekin jonli emas. Strelkalari bor, vaqtni koʻrsatadi.','Soat'],['Varaqlari bor, ammo daraxt emas. Gapiradi, ogʻzi yoʻq. Uni oʻqisang, koʻp narsa bilib olasan.','Kitob'],['Kunduzi osmonda porlaydi va issiq beradi. Kechasi koʻrinmaydi.','Quyosh'],['Yashil, yirik, ichi qizil, urugʻi qora. Yozda yeyiladi.','Tarvuz'],['Osmonda suzadi, yomgʻir yogʻdiradi, shakli oʻzgarib turadi.','Bulut'],['Uchi uchli, yupqa va uzun. U bilan yozaman, ammo siyohi yoʻq.','Qalam'],['Toʻrtta oyogʻi bor, lekin yurmaydi. Ustiga kitob va daftar qoʻyaman.','Stol'],['Kechasi uchadi, kunduzi uxlaydi. Koʻzlari katta, boshini aylantira oladi.','Boyqush'],['Ikki gʻildiragi bor. Pedal bosaman, yoqilgʻisi kerak emas.','Velosiped'],['Qishda yogʻadi, oppoq va sovuq. Bolalar undan odam yasaydi.','Qor'],['Ikki qanoti bor, lekin qush emas. Gullardan gulga uchadi, rangi chiroyli.','Kapalak'],['Kichkina, mehnatkash, asal beradi va nish uradi.','Ari'],['Orqamga osib maktabga boraman. Ichida kitob va daftarlarim bor.','Portfel'],['Yozda yashil, kuzda sariq, qishda yalang. Soyasida dam olamiz.','Daraxt'],['Tunda osmonda porlaydi, shakli oʻzgarib turadi.','Oy'],['Yomgʻirdan keyin osmonda paydo boʻladi, yetti rangli yoy.','Kamalak'],['Yeb boʻlmaydi, ichsak chanqoqni qondiradi. Daryo va koʻlda bor.','Suv'],['Ikki tigʻi bor, qogʻoz va matoni qirqadi.','Qaychi'],['Yer sharining kichik modeli. Unga qarab qitʼalar va okeanlarni oʻrganamiz.','Globus'],['Qalam yozgan xatoni yoʻqotadi, ishlagan sari kichrayadi.','Oʻchirgʻich'],['Boshida qizil toj, tong otganda qichqiradi.','Xoʻroz'],['Katta quloqli, uzun burunli, juda ogʻir hayvon.','Fil'],['Sut beradi, oʻtni yaxshi koʻradi, «mo-o» deb ovoz chiqaradi.','Sigir'],['Tishlari bor, lekin ovqat yemaydi. Sochni tarashga yordam beradi.','Taroq'],['Doira shaklida, aylanadi, mashinani yurgizadi.','Gʻildirak'],['Qishda kiyaman, qoʻlimni sovuqdan asraydi, besh barmoqli.','Qoʻlqop'],['Ipga bogʻlab osmonga uchiriladi, shamolni yaxshi koʻradi.','Varaq'],['Boʻyni juda uzun, dogʻli, daraxt bargini yeydi.','Jirafa'],['Uchburchak shaklida, uchta tomoni bor, uchta burchagi bor.','Uchburchak'],['Qishda uxlaydi, bahorda uygʻonadi, asal yaxshi koʻradi, katta va junli.','Ayiq'],['Daryoda yashaydi, tangalar bilan qoplangan, suzgichlari bor.','Baliq'],['Yer ostida oʻsadi, qishda ham yeymiz, yumaloq, kul rang yoki sariq, qovurib yeyiladi.','Kartoshka'],['Dengizda suzadi, katta va ogʻir, ichida odamlar sayohat qiladi.','Kema'],['Daftarning ustiga qoʻyiladi, chiziq tortamiz, toʻgʻri chiziq beradi.','Chizgʻich'],['Kuz kelganda sargʻayib yerga tushadi, daraxtning kiyimi.','Barg'],['Yorugʻlik beradi, kechasi yoqiladi, shiftda osilib turadi.','Chiroq'],['Ovqat pishiriladi, ustiga qozon qoʻyiladi, olovi bor.','Oʻchoq'],['Kitoblarni saqlaydi, javonlari koʻp, jimlik talab qilinadi.','Kutubxona'],['Tuxumdan chiqadi, qanotlari bor, sakrab yuradi, «chiq-chiq» deydi, donni yaxshi koʻradi.','Chumchuq'],['Bahorda gullaydi, ichi sariq, sirti oq, hidi yoqimli, bayram kuni uzatiladi.','Gul'],['Toʻrt tomoni teng, toʻrtta burchagi toʻgʻri.','Kvadrat'],['Qalam bilan chiziladi, rangli boʻladi, devorga osiladi, ichida manzara yoki odam bor.','Rasm'],['Choyni damlaymiz, qopqogʻi va dastasi bor, chiqargichi bor.','Choynak'],['Boshda kiyiladi, quyoshdan va sovuqdan saqlaydi.','Bosh kiyim'],['Raqamlari bor, bosamiz, uzoqdagi odam bilan gaplashamiz.','Telefon'],['Qanoti bor, ammo qush emas, osmonda uchadi, odamlarni tashiydi.','Samolyot'],['Daryodan oʻtish uchun quriladi, ikki qirgʻoqni bogʻlaydi.','Koʻprik'],['Yer sharining uchdan ikki qismini egallaydi, tuzli, kemalar suzadi.','Okean'],['Katta, uzun boʻyin, tikka turadi, barg yeydi, dogʻli.','Jirafa'],['Yupqa, uzun, tishli, sochni tarashga yordam beradi.','Taroq'],['Doira shaklida, devorda osilib turadi, strelkalari bor.','Devor soati'],['Oʻzbek taomi, guruch, sabzi va goʻshtdan tayyorlanadi.','Palov'],['Oq, issiq va shirin ichimlik, sigir beradi.','Sut'],['Qizil ranga boʻyalgan, ichi sersuv, urugʻi koʻp, yozda yeymiz, yumaloq.','Anor']];
const MAQ=[['Birlashgan oʻzar,','birlashmagan toʻzar.'],['Mehnatning tagi —','rohat.'],['Yaxshi soʻz — jon ozigʻi,','yomon soʻz — jon qozigʻi.'],['Ona yurting omon boʻlsa,','rangi-roʻying somon boʻlmas.'],['Qush uyasida','koʻrganini qiladi.'],['Sabr tagi —','sariq oltin.'],['Bir yigitga yetmish hunar','ham oz.'],['Kitob —','bilim chashmasi.'],['Doʻst boshga,','dushman toshga.'],['Hunarli kishi','elda aziz.'],['Sogʻlom tanda','sogʻlom aql.'],['Aytgan soʻz —','otgan oʻq.'],['Yetti oʻlchab,','bir kes.'],['Mehmon —','otangdan ulugʻ.'],['Oz-oz oʻrganib dono boʻlur,','qatra-qatra yigʻilib daryo boʻlur.']];
const HY=[['Quyosh — yulduz.',1],['Baliqlar suvda yashaydi.',1],['Bir haftada 7 kun bor.',1],['Toshkent — Oʻzbekistonning poytaxti.',1],['Kapalak — hasharot.',1],['Yer Quyosh atrofida aylanadi.',1],['Uchburchakning 3 ta tomoni bor.',1],['Yilda 12 oy bor.',1],['Ari asal beradi.',1],['Suv 100 gradusda qaynaydi.',1],['Barcha qushlar uchadi.',0],['Baliq — sutemizuvchi hayvon.',0],['Yozdan keyin bahor keladi.',0],['Oy — yulduz.',0],['Kvadratning 5 ta tomoni bor.',0],['Dengiz suvi chuchuk.',0],['Hafta 10 kundan iborat.',0],['Barcha mevalar shirin.',0],['Samolyot suvda suzadi.',0],['Pingvin uchadi.',0],['Oy — Yerning yoʻldoshi.',1],['Mushuk — sutemizuvchi hayvon.',1],['Bir soatda 60 daqiqa bor.',1],['Bir daqiqada 60 soniya bor.',1],['Toʻrtburchakning 4 ta burchagi bor.',1],['Eng katta okean — Tinch okeani.',1],['Oʻsimliklar yorugʻlik va suvga muhtoj.',1],['Qishda kunlar yozdagidan uzun boʻladi.',0],['Suv muzlaganda yoʻqolib ketadi.',0],['Tuxumdan jajji chiqadi.',1],['Sigir tuxum qoʻyadi.',0],['Aylananing burchaklari bor.',0],['Yilda 4 fasl bor.',1],['Fevral — yilning birinchi oyi.',0],['Quyosh gʻarbdan chiqadi.',0],['Odamning 2 ta qoʻli va 2 ta oyogʻi bor.',1],['Baliq oʻpka bilan nafas oladi.',0],['Daraxtlar havoni kislorod bilan boyitadi.',1],['5 + 5 = 11.',0],['Eng katta bir xonali son — 9.',1],['Yarim soat — 30 daqiqa.',1],['Barcha hayvonlar goʻsht yeydi.',0],['Yer shari tarelkadek yassi.',0],['Oʻqituvchiga salom berish — odob belgisi.',1],['Oʻzbekistonning pul birligi — soʻm.',1],['Amudaryo — Oʻzbekistondagi daryo.',1],['Olma daraxtda oʻsadi.',1],['Oʻrdak suvda suza oladi.',1],['Toshbaqa juda tez yuguradi.',0],['1 metrda 100 santimetr bor.',1],['1 kilogrammda 100 gramm bor.',0],['Kvadratning barcha tomonlari teng.',1]];
function genKarta(o){const R=matRng(o.seed),MQ=shuf(matRng(o.seed+7),MAQ).slice(0,8),tur=['topishmoq','maqol','hayyo'].includes(o.tur)?o.tur:'topishmoq',sub='Variant № '+o.seed;
  if(tur==='topishmoq'){const n=num(o.soni,8,4,12),it=shuf(R,RID).slice(0,n),per=8,pages=[];
    for(let k=0;k<n;k+=per)pages.push(matHead('Topishmoqlar',sub)+`<div class="z-grid2" style="gap:12px">${it.slice(k,k+per).map((x,i)=>`<div class="y-cut" style="padding:14px 16px;min-height:200px"><b style="font-size:19px">${k+i+1}-topishmoq</b><p style="font-size:19px;font-weight:700;line-height:1.5;margin:8px 0">${E(x[0])}</p><div style="font-size:15px;color:#444">Javob: <span class="bl" style="min-width:150px"></span></div></div>`).join('')}</div>`);
    if(o.kalit==='1')pages.push(matHead('Topishmoqlar — javoblar',sub)+`<ol class="z-ans">${it.map(x=>`<li><b>${E(x[1])}</b></li>`).join('')}</ol>`);
    return pages}
  if(tur==='maqol'){const it=MQ;return[matHead('Maqolni tugat',sub)+`<p class="z-note">Maqolning davomini eslab yozing.</p>${it.map((x,i)=>`<div class="y-cut" style="padding:8px 16px;margin:0 0 8px"><b style="font-size:18px">${i+1}.</b> <span style="font-size:19px;font-weight:800">${E(x[0])}</span><div class="y-ln" style="height:${it.length>8?28:32}px"></div></div>`).join('')}`+matName(true),
     ...(o.kalit==='1'?[matHead('Maqollar — javoblar',sub)+`<ol class="z-ans" style="columns:1">${it.map(x=>`<li>${E(x[0])} <b>${E(x[1])}</b></li>`).join('')}</ol>`]:[])]}
  const n=num(o.soni,12,6,16),it=shuf(R,HY).slice(0,n);
  return[matHead('Ha yoki yoʻq?',sub)+`<p class="z-note">Gapni oʻqing. Toʻgʻri boʻlsa «HA», notoʻgʻri boʻlsa «YOʻQ» ni aylantiring.</p>${it.map((x,i)=>`<div style="display:flex;align-items:center;gap:14px;border-bottom:1.5px solid #cfd5e3;padding:12px 2px"><b style="width:28px;font-size:19px">${i+1}.</b><span style="flex:1;font-size:20px;font-weight:700">${E(x[0])}</span><span style="border:2.4px solid #1d2433;border-radius:20px;padding:2px 16px;font-weight:900;font-size:17px">HA</span><span style="border:2.4px solid #1d2433;border-radius:20px;padding:2px 16px;font-weight:900;font-size:17px">YOʻQ</span></div>`).join('')}`+matName(true),
    ...(o.kalit==='1'?[matHead('Ha yoki yoʻq? — javoblar',sub)+`<ol class="z-ans" style="columns:1">${it.map(x=>`<li>${E(x[0])} — <b>${x[1]?'HA':'YOʻQ'}</b></li>`).join('')}</ol>`]:[])]}
reg('kartochka',{e:'🎴',n:'Topishmoq, maqol va «Ha/yoʻq»',d:'Topishmoq kartochkalari, maqolni tugatish va «Ha yoki yoʻq?» mantiqiy savollari. Javoblari bilan.',c:'#862e9c'},
  {tur:'topishmoq',soni:'8',kalit:'1'},genKarta,
  (o,F)=>F.sel('tur','Varaq turi',[['topishmoq','Topishmoq kartochkalari'],['maqol','Maqolni tugat'],['hayyo','Ha yoki yoʻq? (mantiqiy savollar)']])+(o.tur==='maqol'?'':o.tur==='hayyo'?F.num('soni','Savollar soni (6–16)',6,16):F.num('soni','Topishmoqlar soni (4–12)',4,12))+F.chk('kalit','Javoblar varagʻi')+F.seed()+F.note('Topishmoq va savollar sodda qilib yozilgan. Nashrdan oldin oʻqib chiqing.'),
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
const PRAISE=['Aʼlo!','Barakalla!','Zoʻr!','Aqlli!','Faol!','Ajoyib!','Mehnatsevar!','Tartibli!','Odobli!','Doʻstona!','Ijodkor!','Tirishqoq!','Ajoyib ish!','Bilimdon!','Tezkor!','Sabrli!','Gʻolib!','Chaqqon!'];
function genRagbat(o){const tur=['yulduz','sertifikat','stiker'].includes(o.tur)?o.tur:'yulduz';
  if(tur==='yulduz'){const N=num(o.kun,30,10,35);
    // qatorlar toʻliq boʻlsin: 5–7 ustundan oxirgi qatori eng toʻlig'ini tanlaymiz
    const cols=[6,5,7].map(c=>[c,(c-N%c)%c]).sort((a,b)=>a[1]-b[1])[0][0],rows=Math.ceil(N/cols),S=Math.min(704/cols,760/rows),W=704,H=rows*S,ox=(W-cols*S)/2;
    let s=`<svg class="z-svg" viewBox="0 0 ${W} ${H}" aria-hidden="true">`;
    for(let i=0;i<N;i++){const c=i%cols,r=Math.floor(i/cols),inRow=r===rows-1?N-r*cols:cols,x=ox+(W-ox*2-inRow*S)/2+c*S+S/2,y=r*S+S/2,big=(i+1)%10===0||i===N-1;
      s+=starSvg(x,y+2,S*.44,big?'#fff3bf':'#fff',big?3.5:2.6)+`<text x="${x}" y="${y+S*.1}" text-anchor="middle" font-size="${Math.round(S*.2)}" font-weight="900" font-family="Nunito,Arial,sans-serif" fill="${big?'#e67700':'#868e96'}">${i+1}</text>`}
    return[matHead('Yulduzcha jadvali',`${N} kunlik`)+`<div style="display:flex;justify-content:space-between;font-size:17px;font-weight:700"><span>Ism: ________________________</span><span>Oy: ____________</span></div><p class="z-note">Maqsadim: ______________________________________________</p><p class="z-note">Har bir yaxshi kun uchun yulduzchani boʻyang. Yulduzchalar koʻpaygan sari mukofot yaqinlashadi!</p>${s}</svg><p class="z-note" style="margin-top:auto">Mukofotim: ______________________________________________</p>`]}
  if(tur==='sertifikat'){const nm=String(o.ism||'').trim().slice(0,40),why=String(o.sabab||'').trim().slice(0,70)||'faolligi va tirishqoqligi uchun';
    return[`<div style="box-sizing:border-box;border:10px double #f5b301;border-radius:18px;padding:60px 36px 40px;height:985px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px"><svg viewBox="-60 -60 120 120" width="190" height="190" aria-hidden="true">${starSvg(0,0,52,'#ffe066',4)}<text x="0" y="8" text-anchor="middle" font-size="26" font-weight="900" font-family="Nunito,Arial,sans-serif" fill="#1d2433">#1</text></svg>
      <div style="font-size:44px;font-weight:900;letter-spacing:1px">HAFTANING YULDUZI</div><div style="font-size:20px;font-weight:700;color:#555;margin-top:10px">Ushbu sertifikat bilan</div>
      <div style="font-size:38px;font-weight:900;border-bottom:3px solid #333;min-width:70%;padding:22px 0 4px">${nm?E(nm):'&nbsp;'}</div>${nm?'':'<div style="font-size:15px;color:#666">(oʻquvchining ismi)</div>'}
      <div style="font-size:23px;font-weight:800;margin-top:16px;max-width:85%">${E(why)}</div><div style="font-size:20px;font-weight:700;color:#555">taqdirlanadi.</div>
      <div style="margin-top:auto;display:flex;justify-content:space-between;width:100%;font-size:17px;font-weight:700"><span>Sana: ______________</span><span>Oʻqituvchi: ______________</span></div></div>`]}
  const cells=shuf(matRng(o.seed||1),PRAISE).slice(0,12).map((p,i)=>`<div style="text-align:center"><svg viewBox="-60 -60 120 120" width="100%" style="max-width:200px" aria-hidden="true"><circle r="56" fill="#fff" stroke="#1d2433" stroke-width="3" stroke-dasharray="5 4"/>${starSvg(0,-14,26,'#ffe066',2.4)}<text x="0" y="34" text-anchor="middle" font-size="${p.length>10?13:p.length>7?16:19}" font-weight="900" font-family="Nunito,Arial,sans-serif" fill="#1d2433">${E(p)}</text></svg></div>`).join('');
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
 maktab:['Maktab buyumlari',[['📚','kitob'],['✏️','qalam'],['🎒','portfel'],['📏','chizgʻich'],['✂️','qaychi'],['🖍️','rangli qalam'],['📓','daftar']]],
 hasharot:['Hasharotlar',[['🐝','ari'],['🦋','kapalak'],['🐜','chumoli'],['🐞','xonqizi'],['🦗','chigirtka'],['🐛','qurt'],['🪲','qoʻngʻiz'],['🦟','chivin']]],
 dengiz:['Suv hayvonlari',[['🐟','baliq'],['🐬','delfin'],['🐳','kit'],['🦈','akula'],['🦀','qisqichbaqa'],['🐙','sakkizoyoq'],['🐢','toshbaqa'],['🦑','kalmar']]],
 tabiat:['Tabiat',[['🌳','daraxt'],['🌸','gul'],['🌿','oʻt'],['🍄','qoʻziqorin'],['🌵','kaktus'],['🌲','archa'],['🍁','barg'],['🌻','kungaboqar']]],
 obhavo:['Ob-havo',[['☀️','quyosh'],['☁️','bulut'],['🌧️','yomgʻir'],['❄️','qor'],['🌈','kamalak'],['⚡','chaqmoq'],['💨','shamol'],['🌙','oy']]],
 sport:['Sport',[['⚽','futbol'],['🏀','basketbol'],['🏐','voleybol'],['🎾','tennis'],['🏊','suzish'],['🥋','taekvondo'],['🏓','stol tennisi'],['🚴','velosport']]],
 musiqa:['Musiqa asboblari',[['🎸','gitara'],['🎹','pianino'],['🥁','nogʻora'],['🎻','skripka'],['🎺','truba'],['🎤','mikrofon'],['🎧','quloqchin'],['🎷','saksofon']]],
 ovqat:['Taomlar va ichimliklar',[['🍞','non'],['🧀','pishloq'],['🥛','sut'],['🥚','tuxum'],['🍚','guruch'],['🍯','asal'],['🍪','pechenye'],['🍰','tort']]]
};
(()=>{const X={
 uyhayvon:[['🐇','quyon'],['🐖','choʻchqa'],['🐎','toy'],['🦃','kurka'],['🐁','sichqon'],['🐦','kanareyka']],
 qush:[['🦚','tovus'],['🦩','flamingo'],['🐓','xoʻroz'],['🐔','tovuq'],['🦃','kurka'],['🐤','joʻja']],
 sabzavot:[['🥬','karam'],['🥦','brokkoli'],['🍄','qoʻziqorin'],['🎃','qovoq'],['🍠','shirin kartoshka']],
 transport:[['🚕','taksi'],['🚓','politsiya mashinasi'],['🏍️','mototsikl'],['🛴','samokat'],['🚚','yuk mashinasi'],['🚤','katyor'],['🚋','tramvay'],['🚇','metro']],
 kiyim:[['👔','galstuk'],['🧣','sharf'],['🎩','shlyapa'],['👞','tufli'],['👢','etik'],['👜','sumka'],['👓','koʻzoynak'],['🩳','shortik']],
 kasb:[['👮','politsiyachi'],['👨‍🚀','kosmonavt'],['👨‍🔧','chilangar'],['👨‍💻','dasturchi'],['🧑‍🔬','olim'],['🧑‍🎤','qoʻshiqchi']],
 maktab:[['🔬','mikroskop'],['🌍','globus'],['🗺️','xarita'],['🖊️','ruchka'],['📐','burchaklik'],['📎','skrepka'],['🔔','qoʻngʻiroq'],['🎨','boʻyoqlar']],
 hasharot:[['🕷️','oʻrgimchak'],['🐌','shilliqqurt'],['🦂','chayon'],['🪰','pashsha'],['🐞','xonqizi']],
 dengiz:[['🐠','rangli baliq'],['🐡','sharbaliq'],['🦞','omar'],['🦭','tyulen'],['🐋','ulkan kit'],['🪼','meduza'],['🦐','krevetka']],
 tabiat:[['🌷','lola'],['🌹','atirgul'],['🏔️','togʻ'],['🌋','vulqon'],['🏝️','orol'],['🌊','toʻlqin'],['🌍','Yer'],['🌾','boshoq']],
 obhavo:[['🌤️','ochiq havo'],['⛈️','momaqaldiroq'],['🌪️','dovul'],['🌫️','tuman'],['☔','soyabon'],['🌡️','termometr'],['⛄','qorboʻron'],['🌬️','boʻron']],
 sport:[['🥊','boks'],['🏋️','ogʻir atletika'],['🤸','gimnastika'],['⛸️','konkida'],['♟️','shaxmat'],['🏹','kamondan otish'],['🏸','badminton'],['🏆','kubok']],
 musiqa:[['🪕','dutor'],['🪗','akkordeon'],['🔔','qoʻngʻiroqcha'],['🎼','notalar'],['🪈','nay'],['🎵','kuy'],['📯','karnay']],
 ovqat:[['🍕','pitsa'],['🍔','gamburger'],['🍦','muzqaymoq'],['🍬','konfet'],['🍫','shokolad'],['🥩','goʻsht'],['🧃','sharbat'],['🍵','choy'],['🥐','kruassan'],['🥟','manti']]
};Object.entries(X).forEach(([k,a])=>{const h=new Set(KT[k][1].map(x=>x[1])),e=new Set(KT[k][1].map(x=>x[0]));a.forEach(x=>{if(!h.has(x[1])&&!e.has(x[0])){h.add(x[1]);e.add(x[0]);KT[k][1].push(x)}})})})();
KT.stiker=['Yovvoyi hayvonlar (rasmli stikerlar)',[['🦁','sher'],['🐘','fil'],['🦒','jirafa'],['🦓','zebra'],['🐻','ayiq'],['🐺','boʻri'],['🦊','tulki'],['🐯','yoʻlbars'],['🐵','maymun'],['🦘','kenguru'],['🦛','begemot'],['🦌','kiyik']]];KT.stikeruy=['Uy hayvonlari (rasmli stikerlar)',[['🐄','sigir'],['🐴','ot'],['🐑','qoʻy'],['🐐','echki'],['🫏','eshak'],['🐶','it'],['🐱','mushuk'],['🐓','xoʻroz'],['🐔','tovuq'],['🦆','oʻrdak'],['🐰','quyon'],['🐫','tuya']]];
KT.stikerqush=['Qushlar (rasmli stikerlar)',[['🦅','burgut'],['🦉','boyoʻgʻli'],['🦜','toʻti'],['🦢','oqqush'],['🪹','laylak'],['🦚','tovus'],['🐦','chumchuq'],['🕊️','kaptar'],['🦩','flamingo'],['🐧','pingvin'],['🐤','bulbul'],['🐦‍⬛','qargʻa']]];KT.stikermeva=['Mevalar (rasmli stikerlar)',[['🍎','olma'],['🍐','nok'],['🍇','uzum'],['🍊','apelsin'],['🍋','limon'],['🍉','tarvuz'],['🍓','qulupnay'],['🍒','olcha'],['🍑','shaftoli'],['🍌','banan'],['🔴','anor'],['🟠','oʻrik']]];
KT.stikersabzavot=['Sabzavotlar (rasmli stikerlar)',[['🥕','sabzi'],['🍅','pomidor'],['🥒','bodring'],['🥔','kartoshka'],['🧅','piyoz'],['🥬','karam'],['🫑','qalampir'],['🍆','baqlajon'],['🎃','qovoq'],['🌽','makkajoʻxori'],['🌿','turp'],['🧄','sarimsoq']]];KT.stikertransport=['Transport (rasmli stikerlar)',[['🚗','mashina'],['🚌','avtobus'],['🚂','poyezd'],['✈️','samolyot'],['🚢','kema'],['🚲','velosiped'],['🚁','vertolyot'],['🚀','raketa'],['🚜','traktor'],['🏍️','mototsikl'],['🚚','samosval'],['🎈','aerostat']]];
KT.stikerkiyim=['Kiyimlar (rasmli stikerlar)',[['👗','libos'],['👔','koʻylak'],['👖','shim'],['🧥','pidjak'],['🧢','telpak'],['👟','krossovka'],['🧦','paypoq'],['🧣','sharf'],['🧤','qoʻlqop'],['👚','yubka'],['👒','doʻppi'],['🥼','palto']]];
KT.stikerfasl=['Fasllar va tabiat (rasmli stikerlar)',[['⛄','qorbobo'],['❄️','qor parchasi'],['🌳','gullagan daraxt'],['🌷','lola'],['☀️','quyosh'],['🍦','muzqaymoq'],['🍁','xazon'],['🍄','qoziqorin'],['☂️','soyabon'],['🥾','rezina etik'],['🛷','chana'],['🪁','varrak']]];
KT.stikerkasb=['Kasblar (rasmli stikerlar)',[['👨‍⚕️','shifokor'],['👩‍🏫','oʻqituvchi'],['🧑‍🚒','pojarchi'],['👷','quruvchi'],['👨‍🍳','oshpaz'],['🧑‍🌾','dehqon'],['👮','politsiyachi'],['🧑‍✈️','haydovchi'],['🧑‍🎨','rassom'],['🧑‍🚀','kosmonavt'],['🧵','tikuvchi'],['🎻','skripkachi']]];
KT.stikermaktab=['Maktab buyumlari (rasmli stikerlar)',[['🎒','portfel'],['📓','daftar'],['🖊️','ruchka'],['✏️','qalam'],['📏','chizgʻich'],['🧽','oʻchirgich'],['✂️','qaychi'],['🧴','yelim'],['🌍','globus'],['📕','kitob'],['🎨','boʻyoq'],['🧮','kalkulyator']]];
KT.stikerhasharot=['Hasharotlar (rasmli stikerlar)',[['🦋','kapalak'],['🐝','asalari'],['🐞','xonqizi'],['🐜','chumoli'],['🦟','ninachi'],['🦗','chigirtka'],['🕷️','oʻrgimchak'],['🪲','qoʻngʻiz'],['🐛','qurt'],['🐌','shilliqqurt'],['✨','suvarak'],['🪳','chirildoq']]];
KT.stikerdengiz=['Dengiz hayvonlari (rasmli stikerlar)',[['🐠','baliq'],['🐬','delfin'],['🐳','kit'],['🐙','sakkizoyoq'],['🦀','qisqichbaqa'],['⭐','dengiz yulduzi'],['🪼','meduza'],['🐢','toshbaqa'],['🐡','dengiz oti'],['🦈','akula'],['🐚','chigʻanoq'],['🦞','omar']]];
KT.stikertabiat=['Tabiat (rasmli stikerlar)',[['🏔️','togʻ'],['🌲','daraxt'],['🏞️','daryo'],['🌺','gul'],['🟤','qoziqorin'],['🌈','kamalak'],['💧','sharshara'],['☁️','bulut'],['⛰️','tepalik'],['🏕️','koʻl'],['🌵','kaktus'],['🌞','quyosh']]];
KT.stikerob=['Ob-havo (rasmli stikerlar)',[['🔆','quyosh'],['🌧️','yomgʻir'],['🌨️','qor'],['💨','shamol'],['⛈️','momaqaldiroq'],['🌦️','kamalak'],['🌫️','tuman'],['🌡️','termometr'],['🌂','soyabon'],['🧊','qor parchasi'],['⛅','bulutli'],['🌙','oy']]];
KT.stikerertak=['Ertak qahramonlari (rasmli stikerlar)',[['🧕','Qizilqalpoq'],['🐺','Boʻri'],['👠','tufli'],['🤥','Buratino'],['🐇','oq quyon'],['🟡','Kolobok'],['😼','mushuk'],['🧜','suv parisi'],['🧞','jin'],['🐉','ajdaho'],['🦄','yakkashox'],['🧙','sehrgar']]];
KT.stikertaom=['Milliy taomlar (rasmli stikerlar)',[['🍚','osh'],['🥟','somsa'],['🍜','lagmon'],['🥠','manti'],['🫓','non'],['🍢','shashlik'],['🍲','shoʻrva'],['🎂','tort'],['🫖','choynak'],['🥛','sut'],['🍬','konfet'],['🧈','halva']]];
KT.stikermusiqa=['Musiqa asboblari (rasmli stikerlar)',[['🪕','dutor'],['🪘','doira'],['🪈','nay'],['📯','karnay'],['🎹','pianino'],['🎸','gitara'],['🎼','skripka'],['🥁','baraban'],['🎺','truba'],['🪗','garmon'],['🎶','fleyta'],['🎵','childirma']]];
KT.stikersport=['Sport (rasmli stikerlar)',[['⚽','futbol toʻpi'],['🏀','basketbol'],['🏐','voleybol'],['🎾','tennis'],['🥽','koʻzoynak'],['🚴','velosiped'],['🎿','changʻi'],['🥊','boks'],['🏅','medal'],['🏆','kubok'],['👟','krossovka'],['🏓','pingpong']]];
const KTS=()=>Object.keys(KT).filter(k=>/^stiker/.test(k)),ktN=k=>String((KT[k]||KT.stiker)[0]).replace(/\s*\(rasmli stikerlar\)/,'');
function genRasmKarta(o){if(o.mavzu!=='aralash'&&!/^stiker/.test(o.mavzu||''))o=Object.assign({},o,{mavzu:'stiker'});const R=matRng(o.seed||1),T0=o.mavzu==='aralash'?['Aralash kartochkalar',KTS().flatMap(k=>KT[k][1]).filter((x,i,A)=>A.findIndex(y=>y[1]===x[1])===i)]:[ktN(o.mavzu),KT[o.mavzu][1]],T=[T0[0],shuf(R,T0[1]).slice(0,o.mavzu==='aralash'?12:99)],items=T[1],show=o.soz!=='0',st=true,per=12,pages=[],f="'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif";
  for(let k=0;k<items.length;k+=per){const part=items.slice(k,k+per);
    pages.push(matHead('Kartochkalar: '+T[0],'Kesib oling')+`<div style="display:grid;grid-template-columns:1fr 1fr 1fr;grid-auto-rows:226px;gap:0;border:2px dashed #999">${part.map(x=>`<div style="border:1px dashed #999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px"><div style="font-size:112px;line-height:1.1;font-family:${f}">${st&&window.skImg?skImg(x[0]):x[0]}</div>${show?`<div style="font-size:34px;font-weight:900">${E(x[1])}</div>`:''}</div>`).join('')}</div>`)}
  return pages}
reg('rasmkarta',{e:'🃏',n:'Rasmli kartochkalar',d:'Hayvonlar, mevalar, sabzavotlar, transport, fasllar va boshqa mavzular boʻyicha rasmli soʻz kartochkalari.',c:'#0b7285'},
  {mavzu:'stiker',soz:'1',seed:String(1+Math.floor(Math.random()*999))},genRasmKarta,
  (o,F)=>F.sel('mavzu','Mavzu',[['aralash','🎲 Aralash (hamma mavzudan)'],...KTS().map(k=>[k,ktN(k)])])+F.chk('soz','Rasm tagida soʻz ham yozilsin')+F.seed()+F.note('Soʻzsiz variantda kartochkalar «rasmni soʻz bilan ula» oʻyini uchun ishlatiladi.'),
  o=>`Kartochkalar: ${o.mavzu==='aralash'?'aralash':ktN(o.mavzu)}`);
})();
