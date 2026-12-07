/* Bilim Kaliti — Lenis: silliq skroll (kartalar animatsiyasi olib tashlandi: miltillar edi).
   Faqat bosh sahifa (oʻyinlarda emas). «✨ Effekt» oʻchiq yoki «harakatni kamaytirish» yoqilgan boʻlsa ishlamaydi. */
(function(){
 var H=document.documentElement,RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 var off=function(){return RM||H.classList.contains('nofx')};
 if(RM||!window.gsap)return;
 if(window.ScrollTrigger)gsap.registerPlugin(window.ScrollTrigger);
 var lenis=null;
 function startLenis(){
  if(lenis||off()||!window.Lenis)return;
  lenis=new Lenis({duration:1.2,easing:function(t){return Math.min(1,1.001-Math.pow(2,-10*t))},smoothWheel:true,syncTouch:false,anchors:false});
  if(window.ScrollTrigger)lenis.on('scroll',ScrollTrigger.update);
  gsap.ticker.add(function(t){if(lenis)lenis.raf(t*1000)});
  gsap.ticker.lagSmoothing(0);
  H.classList.add('lenis-on')}
 function stopLenis(){if(!lenis)return;lenis.destroy();lenis=null;H.classList.remove('lenis-on')}
 /* sahifa almashganda tepaga qaytish (Lenis bilan) */
 window.addEventListener('hashchange',function(){if(lenis)lenis.scrollTo(0,{immediate:true})});
 /* Effekt tugmasi almashganda */
 new MutationObserver(function(){off()?stopLenis():startLenis()}).observe(H,{attributes:true,attributeFilter:['class']});
 startLenis();
})();
