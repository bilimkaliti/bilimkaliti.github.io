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
  var els=[].slice.call(document.querySelectorAll(SEL)).filter(function(e){return !seen.has(e)&&!e.closest('.a4,.noanim')});
  if(!els.length)return;els.forEach(function(e){seen.add(e)});
  ScrollTrigger.batch(els,{start:'top 94%',once:true,onEnter:function(b){
   gsap.fromTo(b,{y:26,autoAlpha:0},{y:0,autoAlpha:1,duration:.55,ease:'power3.out',stagger:.045,overwrite:true,clearProps:'transform,opacity,visibility'})}});
  /* birinchi koʻrinadigan kartalar ScrollTrigger tomonidan oʻzi chaqiriladi */
  ScrollTrigger.refresh()}
 var t=0,app=document.getElementById('app');
 function kick(){clearTimeout(t);t=setTimeout(reveal,60)}
 if(app)new MutationObserver(kick).observe(app,{childList:true,subtree:true});
 /* Effekt tugmasi almashganda */
 new MutationObserver(function(){off()?stopLenis():startLenis()}).observe(H,{attributes:true,attributeFilter:['class']});
 startLenis();kick();
})();
