if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.animate([{clipPath:'inset(0 1% 2%)'},{clipPath:'inset(0)'}],{duration:450});
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('.case-section .figure').forEach(el => observer.observe(el));
}
const preview = document.querySelector('video[data-preview]');
if (preview && matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
  const link = preview.closest('a');
  const stop = () => { preview.pause(); preview.classList.remove('playing'); preview.removeAttribute('src'); preview.load(); };
  link.addEventListener('pointerenter',async()=>{
    preview.src=preview.dataset.preview;
    try {await preview.play();preview.classList.add('playing')} catch {preview.classList.remove('playing')}
  });
  link.addEventListener('pointerleave',stop);
  preview.addEventListener('timeupdate',()=>{if(preview.currentTime>=6)stop()});
  new IntersectionObserver(entries=>{if(!entries[0].isIntersecting && preview.hasAttribute('src'))stop()}).observe(link);
}
const comparison=document.querySelector('.frame-compare input');
comparison?.addEventListener('input',()=>comparison.closest('details').style.setProperty('--reveal',comparison.value+'%'));
const filters = document.querySelector('.work-filters');
if (filters) {
  filters.hidden = false;
  filters.addEventListener('click', event => {
    const selected = event.target.closest('button');
    if (!selected) return;
    for (const button of filters.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button === selected));
    }
    for (const item of document.querySelectorAll('.catalogue [data-groups]')) {
      item.hidden = selected.dataset.filter !== 'all' && !item.dataset.groups.split(' ').includes(selected.dataset.filter);
    }
    for (const group of document.querySelectorAll('.catalogue-group')) {
      group.hidden = !group.querySelector('[data-groups]:not([hidden])');
    }
  });
}
