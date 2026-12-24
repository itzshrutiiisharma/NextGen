import { DECK_PANELS } from '@/config/deck';
import { buildTimeline, remap, smoothstep, type TimelineSlice } from './math';
import { createHeroController, resetPanelAnimations, updatePanelAnimations } from './panels';

export function initDeckEngine(): void {
  const track = document.querySelector<HTMLElement>('[data-deck-track]');
  if (!track) return;

  const panelEls = Array.from(track.querySelectorAll<HTMLElement>('[data-panel-id]'));
  const progressBar = document.querySelector<HTMLElement>('#pg');
  const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-deck-link]'));

  const heroPanel = panelEls.find((el) => el.dataset.panelId === 'hero');
  const heroController = heroPanel ? createHeroController(heroPanel) : null;

  const desktopMedia = window.matchMedia('(min-width: 901px)');
  const reducedMedia = window.matchMedia('(prefers-reduced-motion: reduce)');

  let isDesktopDeck = desktopMedia.matches && !reducedMedia.matches;
  let slices: TimelineSlice[] = [];
  let totalTravel = 1;
  let rafId = 0;

  const setActiveIndicator = (activeId: string): void => {
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.deckLink === activeId);
    });
  };

  const scrollToPanel = (panelId: string, progressFraction = 0.25): void => {
    const targetSlice = slices.find((s) => s.id === panelId);
    if (!targetSlice || !isDesktopDeck) {
      const targetEl = panelEls.find((el) => el.dataset.panelId === panelId);
      targetEl?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    // Hero jumps to its opening or requested chapter; other panels land locked at enterEnd + slight reveal
    const targetY =
      panelId === 'hero'
        ? targetSlice.enterStart + (targetSlice.holdEnd - targetSlice.enterStart) * progressFraction
        : targetSlice.enterEnd + (targetSlice.holdEnd - targetSlice.enterEnd) * progressFraction;

    window.scrollTo({
      top: Math.max(0, targetY),
      behavior: 'smooth',
    });
  };

  const recalcLayout = (): void => {
    isDesktopDeck = desktopMedia.matches && !reducedMedia.matches;
    heroController?.setMobileMode(!isDesktopDeck);

    if (!isDesktopDeck) {
      track.style.height = '';
      panelEls.forEach((panel) => {
        panel.style.transform = '';
        panel.style.opacity = '';
        panel.style.pointerEvents = '';
        panel.style.zIndex = '';
        const dim = panel.querySelector<HTMLElement>('[data-panel-dim]');
        if (dim) dim.style.opacity = '0';
        resetPanelAnimations(panel);
      });
      return;
    }

    const vh = window.innerHeight || 800;
    const timeline = buildTimeline(DECK_PANELS, vh);
    slices = timeline.slices;
    totalTravel = Math.max(1, timeline.totalScrollHeight - vh);
    track.style.height = `${timeline.totalScrollHeight}px`;

    panelEls.forEach((panel, idx) => {
      panel.style.zIndex = String(idx + 1);
    });
  };

  const renderFrame = (): void => {
    rafId = requestAnimationFrame(renderFrame);
    heroController?.updateClock();

    if (!isDesktopDeck) {
      heroController?.update(0, true);
      if (progressBar) {
        const scrollable = Math.max(1, document.body.scrollHeight - window.innerHeight);
        progressBar.style.width = `${Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100))}%`;
      }
      return;
    }

    const y = Math.max(0, window.scrollY);
    if (progressBar) {
      progressBar.style.width = `${Math.min(100, (y / totalTravel) * 100)}%`;
    }

    let currentActiveId = slices[0]?.id ?? 'hero';

    slices.forEach((slice, i) => {
      const panel = panelEls[i];
      if (!panel) return;

      const dim = panel.querySelector<HTMLElement>('[data-panel-dim]');
      const nextSlice = slices[i + 1];

      // 1) Panel enter progress (0 -> 1 as it glides up from 100% -> 0%)
      const enterProgress =
        i === 0 ? 1 : smoothstep(remap(y, slice.enterStart, slice.enterEnd));

      // 2) Panel internal hold progress (0 -> 1 while locked full-screen)
      const holdProgress = remap(y, slice.enterEnd, slice.holdEnd);

      // 3) Next panel cover progress (0 -> 1 as next sheet glides over this panel)
      const coverProgress = nextSlice
        ? smoothstep(remap(y, nextSlice.enterStart, nextSlice.enterEnd))
        : 0;

      // Vertical position & subtle physical depth recess when being covered
      const translateY = (1 - enterProgress) * 100;
      const scale = 1 - coverProgress * 0.045;
      const recessY = -coverProgress * 2.5;

      panel.style.transform = `translate3d(0, ${(translateY + recessY).toFixed(3)}%, 0) scale(${scale.toFixed(4)})`;

      // Hide fully uncovered future panels & fully buried past panels for pointer safety & paint perf
      const visible = enterProgress > 0.002 && coverProgress < 0.998;
      panel.style.visibility = visible ? 'visible' : 'hidden';
      panel.style.pointerEvents = enterProgress > 0.95 && coverProgress < 0.15 ? 'auto' : 'none';

      if (dim) {
        dim.style.opacity = (coverProgress * 0.42).toFixed(3);
      }

      if (enterProgress > 0.35 && coverProgress < 0.65) {
        currentActiveId = slice.id;
      }

      if (slice.id === 'hero') {
        heroController?.update(holdProgress, visible);
      } else {
        updatePanelAnimations(panel, enterProgress < 1 ? 0 : holdProgress);
      }
    });

    setActiveIndicator(currentActiveId);
  };

  // Wire HUD dots & nav links to jump deterministically to each panel
  const settleFractionFor = (id: string): number => {
    if (id === 'hero') return 0;
    if (id === 'services') return 0.28;
    if (id === 'work') return 0.12;
    return 0.88;
  };

  navLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const id = link.dataset.deckLink;
      if (!id || !isDesktopDeck) return;
      event.preventDefault();
      scrollToPanel(id, settleFractionFor(id));
    });
  });

  // Hero chapter buttons dispatch exact chapter scroll seek
  window.addEventListener('nt:hero-seek', ((event: CustomEvent<{ progress?: number }>) => {
    if (!isDesktopDeck) return;
    const progress = event.detail?.progress ?? 0.5;
    scrollToPanel('hero', progress);
  }) as EventListener);

  window.addEventListener('resize', recalcLayout);
  desktopMedia.addEventListener('change', recalcLayout);
  reducedMedia.addEventListener('change', recalcLayout);

  recalcLayout();
  renderFrame();

  // Handle initial hash jump (e.g. /#about from sub-pages)
  const initialHash = window.location.hash.replace('#', '');
  if (initialHash && DECK_PANELS.some((p) => p.id === initialHash)) {
    requestAnimationFrame(() => scrollToPanel(initialHash, 0.55));
  }

  window.addEventListener('pagehide', () => cancelAnimationFrame(rafId), { once: true });
}
