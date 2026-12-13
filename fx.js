/* Orqaga: oʻyindan kelgan sahifaga qaytish (boʻlmasa — Oʻyinlar) */
window.BKLEAVE=function(){var home=location.pathname.replace(/games\/[^\/]*$/,'')+'#/oyinlar',d=(history.state&&history.state.bkd)||0,ok=false;
 try{var u=new URL(document.referrer);ok=u.origin===location.origin&&!/\/games\//.test(u.pathname)}catch(e){}
 if(ok&&history.length>d+1)history.go(-(d+1));else location.href=home};
/* Bilim Kaliti — umumiy effektlar: silkinish, sakrash, ball "pop", postament, Robo-doʻst, tilt, oʻchirgich */
(function(){
 var ST=function(){try{return localStorage.getItem('bk_fx')}catch(e){return null}};
 var RMq=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 var on=ST()==='1'?true:ST()==='0'?false:!RMq;
 var H=document.documentElement,isGame=/\/games\//.test(location.pathname);
 function apply(){H.classList.toggle('nofx',!on);var b=document.getElementById('fxBtn');if(b)b.textContent=on?'✨ Effekt: yoqiq':'💤 Effekt: oʻchiq';
  document.querySelectorAll('.fxlink').forEach(function(x){x.textContent=on?'✨ Animatsiya: yoqiq':'💤 Animatsiya: oʻchiq'})}
 function set(v){on=v;try{localStorage.setItem('bk_fx',v?'1':'0')}catch(e){}apply()}
 apply();
 function re(el,c,ms){if(!on||!el)return;el.classList.remove(c);void el.offsetWidth;el.classList.add(c);setTimeout(function(){el.classList.remove(c)},ms||700)}
 var EM=['✨','⭐','🎉','💫'],SAD=['💭'];
 function spark(el,n,list){if(!on||!el||!el.animate)return;requestAnimationFrame(function(){sp2(el,n,list)})}
 function sp2(el,n,list){var r=el.getBoundingClientRect();if(!r.width)return;
  for(var i=0;i<n;i++){var e=document.createElement('span');e.className='fxp';e.textContent=list[i%list.length];
   var x=r.left+r.width/2,y=r.top+r.height/2,a=Math.random()*Math.PI*2,d=40+Math.random()*60;
   document.body.appendChild(e);
   var an=e.animate([{transform:'translate('+x+'px,'+y+'px) scale(.4)',opacity:1},{transform:'translate('+(x+Math.cos(a)*d)+'px,'+(y+Math.sin(a)*d-30)+'px) scale(1.1)',opacity:1,offset:.6},{transform:'translate('+(x+Math.cos(a)*d*1.2)+'px,'+(y+Math.sin(a)*d+20)+'px) scale(.6)',opacity:0}],{duration:800+Math.random()*400,easing:'ease-out'});
   an.onfinish=(function(n){return function(){n.remove()}})(e)}}
 /* Robo-doʻst (faqat oʻyinlarda) */
 var bot=null,botT=0;
 function mkBot(){if(bot||!isGame)return;bot=document.createElement('div');bot.id='fxBot';bot.innerHTML='🤖<b></b>';bot.setAttribute('aria-hidden','true');
  bot.onclick=function(){botSay('Omad! 💪','happy')};document.body.appendChild(bot)}
 function botSay(t,k){if(!bot||!on)return;var b=bot.querySelector('b');b.textContent=t;bot.classList.remove('happy','sad');void bot.offsetWidth;bot.classList.add(k);bot.classList.add('say');
  clearTimeout(botT);botT=setTimeout(function(){bot.classList.remove('say','happy','sad')},1500)}
 var GOOD=['Barakalla! 👏','Ofarin! 🌟','Zoʻr! 🔥','Ajoyib! 🎉'],BAD=['Hechqisi yoʻq 🙂','Yana urinib koʻring','Eʻtibor bering 🤔'];
 var pick=function(a){return a[Math.floor(Math.random()*a.length)]};
 function panelOf(el){return el.closest('.pn,.tp,.team,.panel')||el.parentElement}
 function onMsg(el){var c=el.classList;
  if(c.contains('good')){var p=panelOf(el);re(p,'fx-pulse',500);re(p,'fx-glowg',700);spark(el,8,EM);botSay(pick(GOOD),'happy')}
  else if(c.contains('bad')){var p2=panelOf(el);re(p2,'fx-shake',500);re(p2,'fx-glowr',600);botSay(pick(BAD),'sad')}}
 /* podium */
 function podium(box){if(!box||box.querySelector('.fx-pod'))return;var rows=[];
  if(box.id==='res'){box.querySelectorAll(':scope>div').forEach(function(d){var s=d.querySelector('span'),b=d.querySelector('b');if(s&&b)rows.push({n:s.textContent.replace(/^[^\p{L}\p{N}]+/u,'').trim(),s:+b.textContent,c:d.style.getPropertyValue('--tc')})})}
  else{box.querySelectorAll(':scope>div').forEach(function(d){var n=d.querySelector('b'),p=d.querySelector('.pts');if(n&&p)rows.push({n:n.textContent.trim(),s:+p.textContent,c:d.style.getPropertyValue('--tc')})})}
  if(rows.length<2||rows[0].s<=0)return;rows.sort(function(a,b){return b.s-a.s});
  var _b=location.pathname.indexOf('/games/')>=0?'../':'',med=[0,1,2].map(function(n){return '<img src="'+_b+'rasmlar/o/md'+n+'.webp" alt="" draggable="false" style="height:1.3em;width:auto;vertical-align:-.25em">'}),rk=[],pl=0,prev=null;rows.forEach(function(r,i){if(r.s!==prev){pl=i+1;prev=r.s}r.p=pl});
  var top=rows.filter(function(r){return r.p<=3}).slice(0,3),h='';
  top.forEach(function(r){var esc=function(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
   h+='<div class="fpc p'+r.p+'"><span class="fpm">'+med[r.p-1]+'</span><span class="fpn" style="color:'+(r.c||'inherit')+'">'+esc(r.n)+'</span><div class="fpb">'+r.s+'</div></div>'});
  box.insertAdjacentHTML('beforebegin','<div class="fx-pod" aria-hidden="true">'+h+'</div>');
  var cup=box.closest('.endc,.modal');if(cup){var c=cup.querySelector('.cup')||cup.querySelector('div[style*="font-size:3rem"]');if(c){c.classList.add('fx-cup');c.style.fontSize=''}}
  setTimeout(function(){var e=document.querySelector('.fx-pod .p1');if(e)spark(e,14,['🎉','⭐','✨','🏆'])},1300)}
 function clean(){document.querySelectorAll('.fx-pod').forEach(function(x){x.remove()})}
 /* kuzatuvchi */
 function watch(){
  var mo=new MutationObserver(function(ms){ms.forEach(function(m){var t=m.target;
   if(m.type==='attributes'){
    if(t.classList.contains('msg')&&(t.classList.contains('good')||t.classList.contains('bad')))onMsg(t);
    else if((t.id==='end'||t.id==='final')){if(t.classList.contains('hidden'))clean();else setTimeout(function(){podium(document.getElementById(t.id==='end'?'res':'rank'))},60)}}
   else if(m.type==='childList'||m.type==='characterData'){var e=t.nodeType===3?t.parentElement:t;
    if(e&&e.id==='scores'){var bs=e.querySelectorAll('b'),cur=[].map.call(bs,function(b){return b.textContent});(window.__fxSc||[]).forEach(function(v,i){if(cur[i]!==undefined&&cur[i]!==v)re(bs[i],'fx-pop',550)});window.__fxSc=cur;return}
    if(!e||!e.closest)return;var s=e.closest('#scores b,.th .sc,.hsc');if(s&&s===e&&m.addedNodes.length+(m.type==='characterData'?1:0)>0)re(s,'fx-pop',550)}})});
  mo.observe(document.body,{subtree:true,attributes:true,attributeFilter:['class'],childList:true,characterData:true})}
 /* hero tilt (bosh sahifa) */
 var raf=0;
 document.addEventListener('mousemove',function(e){if(!on||isGame||raf)return;raf=requestAnimationFrame(function(){raf=0;var b=document.querySelector('.hero .board');if(!b)return;
  var r=b.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;var x=(e.clientX-(r.left+r.width/2))/innerWidth,y=(e.clientY-(r.top+r.height/2))/innerHeight;
  b.style.setProperty('--ry',(x*14).toFixed(2)+'deg');b.style.setProperty('--rx',(-y*10).toFixed(2)+'deg')})},{passive:true});
 document.addEventListener('mouseleave',function(){var b=document.querySelector('.hero .board');if(b){b.style.setProperty('--rx','0deg');b.style.setProperty('--ry','0deg')}});
 document.addEventListener('click',function(e){var l=e.target.closest&&e.target.closest('.fxlink');if(l)set(!on)});
 function init(){if(isGame){mkBot();var b=document.createElement('button');b.id='fxBtn';b.type='button';b.onclick=function(){set(!on)};document.body.appendChild(b)}apply();watch()}
 /* yangi savol paydo boʻlganda — 3D aylanib kirish (matn oʻzgargandagina, qayta chizishda emas) */
 var QSEL='.stmt,.ttq,.qc,.qtxt,.card .q,.mo,.mq,.mn';var LAST=new WeakMap();
 function qin(el){if(!on||!el.animate||RMQ())return;var txt=(el.textContent||'').trim().slice(0,160),par=el.parentNode;if(!par)return;
   var key=par.__bkq||(par.__bkq={});var cls=el.className&&String(el.className).split(' ')[0];if(key[cls]===txt)return;key[cls]=txt;
   el.animate([{opacity:0,transform:'perspective(700px) rotateX(-55deg) translateY(-10px) scale(.96)'},{opacity:1,transform:'perspective(700px) rotateX(6deg)',offset:.7},{opacity:1,transform:'none'}],{duration:520,easing:'cubic-bezier(.25,1.1,.4,1)'})}
 function RMQ(){try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}
 function qwatch(){if(!isGame||!window.MutationObserver)return;new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes&&m.addedNodes.forEach(function(n){if(n.nodeType!==1)return;
   if(n.matches&&n.matches(QSEL))qin(n);n.querySelectorAll&&Array.prototype.forEach.call(n.querySelectorAll(QSEL),qin)})})}).observe(document.body,{childList:true,subtree:true})}
 if(document.body)qwatch();else document.addEventListener('DOMContentLoaded',qwatch);
 /* kasrlar doim surat/maxraj koʻrinishida: 3/4 -> ustma-ust (faqat oʻyinlarda, matn tugunlarida) */
 var FRX=/(^|[^\d\/.,:])(?:(\d{1,4})[ \u00a0]+)?(\d{1,6})\/(\d{1,6})(?![\d\/])/;
 function frNode(tn){var v=tn.nodeValue;if(!v||v.indexOf('/')<0||!FRX.test(v))return;var pe=tn.parentNode;if(!pe||pe.closest&&pe.closest('input,textarea,script,style,svg,code,.bkfr,.bkmx,.fr,[contenteditable],.nofr'))return;
   // Hammasi bitta oddiy qatorli <span> ichida: ota element flex boʻlsa ham butun son va kasr bir chiziqda turadi
   var w=document.createElement('span'),m,rest=v;w.className='bkfw';while((m=FRX.exec(rest))){var i=m.index+m[1].length;w.appendChild(document.createTextNode(rest.slice(0,i)));
     var f=document.createElement('span');f.className='bkfr';f.innerHTML='<span>'+m[3]+'</span><span>'+m[4]+'</span>';
     if(m[2]){var x=document.createElement('span');x.className='bkmx';x.setAttribute('aria-label',m[2]+' butun '+m[3]+'/'+m[4]);x.appendChild(document.createTextNode(m[2]));x.appendChild(f);w.appendChild(x)}
     else{f.setAttribute('aria-label',m[3]+'/'+m[4]);w.appendChild(f)}
     rest=rest.slice(m.index+m[0].length)}
   w.appendChild(document.createTextNode(rest));pe.replaceChild(w,tn)}
 function frScan(n){if(n.nodeType===3){frNode(n);return}if(n.nodeType!==1||/^(INPUT|TEXTAREA|SCRIPT|STYLE|SVG)$/i.test(n.nodeName))return;var w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT,null),a=[],t;while((t=w.nextNode()))if(t.nodeValue.indexOf('/')>=0)a.push(t);a.forEach(frNode)}
 function frWatch(){if(!isGame||!window.MutationObserver)return;frScan(document.body);new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='characterData')frNode(m.target);else m.addedNodes&&m.addedNodes.forEach(frScan)})}).observe(document.body,{childList:true,subtree:true,characterData:true})}
 if(document.body)frWatch();else document.addEventListener('DOMContentLoaded',frWatch);
 window.BKFX={spark:spark,shake:function(e){re(e,'fx-shake',500)},pop:function(e){re(e,'fx-pop',550)},get on(){return on},set:set};
 if(document.body)init();else document.addEventListener('DOMContentLoaded',init);
})();

/* Ekranga moslash: oʻyin davomida savol, variantlar va guruhlar har doim bitta ekranga sigʻadi —
   pastga surish kerak boʻlmaydi. Sigʻmasa — hammasi bir xil kichrayadi; doskada boʻsh joy qolsa — kattalashadi.
   4 guruh uchun eng yaxshi joylashuv (4×1, 2×2, 1×4) avtomatik tanlanadi. */
(function(){
 if(!/\/games\//.test(location.pathname)||typeof CSS==='undefined'||!CSS.supports||!CSS.supports('zoom','1'))return;
 var D=document.documentElement,cur=null,busy=false,T=0,lastH=0;
 var MINZ=0.45,FIXED=['fxBot','fxBtn','fsBtn','musBtn'];
 function host(){var l=document.querySelectorAll('#play,#game');for(var i=0;i<l.length;i++){var e=l[i];if(!e.classList.contains('hidden')&&e.offsetParent!==null&&e.offsetHeight>0)return e}return null}
 function maxZ(){return innerWidth>=1200&&innerHeight>=650?1.6:1}
 function reserve(){var top=innerHeight;FIXED.forEach(function(id){var e=document.getElementById(id);if(e&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden'){var r=e.getBoundingClientRect();if(r.height&&r.top<top&&r.top>innerHeight*0.6)top=r.top}});return innerHeight-top+4}
 function grid(el){var g=el.querySelector('.teams,.split');return g&&g.children.length>1?g:null}
 function setCols(g,c){if(!g)return;g.classList.remove('fc1','fc2','fc3','fc4');if(c)g.classList.add('fc'+c)}
 // Sigʻadimi: pastga chiqmasin, yonga chiqmasin va hech bir panel ichidan narsa toshib chiqmasin
 function wide(e){return e.scrollWidth>e.clientWidth+2}
 // loose=true: ichki panel toshishini hisobga olmaydi (u kichraytirish bilan tuzalmaydi) — faqat balandlik va eni
 function fits(el,z,lim,loose){el.style.zoom=z;var r=el.getBoundingClientRect();if(r.bottom>lim+1||D.scrollWidth>innerWidth+1)return false;if(loose)return true;if(wide(el))return false;
  var g=grid(el);if(g){for(var i=0;i<g.children.length;i++)if(wide(g.children[i]))return false}return true}
 function best(el,lim,loose){var lo=MINZ,hi=maxZ();if(fits(el,hi,lim,loose))return hi;if(!fits(el,lo,lim,loose))return 0;
  for(var i=0;i<8;i++){var m=(lo+hi)/2;if(fits(el,m,lim,loose))lo=m;else hi=m}return lo}
 function fit(){
  var el=host();
  if(cur&&cur!==el){cur.style.zoom='';setCols(grid(cur),0);D.classList.remove('bkfit')}
  cur=el;if(!el)return;
  busy=true;scrollTo(0,0);D.classList.add('bkfit');
  var lim=innerHeight-reserve(),g=grid(el),n=g?g.children.length:0;
  var opts=[0];if(n===4)opts=[0,4,2,1];else if(n===3)opts=[0,3,1];else if(n===2)opts=[0,2,1];
  var win={z:-1,c:0};
  // Oʻyinning oʻz joylashuvi (0) faqat boshqasi sezilarli (12% dan koʻp) katta koʻrsatsa almashtiriladi
  function pass(loose){opts.forEach(function(c){setCols(g,c);var z=best(el,lim,loose);if(c===0?z>win.z:z>(win.z>0?win.z*1.12:win.z+0.02))win={z:z,c:c}})}
  pass(false);
  // Biror matn panel ichida sigʻmay qolsa ham butun oʻyinni mayda qilib yubormaymiz
  if(win.z<=0){win={z:-1,c:0};pass(true)}
  // Katta ekranda (doska, proyektor) oʻqib boʻlmas darajada kichraytirmaymiz — kerak boʻlsa pastga suriladi
  var big=innerWidth>=1000&&innerHeight>=600;
  setCols(g,win.c);
  if(win.z>0){el.style.zoom=win.z;hint(false)}
  else{el.style.zoom=big?0.7:MINZ;D.classList.remove('bkfit');hint(innerWidth>innerHeight&&innerHeight<500)}   // juda kichik ekran: kichraytirib, surishga ruxsat
  lastH=el.getBoundingClientRect().height;busy=false}
 // Yotiq telefonda oʻyin sigʻmasa — «tik ushlang» maslahati (bir necha soniya)
 var hb=null,hT=0;
 function hint(show){if(!show){if(hb)hb.style.display='none';return}
  if(!hb){hb=document.createElement('div');hb.id='fitHint';hb.textContent='📱 Telefonni tik ushlang — oʻyin toʻliq koʻrinadi';document.body.appendChild(hb)}
  hb.style.display='block';clearTimeout(hT);hT=setTimeout(function(){hb.style.display='none'},5000)}
 function later(ms){clearTimeout(T);T=setTimeout(fit,ms||120)}
 addEventListener('resize',function(){later(150)});
 document.addEventListener('fullscreenchange',function(){later(200)});
 // Boʻlim almashganda (sozlash → oʻyin → natija) qayta moslash
 // (oʻyin maydoni chizilib boʻlgach yana ikki marta tekshiriladi)
 var T2=0,T3=0;
 new MutationObserver(function(){var el=host();if(el!==cur){later(60);clearTimeout(T2);clearTimeout(T3);T2=setTimeout(fit,500);T3=setTimeout(fit,1500)}}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']});
 // Har soniyada yengil tekshiruv: yangi savol uzunroq boʻlib maydon ekrandan chiqib ketsa — qayta moslash
 function over(el){var r=el.getBoundingClientRect();if(r.bottom>innerHeight-reserve()+1||r.right>innerWidth+1||D.scrollWidth>innerWidth+1||wide(el))return true;
  var g=grid(el);if(g)for(var i=0;i<g.children.length;i++)if(wide(g.children[i]))return true;return false}
 var fails=0;
 setInterval(function(){if(busy||!cur||document.hidden)return;if(cur!==host()){later(60);return}
  if(over(cur)){if(fails<3||Math.abs(cur.getBoundingClientRect().height-lastH)>4){fails++;fit()}}else fails=0},1000);
 if(document.readyState!=='loading')later(300);else addEventListener('DOMContentLoaded',function(){later(300)});
})();
