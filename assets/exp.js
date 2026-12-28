/* QI, експериментална версия: избор на изложение (по изнесени лекции / тематично изложение), съдържание по теми
   и “свий”/“развий” при четене “по точки”. Не зависи от site.js. */
(()=>{'use strict';
const $$=(s,e=document)=>[...e.querySelectorAll(s)],B=document.body,id=x=>document.getElementById(x);
const LS={g(k){try{return localStorage.getItem('qi.'+k)}catch(_){return null}},s(k,v){try{localStorage.setItem('qi.'+k,v)}catch(_){}}};
const lec=B.dataset.lec,part=B.dataset.them,here=lec?'lec':part?'them':null,hs=()=>/^#(ch|part)-/.test(location.hash);
/* страницата на лекция е изложение по лекции, страницата на част – тематично; другаде важи последният избор */
let ex=here||(LS.g('expo')==='them'?'them':'lec');if(here)LS.s('expo',here);
function go(){if(!hs())return;const x=id(location.hash.slice(1));if(!x)return;if(x.tagName==='DETAILS')x.open=true;x.scrollIntoView()}
function apply(){B.classList.toggle('them',ex==='them');$$('[data-expo]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.expo===ex)))}
function set(v){ex=v;LS.s('expo',v);apply()}
/* същото място в другото изложение: първият видим абзац (или формула) пази котвата си; сменя се само страницата.
   QI_TMAP: {страница на лекция: {котва на единица: [част, котва в текста по теми]}} */
function other(){const M=window.QI_TMAP;if(!M)return'index.html';
 const top=scrollY<220,up=x=>{const c=[];for(let s=x&&x.closest('section[id^="sec-"]');s;s=s.parentElement.closest('section[id^="sec-"]'))c.push(s.id);return c};
 let p=null,cur=null;
 if(!top){let h=null;try{h=id(decodeURIComponent(location.hash.slice(1)))}catch(_){} /* току-що отвореният по адрес абзац стои на 104 точки; едноредовият иначе би отстъпил на следващия */
  p=h&&h.matches('main p[id]')&&h.offsetParent&&Math.abs(h.getBoundingClientRect().top-104)<25?h:$$('main p[id]').find(x=>x.offsetParent&&x.getBoundingClientRect().bottom>200)||null;$$('main section[id^="sec-"]').forEach(x=>{if(x.getBoundingClientRect().top<140)cur=x})}
 if(lec){const m=M[lec]||{};
  if(top){const f=$$('main section[id^="sec-"]').map(x=>m[x.id]).find(Boolean);return f?'t'+f[0]+'.html':'index.html'}
  if(p&&m[p.id])return't'+m[p.id][0]+'.html#'+p.id; /* уводен текст на лекция: единицата е самият абзац */
  for(const k of up(p))if(m[k])return't'+m[k][0]+'.html#'+p.id;
  for(const k of(cur?[cur.id].concat(up(cur.parentElement)):[]))if(m[k])return't'+m[k][0]+'.html#'+m[k][1];
  if(!cur){const f=$$('main section[id^="sec-"]').map(x=>m[x.id]).find(Boolean);if(f)return't'+f[0]+'.html#'+f[1]} /* уводът на лекцията го няма в темите: води до първата ѝ точка там */
  return'index.html'}
 const R={};for(const l in M)for(const k in M[l]){const v=M[l][k];if(String(v[0])===part&&!(v[1] in R))R[v[1]]=[l,k]}
 if(top){const f=$$('main section[id^="sec-"]').map(x=>R[x.id]).find(Boolean);return f?f[0]+'.html':'index.html'}
 for(const k of up(p))if(R[k])return R[k][0]+'.html#'+p.id;
 for(const k of(cur?[cur.id].concat(up(cur.parentElement)):[]))if(R[k])return R[k][0]+'.html#'+R[k][1];
 return'index.html'}
/* четене “по точки”: “свий” и “развий” за всички точки наведнъж */
const secs=()=>$$('main .s1,main .s2');
function bulk(){const s=secs(),n=s.filter(x=>x.classList.contains('open')).length;$$('[data-all="0"]').forEach(b=>b.disabled=!n);$$('[data-all="1"]').forEach(b=>b.disabled=n===s.length)}
function all(on){const c=secs().filter(x=>x.getBoundingClientRect().top<130).pop(),h=c&&c.querySelector('h2,h3'),y=h&&h.getBoundingClientRect().top;
 secs().forEach(x=>x.classList.toggle('open',on));if(h)scrollBy(0,h.getBoundingClientRect().top-Math.max(y,104));bulk();dispatchEvent(new Event('scroll'))}
document.addEventListener('click',e=>{setTimeout(bulk,0);const t=e.target.closest('[data-expo],[data-thx],[data-all]');if(!t)return;
 if(t.dataset.all!==undefined){all(t.dataset.all==='1');return}
 if(t.dataset.thx!==undefined){$$('details.thc').forEach(d=>d.open=t.dataset.thx==='1');return}
 if(t.dataset.expo===ex)return;
 if(here){const u=other();LS.s('expo',t.dataset.expo);location.href=u;return}
 set(t.dataset.expo);if(id('q'))location.reload()});
addEventListener('hashchange',()=>{if(hs()){if(!here&&ex!=='them')set('them');go()}});
if(!here&&hs()&&ex!=='them')set('them');else apply();go();bulk();addEventListener('hashchange',()=>setTimeout(bulk,60));
/* “по точки” с клавиатура: заглавието се отваря и затваря с Enter или интервал и съобщава състоянието си на екранните четци */
function keys(){const on=B.classList.contains('outline');secs().forEach(s=>{const x=s.querySelector('h2>span:last-child,h3>span:last-child');if(!x)return;
 if(on){x.tabIndex=0;x.setAttribute('role','button');x.setAttribute('aria-expanded',String(s.classList.contains('open')))}else if(x.hasAttribute('role')){x.removeAttribute('tabindex');x.removeAttribute('role');x.removeAttribute('aria-expanded')}})}
if(secs().length){keys();new MutationObserver(keys).observe(B,{attributes:true,attributeFilter:['class']});document.addEventListener('click',()=>setTimeout(keys,0));addEventListener('hashchange',()=>setTimeout(keys,60));
 document.addEventListener('keydown',e=>{const x=e.target;if((e.key==='Enter'||e.key===' ')&&x.getAttribute&&x.getAttribute('role')==='button'&&x.closest('h2,h3')&&B.classList.contains('outline')){e.preventDefault();x.click()}})}
/* съдържанието и менютата с клавиатура: при отваряне фокусът влиза, при затваряне се връща на бутона; обяснения на бутоните за размер */
(()=>{const T=id('toc'),b=document.querySelector('.ctx [data-toc]');if(T&&b){b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','toc');let was=false;
  new MutationObserver(()=>{const o=!T.hidden;b.setAttribute('aria-expanded',String(o));if(o&&!was){const x=T.querySelector('a.on')||T.querySelector('a');if(x)x.focus({preventScroll:true})}else if(!o&&was&&(T.contains(document.activeElement)||document.activeElement===B))b.focus({preventScroll:true});was=o}).observe(T,{attributes:true,attributeFilter:['hidden']})}
 addEventListener('keydown',e=>{if(e.key==='Escape'){const p=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('.pop');if(p){const m=document.querySelector('[data-menu="'+p.id+'"]');if(m)m.focus({preventScroll:true})}}},true);
 const en=document.documentElement.lang==='en';$$('[data-fs="-1"]').forEach(x=>x.setAttribute('aria-label',en?'smaller text':'по-дребен текст'));$$('[data-fs="1"]').forEach(x=>x.setAttribute('aria-label',en?'larger text':'по-едър текст'))})();
/* менютата: щом се скрие менюто, бутонът му съобщава, че е затворено */
$$('.pop').forEach(p=>new MutationObserver(()=>{if(p.hidden){const b=document.querySelector('[data-menu="'+p.id+'"]');if(b)b.setAttribute('aria-expanded','false')}}).observe(p,{attributes:true,attributeFilter:['hidden']}));
/* смяна на езика от началната страница: същата лекция, част или глава */
document.addEventListener('click',e=>{const t=e.target.closest('a[data-lang]');if(!t||here||scrollY<260)return;
 const x=$$('article.lc[id],.thp[id],.thc[id],.tm[id]').find(y=>y.offsetParent&&y.getBoundingClientRect().bottom>150);if(x)t.href=t.getAttribute('href').split('#')[0].split('?')[0]+'#'+x.id});
/* докосване на чертеж: отваря го увеличен (плъзга се във всички посоки); затваря се с докосване или Esc */
(()=>{const M=document.querySelector('main');if(!M||!(lec||part))return;let z=null;const EN=document.documentElement.lang==='en',off=()=>{if(z){z.remove();z=null}};
 const big=i=>i.closest('.fg,.eq,.ctr')&&i.clientWidth>120;
 M.addEventListener('click',e=>{const i=e.target;if(i.tagName!=='IMG'||!i.classList.contains('tk')||i.closest('a')||!big(i))return;off();
  const w=Math.max(innerWidth*1.6,(+i.getAttribute('width')||i.clientWidth)*1.7);z=document.createElement('div');z.className='zoom';z.tabIndex=-1;z.setAttribute('role','dialog');z.setAttribute('aria-label',i.alt);
  z.innerHTML='<button type="button" aria-label="'+(EN?'Close':'Затвори')+'">✕</button><div></div>';const c=i.cloneNode();c.removeAttribute('width');c.removeAttribute('height');c.style.cssText='width:'+Math.round(w)+'px;height:auto;max-width:none;vertical-align:top';z.lastChild.append(c);
  document.body.append(z);z.firstChild.focus();z.scrollLeft=(z.scrollWidth-z.clientWidth)/2;let d=0;z.addEventListener('click',off)});
 addEventListener('keydown',e=>{if(e.key==='Escape')off()});
 /* знак върху чертеж, който на този екран е силно смален */
 const mark=()=>$$('.fg').forEach(f=>{const i=f.querySelector('img.tk:not(.ti)');if(i&&i.clientWidth)f.classList.toggle('zm',i.clientWidth<.62*(+i.getAttribute('width')||0))});mark();let t=0;addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(mark,200)})})();
/* търсене в текста по теми: подсказката е за него */
{const q=id('q'),c=id('cn');if(q&&c){const en=document.documentElement.lang==='en',h=()=>{if(!q.value.trim()&&ex==='them')c.textContent=en?'The search is in the thematic text. One can also search by a part of a word.':'Търсенето е в текста по теми. Може да се търси и по част от дума.'};h();q.addEventListener('input',()=>setTimeout(h,240))}}
/* таблица, по-широка от екрана: превърта се и с клавиатура */
{const tw=()=>$$('.tw').forEach(x=>{if(x.scrollWidth>x.clientWidth+2)x.tabIndex=0;else x.removeAttribute('tabindex')});tw();let t=0;addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(tw,250)});addEventListener('load',()=>setTimeout(tw,1500))}
/* връщане от друга страница (кеш на браузъра): изложението е това на страницата */
addEventListener('pageshow',()=>{if(here&&LS.g('expo')!==here){LS.s('expo',here)}else if(!here){const v=LS.g('expo')==='them'?'them':'lec';if(v!==ex){ex=v;apply()}}});
/* идване на абзац (от другото изложение, от търсенето, от понятията): формулите и изображенията над него се набират след това
   и го изместват; докато страницата се подрежда, абзацът се държи под лентата (до първото докосване) */
function hold(){const h=decodeURIComponent(location.hash.slice(1));if(!/^(p|fig-|tab-)/.test(h))return;const e=id(h);if(!e)return;let n=0,stop=false;const off=()=>{stop=true};
 ['wheel','touchstart','keydown','mousedown'].forEach(v=>addEventListener(v,off,{once:true,passive:true}));
 const t=setInterval(()=>{if(stop||++n>14){clearInterval(t);return}if(!e.offsetParent)return;const y=e.getBoundingClientRect().top;if(Math.abs(y-104)>20)scrollBy(0,y-104)},220)}
if(document.readyState==='complete')hold();else addEventListener('load',hold);
window.QIEXP={other,expo:()=>ex};
})();
