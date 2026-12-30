(() => {
  const button = document.querySelector('.emoji-rotator');
  if (!button) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const update = () => {
    button.disabled = reduced.matches;
    if(reduced.matches) button.title='Emoji animation disabled by your motion preference';
    else button.title = button.getAttribute('aria-pressed') === 'true' ? 'Resume emoji animation' : 'Pause emoji animation';
    button.setAttribute('aria-label',button.title);
  };
  button.addEventListener('click',()=>{
    button.setAttribute('aria-pressed',button.getAttribute('aria-pressed')==='true'?'false':'true');
    update();
  });
  reduced.addEventListener?.('change',update);
  update();
})();
