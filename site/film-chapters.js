const film = document.querySelector('.video-cover video');
document.querySelectorAll('[data-film-time]').forEach(button => {
  button.addEventListener('click', () => {
    film.currentTime = Number(button.dataset.filmTime);
    film.play().catch(() => { /* Native playback controls remain available. */ });
    film.focus({preventScroll:true});
    film.scrollIntoView({block:'center'});
  });
});
