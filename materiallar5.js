/* Bilim Kaliti — Materiallar, 1-bosqich (yangi varaqlar):
   Soʻz qidirish, Tezkor hisob, Butun sonlar, Qochish xonasi.
   Hammasi brauzerda yaratiladi. Bir xil «Variant №» — aynan bir xil varaq. */
(function(){
'use strict';
if(typeof MAT2==='undefined'||!MAT2.reg)return;
const reg=MAT2.reg;

/* ---------- yordamchilar ---------- */
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ri=(R,a,b)=>a+Math.floor(R()*(b-a+1));
const pick=(R,a)=>a[Math.floor(R()*a.length)];
const shuf=(R,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const num=(v,d,a,b)=>clamp(parseInt(v)||d,a,b);
const E=s=>esc(String(s));
const M='−';  // haqiqiy minus belgisi
const INK='#1d2433';
const LV={oson:'Oson',orta:'Oʻrta',qiyin:'Qiyin'};

// A4 ichidagi uslublar
const CSS=(sel,body)=>sel.split(',').map(s=>`.a4 ${s.trim()},.a4p ${s.trim()}`).join(',')+`{${body}}`;
const st=document.createElement('style');
st.textContent=[
 CSS('.q-note','margin:0;font-size:15px;font-weight:700;color:#333'),
 CSS('.q-svg','width:100%;height:auto;display:block'),
 CSS('.q-words','display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px 14px;font-size:17px;font-weight:800'),
 CSS('.q-words div','display:flex;align-items:center;gap:8px;white-space:nowrap;overflow:hidden'),
 CSS('.q-words i','flex:none;width:17px;height:17px;border:2.2px solid #1d2433;border-radius:5px'),
 CSS('.q-box','border:2.5px solid #1d2433;border-radius:16px;padding:9px 13px;position:relative;background:#fff'),
 CSS('.q-tag','display:inline-flex;align-items:center;gap:6px;background:#1d2433;color:#fff;font-weight:900;font-size:14px;border-radius:9px;padding:3px 11px;letter-spacing:.3px'),
 CSS('.q-code','display:flex;align-items:center;gap:6px;font-weight:900;font-size:15px;margin-top:4px'),
 CSS('.q-code i','display:inline-block;width:28px;height:29px;border:2.2px solid #1d2433;border-radius:7px;background:#fff8db'),
 CSS('.q-code i.w','background:#fff'),
 CSS('.q-drill','display:grid;column-gap:16px;font-weight:800;font-family:Nunito,Arial,sans-serif'),
 CSS('.q-drill div','display:flex;align-items:center;justify-content:flex-end;gap:6px;white-space:nowrap;border-bottom:1px dotted #ced4da'),
 CSS('.q-drill b','display:inline-block;border:2px solid #1d2433;border-radius:7px;background:#fff;text-align:center;color:#1971c2'),
 CSS('.q-stat','display:flex;gap:10px;font-size:14px;font-weight:800'),
 CSS('.q-stat span','flex:1;display:flex;align-items:center;gap:6px;border:2px solid #1d2433;border-radius:10px;padding:5px 10px;background:#f8f9fa'),
 CSS('.q-stat i','flex:1;border-bottom:2px solid #adb5bd;height:16px'),
 CSS('.q-int','display:grid;grid-template-columns:1fr 1fr;column-gap:22px;font-weight:800'),
 CSS('.q-int div','display:flex;align-items:center;gap:10px;border:2px solid #dee2e6;border-radius:12px;padding:0 12px;background:#fff'),
 CSS('.q-int em','font-style:normal;color:#868e96;font-size:13px;width:24px'),
 CSS('.q-int b','margin-left:auto;display:inline-block;border:2.2px solid #1d2433;border-radius:8px;text-align:center;color:#1971c2'),
 CSS('.q-done','display:flex;align-items:center;justify-content:center;gap:14px;border:2.5px dashed #1d2433;border-radius:16px;padding:8px 14px;background:#fff8db;font-weight:900'),
 CSS('.q-tbl','border-collapse:collapse;font-weight:800;font-size:15px'),
 CSS('.q-tbl td,.q-tbl th','border:1.8px solid #1d2433;padding:2px 7px;text-align:center')
].join('\n');
document.head.appendChild(st);

/* =====================================================================
   SOʻZ BOYLIGI (soʻz qidirish va qochish xonasi uchun)
   ===================================================================== */
const WS={
 uz:{n:'Oʻzbekcha',alpha:'A B D E F G H I J K L M N O P Q R S T U V X Y Z Oʻ Gʻ'.split(' '),th:{
   maktab:['Maktab buyumlari',['kitob','daftar','qalam','ruchka','chizgʻich','sumka','doska','parta','oʻchirgʻich','boʻr','globus','xarita','lugʻat','qaychi','yelim','albom','kundalik','penal']],
   hayvon:['Hayvonlar',['sher','fil','tulki','boʻri','ayiq','zebra','jirafa','maymun','quyon','tuya','ilon','toshbaqa','yoʻlbars','kiyik','olmaxon','kirpi','timsoh','begemot']],
   meva:['Mevalar',['olma','nok','behi','uzum','anor','oʻrik','gilos','qovun','tarvuz','anjir','xurmo','limon','banan','shaftoli','olcha','apelsin','mandarin','yongʻoq']],
   rang:['Ranglar',['qizil','sariq','yashil','koʻk','oq','qora','pushti','binafsha','kulrang','jigarrang','havorang','toʻq','zangori','oltin','kumush','moviy']],
   kasb:['Kasblar',['shifokor','haydovchi','oshpaz','quruvchi','dehqon','rassom','sotuvchi','uchuvchi','muhandis','dasturchi','sartarosh','tikuvchi','hamshira','olim','shoir','militsioner']],
   tabiat:['Tabiat',['quyosh','oy','yulduz','bulut','yomgʻir','qor','shamol','daryo','togʻ','dengiz','koʻl','oʻrmon','dala','gul','daraxt','kamalak','chaqmoq','buloq']],
   transport:['Transport',['avtobus','mashina','poyezd','samolyot','kema','velosiped','metro','taksi','tramvay','vertolyot','raketa','qayiq','traktor','motorolar']],
   tana:['Tana aʼzolari',['bosh','qoʻl','oyoq','koʻz','quloq','burun','ogʻiz','tish','soch','yelka','tirsak','tizza','barmoq','yurak','qosh','kiprik']],
   matematika:['Matematika',['son','raqam','yigʻindi','ayirma','kasr','burchak','kvadrat','doira','uchburchak','perimetr','yuza','tenglama','misol','masala','chiziq','nuqta','kub','foiz']]
 }},
 en:{n:'Inglizcha',alpha:'A B C D E F G H I J K L M N O P Q R S T U V W X Y Z'.split(' '),th:{
   maktab:['School objects',['book','pen','pencil','ruler','eraser','bag','desk','chair','board','scissors','glue','crayon','notebook','map','globe','paper','marker','teacher']],
   hayvon:['Animals',['lion','tiger','bear','zebra','monkey','rabbit','horse','sheep','camel','snake','turtle','fox','wolf','giraffe','elephant','deer','mouse','duck']],
   meva:['Fruits',['apple','pear','grape','melon','lemon','banana','orange','cherry','peach','plum','mango','kiwi','berry','apricot','fig','lime']],
   rang:['Colors',['red','blue','green','yellow','black','white','pink','purple','orange','brown','grey','gold','silver']],
   kasb:['Jobs',['doctor','driver','cook','farmer','pilot','artist','teacher','nurse','singer','baker','builder','dentist','police','writer']],
   tabiat:['Nature',['sun','moon','star','cloud','rain','snow','wind','river','mountain','sea','lake','forest','flower','tree','rainbow','sky']],
   transport:['Transport',['bus','car','train','plane','ship','bike','taxi','boat','truck','rocket','tram','metro','scooter']],
   tana:['Body',['head','hand','foot','eye','ear','nose','mouth','tooth','hair','arm','leg','knee','finger','heart','neck']],
   matematika:['Maths',['number','plus','minus','times','equal','circle','square','triangle','angle','line','point','sum','half','zero','ten']]
 }},
 ru:{n:'Ruscha',alpha:'А Б В Г Д Е Ж З И Й К Л М Н О П Р С Т У Ф Х Ц Ч Ш Щ Ы Э Ю Я'.split(' '),th:{
   maktab:['Школьные вещи',['книга','ручка','тетрадь','линейка','ластик','сумка','доска','парта','стул','ножницы','клей','глобус','карта','пенал','мел','альбом']],
   hayvon:['Животные',['лев','тигр','медведь','зебра','обезьяна','заяц','лошадь','овца','верблюд','змея','черепаха','лиса','волк','жираф','слон','олень']],
   meva:['Фрукты',['яблоко','груша','виноград','дыня','лимон','банан','апельсин','вишня','персик','слива','арбуз','инжир','абрикос','гранат']],
   rang:['Цвета',['красный','синий','зелёный','жёлтый','чёрный','белый','розовый','серый','голубой','коричневый','оранжевый']],
   kasb:['Профессии',['врач','водитель','повар','фермер','лётчик','художник','учитель','строитель','пекарь','певец','писатель','продавец']],
   tabiat:['Природа',['солнце','луна','звезда','облако','дождь','снег','ветер','река','гора','море','озеро','лес','цветок','дерево','радуга','небо']],
   transport:['Транспорт',['автобус','машина','поезд','самолёт','корабль','велосипед','такси','лодка','трамвай','метро','ракета','грузовик']],
   tana:['Тело',['голова','рука','нога','глаз','ухо','нос','рот','зуб','волосы','плечо','колено','палец','сердце','шея']],
   matematika:['Математика',['число','цифра','сумма','разность','дробь','угол','квадрат','круг','треугольник','линия','точка','задача','пример']]
 }}
};
/* ---- soʻz qidirish banklarini kengaytirish ---- */
(()=>{const X={
 uz:{maktab:'sinf dars oʻqituvchi oʻquvchi bilim imtihon baho tanaffus mikroskop kompas dastur jadval',hayvon:'gepard kenguru delfin akula pingvin burgut qaldirgoch boyqush chumoli kapalak sichqon echki sigir mushuk tovuq oʻrdak',meva:'shaftoli olcha kivi ananas nashvati malina tut bodom pista findiq mandarin',rang:'zangori moviy feruza zumrad zaytun',kasb:'oʻqituvchi sartarosh tikuvchi hamshira shoir yozuvchi duradgor payvandchi jarroh agronom tarjimon advokat muxbir kosmonavt',tabiat:'chaqmoq kamalak qum tosh barg daraxt buloq sharshara vodiy choʻl orol shudring tuman dovul',transport:'traktor mototsikl samokat katyor yuk ekskavator kran qayiq lift eskalator',tana:'barmoq boʻyin yurak oʻpka jigar miya suyak teri qosh kiprik soqol tirnoq bel qorin tovon',matematika:'koʻpaytma boʻlinma tenglama tengsizlik toʻrtburchak radius diametr kub shar silindr konus hajm yuza nol foiz'},
 en:{maktab:'class lesson teacher pupil exam mark break paper marker notebook map globe',hayvon:'cheetah kangaroo dolphin shark penguin eagle owl ant butterfly mouse goat cow cat dog duck',meva:'raspberry apricot pineapple coconut lime fig date avocado peanut',rang:'violet beige cyan navy indigo maroon lilac azure',kasb:'tailor lawyer scientist dancer writer poet guard sailor judge mechanic waiter actor engineer',tabiat:'thunder rainbow fog sand stone leaf tree spring valley desert island storm grass',transport:'tractor scooter ferry canoe van jet cart lift subway helicopter bicycle wagon',tana:'finger neck lung brain bone skin brow beard nail back chest stomach heel lip chin',matematika:'product divide equation radius diameter cube sphere cone volume area zero percent fraction half double'},
 ru:{maktab:'класс урок учитель ученик экзамен оценка перемена бумага маркер глобус карта доска',hayvon:'гепард кенгуру дельфин акула пингвин орёл сова муравей бабочка мышь коза корова кошка собака утка',meva:'малина абрикос ананас кокос лайм инжир финик орех авокадо гранат арахис',rang:'фиолетовый бежевый голубой серый золотой лиловый бирюзовый оранжевый',kasb:'портной юрист учёный танцор писатель поэт охранник моряк судья механик официант актёр инженер',tabiat:'гром радуга туман песок камень лист дерево родник долина пустыня остров буря трава',transport:'трактор самокат паром каноэ фургон вертолёт велосипед вагон лодка',tana:'палец шея лёгкие мозг кость кожа бровь борода ноготь спина грудь живот пятка губа щека',matematika:'произведение деление уравнение радиус диаметр куб шар конус объём площадь ноль процент половина'}
};
for(const l in X)for(const t in X[l]){const T=WS[l].th[t];if(!T)continue;const have=new Set(T[1].map(w=>w.toLowerCase()));X[l][t].split(' ').forEach(w=>{if(!have.has(w.toLowerCase())){have.add(w.toLowerCase());T[1].push(w)}})}})();
// soʻzni kataklarga ajratish: oʻzbekchada «oʻ» va «gʻ» bitta harf
function cells(w,lang){w=String(w).toUpperCase().replace(/[ʻʼ‘’`']/g,'ʻ').replace(/Ё/g,'Е');const out=[];
  for(let i=0;i<w.length;i++){const c=w[i],nx=w[i+1];if(lang==='uz'&&(c==='O'||c==='G')&&nx==='ʻ'){out.push(c+'ʻ');i++}else if(/[A-ZА-ЯЁ]/.test(c))out.push(c)}
  return out}
const DIRS={2:[[0,1],[1,0]],4:[[0,1],[1,0],[1,1],[-1,1]],8:[[0,1],[1,0],[1,1],[-1,1],[0,-1],[-1,0],[-1,-1],[1,-1]]};
// toʻrga soʻzlarni joylash; joylanmaganlari roʻyxatdan chiqadi
function placeWords(R,words,N,dirs,lang,maxN){const g=Array.from({length:N},()=>Array(N).fill(null)),placed=[];
  const list=shuf(R,words).map(w=>({w,c:cells(w,lang)})).filter(x=>x.c.length>=2&&x.c.length<=N).sort((a,b)=>b.c.length-a.c.length);
  for(const it of list){if(placed.length>=maxN)break;let ok=false;
    for(let t=0;t<300&&!ok;t++){const d=pick(R,dirs),r=ri(R,0,N-1),c=ri(R,0,N-1),L=it.c.length,er=r+d[0]*(L-1),ec=c+d[1]*(L-1);
      if(er<0||er>=N||ec<0||ec>=N)continue;let fit=true,over=0;
      for(let k=0;k<L;k++){const v=g[r+d[0]*k][c+d[1]*k];if(v&&v!==it.c[k]){fit=false;break}if(v)over++}
      if(!fit||over>=L)continue;
      for(let k=0;k<L;k++)g[r+d[0]*k][c+d[1]*k]=it.c[k];placed.push({w:it.w,r,c,d,L});ok=true}}
  return{g,placed}}
function fillGrid(R,g,alpha){const pool=alpha.filter(a=>a.length===1),rare=alpha.filter(a=>a.length>1);
  g.forEach(row=>row.forEach((v,j)=>{if(!v)row[j]=R()<.04&&rare.length?pick(R,rare):pick(R,pool)}));return g}
const CAPC=['#ff8787','#74c0fc','#8ce99a','#ffd43b','#b197fc','#ffa94d','#63e6be','#f783ac','#a9e34b','#66d9e8','#e599f7','#ffc078','#91a7ff','#ff6b6b','#38d9a9'];
function gridSvg(g,size,ans,placed){const N=g.length,cs=size/N;let s=`<svg class="q-svg" viewBox="0 0 ${size} ${size}" aria-hidden="true"><rect x="1.5" y="1.5" width="${size-3}" height="${size-3}" rx="14" fill="#fff" stroke="${INK}" stroke-width="3"/>`;
  if(ans)placed.forEach((p,i)=>{const x1=(p.c+.5)*cs,y1=(p.r+.5)*cs,x2=(p.c+p.d[1]*(p.L-1)+.5)*cs,y2=(p.r+p.d[0]*(p.L-1)+.5)*cs;
    s+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${CAPC[i%CAPC.length]}" stroke-width="${cs*.72}" stroke-linecap="round" opacity=".55"/>`});
  for(let i=1;i<N;i++)s+=`<line x1="${i*cs}" y1="4" x2="${i*cs}" y2="${size-4}" stroke="#e9ecef" stroke-width="1"/><line x1="4" y1="${i*cs}" x2="${size-4}" y2="${i*cs}" stroke="#e9ecef" stroke-width="1"/>`;
  g.forEach((row,r)=>row.forEach((v,c)=>{s+=`<text x="${(c+.5)*cs}" y="${(r+.5)*cs+1}" text-anchor="middle" dominant-baseline="central" font-size="${(cs*(v.length>1?.42:.5)).toFixed(1)}" font-weight="800" font-family="Nunito,Arial,sans-serif" fill="#111">${E(v)}</text>`}));
  return s+'</svg>'}
const dirName=d=>({'0,1':'→','1,0':'↓','1,1':'↘','-1,1':'↗','0,-1':'←','-1,0':'↑','-1,-1':'↖','1,-1':'↙'})[d.join(',')];

/* =====================================================================
   1. SOʻZ QIDIRISH
   ===================================================================== */
function genQidiruv(o){const R=matRng(o.seed),lang=WS[o.til]?o.til:'uz',L=WS[lang],th=L.th[o.mavzu]||L.th.maktab,lv=LV[o.daraja]?o.daraja:'oson';
  let N={oson:10,orta:12,qiyin:14}[lv];const dirs=DIRS[{oson:2,orta:4,qiyin:8}[lv]],want=num(o.soni,{oson:8,orta:10,qiyin:12}[lv],5,16);
  let best=null;const N0=N;for(let k=0;k<120;k++){if(k&&k%40===0&&N<N0+2)N++;const t=placeWords(R,th[1],N,dirs,lang,want);if(!best||t.placed.length>best.placed.length||(t.placed.length===best.placed.length&&t.g.length<best.g.length))best=t;if(best.placed.length>=want)break}
  N=best.g.length;
  const {g,placed}=best;fillGrid(R,g,L.alpha);
  const words=placed.slice().sort((a,b)=>a.w.localeCompare(b.w)),lr=Math.ceil(words.length/4),gs=Math.min(660,1123-90-150-56-(58+lr*33)-56);
  const hint={oson:'Soʻzlar faqat chapdan oʻngga (→) va yuqoridan pastga (↓) yozilgan.',orta:'Soʻzlar →, ↓ va qiya (↘ ↗) yoʻnalishda yozilgan.',qiyin:'Soʻzlar 8 xil yoʻnalishda, teskarisiga ham yozilgan!'}[lv];
  const sub=`${th[0]} · ${LV[lv]} · ${N}×${N} · Variant № ${o.seed}`,list=ans=>`<div class="q-words">${words.map(p=>`<div><i${ans?' style="background:#d3f9d8"':''}></i>${E(p.w.toUpperCase())}${ans?` <small style="color:#868e96">${dirName(p.d)}</small>`:''}</div>`).join('')}</div>`;
  const pages=[matHead('Soʻz qidirish',sub)+`<p class="q-note">Jadvaldan ${words.length} ta soʻzni toping va ustidan chiziq torting. ${hint}</p><div style="width:${gs}px;margin:0 auto">${gridSvg(g,gs,false)}</div><div class="q-box" style="padding:10px 16px"><div class="q-tag" style="margin-bottom:8px">Topilsin! · ${words.length} ta soʻz</div>${list(false)}</div>`+matName(true)];
  if(o.kalit==='1')pages.push(matHead('Soʻz qidirish — javoblar',sub)+`<div style="width:${gs}px;margin:0 auto">${gridSvg(g,gs,true,placed)}</div><div class="q-box">${list(true)}</div>`);
  return pages}
const themeOpts=[['maktab','Maktab buyumlari'],['hayvon','Hayvonlar'],['meva','Mevalar'],['rang','Ranglar'],['kasb','Kasblar'],['tabiat','Tabiat'],['transport','Transport'],['tana','Tana aʼzolari'],['matematika','Matematika atamalari']];
reg('qidiruv',{e:'🔎',n:'Soʻz qidirish',d:'Harflar jadvalidan soʻzlarni toping. Oʻzbek, ingliz va rus tilida, 9 ta mavzu, 3 daraja (10×10 dan 14×14 gacha). Javoblari bilan.',c:'#0b7285'},
  {til:'uz',mavzu:'maktab',daraja:'oson',soni:'',kalit:'1'},genQidiruv,
  (o,F)=>F.two(F.sel('til','Til',[['uz','Oʻzbekcha'],['en','Inglizcha'],['ru','Ruscha']]),F.sel('mavzu','Mavzu',themeOpts))+F.two(F.sel('daraja','Daraja',[['oson','Oson (10×10, → ↓)'],['orta','Oʻrta (12×12, qiya ham)'],['qiyin','Qiyin (14×14, 8 yoʻnalish)']]),(()=>{const lang=WS[o.til]?o.til:'uz',th=WS[lang].th[o.mavzu]||WS[lang].th.maktab,N={oson:10,orta:12,qiyin:14}[LV[o.daraja]?o.daraja:'oson'],mx=Math.min(16,th[1].filter(w=>{const c=cells(w,lang).length;return c>=2&&c<=N}).length);return F.num('soni',`Soʻzlar soni (5–${mx}, boʻsh — avtomatik)`,5,mx)})())+F.chk('kalit','2-betda javob')+F.seed(),
  o=>`Soʻz qidirish: ${((WS[o.til]||WS.uz).th[o.mavzu]||WS.uz.th.maktab)[0]}`);

/* =====================================================================
   2. TEZKOR HISOB (drill: 40–100 ta misol)
   ===================================================================== */
function drillQ(R,amal,lim,tab){const t=amal==='hammasi'?pick(R,['+','−','×',':']):amal==='qoshayir'?pick(R,['+','−']):{qoshish:'+',ayirish:'−',karra:'×',bolish:':'}[amal]||'+';
  const T=()=>tab?+tab:ri(R,2,9);
  if(t==='+'){const s=ri(R,Math.min(4,lim),lim),a=ri(R,1,s-1);return[`${a} + ${s-a}`,s]}
  if(t==='−'){const a=ri(R,Math.min(3,lim),lim),b=ri(R,1,a-1);return[`${a} ${M} ${b}`,a-b]}
  if(t==='×'){const a=T(),b=ri(R,2,10);return R()<.5?[`${a} × ${b}`,a*b]:[`${b} × ${a}`,a*b]}
  const a=T(),b=ri(R,2,10);return[`${a*b} : ${a}`,b]}
function genTezkor(o){const R=matRng(o.seed),amal=o.amal||'qoshayir',lim=num(o.oraliq,20,10,100),tab=o.jadval&&o.jadval!=='aralash'?o.jadval:'',n=[40,60,80,100].includes(+o.soni)?+o.soni:80;
  const cols=4,rows=Math.ceil(n/cols),qs=[];let prev='';
  while(qs.length<n){const q=drillQ(R,amal,lim,tab);if(q[0]===prev)continue;prev=q[0];qs.push(q)}
  const rh=Math.min(52,Math.floor(760/rows)),fs=rh>=36?20:rh>=30?18:16,bw=fs*2.3,bh=rh-8;
  const grid=ans=>`<div class="q-drill" style="grid-template-columns:repeat(${cols},1fr);grid-auto-flow:column;grid-template-rows:repeat(${rows},${rh}px);font-size:${fs}px">${qs.map((q,i)=>`<div><small style="color:#adb5bd;font-size:11px;margin-right:auto">${i+1}</small>${q[0]} = <b style="width:${bw}px;height:${bh}px;line-height:${bh-4}px">${ans?q[1]:''}</b></div>`).join('')}</div>`;
  const nm={qoshish:'Qoʻshish',ayirish:'Ayirish',qoshayir:'Qoʻshish va ayirish',karra:'Karra jadvali',bolish:'Boʻlish',hammasi:'4 amal aralash'}[amal]||'';
  const range=['karra','bolish'].includes(amal)?(tab?`${tab} ga`:'2–9 jadval'):amal==='hammasi'?`${lim} ichida, jadval`:`${lim} ichida`;
  const sub=`${nm} · ${range} · ${n} ta misol · Variant № ${o.seed}`;
  const stat=`<div class="q-stat"><span>⏱ Vaqt: <i></i></span><span>✅ Toʻgʻri: <i></i> / ${n}</span><span>🏁 Rekordim: <i></i></span></div>`;
  const pages=[matHead('Tezkor hisob',sub)+`<p class="q-note">Belgilangan vaqtda imkon qadar koʻp misol yeching. Tayyormisiz? Boshladik!</p>${stat}${grid(false)}`+matName(true)];
  if(o.kalit==='1')pages.push(matHead('Tezkor hisob — javoblar',sub)+grid(true));
  return pages}
reg('tezkor',{e:'⚡',n:'Tezkor hisob',d:'Bir varaqda 40–100 ta misol: «1 daqiqada nechta?» musobaqasi. Qoʻshish, ayirish, karra, boʻlish yoki aralash. Vaqt va rekord qatori bilan.',c:'#f76707'},
  {amal:'qoshayir',oraliq:'20',jadval:'aralash',soni:'80',kalit:'1'},genTezkor,
  (o,F)=>F.sel('amal','Amal',[['qoshish','Qoʻshish'],['ayirish','Ayirish'],['qoshayir','Qoʻshish va ayirish'],['karra','Karra (koʻpaytirish)'],['bolish','Boʻlish'],['hammasi','4 amal aralash']])+
    (['karra','bolish'].includes(o.amal)?F.sel('jadval','Jadval',[['aralash','Aralash (2–9)'],...[2,3,4,5,6,7,8,9].map(k=>[String(k),k+' ga'])]):F.sel('oraliq','Sonlar',[['10','10 ichida'],['20','20 ichida'],['50','50 ichida'],['100','100 ichida']]))+
    F.sel('soni','Misollar soni',[['40','40 ta'],['60','60 ta'],['80','80 ta'],['100','100 ta']])+F.chk('kalit','2-betda javoblar')+F.seed()+F.note('Maslahat: bir xil varaqni har hafta beraverib, oʻquvchi oʻz rekordini yangilasin. «Variant №»ni oʻzgartirsangiz, misollar yangilanadi.'),
  o=>`Tezkor hisob: ${({qoshish:'qoʻshish',ayirish:'ayirish',qoshayir:'qoʻshish va ayirish',karra:'karra',bolish:'boʻlish',hammasi:'4 amal'})[o.amal]||''}`);

/* =====================================================================
   3. BUTUN SONLAR (6-sinf)
   ===================================================================== */
const fz=v=>v<0?M+Math.abs(v):String(v),fp=v=>v<0?`(${M}${Math.abs(v)})`:String(v);
function intQ(R,amal,lim){const t=amal==='aralash'?pick(R,['+','−','×',':']):amal==='qoshayir'?pick(R,['+','−']):{qoshish:'+',ayirish:'−',kopaytirish:'×',bolish:':'}[amal]||'+';
  const nz=(a,b)=>{let v=0;while(!v)v=ri(R,a,b);return v},neg=()=>R()<.55;
  if(t==='+'||t==='−'){let a=nz(-lim,lim),b=nz(-lim,lim);if(a>0&&b>0&&neg())b=-b;const v=t==='+'?a+b:a-b;return[`${fz(a)} ${t==='+'?'+':M} ${fp(b)}`,v]}
  const m=lim>=50?12:lim>=20?10:6;let a=nz(-m,m),b=nz(-m,m);if(Math.abs(a)===1)a=a*ri(R,2,5);if(Math.abs(b)===1)b=b*ri(R,2,5);
  if(t==='×')return[`${fz(a)} · ${fp(b)}`,a*b];return[`${fz(a*b)} : ${fp(b)}`,a]}
function numLine(lim){const W=704,H=58,n=lim<=10?10:20,step=(W-40)/(2*n);let s=`<svg class="q-svg" viewBox="0 0 ${W} ${H}" aria-hidden="true"><line x1="10" y1="22" x2="${W-10}" y2="22" stroke="${INK}" stroke-width="2.4"/><path d="M${W-10} 22l-10-6v12z" fill="${INK}"/><path d="M10 22l10-6v12z" fill="${INK}"/>`;
  for(let k=-n;k<=n;k++){const x=20+(k+n)*step,big=k%5===0;s+=`<line x1="${x}" y1="${big?13:17}" x2="${x}" y2="${big?31:27}" stroke="${INK}" stroke-width="${big?2.4:1.4}"/>`;
    if(big||n<=10)s+=`<text x="${x}" y="47" text-anchor="middle" font-size="${n<=10?14:13}" font-weight="${k===0?900:700}" font-family="Nunito,Arial,sans-serif" fill="${k<0?'#c92a2a':k>0?'#1971c2':'#111'}">${fz(k)}</text>`}
  return s+'</svg>'}
function genButun(o){const R=matRng(o.seed),amal=o.amal||'qoshayir',lim=num(o.oraliq,20,10,50),n=[20,30,40].includes(+o.soni)?+o.soni:30,line=o.oqi==='1'&&['qoshish','ayirish','qoshayir'].includes(amal)&&lim<=20;
  const qs=[];let prev='';while(qs.length<n){const q=intQ(R,amal,lim);if(q[0]===prev)continue;prev=q[0];qs.push(q)}
  const rows=Math.ceil(n/2),avail=(line?700:770)-(o.qoida==='1'?92:0),rh=Math.min(58,Math.floor(avail/rows)-8),fs=rh>=44?22:rh>=34?20:17;
  const grid=ans=>`<div class="q-int" style="grid-auto-flow:column;grid-template-rows:repeat(${rows},${rh}px);row-gap:8px;font-size:${fs}px">${qs.map((q,i)=>`<div><em>${i+1}.</em>${q[0]} = <b style="width:${fs*3.2}px;height:${Math.max(26,rh-8)}px;line-height:${Math.max(22,rh-12)}px">${ans?fz(q[1]):''}</b></div>`).join('')}</div>`;
  const rule=`<div class="q-box" style="display:grid;grid-template-columns:1fr 1fr;gap:4px 22px;font-size:13.5px;font-weight:700;padding:8px 14px;background:#f8f9fa"><div><b>Qoʻshish:</b> ishoralar bir xil — qoʻshamiz, ishorasi saqlanadi; har xil — kattasidan kichigini ayiramiz, modulu kattaning ishorasi.</div><div><b>Ayirish:</b> a ${M} b = a + (${M}b). Masalan: 3 ${M} (${M}5) = 3 + 5 = 8.</div><div><b>Koʻpaytirish va boʻlish:</b> (+)·(+) = +, (${M})·(${M}) = +, (+)·(${M}) = ${M}.</div><div><b>Eslatma:</b> manfiy son oldidan amal belgisi kelsa, qavsga olinadi: 7 + (${M}2).</div></div>`;
  const nm={qoshish:'Qoʻshish',ayirish:'Ayirish',qoshayir:'Qoʻshish va ayirish',kopaytirish:'Koʻpaytirish',bolish:'Boʻlish',aralash:'4 amal aralash'}[amal]||'';
  const sub=`6-sinf · ${nm} · ${M}${lim} dan ${lim} gacha · Variant № ${o.seed}`;
  const pages=[matHead('Butun sonlar',sub)+(o.qoida==='1'?rule:'')+(line?numLine(lim):'')+grid(false)+matName(true)];
  if(o.kalit==='1')pages.push(matHead('Butun sonlar — javoblar',sub)+grid(true));
  return pages}
reg('butun',{e:'➖',n:'Butun sonlar',d:'Manfiy sonlar bilan amallar (6-sinf): «5 + (−10) = □». Qoʻshish, ayirish, koʻpaytirish, boʻlish yoki aralash; son oʻqi va qoidalar bilan.',c:'#c2255c'},
  {amal:'qoshayir',oraliq:'20',soni:'30',oqi:'1',qoida:'1',kalit:'1'},genButun,
  (o,F)=>F.two(F.sel('amal','Amal',[['qoshish','Qoʻshish'],['ayirish','Ayirish'],['qoshayir','Qoʻshish va ayirish'],['kopaytirish','Koʻpaytirish'],['bolish','Boʻlish'],['aralash','4 amal aralash']]),F.sel('oraliq','Sonlar',[['10','−10 dan 10 gacha'],['20','−20 dan 20 gacha'],['50','−50 dan 50 gacha']]))+
    F.sel('soni','Misollar soni',[['20','20 ta'],['30','30 ta'],['40','40 ta']])+F.chk('qoida','Tepada qisqa qoidalar')+F.chk('oqi','Son oʻqi (qoʻshish/ayirishda, −20…20)')+F.chk('kalit','2-betda javoblar')+F.seed(),
  o=>`Butun sonlar: ${({qoshish:'qoʻshish',ayirish:'ayirish',qoshayir:'qoʻshish va ayirish',kopaytirish:'koʻpaytirish',bolish:'boʻlish',aralash:'aralash'})[o.amal]||''}`);

/* =====================================================================
   4. QOCHISH XONASI (Escape Room) — 6 ta topshiriq, yakuniy kod
   ===================================================================== */
const RIDDLE=[
 ['Qanoti bor, ammo qush emas, osmonda uchadi, odamlarni tashiydi.','samolyot'],
 ['Oyogʻi yoʻq — yuradi, qoʻli bor — vaqtni koʻrsatadi.','soat'],
 ['Varaqlari bor, ammo daraxt emas; gapirmaydi, lekin oʻrgatadi.','kitob'],
 ['Qulogʻi uzun, dumi kalta, sabzini yaxshi koʻradi.','quyon'],
 ['Osmonda suzadi, yomgʻir yogʻdiradi, shakli oʻzgarib turadi.','bulut'],
 ['Yozda yashil, kuzda sariq, qishda yalangʻoch turadi.','daraxt'],
 ['Tishlari bor, ammo tishlamaydi; sochni tarab qoʻyadi.','taroq'],
 ['Toʻrt oyogʻi bor, ammo yurmaydi; ustida ovqatlanamiz.','stol'],
 ['Olov ustida turadi, ichida osh pishadi.','qozon'],
 ['Boʻyni uzun, tanasi dogʻli, daraxt bargini yeydi.','jirafa'],
 ['Oppoq paxtadek yogʻadi, qishda yerni qoplaydi.','qor'],
 ['Bitta oyogʻi bor, yomgʻirda ochiladi.','soyabon'],
 ['Hammani koʻrsatadi, oʻzi hech narsani koʻrmaydi.','oyna'],
 ['Dumi uzun va ayyor, tovuqlarni poylaydi.','tulki'],
 ['Kechasi osmonda porlaydi, goh yarim, goh toʻlin boʻladi.','oy'],
 ['Ikki gʻildiragi bor, pedalini aylantirsang yuradi.','velosiped']];
const STORY=[
 ['Urugʻ ekildi.','Urugʻga suv quyildi.','Yerdan nihol chiqdi.','Gul ochildi.'],
 ['Ertalab uygʻondim.','Yuz-qoʻlimni yuvdim.','Nonushta qildim.','Maktabga bordim.'],
 ['Tovuq tuxum qoʻydi.','Tuxumdan joʻja chiqdi.','Joʻja katta boʻldi.','Joʻja tovuqqa aylandi.'],
 ['Xamir qorildi.','Xamir zuvala qilib yoyildi.','Tandirga yopildi.','Issiq non tayyor boʻldi.'],
 ['Osmonni bulut qopladi.','Yomgʻir yogʻdi.','Quyosh chiqdi.','Kamalak koʻrindi.'],
 ['Daftarni ochdim.','Masalani diqqat bilan oʻqidim.','Masalani yechdim.','Javobni tekshirdim.'],
 ['Qor yogʻdi.','Bolalar hovliga chiqdi.','Qorbobo yasashdi.','Uyga qaytib, choy ichishdi.'],
 ['Kutubxonadan kitob tanladim.','Kitobni oʻqib chiqdim.','Sinfda kitob haqida soʻzlab berdim.','Kitobni kutubxonaga qaytardim.'],
 ['Olma daraxti gulladi.','Gullar oʻrnida kichik olmalar paydo boʻldi.','Olmalar pishdi.','Olmalarni terib oldik.'],
 ['Qurt pilla oʻradi.','Pilla ichida gʻumbak boʻldi.','Pilladan kapalak chiqdi.','Kapalak uchib ketdi.']];
const SECRET=['kalit','bilim','eshik','oltin','xazina','yulduz','sirli','zafar','maktab','kitob','doʻstlik','topqir','aqlli','botir','mohir','omad'];
const UZK='A B D E F G H I J K L M N O P Q R S T U V X Y Z Oʻ Gʻ'.split(' ');
function lockQ(R,lv){if(lv==='12'){const t=pick(R,['+','−']);if(t==='+'){const a=ri(R,4,15),b=ri(R,3,20-a<3?3:20-a);return[`${a} + ${b}`,a+b]}const a=ri(R,10,20),b=ri(R,2,a-1);return[`${a} ${M} ${b}`,a-b]}
  if(lv==='34'){const t=pick(R,['+','−','×']);if(t==='×'){const a=ri(R,3,9),b=ri(R,3,9);return[`${a} × ${b}`,a*b]}if(t==='+'){const a=ri(R,12,60),b=ri(R,11,39);return[`${a} + ${b}`,a+b]}const a=ri(R,40,99),b=ri(R,11,a-10);return[`${a} ${M} ${b}`,a-b]}
  const t=pick(R,['×',':','+−']);if(t==='×'){const a=ri(R,11,19),b=ri(R,3,9);return[`${a} × ${b}`,a*b]}if(t===':'){const b=ri(R,3,12),a=ri(R,6,15);return[`${a*b} : ${b}`,a]}const a=ri(R,120,480),b=ri(R,35,99),c=ri(R,10,60);return[`${a} ${M} ${b} + ${c}`,a-b+c]}
function genQochish(o){const R=matRng(o.seed),lv=['12','34','56'].includes(o.sinf)?o.sinf:'34',th=WS.uz.th[o.mavzu]||WS.uz.th.hayvon;
  // 1) mini soʻz qidirish 7×7: faqat → va ↓; KOD 1 = pastga yozilgan soʻzlar soni
  let ws,down;for(let t=0;t<40;t++){const w=shuf(R,th[1].filter(x=>{const c=cells(x,'uz');return c.length>=3&&c.length<=7}));const dn=ri(R,1,3),sel=w.slice(0,5);
    const g=Array.from({length:7},()=>Array(7).fill(null)),pl=[];let ok=true;
    sel.forEach((x,k)=>{if(!ok)return;const c=cells(x,'uz'),d=k<dn?[1,0]:[0,1];let done=false;
      for(let a=0;a<200&&!done;a++){const r=ri(R,0,6),cc=ri(R,0,6),er=r+d[0]*(c.length-1),ec=cc+d[1]*(c.length-1);if(er>6||ec>6)continue;let fit=true;
        for(let k2=0;k2<c.length;k2++){const v=g[r+d[0]*k2][cc+d[1]*k2];if(v&&v!==c[k2]){fit=false;break}}if(!fit)continue;
        for(let k2=0;k2<c.length;k2++)g[r+d[0]*k2][cc+d[1]*k2]=c[k2];pl.push({w:x,r,c:cc,d,L:c.length});done=true}if(!done)ok=false});
    if(ok){fillGrid(R,g,UZK);ws={g,pl};down=dn;break}}
  // 2) misol-qulf: 3 misol, jadvalda javob → raqam
  const qs=[];while(qs.length<3){const q=lockQ(R,lv);if(!qs.some(x=>x[1]===q[1]))qs.push(q)}
  const fakes=[];while(fakes.length<2){const f=qs[ri(R,0,2)][1]+pick(R,[-10,-2,-1,1,2,10]);if(f>0&&!qs.some(x=>x[1]===f)&&!fakes.includes(f))fakes.push(f)}
  const digs=shuf(R,[1,2,3,4,5,6,7,8,9]).slice(0,5),table=shuf(R,[...qs.map(q=>q[1]),...fakes]).map((v,i)=>[v,digs[i]]),code2=qs.map(q=>table.find(t=>t[0]===q[1])[1]).join('');
  // 3) maxfiy xabar
  const word=pick(R,SECRET),wc=cells(word,'uz'),nums=shuf(R,Array.from({length:UZK.length},(_,i)=>i+1)),key={};UZK.forEach((l,i)=>key[l]=nums[i]);
  // 4) tartibga sol
  const story=pick(R,STORY),lab=shuf(R,[1,2,3,4]),shown=shuf(R,[0,1,2,3]),code4=[0,1,2,3].map(i=>lab[i]).join('');
  // 5) topishmoq
  const rd=pick(R,RIDDLE),code5=String(cells(rd[1],'uz').length);
  const codes=[String(down),code2,wc.join(''),code4,code5];
  const cbox=(n,w)=>Array.from({length:n},()=>`<i${w?' class="w"':''}></i>`).join('');
  const box=(n,title,body,code)=>`<div class="q-box" style="display:flex;flex-direction:column;gap:6px"><div style="display:flex;align-items:center;gap:8px"><span class="q-tag">${n}. ${title}</span></div>${body}${code===null?'':`<div class="q-code" style="margin-top:auto">${n}-KOD: ${code}</div>`}</div>`;
  const wsS=ans=>`<div style="display:grid;grid-template-columns:172px 1fr;gap:10px;align-items:center"><div>${gridSvg(ws.g,172,ans,ws.pl)}</div><div style="font-size:13.5px;font-weight:800;line-height:1.5">${ws.pl.map(p=>`☐ ${E(p.w.toUpperCase())}`).join('<br>')}${ans?'':`<div class="q-code" style="margin-top:10px">1-KOD: <i></i></div>`}</div></div>`;
  const sec1=box(1,'SOʻZ QIDIRISH',`<p style="margin:0;font-size:13px;font-weight:700">5 ta soʻzni toping (→ yoki ↓). <b>Pastga ↓ yozilganlari nechta?</b> — 1-kod.</p>${wsS(false)}`,null);
  const sec2=box(2,'MISOL-QULF',`<p style="margin:0;font-size:13px;font-weight:700">Misollarni yeching, javobga mos raqamni jadvaldan oling.</p><div style="display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center"><div style="font-size:${lv==='56'?15.5:18}px;font-weight:900;line-height:1.85;white-space:nowrap">${qs.map((q,i)=>`${'ABC'[i]}) ${q[0]} = ____`).join('<br>')}</div><table class="q-tbl" style="font-size:13.5px;line-height:1.1"><tr><th>Javob</th><th>→</th><th>Raqam</th></tr>${table.map(t=>`<tr><td>${t[0]}</td><td>→</td><td>${t[1]}</td></tr>`).join('')}</table></div>`,cbox(3)+'<small style="font-weight:700;color:#868e96;margin-left:6px">(A, B, C tartibida)</small>');
  const keyT=(a)=>`<table class="q-tbl" style="width:100%;font-size:12px;table-layout:fixed;line-height:1.15"><tr>${a.map(l=>`<td style="background:#f1f3f5;padding:2px 0">${l}</td>`).join('')}</tr><tr>${a.map(l=>`<td style="padding:2px 0">${key[l]}</td>`).join('')}</tr></table>`;
  const sec3=box(3,'MAXFIY XABAR',`<p style="margin:0;font-size:13px;font-weight:700">Raqamlarni kalit boʻyicha harflarga aylantiring.</p>${keyT(UZK.slice(0,13))}${keyT(UZK.slice(13))}<div style="display:flex;gap:8px;justify-content:center;margin-top:4px">${wc.map(l=>`<div style="text-align:center"><div style="font-size:17px;font-weight:900;border:2px solid ${INK};border-radius:8px;width:36px;padding:1px 0;background:#f8f9fa">${key[l]}</div></div>`).join('')}</div>`,cbox(wc.length,true));
  const sec4=box(4,'TARTIBGA SOL',`<p style="margin:0;font-size:13px;font-weight:700">Raqamlarni voqealar tartibida yozing.</p><div style="display:grid;gap:5px;font-size:14.5px;font-weight:700">${shown.map(i=>`<div style="display:flex;gap:8px;align-items:center"><b style="flex:none;width:26px;height:26px;border-radius:50%;background:${INK};color:#fff;display:grid;place-items:center;font-size:14px">${lab[i]}</b>${E(story[i])}</div>`).join('')}</div>`,cbox(4));
  const sec5=box(5,'TOPISHMOQ',`<div style="display:flex;gap:10px;align-items:center"><div style="flex:1;font-size:15.5px;font-weight:800;line-height:1.45;border:2px dashed #adb5bd;border-radius:12px;padding:8px 12px;background:#f8f9fa">${E(rd[0])}</div><svg viewBox="0 0 48 48" width="52" height="52" aria-hidden="true">${MDOO.savol}</svg></div><div style="font-size:14px;font-weight:800">Javob: ______________________</div><p style="margin:0;font-size:13px;font-weight:700">Javobda nechta harf bor? — 5-kod.</p>`,cbox(1));
  const fin=ans=>`<div class="q-box" style="background:#fff8db"><div style="display:flex;align-items:center;gap:10px;margin-bottom:8px"><span class="q-tag">6. YAKUNIY KOD — ESHIKNI OCHING!</span><span style="font-size:13px;font-weight:700">Kodlarni 1 dan 5 gacha tartib bilan yozing.</span></div>
    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><svg viewBox="0 0 48 48" width="46" height="46" aria-hidden="true">${MDOO.qulf}</svg>${codes.map((c,i)=>`<div style="text-align:center"><div style="font-size:11px;font-weight:900;color:#495057">${i+1}-KOD</div><div class="q-code" style="margin:2px 0 0;gap:3px">${ans?[...(i===2?wc:c)].map(ch=>`<i class="w" style="width:${i===2?30:26}px;text-align:center;line-height:28px;font-style:normal;color:#1971c2">${E(ch)}</i>`).join(''):cbox(i===2?wc.length:c.length,true)}</div></div>${i<4?'<b style="font-size:20px;margin-top:14px">→</b>':''}`).join('')}</div></div>`;
  const lv2={'12':'1–2-sinf','34':'3–4-sinf','56':'5–6-sinf'}[lv],sub=`${lv2} · ${th[0]} · Variant № ${o.seed}`;
  const team=`<div class="mn top"><span class="nb">Jamoa nomi: <i style="width:300px"></i></span><span class="nb">Sana: <i style="width:110px"></i></span></div>`;
  const done=`<div class="q-done"><svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">${MDOO.kubok}</svg><span style="font-family:BKSarlavha,Nunito,sans-serif;font-size:26px">BARAKALLA!</span><span style="font-size:14px;font-weight:700">Siz barcha qulflarni ochib, xonadan chiqdingiz!</span><svg viewBox="0 0 48 48" width="36" height="36" aria-hidden="true">${MDOO.yulduz}</svg></div>`;
  const finHalf=`<div class="q-box" style="display:flex;flex-direction:column;gap:6px;background:#fff8db"><span class="q-tag">6. YAKUNIY KOD</span><p style="margin:0;font-size:13px;font-weight:700">Kodlarni tartib bilan yozing va eshikni oching!</p>
    <div style="display:grid;grid-template-columns:auto 1fr;gap:3px 10px;align-items:center">${codes.map((c,i)=>`<b style="font-size:13px">${i+1}-KOD</b><div class="q-code" style="margin:0;gap:3px">${cbox(i===2?wc.length:c.length,true).replace(/<i class="w"><\/i>/g,'<i class="w" style="height:25px;width:25px"></i>')}</div>`).join('')}</div>
    <div style="display:flex;align-items:center;gap:8px;margin-top:auto;border-top:2px dashed #1d2433;padding-top:6px"><svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true">${MDOO.kubok}</svg><span style="font-family:BKSarlavha,Nunito,sans-serif;font-size:21px;line-height:1">BARAKALLA!</span><span style="font-size:11.5px;font-weight:700;line-height:1.2">Eshik ochildi —<br>siz chiqdingiz!</span></div></div>`;
  const pages=[matHead('Qochish xonasi',sub,'qulf')+team+`<p class="q-note" style="font-size:13.5px">🗝 Jamoa boʻlib 5 ta topshiriqni yeching — har biri bitta kod beradi. Hamma kodni yigʻing va eshikni oching!</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">${sec1}${sec2}${sec3}${sec4}${sec5}${finHalf}</div>`];
  if(o.kalit==='1')pages.push(matHead('Qochish xonasi — javoblar',sub,'kalit')+`<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
    <div class="q-box"><span class="q-tag">1-KOD: ${down}</span><div style="margin-top:8px">${gridSvg(ws.g,240,true,ws.pl)}</div><div style="font-size:13px;font-weight:700;margin-top:6px">${ws.pl.map(p=>`${E(p.w.toUpperCase())} ${p.d[0]?'↓':'→'}`).join(' · ')}</div></div>
    <div class="q-box"><span class="q-tag">2-KOD: ${code2}</span><div style="font-size:16px;font-weight:800;line-height:1.9;margin-top:8px">${qs.map((q,i)=>`${'ABC'[i]}) ${q[0]} = <b style="color:#1971c2">${q[1]}</b> → ${table.find(t=>t[0]===q[1])[1]}`).join('<br>')}</div>
      <div style="margin-top:12px"><span class="q-tag">3-KOD: ${E(word.toUpperCase())}</span><div style="font-size:14px;font-weight:700;margin-top:6px">${wc.map(l=>`${key[l]} = ${l}`).join(', ')}</div></div></div>
    <div class="q-box"><span class="q-tag">4-KOD: ${code4}</span><ol style="margin:8px 0 0;padding-left:22px;font-size:14px;font-weight:700;line-height:1.6">${story.map((s,i)=>`<li>${E(s)} <b>(${lab[i]})</b></li>`).join('')}</ol></div>
    <div class="q-box"><span class="q-tag">5-KOD: ${code5}</span><div style="font-size:14px;font-weight:700;margin-top:8px">${E(rd[0])}<br>Javob: <b style="color:#1971c2">${E(rd[1])}</b> (${code5} ta harf)</div></div></div>`+fin(true));
  return pages}
reg('qochish',{e:'🔐',n:'Qochish xonasi (Escape Room)',d:'Jamoaviy jumboq-varaq: soʻz qidirish, misol-qulf, maxfiy xabar, tartibga sol va topishmoq. Har topshiriq bitta kod beradi — hammasini yigʻib, eshikni oching!',c:'#5f3dc4'},
  {sinf:'34',mavzu:'hayvon',kalit:'1'},genQochish,
  (o,F)=>F.two(F.sel('sinf','Misollar darajasi',[['12','1–2-sinf'],['34','3–4-sinf'],['56','5–6-sinf']]),F.sel('mavzu','Soʻz qidirish mavzusi',themeOpts.filter(t=>t[0]!=='matematika')))+F.chk('kalit','2-betda javoblar (oʻqituvchi uchun)')+F.seed()+F.note('Sinfni 3–5 kishilik jamoalarga boʻling, har jamoaga bitta varaq. Qaysi jamoa birinchi boʻlib yakuniy kodni toʻgʻri aytsa — gʻolib!'),
  o=>`Qochish xonasi (${({'12':'1–2','34':'3–4','56':'5–6'})[o.sinf]||''}-sinf)`);

})();
