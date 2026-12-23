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
   ['Oʻzbekiston','Toshkent'],['Qozogʻiston','Astana'],['Qirgʻiziston','Bishkek'],['Tojikiston','Dushanbe'],['Turkmaniston','Ashxobod'],['Rossiya','Moskva'],['Turkiya','Anqara'],['Yaponiya','Tokio'],['Xitoy','Pekin'],['Fransiya','Parij'],['Germaniya','Berlin'],['Italiya','Rim'],['Misr','Qohira'],['Buyuk Britaniya','London'],['AQSH','Vashington'],['Afgʻoniston','Kobul'],['Eron','Tehron'],['Janubiy Koreya','Seul'],['Ispaniya','Madrid'],['Hindiston','Nyu-Dehli'],['Ozarbayjon','Boku'],['Armaniston','Yerevan'],['Gruziya','Tbilisi'],['Ukraina','Kiyev'],['Belarus','Minsk'],['Polsha','Varshava'],['Chexiya','Praga'],['Avstriya','Vena'],['Shveytsariya','Bern'],['Niderlandiya','Amsterdam'],['Belgiya','Bryussel'],['Portugaliya','Lissabon'],['Gretsiya','Afina'],['Shvetsiya','Stokgolm'],['Norvegiya','Oslo'],['Finlyandiya','Xelsinki'],['Daniya','Kopengagen'],['Vengriya','Budapesht'],['Ruminiya','Buxarest'],['Bolgariya','Sofiya'],['Serbiya','Belgrad'],['Irlandiya','Dublin'],['Mongoliya','Ulan-Bator'],['Shimoliy Koreya','Pxenyan'],['Vyetnam','Xanoy'],['Tailand','Bangkok'],['Indoneziya','Jakarta'],['Malayziya','Kuala-Lumpur'],['Filippin','Manila'],['Pokiston','Islomobod'],['Bangladesh','Dakka'],['Nepal','Katmandu'],['Saudiya Arabistoni','Ar-Riyod'],['Iroq','Bagʻdod'],['Isroil','Quddus'],['Birlashgan Arab Amirliklari','Abu-Dabi'],['Qatar','Doha'],['Kuvayt','Quvayt'],['Suriya','Damashq'],['Iordaniya','Ammon'],['Liviya','Tripoli'],['Jazoir','Jazoir'],['Marokash','Rabot'],['Tunis','Tunis'],['Efiopiya','Addis-Abeba'],['Keniya','Nayrobi'],['Nigeriya','Abuja'],['Janubiy Afrika','Pretoriya'],['Kanada','Ottava'],['Meksika','Mexiko'],['Braziliya','Brazilia'],['Argentina','Buenos-Ayres'],['Chili','Santyago'],['Peru','Lima'],['Kolumbiya','Bogota'],['Kuba','Gavana'],['Avstraliya','Kanberra'],['Yangi Zelandiya','Vellington']]],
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
/* ---- manbalarni kengaytirish ---- */
(()=>{const X={
 'geografiya.viloyat':[['Toshkent shahri','Toshkent']],
 'geografiya.tabiat':[['Eng uzun daryo','Nil'],['Eng suvli daryo','Amazonka'],['Eng chuqur koʻl','Baykal'],['Eng baland sharshara','Anxel (Venesuela)'],['Eng chuqur joy','Mariana choʻkmasi'],['Eng katta orol','Grenlandiya'],['Eng katta sayyora','Yupiter'],['Eng kichik sayyora','Merkuriy'],['Eng katta hayvon','Koʻk kit'],['Eng tez quruqlik hayvoni','Gepard'],['Eng baland boʻyli hayvon','Jirafa'],['Eng katta quruqlik hayvoni','Afrika fili'],['Eng katta davlat','Rossiya'],['Eng kichik davlat','Vatikan'],['Eng baland togʻ tizmasi','Himolay']],
 'biologiya.bola':[['Mushuk','mushukcha'],['Quyon','quyoncha'],['Ayiq','ayiqcha'],['Chivin','lichinka (qurt)']],
 'biologiya.uy':[['Ayiq','gʻor'],['Chumoli','chumolixona (uya)'],['Choʻchqa','choʻchqaxona'],['Sher','uya? '.slice(0,0)+'sheroʻrmon (uvada)'].slice(0,0)].filter(x=>x.length),
 'biologiya.osimlik':[['Kurtak','yangi barg va novdalar hosil qiladi'],['Gulbarg','changchi va urugʻchini oʻrab himoya qiladi'],['Changchi','gulda chang hosil qiladi'],['Urugʻchi','gulda meva hosil qiladigan qism'],['Ildiz tukchalari','tuproqdan suvni soʻrib oladi']],
 'biologiya.organ':[['Ichak','ovqatdan foydali moddalarni qonga soʻradi'],['Qizilnoʻngach','ovqatni oshqozonga oʻtkazadi'],['Burun','hid bilish va nafas olish aʼzosi'],['Suyak','tanaga tayanch boʻladi'],['Muskul (mushak)','tanani harakatga keltiradi'],['Tish','ovqatni maydalaydi'],['Qon tomirlar','qonni butun tanaga tarqatadi'],['Yelka? '.slice(0,0)]].filter(x=>x[0]),
 'kimyo.element':[['Fosfor','P'],['Litiy','Li'],['Geliy','He'],['Neon','Ne'],['Argon','Ar'],['Bor','B'],['Kremniy','Si'],['Yod','I'],['Brom','Br'],['Qalay','Sn'],['Nikel','Ni'],['Platina','Pt'],['Uran','U'],['Xrom','Cr'],['Marganes','Mn'],['Ftor','F'],['Bariy','Ba'],['Berilliy','Be']],
 'kimyo.formula':[['Ozon','O₃'],['Vodorod peroksid','H₂O₂'],['Azot gazi','N₂'],['Vodorod gazi','H₂'],['Ohaktosh (bor)','CaCO₃'],['Ichimlik sodasi','NaHCO₃'],['Kaustik soda','NaOH'],['Etil spirti','C₂H₅OH'],['Glyukoza','C₆H₁₂O₆'],['Nitrat kislota','HNO₃'],['Is gazi','CO'],['Temir zangi','Fe₂O₃']],
 'fizika.birlik':[['Maydon','kvadrat metr (m²)'],['Hajm','kub metr (m³)'],['Zichlik','kg/m³'],['Tezlanish','m/s²'],['Modda miqdori','mol'],['Yorugʻlik kuchi','kandela (cd)'],['Magnit induksiyasi','tesla (T)'],['Radioaktivlik','bekkerel (Bq)']],
 'fizika.asbob':[['Manometr','suyuqlik va gaz bosimini'],['Gigrometr','havo namligini'],['Anemometr','shamol tezligini'],['Kompas','yoʻnalishni (shimolni)'],['Ommetr','elektr qarshilikni'],['Areometr','suyuqlik zichligini'],['Seysmograf','yer qimirlashini'],['Taxometr? '.slice(0,0)]].filter(x=>x[0]),
 'tarix.shaxs':[['Ahmad Yassaviy','«Hikmat» she’rlari'.replace('’','ʼ')],['Mahmud Qoshgʻariy','«Devonu lugʻotit turk»'],['Yusuf Xos Hojib','«Qutadgʻu bilig»'],['Imom at-Termiziy','«Sunani at-Termiziy»'],['Bahouddin Naqshband','Naqshbandiya tariqati asoschisi'],['Ali Qushchi','Ulugʻbek rasadxonasida ishlagan astronom'],['Spitamen','Aleksandr Makedonskiyga qarshi kurashgan sarkarda'],['Toʻmaris','massagetlar malikasi, qahramon ayol'],['Sadriddin Ayniy','«Esdaliklar»'],['Islom Karimov','Oʻzbekistonning birinchi Prezidenti']],
 'tarix.bayram':[['1-yanvar','Yangi yil'],['2-iyul','Davlat gerbi qabul qilingan kun'],['18-noyabr','Davlat bayrogʻi qabul qilingan kun'],['10-dekabr','Davlat madhiyasi qabul qilingan kun'],['12-aprel','Kosmonavtika kuni'],['22-aprel','Yer kuni'],['5-iyun','Butunjahon atrof-muhitni muhofaza qilish kuni']],
 'adabiyot.adib':[['Erkin Vohidov','«Ruhlar isyoni»'],['Abdulla Oripov','Davlat madhiyasi soʻzlari muallifi'],['Said Ahmad','«Ufq»'],['Pirimqul Qodirov','«Yulduzli tunlar»'],['Odil Yoqubov','«Ulugʻbek xazinasi»'],['Tohir Malik','«Shaytanat»'],['Oʻtkir Hoshimov','«Dunyoning ishlari»'],['Zulfiya','«Hijron kunlarida»'],['Sadriddin Ayniy','«Esdaliklar»']],
 'adabiyot.antonim':[['ochiq','yopiq'],['qalin','yupqa'],['boy','kambagʻal'],['yengil','ogʻir'],['toza','iflos'],['qattiq','yumshoq'],['kuchli','zaif'],['yaqin','uzoq'],['semiz','ozgʻin'],['yosh','qari'],['arzon','qimmat'],['toʻgʻri','notoʻgʻri'],['erta','kech'],['chuqur','sayoz'],['quruq','nam']],
 'adabiyot.sinonim':[['vatan','yurt'],['ona','oyi'],['ota','dada'],['odob','axloq'],['xotirjam','tinch'],['quvonch','shodlik'],['ulugʻ','buyuk'],['qoʻrqmas','dovyurak'],['kuchli','qudratli'],['ishchan','tirishqoq'.slice(0,0)]].filter(x=>x[1]),
 'informatika.qurilma':[['Operativ xotira (RAM)','ishlayotgan dasturlar maʼlumotini vaqtincha saqlash'],['Qattiq disk','maʼlumotni doimiy saqlash'],['Router (modem)','internetga ulanish'],['Naushnik','ovozni eshitish'],['Proyektor','tasvirni katta ekranga tushirish'],['Planshet','sensorli ekran orqali ishlash'],['Joystik','oʻyinlarni boshqarish'],['Grafik planshet','kompyuterda qoʻl bilan rasm chizish']],
 'informatika.tugma':[['Ctrl + Y','bekor qilingan amalni qaytarish'],['Ctrl + N','yangi fayl yoki oyna ochish'],['Ctrl + O','faylni ochish'],['Ctrl + B','matnni qalin qilish'],['Ctrl + I','matnni qiyshiq qilish'],['Ctrl + U','matn tagiga chizish'],['Alt + F4','oynani yopish'],['Win + D','ish stolini koʻrsatish'],['F5','sahifani yangilash'],['Delete','tanlanganni oʻchirish'],['PrtScn','ekran rasmini olish']],
 'musiqa.cholgu':[['Surnay','puflab chalinadigan cholgʻu'],['Tanbur','torli chertma cholgʻu'],['Gitara','torli chertma cholgʻu'],['Nogʻora','urma cholgʻu'],['Qoʻshnay','puflab chalinadigan cholgʻu'],['Pianino','klavishli cholgʻu'],['Violonchel','torli kamonli cholgʻu'],['Truba','puflab chalinadigan cholgʻu'],['Daf','urma cholgʻu'],['Sinfoniya? '.slice(0,0)]].filter(x=>x[0]),
 'sanat.rang':[['Qizil + yashil','jigarrang'],['Koʻk + yashil','zangori (feruza)'],['Sariq + oq','och sariq (krem)'],['Yashil + oq','och yashil'],['Qizil + qora','toʻq qizil (bordo)'],['Koʻk + qora','toʻq koʻk'],['Yashil + qora','toʻq yashil'],['Toʻq sariq + oq','shaftoli rang'],['Binafsha + oq','och binafsha']],
 'texnologiya.asbob':[['Santimetr lenta','tana oʻlchamini oʻlchash'],['Dazmol','kiyimni tekislash'],['Pichoq','kesish va tilish'],['Egov','sirtni silliqlash'],['Parma (drel)','teshik ochish'],['Shtangensirkul','kichik detallarni aniq oʻlchash'],['Yelim','detallarni yopishtirish'],['Tikuv mashinasi','tez va tekis tikish'],['Oshxona tarozisi','mahsulot ogʻirligini oʻlchash']],
 'iqtisod.tushuncha':[['Narx','tovar yoki xizmatning pul bilan qiymati'],['Maosh','ishlagan kishiga beriladigan haq'],['Tovar','sotish uchun ishlab chiqarilgan mahsulot'],['Xizmat','pul evaziga bajariladigan ish (masalan, sartaroshlik)'],['Foyda','daromaddan xarajat ayirilgandan keyingi qoldiq'],['Eksport','tovarni chet elga sotish'],['Import','tovarni chet eldan sotib olish'],['Valyuta','mamlakatning pul birligi'],['Bozor','sotuvchi va xaridor uchrashadigan joy'],['Reklama','tovar haqida xabar tarqatish']],
 'sport.inventar':[['Basketbol','halqa (savat) va toʻp'],['Voleybol','toʻr va toʻp'],['Stol tennisi','stol, toʻr, raketka va sharcha'],['Velosport','velosiped va dubulgʻa'],['Kurash','gilam va kurash belbogʻi'],['Taekvondo','dobok va himoya jihozlari'],['Konkida uchish','konki va muz maydoni'],['Changʻi sporti','changʻi va tayoqlar'],['Ogʻir atletika','shtanga']]
};
Object.entries(X).forEach(([k,a])=>{const[f,t]=k.split('.'),T=FV[f][2][t];if(!T){console.warn('FVX?',k);return}const have=new Set(T[4].map(x=>x[0]+'|'+x[1]));a.forEach(x=>{if(x&&x[0]&&x[1]&&!have.has(x[0]+'|'+x[1])){have.add(x[0]+'|'+x[1]);T[4].push(x)}})})})();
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

/* =====================================================================
   MENTAL ARIFMETIKA varagʻi (oʻyindagi darajalar bilan bir xil)
   ===================================================================== */
const MLV=[[3,1,9,0],[4,1,9,.4],[5,1,9,.45],[7,1,9,.45],[4,10,50,.4],[5,10,99,.45],[7,10,99,.45],[4,100,999,.4],[6,100,999,.45],[8,5,999,.45]];
const MLVT=['bir xonali, faqat qoʻshish','bir xonali, qoʻshish-ayirish','bir xonali, 5 ta son','bir xonali, tez (7 ta son)','ikki xonali (10–50)','ikki xonali (10–99)','ikki xonali, 7 ta son','uch xonali (100–999)','uch xonali, koʻp son','chempion: aralash, 8 ta son'];
const MNM={qa:'Qoʻshish-ayirish',kop:'Koʻpaytirish',bol:'Boʻlish',aralash:'Toʻrt amal'};
const rI=(R,a,b)=>a+Math.floor(R()*(b-a+1));
function mGen(R,A,lv,depth){
  const [n0,a,b,neg]=MLV[lv-1],mix=b===999&&a<100,pk=()=>mix?(R()<.5?rI(R,5,99):rI(R,100,999)):rI(R,a,b);
  if(A==='qa'){let v=pk();const seq=[{o:'',x:v}];
    for(let i=1;i<n0;i++){let x=pk(),k=0;while((x===seq[i-1].x||(a<10&&x+seq[i-1].x===10&&R()<.5))&&k++<8)x=pk();
      if(R()<neg&&v-x>=0){seq.push({o:'-',x});v-=x}else{seq.push({o:'+',x});v+=x}}
    return{seq,sum:v}}
  const fm=lv<=4?[2,5]:lv<=7?[2,9]:[2,12],cap=lv<=4?100:lv<=7?1000:10000,sm=lv<=4?[1,9]:lv<=7?[2,20]:[5,99];
  const ops=A==='kop'?['*','*','+','-']:A==='bol'?['/','/','+','-']:['*','/','+','-'],n=Math.max(3,Math.min(n0,lv<=4?4:lv<=7?5:6));
  let v=rI(R,sm[0],sm[1]);if(A!=='kop')v=rI(R,fm[0],fm[1])*rI(R,2,lv<=4?6:12);
  const seq=[{o:'',x:v}];let mul=0;
  for(let i=1;i<n;i++){let st=null;
    for(let k=0;k<40&&!st;k++){const o=ops[rI(R,0,ops.length-1)];
      if(o==='*'){const x=rI(R,fm[0],fm[1]);if(v*x<=cap&&v>1)st={o,x}}
      else if(o==='/'){const ds=[];for(let d=fm[0];d<=fm[1];d++)if(v%d===0&&v/d>=1&&v!==d)ds.push(d);if(ds.length)st={o,x:ds[rI(R,0,ds.length-1)]}}
      else if(o==='+'){const x=rI(R,sm[0],sm[1]*(lv>7?3:2));if(v+x<=cap)st={o,x}}
      else{const x=rI(R,sm[0],sm[1]*(lv>7?3:2));if(v-x>=1)st={o,x}}
      if(st&&(st.o==='*'||st.o==='/')&&mul>=n-1-Math.floor((n-1)/3)&&k<30)st=null}
    if(!st)st=v>sm[1]?{o:'-',x:rI(R,1,Math.min(v-1,sm[1]))}:{o:'+',x:rI(R,sm[0],sm[1])};
    if(st.o==='*'||st.o==='/')mul++;
    v=st.o==='*'?v*st.x:st.o==='/'?v/st.x:st.o==='+'?v+st.x:v-st.x;seq.push(st)}
  if(!mul&&(depth||0)<30)return mGen(R,A,lv,(depth||0)+1);
  return{seq,sum:v}}
const msym=it=>it.o==='*'?'×':it.o==='/'?'÷':it.o==='-'?'−':'+';
function genMental(o){
  const R=matRng(o.seed),A=MNM[o.amal]?o.amal:'qa',lv=num(o.daraja,3,1,10),n=[12,18,24,30].includes(+o.soni)?+o.soni:24,key=o.kalit==='1';
  const qs=[],seen=new Set();let guard=0;
  while(qs.length<n&&guard++<400){const g=mGen(R,A,lv),k=g.seq.map(x=>x.o+x.x).join(',');if(seen.has(k))continue;seen.add(k);qs.push(g)}
  const col=A==='qa',sub=`${MNM[A]} · ${lv}-daraja (${MLVT[lv-1]}) · Variant № ${o.seed}`;
  const nn=qs[0].seq.length,lh=nn>=8?21:24,cardH=col?(nn*lh+56):48,perRow=col?(nn<=5?6:8):2,rowsPP=Math.max(1,Math.floor(760/(cardH+10))),maxPP=rowsPP*perRow,pgN=Math.ceil(qs.length/maxPP),perPage=Math.min(maxPP,Math.ceil(Math.ceil(qs.length/pgN)/perRow)*perRow);
  const card=(g,i)=>col
    ?`<div style="border:2.5px solid #1d2433;border-radius:12px;padding:6px 9px 4px;background:#fff"><b style="font-size:12px;color:#667">${i+1}</b><div style="text-align:right;font-weight:800;font-size:${lv>=8?16:19}px;line-height:${lh}px;font-variant-numeric:tabular-nums">${g.seq.map((it,j)=>`<div>${j?(it.o==='-'?'−':'+'):'&nbsp;'}${it.x}</div>`).join('')}</div><div style="border-top:3px solid #1d2433;height:28px;margin-top:3px"></div></div>`
    :`<div style="display:flex;align-items:center;gap:8px;border:2.5px solid #1d2433;border-radius:12px;padding:4px 12px;height:${cardH-10}px;font-size:${lv>=7?16:19}px;font-weight:800;background:#fff;overflow:hidden"><em style="font-style:normal;color:#667;font-size:13px;min-width:22px">${i+1}.</em><span style="white-space:nowrap">${g.seq.map((it,j)=>j?` ➝ ${msym(it)}${it.x}`:String(it.x)).join('')}</span><span>=</span><b style="flex:1;border-bottom:3px solid #1d2433;height:26px;min-width:36px"></b></div>`;
  const gridCss=`display:grid;grid-template-columns:repeat(${perRow},minmax(0,1fr));gap:10px`;
  const pages=[];
  for(let s=0;s<qs.length;s+=perPage){
    const part=qs.slice(s,s+perPage),last=s+perPage>=qs.length,first=s===0;
    pages.push(matHead(first?'Mental arifmetika':'Mental arifmetika (davomi)',sub)
      +(first?`<p class="q-note">${col?'Sonlarni ustun boʻylab ketma-ket qoʻshing yoki ayiring, javobni chiziq ostiga yozing. Faqat ongda hisoblang!':'Amallarni chapdan oʻngga ketma-ket bajaring va javobni yozing. Faqat ongda hisoblang!'}</p>`:'')
      +`<div style="${gridCss}">${part.map((g,i)=>card(g,s+i)).join('')}</div>`+(last?matName(true):''));
  }
  if(key)pages.push(matHead('Mental arifmetika — javoblar',sub,'kalit')+`<div class="q-box" style="display:grid;grid-template-columns:repeat(6,1fr);gap:8px 14px;font-size:17px;font-weight:800">${qs.map((g,i)=>`<div><span style="color:#667;font-size:13px">${i+1}.</span> ${g.sum}</div>`).join('')}</div>`);
  return pages}
reg('mental',{e:'🧮',n:'Mental arifmetika varagʻi',d:'Ongda hisoblash varagʻi: ustunli qoʻshish-ayirish yoki ketma-ket amallar zanjiri. 10 ta daraja (bir xonalidan uch xonaligacha), javoblar bilan.',c:'#0ca678'},
  {amal:'qa',daraja:'3',soni:'24',kalit:'1'},genMental,
  (o,F)=>F.two(F.sel('amal','Amal',[['qa','Qoʻshish-ayirish (ustun)'],['kop','Koʻpaytirish (zanjir)'],['bol','Boʻlish (zanjir)'],['aralash','Toʻrt amal (zanjir)']]),F.sel('daraja','Daraja',MLVT.map((t,i)=>[String(i+1),(i+1)+'-daraja: '+t])))+
    F.sel('soni','Misollar soni',[['12','12 ta'],['18','18 ta'],['24','24 ta'],['30','30 ta']])+F.chk('kalit','2-betda javoblar')+F.seed()+
    F.note('Daraja oʻyindagi «Mental arifmetika» darajalari bilan bir xil: sinfda oʻynab boʻlgach, shu varaqni mustaqil ish sifatida bering.'),
  o=>`Mental arifmetika: ${MNM[o.amal]||''}, ${o.daraja||3}-daraja`);

/* ---- Boʻyash sahifalari: konturli rasm yoki nuqtali chiziqlar boʻyicha chizib boʻyash ---- */
const BOY={zolushka:'Zolushka va sehrli arava',qalpoqcha:'Qizilqalpoq va bori',kolobok:'Kolobok va oʻrmon hayvonlari',uchtoy:'Uch bolakay choʻchqa va boʻri',sharq:'Sharq ertagi: uchar gilam',afandi:'Afandi va eshagi',buratino:'Buratino ustaxonada',ajdaho:'Ajdaho va malika',parisi:'Suv parisi va dengiz doʻstlari',qasr:'Sehrli qasr va yakkashox ot'};
function genBoyash(o){const k=BOY[o.rasm]?o.rasm:'zolushka',dot=o.shakl==='nuqta',src=`rasmlar/boyash/${k}${dot?'_n':''}.webp`;
  const note=dot?'Nuqtalarni chiziq bilan ulab rasmni chizing, soʻng chiroyli boʻyang.':'Rasmni xohlagan ranglaringiz bilan chiroyli boʻyang.';
  return [matHead('Boʻyash: '+BOY[k],dot?'Nuqtali chiziqlar':'Konturli rasm')+`<p class="z-note">${note}</p><img src="${src}" alt="${E(BOY[k])}" style="display:block;margin:4px auto 0;max-width:100%;max-height:880px;width:auto">`+matName(true)]}
reg('boyashrasm',{e:'🎨',n:'Tayyor boʻyash rasmlari',d:'Chop etishga tayyor konturli rasmlar: oddiy boʻyash yoki nuqtali chiziqlarni ulab chizish. Kichik sinflar uchun.',c:'#d6336c'},
  {rasm:'zolushka',shakl:'kontur'},genBoyash,
  (o,F)=>F.pick('rasm','Rasm',Object.entries(BOY).map(([k,n])=>[k,n,`rasmlar/boyash/${k}_t.webp`]))+F.sel('shakl','Shakl',[['kontur','Konturli rasm (boʻyash)'],['nuqta','Nuqtali chiziqlar (ulab chizish + boʻyash)']]),
  o=>`Boʻyash: ${BOY[o.rasm]||''}`);

/* Yashirin buyumlar: tayyor 20 ta varaq */
const YT={s01:'Bolalar xonasi',s02:'Hayvonot bogʻi',s03:'Oʻyin maydonchasi',s04:'Ferma',s05:'Kafe',s06:'Akvarium',s07:'Kutubxona',s08:'Issiqxona',s09:'Attraksionlar bogʻi',s10:'Qishki bogʻ',s11:'Meva bogʻi',s12:'Kosmik xona',s13:'Dengiz sohili',s14:'Musiqa xonasi',s15:'Oʻrmonda lager',s16:'Poliklinika',s17:'Ustaxona',s18:'Oshxona',s19:'Afrika safari',s20:'Rasm studiyasi'};
function genYT(o){const k=YT[o.sahna]?o.sahna:'s01',src=`rasmlar/yashirin2/${k}.webp`;
  return [matHead('Yashirin buyumlarni toping: '+YT[k],'Tayyor varaq')+`<p class="z-note">Rasmdagi yashirin buyumlarni toping va oʻng tomondagi roʻyxatda belgilab boring.</p><img src="${src}" alt="${E(YT[k])}" style="display:block;margin:4px auto 0;max-width:100%;max-height:860px;width:auto">`+matName(true)]}
reg('yashirintayyor',{e:'🔍',n:'Yashirin buyumlar: tayyor varaqlar',d:'20 ta tayyor sahna (oʻyin xonasi, ferma, kosmos, sohil…): rasmdagi buyumlarni roʻyxat boʻyicha toping. Rangli chop etishga tayyor.',c:'#7b5cff'},
  {sahna:'s01'},genYT,
  (o,F)=>F.pick('sahna','Sahna',Object.entries(YT).map(([k,n])=>[k,n,`rasmlar/yashirin2/${k}_t.webp`])),
  o=>`Yashirin buyumlar: ${YT[o.sahna]||''}`);

/* Tayyor boyash varaqlari (0–6-sinf): galereya #/boyash orqali ochiladi */
function genBT(o){const a=(window.BOY2||[]).find(x=>'g'+x[0]+'_'+String(x[1]).padStart(2,'0')===o.rasm)||(window.BOY2||[])[0];if(!a)return ['<p>Rasm topilmadi</p>'];
  const k='g'+a[0]+'_'+String(a[1]).padStart(2,'0');
  return [matHead('Boʻyash: '+a[2],a[0]+'-sinf · '+a[3])+`<p class="z-note">Rasmni xohlagan ranglaringiz bilan boʻyang. Burchakdagi kichik rasm — rang namunasi.</p><img src="rasmlar/boyash2/${k}.webp" alt="${E(a[2])}" style="display:block;margin:4px auto 0;max-width:100%;max-height:880px;width:auto">`+matName(true)]}
reg('boyashtayyor',{e:'🖍️',n:'Boʻyash varaqlari: 0–6-sinf',d:'Sinflar boʻyicha tayyor boʻyash rasmlari: rangli namuna bilan, A4 varaqda chop etishga tayyor.',c:'#d6336c'},
  {rasm:'g0_01'},genBT,
  (o,F)=>F.pick('rasm','Rasm',(window.BOY2||[]).map(a=>{const k='g'+a[0]+'_'+String(a[1]).padStart(2,'0');return [k,a[0]+'-sinf · '+a[2],`rasmlar/boyash2/${k}_t.webp`]}))+F.note('Hamma rasmlarni va filtrlarni <a href="#/boyash">Boʻyash galereyasida</a> koʻring.'),
  o=>{const a=(window.BOY2||[]).find(x=>'g'+x[0]+'_'+String(x[1]).padStart(2,'0')===o.rasm);return 'Boʻyash: '+(a?a[2]:'')});

})();
