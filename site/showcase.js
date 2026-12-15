(() => {
  const slides = [...document.querySelectorAll('.showcase-slide')];
  const filters = document.querySelector('.showcase-filters');
  const rail = document.querySelector('.showcase-progress');
  const dots = [...rail.querySelectorAll('a')];
  let visible = slides;
  const number = n => String(n).padStart(2, '0');
  function activate(slide) {
    if (!visible.includes(slide)) return;
    const position = visible.indexOf(slide);
    for (const dot of dots) {
      if (dot.hash === '#' + slide.id) dot.setAttribute('aria-current', 'location');
      else dot.removeAttribute('aria-current');
    }
    rail.querySelector('small').textContent = number(position + 1) + ' / ' + number(visible.length);
    slide.classList.add('entered');
  }
  const observer = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) activate(e.target);
  }, {rootMargin:'-48% 0px -48% 0px'});
  slides.forEach(slide => observer.observe(slide));
  filters.hidden = rail.hidden = false;
  const mast = document.querySelector('.masthead');
  function sizeTools() {
    document.documentElement.style.setProperty('--mast-height',mast.offsetHeight+'px');
    document.documentElement.style.setProperty('--tools-height',filters.parentElement.offsetHeight+'px');
  }
  const resize = new ResizeObserver(sizeTools);
  resize.observe(mast); resize.observe(filters.parentElement); sizeTools();
  activate(slides.find(s => '#' + s.id === location.hash) || slides[0]);
  filters.addEventListener('click', event => {
    const choice = event.target.closest('button');
    if (!choice) return;
    for (const btn of filters.children) btn.setAttribute('aria-pressed', String(btn === choice));
    visible = slides.filter(slide => choice.dataset.filter === 'all' || slide.dataset.groups.split(' ').includes(choice.dataset.filter));
    slides.forEach((slide,i) => {
      slide.hidden = dots[i].hidden = !visible.includes(slide);
      if (!slide.hidden) slide.querySelector('.slide-number').textContent = number(visible.indexOf(slide)+1)+' / '+number(visible.length);
    });
    activate(visible[0]);
    if (location.hash) history.replaceState(null,'',location.pathname+location.search);
    visible[0].scrollIntoView({behavior:'instant',block:'start'});
  });
})();
