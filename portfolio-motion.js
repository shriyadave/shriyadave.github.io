/* Separate pages, progressive motion, and touch-friendly document and photo readers. */
(() => {
  'use strict';
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('.site-header');
  const home = document.querySelector('.hero');
  const fromPage = root.classList.contains('page-arriving');
  document.body.classList.add('has-scroll-progress');
  const nativeProgress=CSS.supports('animation-timeline: scroll(root)') && !reduced.matches;
  if(nativeProgress)document.body.classList.add('native-scroll-progress');
  // Cache document geometry: the scroll handler only updates a transform on the navigation bar.
  let frame=0, range=1, previous=-1, headerHeight=0;
  function updateScroll() {
    frame=0;
    if (!header) return;
    const progress=Math.max(0,Math.min(1,scrollY/range));
    if (Math.abs(progress-previous)<.003 && progress!==0 && progress!==1) return;
    previous=progress;
    header.style.setProperty('--scroll-progress',String(progress));
  }
  function queueScroll(){ if(!frame) frame=requestAnimationFrame(updateScroll); }
  function measure(){
    const height=header?.offsetHeight || 0;
    if(height!==headerHeight){headerHeight=height;root.style.setProperty('--header-space',height+12+'px');}
    if(!nativeProgress){range=Math.max(1,root.scrollHeight-innerHeight);queueScroll();}
  }
  if(!nativeProgress)addEventListener('scroll',queueScroll,{passive:true});
  addEventListener('resize',measure,{passive:true});
  addEventListener('load',measure,{once:true});
  if('ResizeObserver' in window){
    const resize=new ResizeObserver(measure);
    if(header) resize.observe(header);
    const main=document.querySelector('#main');if(main&&!nativeProgress)resize.observe(main);
  }
  measure();
  // Never hide content: the short entrance effects don't block a tap or paint.
  if(!reduced.matches&&home&&!fromPage){
    home.classList.add('motion-hero');
    home.querySelector('.hero-actions')?.addEventListener('animationend',()=>home.classList.remove('motion-hero'),{once:true});
  }
  const targets=[...document.querySelectorAll('.impact-item,.impact-more,.center-heading,.pathway-card,.profile-feature,.profile-copy,.section-title,.filter-bar,.project,.experience-lane>.experience,.gallery-heading,.gallery-grid>figure,.event-note,.personal-intro,.hobby-card-copy,.photo-print,.contact-intro,.contact-card')];
  const seenOffscreen=new WeakSet();
  let observer;
  function animateIn(el,kind='reveal-active'){
    if(reduced.matches||el.hidden)return;
    el.classList.remove('reveal-active','filter-enter');
    el.classList.add(kind);
    el.addEventListener('animationend',event=>{if(event.target===el)el.classList.remove(kind);},{once:true});
  }
  if(!reduced.matches&&'IntersectionObserver' in window){
    observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting){seenOffscreen.add(entry.target);continue;}
        observer.unobserve(entry.target);
        if(seenOffscreen.has(entry.target))animateIn(entry.target);
      }
    },{threshold:.06});
    targets.forEach(el=>{if(!el.hidden)observer.observe(el);});
  }
  document.querySelector('.filter-bar')?.addEventListener('click',e=>{
    if(!e.target.closest('.filter'))return;
    const cards=[...document.querySelectorAll('.project:not([hidden])')];
    requestAnimationFrame(()=>{for(const card of cards.slice(0,2)){const rect=card.getBoundingClientRect();if(rect.top<innerHeight && rect.bottom>0)animateIn(card,'filter-enter');}});
    measure();
  });
  reduced.addEventListener?.('change',e=>{
    if(e.matches){
      observer?.disconnect();targets.forEach(el=>el.classList.remove('reveal-active','filter-enter'));
      home?.classList.remove('motion-hero');
    }
  });
  // Passive touch feedback with immediate native clicks.
  if(!reduced.matches){
    document.addEventListener('pointerdown',e=>{
      if(e.pointerType==='mouse')return;
      const card=e.target.closest('.photo,.project[data-document],.pathway-card,.photo-print,.button,.filter,#navigation a');
      if(!card)return;
      card.classList.add('touch-pressed');
      const controller=new AbortController();let timeout;
      const release=()=>{card.classList.remove('touch-pressed');clearTimeout(timeout);controller.abort();};
      addEventListener('pointerup',release,{once:true,signal:controller.signal});
      addEventListener('pointercancel',release,{once:true,signal:controller.signal});
      timeout=setTimeout(release,220);
    },{passive:true});
  }
  // A horizontal swipe moves to the next/previous photo or presentation slide.
  function swipe(surface, prev, next) {
    if (!surface || !prev || !next) return;
    let start = null;
    surface.addEventListener('touchstart', e => {
      const t = e.touches[0];
      start = e.touches.length === 1 ? {x:t.clientX,y:t.clientY,time:performance.now()} : null;
    }, {passive:true});
    surface.addEventListener('touchend', e => {
      if (!start) return;
      const t = e.changedTouches[0];
      const dx = t.clientX-start.x, dy = t.clientY-start.y;
      if (Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.5 && performance.now()-start.time<850) {
        (dx < 0 ? next : prev).click();
      }
      start = null;
    }, {passive:true});
    surface.addEventListener('touchcancel', () => start = null, {passive:true});
  }
  swipe(document.querySelector('#dialog-image-window'), document.querySelector('.gallery-prev'), document.querySelector('.gallery-next'));
  swipe(document.querySelector('.slideshow-frame-wrap'), document.querySelector('#slideshow-prev'), document.querySelector('#slideshow-next'));
  if (!reduced.matches && 'MutationObserver' in window) {
    document.querySelectorAll('#dialog-img,#slideshow-image').forEach(image => {
      let animation;
      new MutationObserver(() => {
        if (!image.closest('dialog')?.open || !image.getAttribute('src') || reduced.matches) return;
        animation?.cancel();
        animation = image.animate([{opacity:.25,scale:.96},{opacity:1,scale:1}], {duration:180,easing:'ease-out'});
      }).observe(image, {attributes:true,attributeFilter:['src']});
    });
  }
})();
