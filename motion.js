/* Bilim Kaliti — GSAP + Lenis: silliq skroll va kartalarning yumshoq paydo boʻlishi.
   Faqat bosh sahifa (oʻyinlarda emas). «✨ Effekt» oʻchiq yoki «harakatni kamaytirish» yoqilgan boʻlsa ishlamaydi. */
(function(){
 var H=document.documentElement,RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 var off=function(){return RM||H.classList.contains('nofx')};
 if(RM||!window.gsap)return;
 gsap.registerPlugin(window.ScrollTrigger);
 var lenis=null;
 function startLenis(){
  if(lenis||off()||!window.Lenis)return;
  lenis=new Lenis({duration:1.05,easing:function(t){return Math.min(1,1.001-Math.pow(2,-10*t))},smoothWheel:true,syncTouch:false,anchors:false});
  lenis.on('scroll',ScrollTrigger.update);
  gsap.ticker.add(function(t){if(lenis)lenis.raf(t*1000)});
  gsap.ticker.lagSmoothing(0);
  H.classList.add('lenis-on')}
 function stopLenis(){if(!lenis)return;lenis.destroy();lenis=null;H.classList.remove('lenis-on')}
 /* sahifa almashganda tepaga qaytish (Lenis bilan) */
 window.addEventListener('hashchange',function(){if(lenis)lenis.scrollTo(0,{immediate:true})});
 /* kartalar: ekranga kirganda yumshoq paydo boʻladi */
 var SEL='#app .grid>*,#app .tlink,#app .scard,#app .mcard,#app .hwcard,#app .formcard';
 var seen=new WeakSet();
 function reveal(){
  if(off())return;
  var vh=window.innerHeight,els=[].slice.call(document.querySelectorAll(SEL)).filter(function(e){return !seen.has(e)&&!e.closest('.a4,.noanim')});
  if(!els.length)return;els.forEach(function(e){seen.add(e)});
  /* ekranda allaqachon koʻrinib turgan kartalarga tegmaymiz (miltillamasligi uchun); faqat pastdagilar skrollda paydo boʻladi */
  var below=els.filter(function(e){return e.getBoundingClientRect().top>vh*0.98});
  if(!below.length)return;
  gsap.set(below,{y:28,autoAlpha:0});
  ScrollTrigger.batch(below,{start:'top 97%',once:true,onEnter:function(b){
   gsap.to(b,{y:0,autoAlpha:1,duration:.5,ease:'power2.out',stagger:.06,overwrite:true,clearProps:'transform,opacity,visibility'})}})}
 var t=0,app=document.getElementById('app');
 function kick(){clearTimeout(t);t=setTimeout(reveal,60)}
 if(app)new MutationObserver(kick).observe(app,{childList:true,subtree:true});
 /* Effekt tugmasi almashganda */
 new MutationObserver(function(){off()?stopLenis():startLenis()}).observe(H,{attributes:true,attributeFilter:['class']});
 startLenis();kick();
})();
