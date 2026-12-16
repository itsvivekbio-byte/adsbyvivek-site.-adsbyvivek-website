'use strict';
(()=>{
  const root=document.documentElement;
  const control=query('.motionSwitch');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(pointer:fine) and (hover:hover)');
  const hero=query('.hero'),scene=query('.scene'),word=query('.outcome');
  const ease='cubic-bezier(.18,.84,.22,1)';
  const preference='adsbyvivek-motion-v1';
  const words=['sales.','leads.','chats.'];
  const motionIcon=control.innerHTML;
  let enabled=false,wordPosition=0,wordTimer=0,wordEffect=null;
  let heroVisible=true,hoverCard=null,teaserTimer=null;
  const finalWords=()=>{if(word)word.textContent=words[wordPosition]};
  function loopWords(){
    clearTimeout(wordTimer);
    if(!word||!heroVisible||document.hidden||!enabled)return;
    wordTimer=setTimeout(()=>{
      wordEffect=word.animate([{transform:'translateY(0) rotateX(0)',opacity:1},{transform:'translateY(-.17em) rotateX(-66deg)',opacity:0}],{duration:205,easing:'ease-in'});
      wordEffect.onfinish=()=>{
        if(!enabled)return;
        wordPosition=(wordPosition+1)%words.length;
        finalWords();
        wordEffect=word.animate([{transform:'translateY(.26em) rotateX(70deg)',opacity:.1},{transform:'none',opacity:1}],{duration:420,easing:ease});
        query('svg',word.parentElement).animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],{duration:520,easing:ease});
        query('.reaction').animate([{rotate:'-14deg'},{rotate:'-25deg',offset:.3},{rotate:'-7deg',offset:.64},{rotate:'-14deg'}],{duration:770,easing:ease});
        loopWords();
      };
    },3550);
  }
  function applyMode(state){
    enabled=state;
    root.classList.toggle('moves',enabled);
    control.hidden=false;
    control.title=enabled?'Pause motion':'Enable motion';
    control.setAttribute('aria-label',control.title);
    control.innerHTML=enabled?motionIcon:'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 4L20 12 7 20Z" fill="currentColor"/></svg>';
    if(!enabled){
      document.getAnimations().forEach(effect=>{if(effect.effect?.target?.matches?.('details') && effect.onfinish)effect.finish();else effect.cancel()});
      wordEffect?.cancel();
      wordPosition=0;finalWords();
      hideCursor();endTeaser();
      all('.btn').forEach(b=>b.style.translate='');
      if(scene){scene.style.removeProperty('--xAngle');scene.style.removeProperty('--yAngle')}
      query('.clickFX')?.replaceChildren();
    }
    loopWords();
    scrollEffects();
  }
  control.onclick=()=>{
    applyMode(!enabled);
    try{localStorage.setItem(preference,enabled?'on':'off')}catch{}
  };
  reduce.addEventListener('change',()=>applyMode(!reduce.matches));
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){hideCursor();endTeaser()}
    loopWords();
  });

  // Keep the native pointer hotspot exact, and let the ring and tail follow with springs.
  const pointer=document.createElement('div'),fx=document.createElement('div');
  pointer.className='pointerFX';fx.className='clickFX';
  pointer.setAttribute('aria-hidden','true');fx.setAttribute('aria-hidden','true');
  pointer.innerHTML='<div class="aura"><div></div></div><div class="cursorDisc"><span><svg><use href="#pl"/></svg>Play</span></div>';
  const aura=query('.aura',pointer),disc=query('.cursorDisc',pointer);
  const chain=Array.from({length:9},(_,i)=>{
    const dot=document.createElement('i');
    dot.className='comet';dot.style.opacity=String(.66-i*.067);
    pointer.append(dot);return {dot,x:0,y:0};
  });
  document.body.append(pointer,fx);
  let pointX=0,pointY=0,ringX=0,ringY=0,raf=0,visible=false,focusTarget=null;
  const place=(x,y)=>'translate3d('+x+'px,'+y+'px,0)';
  function follow(){
    const dx=pointX-ringX,dy=pointY-ringY;
    ringX+=dx*.24;ringY+=dy*.24;
    const power=Math.min(1,Math.hypot(dx,dy)/115);
    const angle=power>.018?Math.atan2(dy,dx):0;
    aura.style.transform=place(ringX,ringY)+' rotate('+angle+'rad) scale('+(1+power*.48)+','+(1-power*.29)+')';
    let tx=pointX,ty=pointY;
    chain.forEach((node,i)=>{
      node.x+=(tx-node.x)*.48;node.y+=(ty-node.y)*.48;
      node.dot.style.transform=place(node.x-3,node.y-3)+' scale('+((1-i*.09)*Math.min(1,power*8))+')';
      tx=node.x;ty=node.y;
    });
    if(visible&&(Math.hypot(tx-pointX,ty-pointY)>.4||power>.005))raf=requestAnimationFrame(follow);
    else raf=0;
  }
  function hideCursor(){
    visible=false;pointer.classList.remove('on');root.classList.remove('pointerActive');
    cancelAnimationFrame(raf);raf=0;
    if(focusTarget){focusTarget.style.translate='';focusTarget=null}
  }
  window.addEventListener('blur',hideCursor);
  document.addEventListener('pointerout',e=>{if(e.relatedTarget===null)hideCursor()});
  document.addEventListener('keydown',e=>{if(e.key==='Tab')hideCursor()});
  document.addEventListener('pointermove',e=>{
    if(!enabled||!fine.matches||e.pointerType!=='mouse'||e.target.closest('input[type=text],input[type=tel],textarea,dialog,select')){
      if(visible)hideCursor();return;
    }
    pointX=e.clientX;pointY=e.clientY;
    if(!visible){
      visible=true;ringX=pointX;ringY=pointY;
      chain.forEach(node=>{node.x=pointX;node.y=pointY});
      pointer.classList.add('on');root.classList.add('pointerActive');
    }
    const button=e.target.closest('.btn'),video=e.target.closest('.ad');
    if(focusTarget!==button){if(focusTarget)focusTarget.style.translate='';focusTarget=button}
    pointer.classList.toggle('hot',!!e.target.closest('button,a,summary,.option'));
    pointer.classList.toggle('watching',!!video);
    disc.style.transform=place(pointX,pointY);
    if(button||video||e.target.closest('.scene')){
      const target=button||video||scene,rect=target.getBoundingClientRect();
      const x=(e.clientX-rect.left)/rect.width-.5,y=(e.clientY-rect.top)/rect.height-.5;
      if(button)button.style.translate=x*9+'px '+y*7+'px';
      if(video){video.style.setProperty('--tx',-y*10+'deg');video.style.setProperty('--ty',x*11+'deg')}
      if(target===scene){scene.style.setProperty('--xAngle',-y*17+'deg');scene.style.setProperty('--yAngle',x*23+'deg')}
    }
    if(!raf)raf=requestAnimationFrame(follow);
  },{passive:true});
  scene?.addEventListener('pointerleave',()=>{
    scene.style.setProperty('--xAngle','0deg');scene.style.setProperty('--yAngle','0deg');
  });
  function burst(x,y,count,celebrate=false){
    if(!enabled)return;
    const c=['#ff5108','#ff9859','#222c46','#ff6221'];
    for(let i=0;i<count;i++){
      const dot=document.createElement('i');
      const a=(i/count)*Math.PI*2, force=celebrate?65+Math.random()*115:18+Math.random()*23;
      const dx=Math.cos(a)*force,dy=Math.sin(a)*force;
      dot.style.cssText='left:'+x+'px;top:'+y+'px;background:'+c[i%4]+';width:'+(celebrate?6:4)+'px;height:'+(celebrate?13:6)+'px;';
      fx.append(dot);
      const effect=dot.animate([{transform:'translate(0,0) scale(.5)',opacity:.5},
        {transform:place(dx*.73,dy*.73)+' rotate('+a+'rad)',opacity:1,offset:.46},
        {transform:place(dx,dy+(celebrate?62:7))+' rotate('+(a+3)+'rad) scale(.2)',opacity:0}],
        {duration:celebrate?850+i*15:470,easing:'cubic-bezier(.16,.65,.36,1)'});
      effect.onfinish=()=>dot.remove();
    }
  }
  document.addEventListener('pointerdown',e=>{
    if(e.target.closest('input[type=text],input[type=tel],textarea,select,dialog'))return;
    if(e.target.closest('button,a,summary,.option,.scene'))burst(e.clientX,e.clientY,9);
  });
  // Scroll graphics run only while scrolling. The portfolio loads a single muted clip on demand.
  const reading=query('.reading');
  let scrollFrame=0;
  function scrollEffects(){
    scrollFrame=0;
    const extent=root.scrollHeight-innerHeight;
    reading.style.transform='scaleX('+(extent>0?Math.max(0,Math.min(1,scrollY/extent)):0)+')';
    if(!scene)return;
    const p=enabled?Math.min(scene.offsetHeight,Math.max(scrollY,0)):0;
    scene.style.translate='0 '+p*.11+'px';
    scene.style.rotate=p*.011+'deg';
    query('.pointer',scene).style.translate=p*.05+'px '+-p*.18+'px';
    query('.reaction',scene).style.translate=-p*.07+'px '+-p*.13+'px';
  }
  function scheduleScroll(){
    if(!scrollFrame)scrollFrame=requestAnimationFrame(scrollEffects);
    if(visible)hideCursor();
    if(hoverCard && !hoverCard.matches(':hover'))endTeaser();
  }
  addEventListener('scroll',scheduleScroll,{passive:true});addEventListener('resize',scheduleScroll);
  function endTeaser(){
    clearTimeout(teaserTimer);
    if(!hoverCard)return;
    const video=query('.snippet',hoverCard);
    if(video){video.pause();video.removeAttribute('src');video.load();video.remove()}
    hoverCard.classList.remove('previewing');
    hoverCard=null;
  }
  all('.ad').forEach(card=>{
    card.addEventListener('pointerenter',e=>{
      if(!enabled||!fine.matches||e.pointerType!=='mouse'||navigator.connection?.saveData||player.open)return;
      endTeaser();hoverCard=card;
      teaserTimer=setTimeout(()=>{
        if(hoverCard!==card)return;
        const video=document.createElement('video');
        video.muted=true;video.playsInline=true;video.loop=true;
        video.className='snippet';video.setAttribute('aria-hidden','true');
        video.src='assets/previews/'+card.dataset.id+'.mp4';
        query('.frame',card).prepend(video);
        video.onplaying=()=>{if(hoverCard===card)card.classList.add('previewing')};
        video.play().catch(()=>video.remove());
      },200);
    });
    card.addEventListener('pointerleave',()=>{if(hoverCard===card)endTeaser()});
    card.addEventListener('click',()=>{endTeaser();hideCursor()});
  });

  // Expand and collapse details smoothly while keeping native keyboard behaviour.
  all('details').forEach(details=>{
    const title=query('summary',details);
    let expanding=null;
    title.addEventListener('click',event=>{
      if(!enabled)return;
      event.preventDefault();
      if(expanding)return;
      const start=details.offsetHeight,opening=!details.open;
      details.open=true;details.style.overflow='hidden';
      const end=opening?details.offsetHeight:title.offsetHeight+1;
      const move=details.animate([{height:start+'px'},{height:end+'px'}],{duration:355,easing:ease});
      expanding=move;
      move.onfinish=()=>{if(expanding!==move)return;details.open=opening;details.style.overflow='';expanding=null};
    });
  });
  all('.marks span').forEach((el,i)=>el.style.setProperty('--i',i));
  all('.priceCard h3').forEach((heading,i)=>{
    const icon=document.createElement('span');icon.className='planGlyph';icon.setAttribute('aria-hidden','true');
    for(let j=i;j>=0;j--){
      const layer=document.createElement('i');layer.style.setProperty('--layer',j-i/2);icon.append(layer);
    }
    heading.append(icon);
  });
  const builder=query('#wizard');
  function styleStep(){
    if(!builder)return;
    all('.option',builder).forEach((el,i)=>el.style.setProperty('--i',i));
    if(!enabled||!query('#discuss',builder))return;
    const head=query('h3',builder);
    requestAnimationFrame(()=>{
      const box=head.getBoundingClientRect();
      burst(box.left+Math.min(85,box.width/2),box.top+12,24,true);
    });
    all('.costLine',builder).forEach((row,i)=>{
      row.animate([{opacity:.2,transform:'translateX(-15px)'},{opacity:1,transform:'none'}],{duration:400,delay:100*i,fill:'backwards',easing:ease});
    });
  }
  if(builder){styleStep();new MutationObserver(styleStep).observe(builder,{childList:true})}
  function reveal(el,index=0){
    if(!enabled)return;
    const card=el.matches('.ad,.priceCard'),title=el.matches('h2,.fullWork h1,.policy h1');
    const start=card?{opacity:.2,transform:'perspective(880px) translateY(55px) rotateX(12deg) rotate('+((index%4)-1.5)*2.7+'deg) scale(.92)'}:
      title?{opacity:.7,clipPath:'inset(0 0 89% 0)',transform:'translateY(26px)'}:{opacity:.24,transform:'translateY(24px)'};
    const end={opacity:1,transform:'none'};
    if(title)end.clipPath='inset(-5% -6% -6% -5%)';
    el.animate([start,end],{easing:ease,duration:card?810:640,delay:index*60,fill:'backwards'});
  }
  let saved='';try{saved=localStorage.getItem(preference)}catch{}
  applyMode(saved?saved==='on':!reduce.matches);
  if('IntersectionObserver' in window){
    const visibility=new IntersectionObserver(entries=>{
      for(const entry of entries) {
        entry.target.classList.toggle('offscreen',!entry.isIntersecting);
        if(entry.target===hero){heroVisible=entry.isIntersecting;loopWords()}
      }
    },{rootMargin:'100px'});
    all('section,.channels,footer').forEach(el=>visibility.observe(el));
    const appear=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        const el=entry.target;
        const index=el.matches('.ad,.priceCard,details')?Array.from(el.parentElement.children).indexOf(el)%4:0;
        reveal(el,index);
        appear.unobserve(el);
      }
    },{rootMargin:'0px 0px -3% 0px',threshold:0.025});
    all('.section h2,.fullWork h1,.policy h1,.sectionText>p,.studio,.auditFields,.ad,.priceCard,.rows details,.consultBox,.person,.footnav,.plannerBox,.closing h2').forEach(el=>appear.observe(el));
  }
  query('#filters')?.addEventListener('click',e=>{
    if(e.target.closest('button'))all('#grid .ad:not([hidden])').forEach((card,i)=>reveal(card,i%4));
  });
})();
