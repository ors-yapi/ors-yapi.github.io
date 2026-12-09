(() => {
  const scene = document.querySelector('#teknik .scene');
  const board = scene?.querySelector('.build-sequence');
  if (!board || !Element.prototype.animate) return;

  const drawing = scene.querySelector('.structure');
  const status = board.querySelector('.build-stage-name');
  const steps = [...board.querySelectorAll('.build-stages li')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const parts = ['ground', 'foundation', 'building', 'roof'].map(name => drawing.querySelector('.' + name));
  const notes = [...drawing.querySelectorAll('.dimensions,.notes')];
  const movements = [
    [{opacity: 0, clipPath: 'inset(0 100% 0 0)'}, {opacity: 1, clipPath: 'inset(0)'}],
    [{opacity: 0, transform: 'translateY(-22px)'}, {opacity: 1, transform: 'none'}],
    [{opacity: .4, clipPath: 'inset(100% 0 0)'}, {opacity: 1, clipPath: 'inset(0)'}],
    [{opacity: 0, transform: 'translateY(-50px)'}, {opacity: 1, transform: 'none'}],
  ];
  const durations = [800, 850, 1400, 950];
  let animations = [];
  let runId = 0;
  let nextRun;
  let inView = false;
  const root = document.documentElement;
  const layer = () => drawing.dataset.layer || 'all';
  const canPlay = () => inView && !document.hidden && !motion.matches
    && !root.classList.contains('motion-off') && layer() === 'all';

  function showComplete(label = 'Yapı tamamlandı') {
    clearTimeout(nextRun);
    nextRun = undefined;
    runId += 1;
    animations.forEach(animation => animation.cancel());
    animations = [];
    steps.forEach(step => {
      step.removeAttribute('aria-current');
      step.toggleAttribute('data-done', label === 'Yapı tamamlandı');
    });
    status.textContent = label;
  }

  async function build() {
    if (!canPlay()) return;
    showComplete();
    const id = runId;
    steps.forEach(step => step.removeAttribute('data-done'));
    const pending = [...parts, ...notes].map(part => part.animate(
      [{opacity: 0}, {opacity: 0}], {duration: 1, fill: 'both'}
    ));
    animations.push(...pending);

    try {
      for (const [index, part] of parts.entries()) {
        const step = steps[index];
        step.setAttribute('aria-current', 'step');
        status.textContent = step.dataset.label;
        pending[index].cancel();
        const animation = part.animate(movements[index], {
          duration: durations[index], easing: 'cubic-bezier(.22,.75,.25,1)', fill: 'forwards',
        });
        animations.push(animation);
        await animation.finished;
        if (id !== runId) return;
        step.removeAttribute('aria-current');
        step.setAttribute('data-done', '');
      }
      const reveal = notes.map((part, index) => {
        pending[parts.length + index].cancel();
        return part.animate([{opacity: 0}, {opacity: 1}], {duration: 420, fill: 'forwards'});
      });
      animations.push(...reveal);
      await Promise.all(reveal.map(animation => animation.finished));
      if (id !== runId) return;
      showComplete();
      if (canPlay()) nextRun = setTimeout(build, 1700);
    } catch {
      if (id === runId) showComplete();
    }
  }

  function updatePlayback() {
    if (!canPlay()) {
      showComplete(layer() === 'all' ? 'Yapı tamamlandı' : 'Katman incelemesi');
    } else if (!animations.length && nextRun === undefined) {
      build();
    }
  }

  board.hidden = false;
  showComplete();
  motion.addEventListener('change', updatePlayback);
  document.addEventListener('visibilitychange', updatePlayback);
  new MutationObserver(updatePlayback).observe(drawing, {
    attributes: true, attributeFilter: ['data-layer'],
  });
  new MutationObserver(updatePlayback).observe(root, {
    attributes: true, attributeFilter: ['class'],
  });
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    updatePlayback();
  }, {threshold: .35});
  observer.observe(drawing);
})();
