/**
 * Site-wide motion: scroll reveals.
 *
 *   data-reveal         element fades/rises in when it enters the viewport
 *   data-reveal-group   children with data-reveal are staggered in order
 *
 * Reduced-motion visitors get everything revealed immediately (tokens also zero durations).
 * Heavier, page-specific motion (GSAP scenes, large renders) lives with the page that uses
 * it, so its code only loads there.
 */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function initReveals(): void {
  for (const group of document.querySelectorAll<HTMLElement>('[data-reveal-group]')) {
    group.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el, i) => {
      el.style.setProperty('--reveal-index', String(i));
    });
  }

  const targets = document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-revealed)');
  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-revealed'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  );
  targets.forEach((el) => observer.observe(el));
}

initReveals();
