(() => {
  const page = document.querySelector('.fx');
  const rail = page.querySelector('.fx-rail');
  const links = [...rail.querySelectorAll('a')];
  const chapters = links.map(link => document.querySelector(link.hash));
  const hero = page.querySelector('.fx-hero');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let queued = false;
  function update() {
    queued = false;
    const marker = innerHeight * 0.38;
    const bounds = chapters.map(section => section.getBoundingClientRect());
    const active = bounds.findLastIndex(rect => rect.top <= marker);
    links.forEach((link,index) => {
      if (index === active && bounds.at(-1).bottom > marker) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    const progress = (marker - bounds[0].top) / (bounds.at(-1).bottom - bounds[0].top);
    rail.style.setProperty('--progress',Math.min(1,Math.max(0,progress)));
    hero.style.setProperty('--shift',(reduced.matches ? 0 : Math.min(scrollY * .035,12))+'px');
  }
  function queue() {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  }
  addEventListener('scroll',queue,{passive:true});
  addEventListener('resize',queue);
  reduced.addEventListener('change',queue);
  update();
  const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('fx-seen'); reveal.unobserve(entry.target); }
  }));
  page.querySelectorAll('figure').forEach(figure => reveal.observe(figure));
})();
