export function initMobileExperience(): void {
  const menuBtn = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const drawer = document.querySelector<HTMLElement>('[data-mobile-drawer]');

  if (menuBtn && drawer) {
    const closeDrawer = (): void => {
      menuBtn.setAttribute('aria-expanded', 'false');
      drawer.hidden = true;
    };

    menuBtn.addEventListener('click', () => {
      const isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!isOpen));
      drawer.hidden = isOpen;
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 900) closeDrawer();
    });
  }

  // Bidirectional mobile scroll reveal (rises up on scroll down, reverses on scroll up)
  const targets = document.querySelectorAll<HTMLElement>('[data-m-rise]');
  if (targets.length === 0) return;

  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const el = entry.target as HTMLElement;
        if (entry.isIntersecting) {
          el.classList.add('is-visible');
        } else if (entry.boundingClientRect.top > window.innerHeight * 0.88) {
          el.classList.remove('is-visible');
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -4% 0px' },
  );

  targets.forEach((el) => observer.observe(el));
}
