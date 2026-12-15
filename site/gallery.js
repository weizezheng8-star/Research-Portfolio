if ('HTMLDialogElement' in window && typeof HTMLDialogElement.prototype.showModal === 'function') {
  const gallery = document.createElement('dialog');
  gallery.className = 'gallery';
  gallery.setAttribute('aria-label', 'Enlarged project image');
  gallery.innerHTML = '<form method="dialog"><button>Close</button></form><img alt=""><p aria-live="polite"></p><div class="gallery-controls"><button type="button" data-step="-1">Previous image</button><button type="button" data-step="1">Next image</button></div>';
  document.body.append(gallery);

  const image = gallery.querySelector('img');
  const caption = gallery.querySelector('p');
  let origin;
  let links = [];
  let index = 0;
  function show(next) {
    index = (next + links.length) % links.length;
    const link = links[index];
    image.src = link.href;
    image.alt = link.querySelector('img').alt;
    caption.textContent = link.closest('figure')?.querySelector('figcaption')?.textContent || image.alt;
    gallery.querySelector('.gallery-controls').hidden = links.length < 2;
  }
  gallery.addEventListener('click', event => {
    const button = event.target.closest('[data-step]');
    if (button) show(index + Number(button.dataset.step));
  });
  gallery.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(index + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });

  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-zoom]');
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    origin = link;
    links = [...document.querySelectorAll('a[data-zoom]')];
    show(links.indexOf(link));
    gallery.showModal();
  });

  gallery.addEventListener('close', () => origin?.focus());
}
