document.addEventListener('DOMContentLoaded',()=>{
const add=(p,h)=>p.insertAdjacentHTML('beforeend',h),icon=n=>`<i class="fa-solid fa-${n}" aria-hidden="true"></i>`;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const hero=document.querySelector('.hero')||document.querySelector('.about-hero,.creations-header,.contact-header');
if(hero)add(hero,'<div class="x-word" aria-hidden="true">PORTFOLIO</div>'+[['code',6,16],['robot',46,10],['gamepad',92,22],['cube',52,82],['wand-magic-sparkles',90,76]].map(([n,x,y],i)=>`<i class="x-orb fa-solid fa-${n}" style="left:${x}%;top:${y}%;animation-delay:-${i}s" aria-hidden="true"></i>`).join(''));
const word=hero?hero.querySelector('.x-word'):null;
const page=[['about-page','ABOUT','me.html'],['creations-page','WORK','creations.html'],['contact-page','CONTACT','Contact.html']].find(p=>document.querySelector('.'+p[0]));
if(page&&word){word.textContent=page[1];document.querySelectorAll('.menu a').forEach(l=>l.classList.toggle('x-on',l.getAttribute('href').endsWith(page[2])))}
const home=document.querySelector('#home')?'':'index.html';
const links=[['#home','house','Home'],['#about','user','About'],['#work','diagram-project','Work'],['#contact','paper-plane','Contact']];
links.forEach(l=>l[0]=home+l[0]);
const all=[...links,['me.html','id-card','More about me'],['creations.html','cubes','All creations'],['Contact.html','address-book','All contact links']];
const a=l=>l.map(([h,n,t])=>`<a href="${h}">${icon(n)}<span>${t}</span></a>`).join('');
add(document.body,`<nav id="x-dock" aria-label="Quick navigation">${a(links)}</nav><button id="x-open" aria-label="Quick search (Ctrl+K)">${icon('magnifying-glass')}</button><button id="x-top" aria-label="Back to top" hidden>${icon('arrow-up')}</button><dialog id="x-pal" aria-label="Quick search"><input placeholder="Where do you want to go?" aria-label="Search pages">${a(all)}</dialog>`);
const pal=document.getElementById('x-pal'),input=pal.querySelector('input'),top_=document.getElementById('x-top');
const open=()=>{if(pal.open)return;input.value='';pal.querySelectorAll('a').forEach(l=>l.hidden=false);pal.showModal()};
document.getElementById('x-open').onclick=open;
const gs=document.querySelector('.google-search');if(gs){gs.style.cursor='pointer';gs.tabIndex=0;gs.onclick=open;gs.onkeydown=e=>{if(e.key==='Enter')open()}}
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open()}});
input.oninput=()=>pal.querySelectorAll('a').forEach(l=>l.hidden=!l.textContent.toLowerCase().includes(input.value.toLowerCase()));
input.onkeydown=e=>{if(e.key==='Enter')pal.querySelector('a:not([hidden])')?.click()};
pal.onclick=e=>{if(e.target===pal||e.target.closest('a'))pal.close()};
top_.onclick=()=>scrollTo({top:0,behavior:calm?'auto':'smooth'});
addEventListener('scroll',()=>{top_.hidden=scrollY<600;if(!calm&&word)word.style.transform=`translateY(${scrollY*.35}px)`},{passive:true});
const bindSpotlight=()=>document.querySelectorAll('.skill-card,.process-card,.project-card,.service-card,.mindset-card,.creation-card,.contact-card').forEach(c=>{if(c.dataset.spotlightBound)return;c.dataset.spotlightBound='1';c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')})});
bindSpotlight();
if(window.portfolioConfigReady&&typeof window.portfolioConfigReady.then==='function')window.portfolioConfigReady.then(bindSpotlight);
document.addEventListener('portfolio:config-ready',bindSpotlight);
});
document.addEventListener('DOMContentLoaded',()=>{
const nav=[...document.querySelectorAll('.menu a[href^="#"]')];
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)nav.forEach(a=>a.classList.toggle('x-on',a.hash==='#'+e.target.id))}),{rootMargin:'-45% 0px -50%'});
nav.forEach(a=>{const s=document.querySelector(a.hash);if(s)io.observe(s)});
});
