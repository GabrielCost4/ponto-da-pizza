export function initAnimations() {
  if (!window.gsap) return;

  initScrollReveal();
  initNavScroll();
  initBackToTop();
  initHeroAnimation();
}

function initHeroAnimation() {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  tl.from('.hero-eyebrow', { opacity: 0, y: -20, duration: 0.6 })
    .from('.hero-title', { opacity: 0, y: 30, duration: 0.7 }, '-=0.3')
    .from('.hero-subtitle', { opacity: 0, y: 20, duration: 0.6 }, '-=0.4')
    .from('.hero-actions', { opacity: 0, y: 20, duration: 0.6 }, '-=0.3')
    .from('.hero-badge', { opacity: 0, scale: 0.8, duration: 0.5 }, '-=0.4');
}

function initScrollReveal() {
  const elements = document.querySelectorAll('[data-reveal]');

  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        gsap.to(entry.target, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: 'power2.out',
        });
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  elements.forEach(el => {
    gsap.set(el, { opacity: 0, y: 40 });
    observer.observe(el);
  });
}

function initNavScroll() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }, { passive: true });
}

function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      gsap.to(btn, { opacity: 1, scale: 1, duration: 0.3, ease: 'power2.out', pointerEvents: 'auto' });
    } else {
      gsap.to(btn, { opacity: 0, scale: 0.8, duration: 0.3, ease: 'power2.in', pointerEvents: 'none' });
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}
