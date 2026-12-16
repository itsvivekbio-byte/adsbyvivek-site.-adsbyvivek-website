const ADS = [
  {id:"realestate", t:"Ready-to-move homes",        d:"Real estate developer",   cat:"Real estate",     s:42},
  {id:"solar",      t:"Rooftop solar",              d:"Solar installation",      cat:"Energy",          s:40},
  {id:"ayurveda",   t:"Adivasi Van Aushadhi",       d:"Ayurveda, home delivery", cat:"Health",          s:59},
  {id:"kandivali",  t:"Kandivali Packers & Movers", d:"Packers and movers",      cat:"Home services",   s:39},
  {id:"dalia",      t:"Munnabhai Dalia",            d:"FMCG food brand",         cat:"Consumer brands", s:42},
  {id:"aakruti",    t:"Aakruti Packers & Movers",   d:"Pan-India relocation",    cat:"Home services",   s:34},
  {id:"sealpack",   t:"Seal Pack Enterprises",      d:"Sweet box packaging",     cat:"Consumer brands", s:39},
  {id:"giftbox",    t:"Seal Pack festive range",    d:"Gift packaging",          cat:"Consumer brands", s:38},
  {id:"onenex",     t:"Onenex",                     d:"Brand identity launch",   cat:"Consumer brands", s:47},
  {id:"asktravels", t:"ASK Travels & Solution",     d:"Travel agency",           cat:"Travel",          s:30},
  {id:"karma",      t:"Manali and Kasol tour",      d:"Tour package",            cat:"Travel",          s:49},
  {id:"businessos", t:"Business OS",                d:"Software launch",         cat:"Technology",      s:45}
];

'use strict';
const query = (selector, scope = document) => scope.querySelector(selector);
const all = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
const whatsapp = message => "https://wa.me/919167846155?text=" + encodeURIComponent(message);
all("[data-wa]").forEach(link => {
  link.href = whatsapp("Hi Vivek, I'd like to talk about Meta ads for my business.");
  link.target = "_blank";
  link.rel = "noopener noreferrer";
});

const toggle = query('#toggle');
function menu(show) {
  toggle.setAttribute("aria-expanded", String(show));
  toggle.setAttribute("aria-label",show ? "Close menu" : "Open menu");
  query("#mainnav").classList.toggle("visible", show);
}
toggle.addEventListener('click', event => {
  const opening=toggle.getAttribute('aria-expanded')!=='true';
  menu(opening);
  if(opening && event.detail===0)query('#mainnav a').focus();
});
document.addEventListener('click', e => { if(!toggle.contains(e.target)) menu(false); });
document.addEventListener('keydown', e => {
  if(e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    menu(false);
    toggle.focus();
  }
});
query('#header').addEventListener('focusout',event=>{
  if (!query('#header').contains(event.relatedTarget)) menu(false);
});
if ('IntersectionObserver' in window) {
  const navigation = new IntersectionObserver(entries=>{
    for(const el of entries) {
      const link = query('#mainnav [href="#'+el.target.id+'"]');
      if (!link) continue;
      if(el.isIntersecting) link.setAttribute("aria-current","location");
      else link.removeAttribute("aria-current");
    }
  },{rootMargin:"-17% 0px -64%"});
  all('section[id]').forEach(el => navigation.observe(el));
}
const player = query('#player'), film = query('#film');
function openVideo(ad){
  query('#caption').textContent = ad.t;
  film.poster = 'assets/v/'+ad.id+'.jpg';
  film.src = 'assets/v/'+ad.id+'.mp4';
  query('#videoLead').href=whatsapp('Hi Vivek, I saw the “'+ad.t+'” video on your website. Could we discuss an ad in this style for my business?');
  player.showModal();
  film.play().catch(()=>{}); // Native controls remain if the browser blocks playback.
}
query('button',player).onclick=()=>player.close();
player.addEventListener('click', event=>{
  const r=player.getBoundingClientRect();
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)player.close();
});
player.addEventListener('close',()=>{
  film.pause(); film.removeAttribute('src'); film.load();
});
function renderAd(ad){
  const card=document.createElement('button');
  card.type='button'; card.className='ad'; card.dataset.id=ad.id; card.dataset.cat=ad.cat;
  card.setAttribute('aria-label','Play '+ad.t+' ad');
  card.innerHTML='<span class="frame"><img loading="lazy" width="540" height="960" alt="" src="assets/v/'+ad.id+'.jpg"><span class="pb"><svg aria-hidden="true"><use href="#pl"/></svg></span><span class="dur">0:'+ad.s+'</span></span><b>'+ad.t+'</b><small>'+ad.cat+'</small>';
  card.addEventListener('click',()=>openVideo(ad));
  return card;
}
if(query('#featured')) [0,4,10,3].forEach(i=>query('#featured').append(renderAd(ADS[i])));
if(query('#grid')){
  const cards=ADS.map(renderAd);
  query('#grid').append(...cards);
  for (const cat of ['All',...new Set(ADS.map(ad=>ad.cat))]) {
    const button = document.createElement('button');
    button.type='button';
    button.textContent=cat;
    button.setAttribute('aria-pressed',String(cat==='All'));
    button.addEventListener('click',()=>{
      cards.forEach(card=>card.hidden=cat!=='All' && card.dataset.cat!==cat);
      all('#filters button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    });
    query('#filters').appendChild(button);
  }
}
