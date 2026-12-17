const pointerMode=()=>document.documentElement.classList.add('pointer');
addEventListener('pointerdown',pointerMode,true);
addEventListener('touchstart',pointerMode,{capture:true,passive:true});
addEventListener('keydown',()=>document.documentElement.classList.remove('pointer'),true);
const $ = s=>document.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const menu=$('#menu'),detail=$('#detail');
$('#toggle').onclick=()=>menu.showModal();
menu.onclick=e=>{if(e.target.closest('a,button'))menu.close()};
detail.onclick=e=>{
  if(e.target.closest('[data-close]')||e.target===detail)detail.close();
};
const asset=src=>'assets/'+src;
const gallery=p=>`<div class="gallery">
<button class="frame" aria-label="Следующий кадр — ${p.title}">${p.frames.map(([src,alt,style],i)=>`<img loading="lazy" decoding="async" class="${style} ${i?'':'active'}" src="${asset(src)}" alt="${alt}">`).join('')}</button>
<div class="switch"><button aria-label="Предыдущий кадр">←︎</button><span aria-live="polite"></span><button aria-label="Следующий кадр">→︎</button></div></div>`;
function bindGallery(root,initial=0,preview=false){
  const area=root.querySelector('.gallery'),frame=area.querySelector('.frame'),images=[...frame.children];
  let selected=initial, start=null, suppress=0;
  function show(n){
    images.forEach((img,i)=>{img.classList.toggle('active',i===n);img.setAttribute('aria-hidden',i!==n)});
    area.querySelector('span').textContent='0'+(n+1)+' / 0'+images.length;
    area.dataset.index=n;frame.setAttribute('aria-label',images[n].alt+' · Следующий кадр');
  }
  function change(d){selected=(Number(area.dataset.index)+d+images.length)%images.length;show(selected)}
  show(selected);
  area.querySelector('.switch button').onclick=()=>change(-1);
  area.querySelector('.switch button:last-child').onclick=()=>change(1);
  frame.onclick=e=>{if(e.detail===0||performance.now()>suppress)change(1)};
  let entered=false;
  frame.onpointermove=e=>{
    if(!entered&&preview&&e.pointerType==='mouse'&&!reduced.matches){
      entered=true;show((selected+1)%images.length);
    }
  };
  frame.onpointerleave=()=>{entered=false;show(selected)};
  frame.onpointerdown=e=>{if(e.pointerType==='touch')start=e.clientX};
  frame.onpointercancel=()=>start=null;
  frame.onpointerup=e=>{
    if(start!==null&&Math.abs(start-e.clientX)>36){change(start>e.clientX?1:-1);suppress=performance.now()+400}
    start=null;
  };
  area.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();change(e.key==='ArrowRight'?1:-1)}};
}
const caption=p=>p.subtitle+(p.price?'　/　'+p.price:'');
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting){e.target.classList.remove('waiting');observer.unobserve(e.target)}
}),{rootMargin:'0px 0px -5%'});
for(const p of [products.find(x=>x.id==='J02'),products.find(x=>x.id==='P01')]){
 const section=document.createElement('section');
 section.className='product waiting';section.id=p.slug;
 section.innerHTML=gallery(p)+`<div class="copy"><div class="index"><span>${p.category}</span><span>( ${p.id} )</span></div>
 <h2>${p.title}</h2><span>${caption(p)}</span><p>${p.intro}</p>
 <a class="black" href="#catalog/${p.slug}">Подробнее <svg class="arr" aria-hidden="true" viewBox="0 0 20 20"><path d="M3 17 17 3M4 3H17V16"/></svg></a></div>`;
 $('#collection').append(section);
 bindGallery(section,0,true);observer.observe(section);
}
function openProduct(p){
 detail.innerHTML=`<div class="bar"><span>${p.source?'Homme Plus Less':'Glamour Paris'}　/　${p.id}</span><button data-close autofocus>Закрыть ×</button></div>
 <div class="split">${gallery(p)}<div class="copy"><h2 id="name">${p.title}</h2><span>${caption(p)}</span><p>${p.intro}</p>
 ${p.sold?'<p>Нет в наличии</p>':''}
 ${p.source?`<a href="${p.source}" target="_blank" rel="noopener noreferrer" class="black">Homme Plus Less <svg class="arr" aria-hidden="true" viewBox="0 0 20 20"><path d="M3 17 17 3M4 3H17V16"/></svg></a>`:p.extra?`<details><summary>${p.info}</summary><p>${p.extra}</p></details>`:''}</div></div>`;
 bindGallery(detail);detail.showModal();detail.scrollTop=0;
}
const groups={all:'Каталог',jackets:'Куртки',perfume:'Ароматы'};
const shop=$('#shop');
function route(){
 const key=location.hash.split('/')[1];
 const active=location.hash.startsWith('#catalog/') && Object.hasOwn(groups,key);
 const wasShop=!shop.hidden;
 detail.close();menu.close();about.close();
 $('main').hidden=active;shop.hidden=!active;
 document.title='Glamour Paris — '+(active?groups[key]:'Городской гардероб');
 if(active){
 const items=products.filter(p=>key==='all'||p.slug===key);
 shop.innerHTML=`<div class="shop-head"><a href="#collection">←︎ Коллекция</a><small>01 / ${String(items.length).padStart(2,'0')}</small></div>
 <h2 tabindex="-1">${groups[key]}</h2><nav aria-label="Категории">${Object.entries(groups).map(([k,v])=>`<a href="#catalog/${k}" ${k===key?'aria-current="page"':''}>${k==='all'?'Все':v}</a>`).join('')}</nav><div class="rack"></div>`;
 items.forEach(p=>{
 const tile=document.createElement('button');tile.className='tile';tile.setAttribute('aria-haspopup','dialog');
 tile.innerHTML=`<span class="photo"><img src="${asset(p.frames[0][0])}" alt="">${p.source&&!p.sold?`<img src="${asset(p.frames[1][0])}" alt="">`:''}</span>
 <span class="label">${p.source?'Homme Plus Less':'Glamour Paris　/　'+p.id} <svg class="arr" aria-hidden="true" viewBox="0 0 20 20"><path d="M3 17 17 3M4 3H17V16"/></svg></span><strong>${p.title}</strong><span>${p.price||p.subtitle}</span>${p.sold?'<em>Нет в наличии</em>':''}`;
 tile.onclick=()=>openProduct(p);$('.rack').append(tile)
 });
 scrollTo({top:0,behavior:'instant'});$('#shop h2').focus({preventScroll:true}); scramble($('#shop h2'));
 }else if(wasShop||location.hash==='#collection'){
 measure();const target=document.getElementById(location.hash.slice(1))||$('#home');
 target.scrollIntoView({behavior:wasShop?'instant':'smooth'});
 }
}
$('#up').onclick=e=>{e.preventDefault();scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'})};
addEventListener('hashchange',route);
// Display: stepped entrance and short character substitutions, retaining live text.
const swapTimers=new WeakMap();
function scramble(el){
 if(reduced.matches||swapTimers.has(el))return;
 const original=el.textContent,letters=original.split('');
 const pool=letters.map((c,i)=>/[А-ЯЁа-яёA-Z]/.test(c)?i:-1).filter(i=>i>=0);
 const selected=[];
 while(pool.length&&selected.length<Math.max(3,Math.round(letters.length/6)))selected.push(pool.splice(Math.random()*pool.length|0,1)[0]);
 const set=/[А-Яа-я]/.test(original)?'АСЕКНОРХТ':'ACEKONRSV';
 let tick=0;
 el.setAttribute('aria-label',original);
 const fixed=el.matches('header a,.folio a');
 if(fixed)el.style.width=el.getBoundingClientRect().width+'px';
 const frame=()=>{
  if(tick++===3||reduced.matches){el.textContent=original;if(fixed)el.style.removeProperty('width');swapTimers.delete(el);return}
  const out=letters.slice();
  for(const i of selected)out[i]=set[Math.random()*set.length|0];
  el.textContent=out.join('');
  swapTimers.set(el,setTimeout(frame,150));
 };
 frame();
}
for(const a of document.querySelectorAll('header nav a,.folio>a,header .brand')){
 a.addEventListener('pointerenter',()=>scramble(a));
 a.addEventListener('focus',()=>{if(a.matches(':focus-visible'))scramble(a)});
}
const effectWatch=new IntersectionObserver(entries=>{
 for(const item of entries)if(item.isIntersecting){
  effectWatch.unobserve(item.target);scramble(item.target);
 }
},{rootMargin:'0px 0px -15%'});
document.querySelectorAll('.product h2').forEach(e=>effectWatch.observe(e));
const layout=$('#layout'),hero=$('#home'),duo=$('.duo'),spread=$('.expansion');
let pending=false,compact=false;
function paint(){
 pending=false;
 if($('main').hidden)return;
 const y=spread.getBoundingClientRect().top;
 const w=document.documentElement.clientWidth;
 const small=w<701;
 const start=small?.62:compact?.24:.155;
 const t=reduced.matches?1:Math.max(0,Math.min(1,(innerHeight-y)/(innerHeight*.9)));
 const scale=start+(1-start)*t;
 duo.style.transform='translateY('+(-(1-t)*(duo.offsetHeight*start+(small?66:12)))+'px) scale('+scale+')';
 duo.classList.toggle('open',scale>.62);
 const folio=hero.querySelector('.folio');
 folio.style.opacity=small?Math.max(0,1-t*15):1;
 folio.style.visibility=small&&t>.067?'hidden':'visible';
}
function measure(){paint()}
function changeLayout(value){
 compact=value;
 document.body.classList.toggle('split-view',compact);
 layout.setAttribute('aria-pressed',String(compact));
 layout.textContent=compact?'Вид 02 / 02 ⇄':'Вид 01 / 02 ⇄';
 hero.classList.add('restart');
 void hero.offsetWidth;
 hero.classList.remove('restart');
 paint();
}
layout.onclick=()=>changeLayout(!compact);
changeLayout(new URLSearchParams(location.search).get('layout')==='split');
addEventListener('resize',measure);
addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(paint)}},{passive:true});
reduced.addEventListener('change',measure);
document.fonts.ready.then(measure);
let introTimer;
function deckType(){
 const el=$('.deck p');
 clearTimeout(introTimer);
 introTimer=setTimeout(()=>scramble(el),550);
}
layout.addEventListener('click',deckType);
deckType();

// Four-neighbour diffusion-limited aggregation on a seven-pixel grid.
// Paint only the newly occupied cells and their common edges into a buffer.
{
 const view=$('#field'),ctx=view.getContext('2d');
 const ink=document.createElement('canvas'),pen=ink.getContext('2d');
 let W,H,cols,rows,used,centres,walkers,total,cap,task=0,last=0;
 const step=7,mouse={x:-1000,y:-1000};
 const rand=n=>Math.floor(Math.random()*n);
 function join(x,y,i){
  const k=y*cols+x; if(used[k])return;
  used[k]=i+1;total++;
  const c=centres[i];
  c.r=Math.max(c.r,Math.hypot(x-c.x,y-c.y));
  const l=x*step,h=y*step;
  pen.fillStyle='#777';pen.fillRect(l,h,step,step);
  pen.fillStyle='#eee';pen.fillRect(l+1,h+1,step-2,step-2);
  if(x&&used[k-1])pen.fillRect(l-1,h+1,2,step-2);
  if(x<cols-1&&used[k+1])pen.fillRect(l+step-1,h+1,2,step-2);
  if(y&&used[k-cols])pen.fillRect(l+1,h-1,step-2,2);
  if(used[k+cols])pen.fillRect(l+1,h+step-1,step-2,2);
 }
 function spawn(){
  const s=centres[rand(centres.length)],a=Math.random()*Math.PI*2,r=s.r+5;
  return {x:s.x+Math.round(Math.cos(a)*r),y:s.y+Math.round(Math.sin(a)*r),s,r2:(r+14)**2};
 }
 function grow(){
  for(let n=0;n<walkers.length;n++){
   const w=walkers[n],d=rand(4);
   if(d<2)w.x+=d?1:-1;else w.y+=d===2?1:-1;
   const {x,y,s}=w,k=y*cols+x;
   if(x<0||x>=cols||y<0||y>=rows||(x-s.x)**2+(y-s.y)**2>w.r2||used[k]){walkers[n]=spawn();continue}
   const owner=(x&&used[k-1])||(x<cols-1&&used[k+1])||used[k-cols]||used[k+cols];
   if(owner){join(x,y,owner-1);walkers[n]=spawn()}
  }
 }
 function render(){
  ctx.clearRect(0,0,W,H);
  ctx.drawImage(ink,0,0);
  ctx.globalCompositeOperation='destination-in';
  const g=ctx.createRadialGradient(mouse.x,mouse.y,0,mouse.x,mouse.y,Math.max(80,H*.12));
  g.addColorStop(0,'rgba(0,0,0,.98)');g.addColorStop(1,'rgba(0,0,0,.19)');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over';
 }
 function run(now){
  task=0;
  if(document.hidden)return;
  if(!reduced.matches&&total<cap){
   if(W<701 && now-last<40){request();return}
   const count=Math.max(1,Math.min(12,Math.round((now-last)*.20)));
   for(let i=0;i<count;i++)grow();
   last=now;request();
  }
  render();
 }
 function request(){if(!task)task=requestAnimationFrame(run)}
 function reset(){
  W=view.width=ink.width=innerWidth;H=view.height=ink.height=innerHeight;
  cols=Math.ceil(W/step);rows=Math.ceil(H/step);used=new Uint8Array(cols*rows);
  centres=[];total=0;cap=Math.round(cols*rows*.22);
  for(let i=0;i<9;i++){
   const x=Math.floor((i%3+.14+Math.random()*.72)*cols/3);
   const y=Math.floor((Math.floor(i/3)+.14+Math.random()*.72)*rows/3);
   centres.push({x,y,r:1});join(x,y,i);
  }
  walkers=Array.from({length:W<701?105:270},spawn);
  for(let i=0;i<(reduced.matches?480:70);i++)grow();
  last=performance.now();request();
 }
 function light(e){if(!reduced.matches){mouse.x=e.clientX;mouse.y=e.clientY;request()}}
 addEventListener('pointermove',light,{passive:true});addEventListener('pointerdown',light,{passive:true});
 document.addEventListener('visibilitychange',request);
 let timer;
 addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(()=>{if(W!==innerWidth||Math.abs(innerHeight-H)>130)reset()},160)});
 reduced.addEventListener('change',reset);reset();
}
const about=$('#about');
$('.about').onclick=()=>about.showModal();
about.onclick=e=>{
  if(e.target.closest('button,a')||e.target===about)about.close();
};
{
  const wordmark = document.querySelector('.footer-wordmark');
  const footerToggle = document.querySelector('.footer-motion-toggle');
  let footerVisible = false;
  let footerPaused = false;
  const tracks = [...wordmark.querySelectorAll('.marquee-track')];
  let segmentWidth = 0;
  let phase = 0;
  let marqueeFrame = 0;
  let marqueeTime = 0;
  function measureMarquee() {
    segmentWidth = tracks[0].firstElementChild.getBoundingClientRect().width / .85;
    const textWidth = segmentWidth - parseFloat(getComputedStyle(tracks[0].firstElementChild).paddingRight);
    wordmark.style.setProperty('--marquee-origin', ((tracks[0].parentElement.clientWidth - textWidth) / 2 - segmentWidth) + 'px');
    wordmark.style.setProperty('--marquee-shift', (phase * segmentWidth) + 'px');
  }
  function tickMarquee(now) {
    const dt = marqueeTime ? Math.min(now - marqueeTime, 80) : 0;
    marqueeTime = now;
    phase = (phase + dt / 22000) % 1;
    wordmark.style.setProperty('--marquee-shift', (phase * segmentWidth) + 'px');
    marqueeFrame = requestAnimationFrame(tickMarquee);
  }
  function syncMarquee(play) {
    if (play && !marqueeFrame) marqueeFrame = requestAnimationFrame(tickMarquee);
    if (!play) {
      cancelAnimationFrame(marqueeFrame);
      marqueeFrame = 0;
      marqueeTime = 0;
    }
  }
  new ResizeObserver(measureMarquee).observe(wordmark);
  document.fonts.ready.then(measureMarquee);
  measureMarquee();
  const updateFooter=()=>{
    footerToggle.hidden=reduced.matches;
    syncMarquee(footerVisible && !document.hidden && !footerPaused && !reduced.matches);
  };
  new IntersectionObserver(([entry])=>{
    footerVisible=entry.isIntersecting;
    updateFooter();
  }).observe(wordmark);
  document.addEventListener('visibilitychange',updateFooter);
  reduced.addEventListener('change',()=>{ measureMarquee(); updateFooter(); });
    footerToggle.addEventListener('click', () => {
      footerPaused = !footerPaused;
      footerToggle.setAttribute('aria-pressed', String(footerPaused));
      footerToggle.title = footerPaused ? 'Продолжить анимацию логотипа' : 'Пауза анимации логотипа';
      footerToggle.setAttribute('aria-label', footerToggle.title);
      footerToggle.firstElementChild.textContent = footerPaused ? '▶︎' : 'Ⅱ';
      updateFooter();
    });
  updateFooter();
}

route();

for(const link of document.querySelectorAll('header a.black,.deck a.black,.product a.black')){
 const roll=document.createElement('span');
 roll.className='roll';roll.textContent=link.firstChild.textContent;link.firstChild.replaceWith(roll);
}
