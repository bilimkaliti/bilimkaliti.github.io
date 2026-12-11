/* Sinf sarguzashti: oʻyin «?adv=1&tn=Guruh1|Guruh2…» bilan ochilsa — guruh nomlari oʻzi qoʻyiladi,
   oʻyin tugagach natija saqlanadi va «🗺 Sarguzashtga qaytish» tugmasi chiqadi. */
(function(){
var q=new URLSearchParams(location.search);if(q.get('adv')!=='1')return;
var tn=(q.get('tn')||'').split('|').map(function(s){return s.trim().slice(0,18)}).filter(Boolean).slice(0,4);
var gn=(q.get('gn')||'').slice(0,40),go=null;try{go=JSON.parse(localStorage.getItem('bk_adv_go')||'null')}catch(e){}
var home=location.pathname.replace(/games\/[^\/]*$/,'')+'#/sarguzasht';
try{if(tn.length&&typeof cfg!=='undefined'){cfg.n=tn.length;for(var i=0;i<tn.length;i++)cfg.names[i]=tn[i];if('robo' in cfg)cfg.robo=0;
  if(typeof renderSettings==='function'&&typeof GK!=='undefined'&&GK)renderSettings();else if(typeof render==='function'&&document.getElementById('dlBox'))render()}}catch(e){}
var bar=document.createElement('div');bar.id='advBar';bar.innerHTML='🗺 Sinf sarguzashti: oʻyin tugagach natija xaritaga yoziladi';
bar.style.cssText='position:fixed;left:50%;bottom:10px;transform:translateX(-50%);z-index:50;background:#1d3557;color:#fff;font:800 13px/1.2 Nunito,Arial,sans-serif;padding:8px 14px;border-radius:99px;box-shadow:0 6px 20px rgba(0,0,0,.25);pointer-events:none;opacity:.92';
document.body.appendChild(bar);
function save(rows){rows=rows.filter(function(r){return !r.robo});if(!rows.length)return;
  try{localStorage.setItem('bk_adv_res',JSON.stringify({a:go&&go.a,t:Date.now(),g:gn,rows:rows.map(function(r){return{n:r.n,s:r.s}})}))}catch(e){}
  var box=document.querySelector('#final .mbtns, #end .ebtn');if(box&&!box.querySelector('.advback')){var b=document.createElement('button');b.className='go advback';b.textContent='🗺 Sarguzashtga qaytish';
    b.style.cssText='background:linear-gradient(135deg,#1c7ed6,#12b886);color:#fff';b.onclick=function(){location.href=home};box.insertBefore(b,box.firstChild)}
  bar.innerHTML='✅ Natija saqlandi — «🗺 Sarguzashtga qaytish» ni bosing'}
if(typeof endGame==='function'){var _e=endGame;endGame=function(){var was=typeof S!=='undefined'&&S.over&&!document.getElementById('final').classList.contains('hidden');_e.apply(this,arguments);
  if(was)return;try{save(S.game.result().map(function(r){return{n:r.t.name,s:r.score,robo:!!r.t.robo}}))}catch(e){try{save(S.teams.map(function(t){return{n:t.name,s:t.score,robo:!!t.robo}}))}catch(e2){}}}}
else if(typeof finish==='function'&&typeof G!=='undefined'){var _f=finish;finish=function(){var was=G.over;_f.apply(this,arguments);if(was)return;try{save(G.teams.map(function(t){return{n:t.name,s:t.score}}))}catch(e){}}}
})();
