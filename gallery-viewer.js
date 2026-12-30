/* Shared native, keyboard- and touch-friendly photo viewer. */
(() => {
  const photos = [...document.querySelectorAll('.photo[data-image], .photo-print[href]')];
  const dialog = document.querySelector('#photo-dialog');
  if (!dialog || !photos.length) return;
  const image = document.querySelector('#dialog-img');
  const caption = document.querySelector('#dialog-caption');
  let current=0, opener;
  function showPhoto(index) {
    current=(index+photos.length)%photos.length;
    const photo=photos[current];
    image.parentElement.className='dialog-image-window'+(photo.dataset.crop?' photo-crop '+photo.dataset.crop:'');
    image.alt=photo.querySelector('img').alt;
    image.src=photo.dataset.image || photo.getAttribute('href');
    caption.textContent=(photo.dataset.caption || image.alt)+' · '+(current+1)+' of '+photos.length;
  }
  photos.forEach((photo,i)=>photo.addEventListener('click',event=>{
    if(event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener=photo; showPhoto(i); dialog.showModal(); document.body.style.overflow='hidden';
  }));
  dialog.querySelector('.close-dialog').addEventListener('click',()=>dialog.close());
  dialog.querySelector('.gallery-prev').addEventListener('click',()=>showPhoto(current-1));
  dialog.querySelector('.gallery-next').addEventListener('click',()=>showPhoto(current+1));
  dialog.addEventListener('keydown',event=>{
    if(event.key==='ArrowLeft'){event.preventDefault();showPhoto(current-1);}
    if(event.key==='ArrowRight'){event.preventDefault();showPhoto(current+1);}
  });
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>{document.body.style.overflow='';image.removeAttribute('src');opener?.focus({preventScroll:true});});
})();
