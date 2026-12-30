/* Progressive enhancement; native links and details work without JavaScript. */
(() => {
  const expand = document.querySelector('#expand-experience');
  if (expand) {
    const roles = [...document.querySelectorAll('details.experience')];
    function sync() {
      expand.textContent = roles.every(role => role.open) ? 'Collapse all roles' : 'Expand all roles';
    }
    expand.addEventListener('click', () => {
      const opening = !roles.every(role => role.open);
      roles.forEach(role => role.open = opening); sync();
    });
    roles.forEach(role => role.addEventListener('toggle', sync));
    sync();
  }
  const copyStatus = document.querySelector('#copy-status');
  document.querySelectorAll('[data-copy]').forEach(button => {
    button.addEventListener('click', async () => {
      copyStatus.textContent = 'Copying email address…';
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        button.textContent = 'Copied';
        copyStatus.textContent = 'Email address copied.';
        clearTimeout(button.copyTimer);
        button.copyTimer = setTimeout(() => { button.textContent = 'Copy'; }, 1800);
      } catch {
        copyStatus.textContent = 'Copy unavailable. Select the email address to copy it manually.';
      }
    });
  });
  const result = document.querySelector('#project-results');
  if (result) {
    const update = () => {
      const n = document.querySelectorAll('.project:not([hidden])').length;
      result.textContent = n + (n === 1 ? ' project' : ' projects');
    };
    document.querySelector('.filter-bar').addEventListener('click', e => {
      if (e.target.closest('.filter')) update();
    });
    update();
  }
})();
