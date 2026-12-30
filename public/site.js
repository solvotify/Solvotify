const menu = document.querySelector('.mobile-menu');
const summary = menu?.querySelector('summary');

menu?.addEventListener('click', event => {
  if (!event.target.closest('a')) return;
  menu.open = false;
  summary.focus({ preventScroll: true });
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu?.open) {
    menu.open = false;
    summary.focus();
  }
});

document.addEventListener('pointerdown', event => {
  if (menu?.open && !menu.contains(event.target)) menu.open = false;
});

document.querySelector('.form-error')?.focus();

const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');

function configureHero() {
  const hero = document.querySelector('.hero');
  if (!hero || !('IntersectionObserver' in window)) return;

  const control = hero.querySelector('.hero-motion-toggle');
  let visible = false;
  let started = false;
  let userPaused = false;

  function sync() {
    hero.classList.toggle('hero--animated', started && motion.matches && !userPaused);
    hero.classList.toggle('hero--suspended', !visible || document.hidden);
    control.hidden = !motion.matches;
    control.textContent = userPaused ? 'Play animation' : 'Pause animation';
  }

  const heroObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) started = true;
    sync();
  }, { threshold: .12 });
  heroObserver.observe(hero);

  control.addEventListener('click', () => {
    userPaused = !userPaused;
    sync();
  });
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  sync();
}

configureHero();

const wide = window.matchMedia('(min-width: 701px)');
const scenes = Array.from(document.querySelectorAll('[data-scene]'));
const reveals = Array.from(document.querySelectorAll('.reveal'));
let observer;
let frame = 0;

function updateScenes() {
  frame = 0;
  const viewport = window.innerHeight;
  for (const scene of scenes) {
    const rect = scene.getBoundingClientRect();
    if (rect.bottom < -150 || rect.top > viewport + 150) continue;
    const progress = Math.max(-.55, Math.min(1, (viewport * .4 - rect.top) / Math.max(viewport, rect.height)));
    const mobile = !wide.matches;
    const type = scene.dataset.scene;

    if (type === 'services' && !mobile) {
      scene.style.setProperty('--tile-shift', `${-progress * 56}px`);
    } else if (type === 'intro') {
      scene.style.setProperty('--halo-shift', `${progress * 80}px`);
    } else if (!mobile) {
      scene.style.setProperty('--device-shift', `${-progress * 80}px`);
      scene.style.setProperty('--halo-shift', `${progress * 100}px`);
      scene.style.setProperty('--front-shift', `${-progress * 84}px`);
    }
  }
}

function requestSceneUpdate() {
  if (!frame) frame = window.requestAnimationFrame(updateScenes);
}

function configureMotion() {
  document.documentElement.classList.toggle('motion', motion.matches);
  observer?.disconnect();
  window.removeEventListener('scroll', requestSceneUpdate);
  window.removeEventListener('resize', requestSceneUpdate);

  if (!motion.matches) {
    window.cancelAnimationFrame(frame);
    frame = 0;
    scenes.forEach(scene => scene.removeAttribute('style'));
    reveals.forEach(element => element.classList.remove('is-waiting'));
    return;
  }

  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.remove('is-waiting');
        observer.unobserve(entry.target);
      }
    }, { threshold: .08 });

    for (const element of reveals) {
      if (element.getBoundingClientRect().top <= window.innerHeight) continue;
      element.classList.add('is-waiting');
      observer.observe(element);
    }
  }

  window.addEventListener('scroll', requestSceneUpdate, { passive: true });
  window.addEventListener('resize', requestSceneUpdate, { passive: true });
  requestSceneUpdate();
}

document.addEventListener('focusin', event => {
  event.target.closest('.is-waiting')?.classList.remove('is-waiting');
});

motion.addEventListener('change', configureMotion);
configureMotion();
