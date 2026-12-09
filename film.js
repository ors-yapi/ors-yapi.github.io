(async () => {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const sources = [
    hero.querySelector('.hero-photo'),
    document.querySelector('#yaklasim .section-plate img'),
    document.querySelector('#alanlar .section-plate img'),
    document.querySelector('#surec .section-plate img'),
  ];
  if (sources.some(source => !source?.src)) return;

  const film = document.createElement('div');
  film.className = 'hero-film';
  film.setAttribute('aria-hidden', 'true');
  const images = sources.map((source, index) => {
    const image = new Image();
    image.alt = '';
    image.style.setProperty('--scene-delay', String(index * 6 - 24) + 's');
    image.src = source.src;
    return image;
  });
  try {
    await Promise.all(images.map(image => image.decode()));
  } catch {
    return;
  }
  film.append(...images);
  hero.querySelector('.hero-grid').before(film);

  let visible = false;
  function updatePlayback() {
    film.toggleAttribute('data-playing', visible && !document.hidden && !preference.matches);
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updatePlayback();
  }, { threshold: .05 });
  observer.observe(hero);
  document.addEventListener('visibilitychange', updatePlayback);
  preference.addEventListener('change', updatePlayback);
})();
