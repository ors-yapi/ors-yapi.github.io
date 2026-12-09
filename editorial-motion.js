(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const allowsMotion = () => !motion.matches && !root.classList.contains('motion-off');
  const plates = new Set();
  let frame = 0;

  function positionPlates() {
    frame = 0;
    if (!allowsMotion()) return;
    for (const plate of plates) {
      const bounds = plate.getBoundingClientRect();
      const progress = (innerHeight - bounds.top) / (innerHeight + bounds.height);
      const travel = Math.min(14, bounds.height * .035);
      const shift = (Math.max(0, Math.min(1, progress)) * 2 - 1) * travel;
      plate.style.setProperty('--plate-shift', shift.toFixed(1) + 'px');
    }
  }
  function queuePlates() {
    if (!frame && allowsMotion() && plates.size) frame = requestAnimationFrame(positionPlates);
  }
  const pictureObserver = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) plates.add(target);
      else plates.delete(target);
    }
    queuePlates();
  });
  document.querySelectorAll('.section-plate').forEach(plate => pictureObserver.observe(plate));
  addEventListener('scroll', queuePlates, { passive: true });
  addEventListener('resize', queuePlates);
  motion.addEventListener('change', queuePlates);

  const revealObserver = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      revealObserver.unobserve(target);
      if (!allowsMotion()) continue;
      target.animate?.(
        [{ opacity: .7, clipPath: 'inset(0 0 12% 0)', transform: 'translateY(9px)' },
         { opacity: 1, clipPath: 'inset(0)', transform: 'none' }],
        { duration: 580, easing: 'cubic-bezier(.2,.8,.2,1)' }
      );
    }
  }, { threshold: .15 });
  document.querySelectorAll('.technical-copy h2, .process-copy h2, .region-actions, #brief, footer > div')
    .forEach(element => revealObserver.observe(element));
})();
