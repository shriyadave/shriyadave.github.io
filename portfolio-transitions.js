/* Native, immediate tab navigation; a short effect on the arriving page only. */
(() => {
  const root=document.documentElement;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const key='portfolio-page-motion-v2';
  const pages=['index.html','about.html','interests.html','projects.html','experience.html','gallery.html','connect.html'];
  const main=document.querySelector('#main');
  const name=path=>(path.replace(/\/+$/g,'').replace(/\.html$/g,'').split('/').pop()||'index')+'.html';
  const reset=()=>root.classList.remove('page-leaving','page-arriving','page-motion-back');
  if(root.classList.contains('page-arriving')){
    main?.addEventListener('animationend',event=>{if(event.target.matches?.('.section-title,.personal-intro,.hero-copy'))reset();});setTimeout(reset,620);
  }
  addEventListener('pageshow',e=>{if(e.persisted)reset();});
  motion.addEventListener?.('change',e=>{if(e.matches)reset();});
  document.addEventListener('click',event=>{
    if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||motion.matches)return;
    const link=event.target.closest('a[href]');
    if(!link||(link.target&&link.target!=='_self')||link.hasAttribute('download'))return;
    const next=new URL(link.href,location.href);
    const target=name(next.pathname),current=name(location.pathname);
    if(next.origin!==location.origin||!pages.includes(target)||target===current)return;
    try{sessionStorage.setItem(key,JSON.stringify({path:next.pathname,back:pages.indexOf(target)<pages.indexOf(current),created:Date.now()}));}catch{}
  });
})();
