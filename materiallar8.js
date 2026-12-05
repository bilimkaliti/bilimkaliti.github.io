/* Bilim Kaliti — Materiallar: fanlar boʻyicha varaqlar.
   Har bir fan uchun tekshirilgan juftliklar (savol — javob). Ulardan uch xil varaq:
   chiziq bilan ulash, javobni yozish va test. Bir xil «Variant №» — aynan bir xil varaq. */
(function(){
'use strict';
if(typeof MAT2==='undefined'||!MAT2.reg)return;
const reg=MAT2.reg;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const shuf=(R,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const num=(v,d,a,b)=>clamp(parseInt(v)||d,a,b);
const E=s=>esc(String(s));
const INK='#1d2433';

// [fan nomi, ikonka, {mavzu: [nomi, chap ustun sarlavhasi, oʻng ustun sarlavhasi, savol andozasi, juftliklar]}]
const FV={
 geografiya:['Geografiya','globus',{
  poytaxt:['Davlatlar va poytaxtlar','Davlat','Poytaxt','{a}ning poytaxti qaysi shahar?',[
   ['Oʻzbekiston','Toshkent'],['Qozogʻiston','Astana'],['Qirgʻiziston','Bishkek'],['Tojikiston','Dushanbe'],['Turkmaniston','Ashxobod'],['Rossiya','Moskva'],['Turkiya','Anqara'],['Yaponiya','Tokio'],['Xitoy','Pekin'],['Fransiya','Parij'],['Germaniya','Berlin'],['Italiya','Rim'],['Misr','Qohira'],['Buyuk Britaniya','London'],['AQSH','Vashington'],['Afgʻoniston','Kobul'],['Eron','Tehron'],['Janubiy Koreya','Seul'],['Ispaniya','Madrid'],['Hindiston','Nyu-Dehli']]],
  viloyat:['Oʻzbekiston viloyatlari markazlari','Viloyat','Markazi','{a}ning markazi qaysi shahar?',[
   ['Qoraqalpogʻiston Respublikasi','Nukus'],['Xorazm viloyati','Urganch'],['Qashqadaryo viloyati','Qarshi'],['Surxondaryo viloyati','Termiz'],['Sirdaryo viloyati','Guliston'],['Toshkent viloyati','Nurafshon'],['Andijon viloyati','Andijon'],['Buxoro viloyati','Buxoro'],['Jizzax viloyati','Jizzax'],['Navoiy viloyati','Navoiy'],['Namangan viloyati','Namangan'],['Samarqand viloyati','Samarqand'],['Fargʻona viloyati','Fargʻona']]],
  tabiat:['Yer sayyorasi: eng-eng','Savol','Javob','{a}?',[
   ['Eng katta materik','Yevroosiyo'],['Eng kichik materik','Avstraliya'],['Eng sovuq materik','Antarktida'],['Eng issiq materik','Afrika'],['Eng katta okean','Tinch okeani'],['Eng kichik okean','Shimoliy Muz okeani'],['Eng baland togʻ choʻqqisi','Everest (Jomolungma)'],['Eng katta issiq choʻl','Sahroi Kabir'],['Eng katta koʻl','Kaspiy dengizi'],['Oʻzbekistondagi eng katta daryo','Amudaryo'],['Oʻzbekistondagi eng katta choʻl','Qizilqum'],['Oʻzbekistondagi eng baland choʻqqi','Hazrati Sulton']]]}],
 biologiya:['Biologiya va tabiiy fan','yurak',{
  bola:['Hayvonlar va ularning bolalari','Hayvon','Bolasi','{a}ning bolasi nima deyiladi?',[
   ['Sigir','buzoq'],['Ot','toy'],['Qoʻy','qoʻzi'],['Echki','uloq'],['It','kuchuk'],['Tovuq','joʻja'],['Tuya','boʻta'],['Eshak','xoʻtik'],['Baqa','itbaliq'],['Kapalak','qurt (tirtil)']]],
  uy:['Hayvonlar va ularning uyi','Hayvon','Uyi','{a} qayerda yashaydi?',[
   ['Qush','uya'],['Tulki','in'],['Asalari','arixona'],['Ot','otxona'],['Qoʻy','qoʻra (qoʻton)'],['Tovuq','katak'],['It','itxona'],['Baliq','suv havzasi'],['Sigir','molxona (ogʻil)']]],
  osimlik:['Oʻsimlik qismlari va vazifasi','Qism','Vazifasi','Oʻsimlikning «{a}» qismi qanday vazifani bajaradi?',[
   ['Ildiz','tuproqdan suv va mineral tuzlarni soʻradi'],['Poya','suvni barglarga yetkazadi, oʻsimlikni tutib turadi'],['Barg','quyosh nurida ozuqa tayyorlaydi (fotosintez)'],['Gul','changlanib, meva va urugʻ hosil qiladi'],['Meva','ichidagi urugʻni saqlaydi'],['Urugʻ','undan yangi oʻsimlik oʻsib chiqadi']]],
  organ:['Inson aʼzolari','Aʼzo','Vazifasi','{a} qanday vazifani bajaradi?',[
   ['Yurak','qonni butun tanaga haydaydi'],['Oʻpka','nafas olishda havodagi kislorodni qonga oʻtkazadi'],['Oshqozon','ovqatni hazm qiladi'],['Buyrak','qonni tozalab, siydik hosil qiladi'],['Miya','butun tanani boshqaradi, fikrlaydi'],['Jigar','zararli moddalarni zararsizlantiradi'],['Teri','tanani himoya qiladi'],['Koʻz','koʻrish aʼzosi'],['Quloq','eshitish aʼzosi'],['Til','taʼm bilish aʼzosi']]]}],
 kimyo:['Kimyo','chiroq',{
  element:['Kimyoviy elementlar va belgilari','Element','Belgisi','{a} elementining kimyoviy belgisi qanday?',[
   ['Vodorod','H'],['Kislorod','O'],['Uglerod','C'],['Azot','N'],['Natriy','Na'],['Kaliy','K'],['Kalsiy','Ca'],['Temir','Fe'],['Mis','Cu'],['Oltin','Au'],['Kumush','Ag'],['Xlor','Cl'],['Oltingugurt','S'],['Magniy','Mg'],['Alyuminiy','Al'],['Rux','Zn'],['Simob','Hg'],['Qoʻrgʻoshin','Pb']]],
  formula:['Moddalar va formulalari','Modda','Formulasi','{a}ning formulasi qanday?',[
   ['Suv','H₂O'],['Osh tuzi','NaCl'],['Karbonat angidrid','CO₂'],['Kislorod gazi','O₂'],['Ammiak','NH₃'],['Metan','CH₄'],['Sulfat kislota','H₂SO₄'],['Xlorid kislota','HCl'],['Soʻndirilmagan ohak','CaO']]]}],
 fizika:['Fizika','chiroq',{
  birlik:['Fizik kattaliklar va birliklari (SI)','Kattalik','Birligi','{a} qanday birlikda oʻlchanadi?',[
   ['Uzunlik','metr (m)'],['Massa','kilogramm (kg)'],['Vaqt','sekund (s)'],['Kuch','nyuton (N)'],['Ish va energiya','joul (J)'],['Quvvat','vatt (W)'],['Bosim','paskal (Pa)'],['Elektr kuchlanish','volt (V)'],['Tok kuchi','amper (A)'],['Elektr qarshilik','om (Ω)'],['Chastota','gers (Hz)'],['Elektr zaryad','kulon (C)'],['Tezlik','metr/sekund (m/s)'],['Termodinamik harorat','kelvin (K)']]],
  asbob:['Oʻlchov asboblari','Asbob','Nimani oʻlchaydi','{a} nimani oʻlchaydi?',[
   ['Termometr','haroratni'],['Dinamometr','kuchni'],['Barometr','atmosfera bosimini'],['Ampermetr','tok kuchini'],['Voltmetr','kuchlanishni'],['Tarozi','massani'],['Spidometr','tezlikni'],['Sekundomer','vaqtni'],['Chizgʻich','uzunlikni'],['Menzurka','suyuqlik hajmini']]]}],
 tarix:['Tarix','kitob',{
  shaxs:['Buyuk allomalar va asarlari','Alloma','Asari yoki xizmati','{a} nimasi bilan mashhur?',[
   ['Alisher Navoiy','«Xamsa»'],['Zahiriddin Muhammad Bobur','«Boburnoma»'],['Mirzo Ulugʻbek','Samarqanddagi rasadxona'],['Abu Ali ibn Sino','«Tib qonunlari»'],['Muhammad al-Xorazmiy','algebra fanining asoschisi'],['Abu Rayhon Beruniy','«Qadimgi xalqlardan qolgan yodgorliklar»'],['Imom al-Buxoriy','«Al-Jomeʼ as-sahih»'],['Amir Temur','Temuriylar davlatining asoschisi'],['Jaloliddin Manguberdi','moʻgʻul bosqinchilariga qarshi kurash'],['Abu Nasr Forobiy','«Ikkinchi muallim» deb nom olgan faylasuf']]],
  bayram:['Bayram va esda qolarli kunlar','Sana','Bayram','{a} — qaysi bayram?',[
   ['1-sentabr','Mustaqillik kuni'],['8-dekabr','Konstitutsiya kuni'],['21-mart','Navroʻz bayrami'],['9-may','Xotira va qadrlash kuni'],['14-yanvar','Vatan himoyachilari kuni'],['1-oktabr','Oʻqituvchi va murabbiylar kuni'],['21-oktabr','Oʻzbek tili bayrami kuni'],['8-mart','Xalqaro xotin-qizlar kuni'],['1-iyun','Xalqaro bolalarni himoya qilish kuni']]]}],
 adabiyot:['Ona tili va adabiyot','kitob',{
  adib:['Adiblar va asarlari','Adib','Asari','{a}ning mashhur asari qaysi?',[
   ['Alisher Navoiy','«Xamsa»'],['Abdulla Qodiriy','«Oʻtkan kunlar»'],['Choʻlpon','«Kecha va kunduz»'],['Gʻafur Gʻulom','«Shum bola»'],['Abdulla Qahhor','«Sarob»'],['Oybek','«Navoiy» romani'],['Hamid Olimjon','«Zaynab va Omon»'],['Xudoyberdi Toʻxtaboyev','«Sariq devni minib»'],['Zahiriddin Muhammad Bobur','«Boburnoma»'],['Hamza Hakimzoda Niyoziy','«Boy ila xizmatchi»']]],
  antonim:['Antonimlar (qarama-qarshi maʼnoli soʻzlar)','Soʻz','Antonimi','«{a}» soʻzining antonimi qaysi?',[
   ['katta','kichik'],['issiq','sovuq'],['yaxshi','yomon'],['baland','past'],['keng','tor'],['uzun','qisqa'],['tez','sekin'],['kun','tun'],['yorugʻ','qorongʻi'],['quvnoq','gʻamgin'],['eski','yangi'],['achchiq','shirin'],['kirish','chiqish'],['doʻst','dushman']]],
  sinonim:['Sinonimlar (maʼnodosh soʻzlar)','Soʻz','Sinonimi','«{a}» soʻzining sinonimi qaysi?',[
   ['chiroyli','goʻzal'],['botir','jasur'],['aqlli','dono'],['tez','chaqqon'],['xursand','shod'],['katta','ulkan'],['mehnatkash','tirishqoq'],['yuz','chehra'],['doʻst','oʻrtoq']]]}],
 informatika:['Informatika','hisob',{
  qurilma:['Kompyuter qurilmalari','Qurilma','Vazifasi','{a} qanday vazifani bajaradi?',[
   ['Klaviatura','matn va buyruqlarni kiritish'],['Sichqoncha','ekrandagi koʻrsatkichni boshqarish'],['Monitor','tasvirni ekranga chiqarish'],['Printer','qogʻozga chop etish'],['Protsessor','barcha hisob-kitoblarni bajarish'],['Karnay (kolonka)','ovoz chiqarish'],['Mikrofon','ovozni kompyuterga kiritish'],['Skaner','qogʻozdagi tasvirni kompyuterga kiritish'],['Fleshka','maʼlumotni saqlash va koʻchirish'],['Veb-kamera','videoni kompyuterga kiritish']]],
  tugma:['Tezkor tugmalar (Windows)','Tugmalar','Vazifasi','{a} nima qiladi?',[
   ['Ctrl + C','nusxa olish'],['Ctrl + V','qoʻyish'],['Ctrl + X','qirqib olish'],['Ctrl + Z','oxirgi amalni bekor qilish'],['Ctrl + S','saqlash'],['Ctrl + A','hammasini belgilash'],['Ctrl + P','chop etish'],['Ctrl + F','matndan qidirish'],['Alt + Tab','oynalar orasida oʻtish']]]}],
 musiqa:['Musiqa','quloq',{
  cholgu:['Cholgʻu asboblari turlari','Cholgʻu','Turi','{a} qaysi turdagi cholgʻu?',[
   ['Doira','urma cholgʻu'],['Nay','puflab chalinadigan cholgʻu'],['Rubob','torli chertma cholgʻu'],['Dutor','torli chertma cholgʻu'],['Gʻijjak','torli kamonli cholgʻu'],['Karnay','puflab chalinadigan cholgʻu'],['Chang','torli urma cholgʻu'],['Fortepiano','klavishli cholgʻu'],['Skripka','torli kamonli cholgʻu'],['Baraban','urma cholgʻu']]]}],
 sanat:['Tasviriy sanʼat','palitra',{
  rang:['Ranglarni aralashtirish','Aralashma','Natija','{a} aralashtirilsa qanday rang hosil boʻladi?',[
   ['Qizil + sariq','toʻq sariq'],['Koʻk + sariq','yashil'],['Qizil + koʻk','binafsha'],['Oq + qora','kulrang'],['Qizil + oq','pushti'],['Koʻk + oq','havorang']]]}],
 texnologiya:['Texnologiya','qalam',{
  asbob:['Asboblar va vazifalari','Asbob','Vazifasi','{a} nima uchun ishlatiladi?',[
   ['Arra','yogʻochni arralab kesish'],['Bolgʻa','mix qoqish'],['Ombur','mixni sugʻurib olish'],['Otvertka (burama kalit)','vintni burash'],['Qaychi','qogʻoz va matoni kesish'],['Igna','tikish'],['Randa','yogʻoch sirtini tekislash'],['Chizgʻich','oʻlchash va toʻgʻri chiziq chizish'],['Angishvona','tikishda barmoqni himoyalash']]]}],
 iqtisod:['Iqtisodiyot','hisob',{
  tushuncha:['Asosiy iqtisodiy tushunchalar','Tushuncha','Maʼnosi','«{a}» nima?',[
   ['Daromad','kelib tushgan pul'],['Xarajat','sarflangan pul'],['Byudjet','daromad va xarajatlar rejasi'],['Soliq','davlatga toʻlanadigan majburiy toʻlov'],['Bank','pul saqlaydigan va kredit beradigan tashkilot'],['Kredit','qaytarish sharti bilan qarzga berilgan pul'],['Inflyatsiya','narxlarning umumiy oʻsishi'],['Soʻm','Oʻzbekistonning milliy valyutasi'],['Jamgʻarma','kelajak uchun yigʻib qoʻyilgan pul']]]}],
 sport:['Jismoniy tarbiya','kubok',{
  inventar:['Sport turlari va jihozlari','Sport turi','Asosiy jihozi','{a}da qanday jihoz ishlatiladi?',[
   ['Futbol','toʻp va darvoza'],['Tennis','raketka va toʻp'],['Xokkey','klyushka va shayba'],['Shaxmat','taxta va donalar'],['Boks','qoʻlqop'],['Badminton','raketka va volan'],['Suzish','basseyn, koʻzoynak'],['Kamondan otish','kamon va oʻq'],['Gimnastika','gilam, xoda va halqalar']]]}]
};
const fanOf=o=>FV[o.fan]?o.fan:'geografiya';
const topicOf=(o,f)=>FV[f][2][o.mavzu]?o.mavzu:Object.keys(FV[f][2])[0];
function genFan(o){const R=matRng(o.seed),f=fanOf(o),tk=topicOf(o,f),[tn,la,lb,tq,pairs]=FV[f][2][tk],tur=['ulash','yozish','test'].includes(o.tur)?o.tur:'ulash';
  const uniq=shuf(R,pairs).filter((p,i,a)=>tur==='test'||a.findIndex(x=>x[1]===p[1])===i),n=Math.min(uniq.length,num(o.soni,tur==='test'?10:8,4,tur==='test'?12:10)),it=uniq.slice(0,n),sub=`${FV[f][0]} · ${tn} · Variant № ${o.seed}`,ic=FV[f][1];
  const L='ABCDEFGHIJKL',pages=[];
  if(tur==='ulash'){const ord=shuf(R,it.map((_,i)=>i)),rh=Math.min(74,Math.floor(760/n)),long=it.some(p=>p[1].length>22||p[0].length>22),fs=long?16:19;
    const row=(txt,dotRight,lab)=>`<div style="height:${rh}px;display:flex;align-items:center;gap:10px;${dotRight?'':'flex-direction:row-reverse;text-align:right'}"><b style="flex:none;width:28px;height:28px;border-radius:50%;background:${dotRight?INK:'#1971c2'};color:#fff;display:grid;place-items:center;font-size:14px">${lab}</b><div style="flex:1;border:2px solid #dee2e6;border-radius:12px;padding:6px 12px;font-size:${fs}px;font-weight:800;line-height:1.2;background:#fff">${E(txt)}</div><span style="flex:none;width:14px;height:14px;border-radius:50%;background:${INK}"></span></div>`;
    const body=`<div style="display:grid;grid-template-columns:1fr 1fr;gap:0 90px"><div><div class="q-tag" style="margin-bottom:6px">${E(la)}</div>${it.map((p,i)=>row(p[0],true,i+1)).join('')}</div><div><div class="q-tag" style="margin-bottom:6px;float:right">${E(lb)}</div><div style="clear:both"></div>${ord.map((j,k)=>row(it[j][1],false,L[k])).join('')}</div></div>`;
    pages.push(matHead(tn,sub,ic)+`<p class="q-note">Chap ustundagi har birini oʻng ustundagi mos javob bilan chiziq orqali ulang.</p>${body}`+matName(true));
    if(o.kalit==='1')pages.push(matHead(tn+' — javoblar',sub,'kalit')+`<div class="q-box" style="font-size:16px;font-weight:700;line-height:1.75">${it.map((p,i)=>`<b>${i+1} — ${L[ord.indexOf(i)]}</b>: ${E(p[0])} → <b style="color:#1971c2">${E(p[1])}</b>`).join('<br>')}</div>`)}
  else if(tur==='yozish'){const rh=Math.min(80,Math.floor(800/n));
    const body=`<div style="display:grid;gap:0">${it.map((p,i)=>`<div style="min-height:${rh}px;display:flex;flex-direction:column;justify-content:center;border-bottom:1.5px dashed #ced4da"><div style="font-size:17px;font-weight:800"><b style="color:#1971c2">${i+1}.</b> ${E(tq.replace('{a}',p[0]))}</div><div style="display:flex;gap:8px;align-items:end;margin-top:8px;font-size:14px;font-weight:700;color:#868e96">Javob: <span style="flex:1;border-bottom:2px solid #1d2433;height:18px"></span></div></div>`).join('')}</div>`;
    pages.push(matHead(tn,sub,ic)+`<p class="q-note">Savollarga qisqa javob yozing.</p>${body}`+matName(true));
    if(o.kalit==='1')pages.push(matHead(tn+' — javoblar',sub,'kalit')+`<ol class="z-ans" style="columns:1;font-size:15.5px">${it.map(p=>`<li>${E(tq.replace('{a}',p[0]))} — <b style="color:#1971c2">${E(p[1])}</b></li>`).join('')}</ol>`)}
  else{// test: chalgʻituvchilar shu mavzuning boshqa javoblaridan
    const qs=it.map(p=>{const wrong=shuf(R,pairs.filter(x=>x[1]!==p[1]).map(x=>x[1]).filter((v,i,a)=>a.indexOf(v)===i)).slice(0,3),opts=shuf(R,[p[1],...wrong]);return{q:tq.replace('{a}',p[0]),opts,c:opts.indexOf(p[1])}});
    const two=qs.every(q=>q.opts.every(x=>x.length<=18)),qh=q=>26*Math.ceil(q.q.length/66)+(two?26:q.opts.some(x=>x.length>34)?96:54)+12;
    const blk=(q,i)=>`<div style="break-inside:avoid"><div style="font-size:16px;font-weight:800"><b style="color:#1971c2">${i+1}.</b> ${E(q.q)}</div><div style="display:grid;grid-template-columns:${two?'repeat(4,1fr)':'1fr 1fr'};gap:3px 14px;margin:4px 0 0 22px;font-size:15px;font-weight:700">${q.opts.map((x,k)=>`<div><span style="display:inline-grid;place-items:center;width:20px;height:20px;border:2px solid ${INK};border-radius:50%;font-size:11px;font-weight:900;margin-right:6px">${'ABCD'[k]}</span>${E(x)}</div>`).join('')}</div></div>`;
    const sheet=`<div class="q-box" style="display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;font-size:14px;font-weight:800"><span class="q-tag">Javoblar varaqchasi</span>${qs.map((_,i)=>`<span>${i+1}. <i style="display:inline-block;width:26px;height:22px;border:2px solid ${INK};border-radius:6px;vertical-align:middle"></i></span>`).join('')}</div>`;
    // betlarga taqsimlash: birinchi betda sarlavha bor, oxirgisida javoblar varaqchasi
    const groups=[[]];let used=0,cap=640;qs.forEach((q,i)=>{const h=qh(q);if(groups[groups.length-1].length&&used+h>cap){groups.push([]);used=0;cap=760}groups[groups.length-1].push(i);used+=h});
    if(groups.length>1&&used>620){groups.push([])}
    groups.forEach((g,k)=>pages.push((k?matHead(tn+' — test (davomi)',sub,ic):matHead(tn+' — test',sub,ic)+`<p class="q-note">Har bir savolga toʻgʻri javobni tanlang va javoblar varaqchasiga harfini yozing.</p>`)+`<div style="display:grid;gap:10px">${g.map(i=>blk(qs[i],i)).join('')}</div>`+(k===groups.length-1?sheet+matName(true):'')));
    if(o.kalit==='1')pages.push(matHead(tn+' — test javoblari',sub,'kalit')+`<div class="q-box" style="font-size:18px;font-weight:900;display:flex;flex-wrap:wrap;gap:10px 22px">${qs.map((q,i)=>`<span>${i+1}-${'ABCD'[q.c]}</span>`).join('')}</div><ol class="z-ans" style="columns:1;font-size:15px">${qs.map(q=>`<li>${E(q.q)} — <b style="color:#1971c2">${E(q.opts[q.c])}</b></li>`).join('')}</ol>`)}
  return pages}
reg('fanlar',{e:'🌍',n:'Fanlar boʻyicha varaq',d:'Geografiya, biologiya, kimyo, fizika, tarix, adabiyot, informatika, musiqa va boshqa fanlar: chiziq bilan ulash, javob yozish yoki test. Javoblari bilan.',c:'#1098ad'},
  {fan:'geografiya',mavzu:'poytaxt',tur:'ulash',soni:'',kalit:'1'},genFan,
  (o,F)=>{const f=fanOf(o),T=FV[f][2];return F.two(F.sel('fan','Fan',Object.entries(FV).map(([k,v])=>[k,v[0]])),F.sel('mavzu','Mavzu',Object.entries(T).map(([k,v])=>[k,`${v[0]} (${v[4].length})`])))+
    F.two(F.sel('tur','Varaq turi',[['ulash','Chiziq bilan ulash'],['yozish','Javobni yozish'],['test','Test (A, B, C, D)']]),(()=>{const tk=topicOf(o,f),pr=T[tk][4],t=['ulash','yozish','test'].includes(o.tur)?o.tur:'ulash',u=t==='test'?pr.length:pr.filter((p,i,a)=>a.findIndex(x=>x[1]===p[1])===i).length,mx=Math.max(4,Math.min(t==='test'?12:10,u));return F.num('soni',`Savollar soni (4–${mx}, boʻsh — avtomatik)`,4,mx)})())+F.chk('kalit','2-betda javoblar')+F.seed()+F.note('Har safar «Yangi variant» bosilganda savollar tartibi va tanlovi oʻzgaradi.')},
  o=>{const f=fanOf(o);return `${FV[f][0]}: ${FV[f][2][topicOf(o,f)][0]}`});
})();
