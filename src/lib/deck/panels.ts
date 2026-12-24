import { easeOutCubic, remap, smoothstep } from './math';

interface HeroChapterData {
  id: string;
  start: number;
  end: number;
  shortName: string;
  heading: string;
  description: string;
}

export interface HeroController {
  update: (holdProgress: number, isActive: boolean) => void;
  setMobileMode: (enabled: boolean) => void;
  updateClock: () => void;
}

export function createHeroController(panel: HTMLElement): HeroController {
  const raw = panel.dataset.chapters;
  const chapters: HeroChapterData[] = raw ? (JSON.parse(raw) as HeroChapterData[]) : [];
  const totalDuration = chapters[chapters.length - 1]?.end ?? 10.03;

  const frame = panel.querySelector<HTMLElement>('[data-hero-frame]');
  const video = panel.querySelector<HTMLVideoElement>('[data-hero-video]');
  const intro = panel.querySelector<HTMLElement>('[data-hero-intro]');
  const label = panel.querySelector<HTMLElement>('[data-hero-label]');
  const heading = panel.querySelector<HTMLElement>('[data-hero-heading]');
  const desc = panel.querySelector<HTMLElement>('[data-hero-desc]');
  const timeEl = panel.querySelector<HTMLElement>('[data-hero-time]');
  const bar = panel.querySelector<HTMLElement>('[data-hero-bar]');
  const slides = Array.from(panel.querySelectorAll<HTMLImageElement>('[data-fallback-slide]'));

  let videoReady = false;
  let lastChapter = -1;
  let mobileMode = false;
  let mobilePlayTime = 0;
  let lastSeekTs = 0;

  const markReady = (): void => {
    if (videoReady) return;
    videoReady = true;
    panel.classList.add('has-video');
  };

  if (video) {
    video.addEventListener('loadeddata', markReady, { once: true });
    video.addEventListener('canplay', markReady, { once: true });
    video.addEventListener('error', () => {
      videoReady = false;
      panel.classList.remove('has-video');
    });
    if (video.readyState >= 2) markReady();
  }

  const fills: HTMLElement[] = [];
  if (bar && chapters.length > 0) {
    bar.innerHTML = '';
    chapters.forEach((chapter, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.style.flex = String(chapter.end - chapter.start);
      btn.setAttribute('aria-label', chapter.heading);

      const track = document.createElement('i');
      const fill = document.createElement('b');
      track.appendChild(fill);

      const caption = document.createElement('em');
      caption.textContent = chapter.shortName;

      btn.append(track, caption);
      btn.addEventListener('click', () => {
        if (videoReady && video) {
          video.currentTime = chapter.start + 0.05;
        }
        mobilePlayTime = chapter.start + 0.05;
        applyChapterVisuals(chapter.start + 0.05, true);
        // Dispatch jump event for desktop deck to sync scroll position
        const fraction = (chapter.start + 0.1) / totalDuration;
        const targetProgress = 0.44 + fraction * 0.54;
        window.dispatchEvent(
          new CustomEvent('nt:hero-seek', { detail: { progress: targetProgress, index: idx } }),
        );
      });

      bar.appendChild(btn);
      fills.push(fill);
    });
  }

  const applyChapterVisuals = (timeSec: number, showBar: boolean): void => {
    panel.classList.toggle('ng-full', showBar);
    const activeIdx = showBar ? chapters.findIndex((c) => timeSec < c.end) : -1;
    const safeIdx = showBar && activeIdx === -1 ? chapters.length - 1 : activeIdx;

    if (safeIdx !== lastChapter) {
      lastChapter = safeIdx;
      if (label && heading && desc) {
        if (safeIdx >= 0 && chapters[safeIdx]) {
          heading.textContent = chapters[safeIdx].heading;
          desc.textContent = chapters[safeIdx].description;
          label.classList.add('on');
        } else {
          label.classList.remove('on');
        }
      }

      slides.forEach((img, idx) => {
        img.classList.toggle('is-active', idx === (safeIdx >= 0 ? safeIdx : 0));
      });
    }

    fills.forEach((fill, idx) => {
      const ch = chapters[idx];
      if (!ch) return;
      const pct = remap(timeSec, ch.start, ch.end) * 100;
      fill.style.width = `${pct}%`;
    });
  };

  const update = (holdProgress: number, isActive: boolean): void => {
    if (mobileMode) {
      // Mobile auto-loops cleanly while visible
      if (videoReady && video && isActive && video.paused) {
        video.play().catch(() => {});
      }
      if (frame) {
        frame.style.inset = '0%';
        frame.style.borderRadius = '0px';
      }
      if (intro) intro.style.opacity = '1';
      const now = performance.now() / 1000;
      const t = videoReady && video ? video.currentTime : (mobilePlayTime + now * 0.6) % totalDuration;
      applyChapterVisuals(t, true);
      return;
    }

    // Phase A (0 -> 0.40): Frame expands from inset rounded rectangle to full-bleed
    const expandK = remap(holdProgress, 0, 0.40);
    const e = smoothstep(expandK);
    const m = 1 - e;

    if (frame) {
      frame.style.inset = `${25 * m}% ${7 * m}% ${7 * m}%`;
      frame.style.borderRadius = `${18 * m}px`;
    }
    if (intro) {
      intro.style.opacity = String(Math.max(0, 1 - expandK * 2.1));
    }

    // Phase B (0.40 -> 1.0): Deterministic scroll-scrubbed playback through all 6 chapters
    const showChapters = expandK >= 0.94;
    const chapterProgress = remap(holdProgress, 0.40, 0.98);
    const targetSec = Math.min(totalDuration - 0.04, chapterProgress * totalDuration);

    if (videoReady && video) {
      // Keep video paused during desktop scroll-scrubbing so forward & reverse are exact
      if (!video.paused) video.pause();
      const nowTs = performance.now();
      if (Math.abs(video.currentTime - targetSec) > 0.035 && nowTs - lastSeekTs > 24) {
        lastSeekTs = nowTs;
        try {
          video.currentTime = targetSec;
        } catch {
          // Ignore seek errors before metadata is ready
        }
      }
    }

    applyChapterVisuals(targetSec, showChapters);
  };

  const setMobileMode = (enabled: boolean): void => {
    mobileMode = enabled;
    if (enabled) {
      if (videoReady && video) {
        video.loop = true;
        video.play().catch(() => {});
      }
    } else if (video) {
      video.pause();
    }
  };

  const updateClock = (): void => {
    if (!timeEl) return;
    const c = performance.now() / 1000;
    const mm = String(Math.floor(c / 60)).padStart(2, '0');
    const ss = String(Math.floor(c % 60)).padStart(2, '0');
    const ff = String(Math.floor((c % 1) * 30)).padStart(2, '0');
    timeEl.textContent = `${mm}:${ss}:${ff}`;
  };

  return { update, setMobileMode, updateClock };
}

/**
 * Animates standard inner elements inside a panel as holdProgress moves 0 -> 1
 * (and smoothly reverses as holdProgress moves 1 -> 0).
 */
export function updatePanelAnimations(panel: HTMLElement, holdProgress: number): void {
  const id = panel.dataset.panelId;

  // Generic staggered rise animations (works for Arm, Customers, About, Facility, Strengths, Contact)
  const animEls = panel.querySelectorAll<HTMLElement>('[data-anim]');
  animEls.forEach((el) => {
    const start = Number(el.dataset.animStart ?? '0');
    const end = Number(el.dataset.animEnd ?? '0.65');
    const shift = Number(el.dataset.animY ?? '36');
    const k = easeOutCubic(remap(holdProgress, start, end));
    el.style.transform = `translate3d(0, ${((1 - k) * shift).toFixed(2)}px, 0)`;
    el.style.opacity = (0.04 + k * 0.96).toFixed(3);
  });

  // Services stacked deck cards glide up sequentially one by one inside the panel
  if (id === 'services') {
    const cards = Array.from(panel.querySelectorAll<HTMLElement>('[data-service-card]'));
    const count = cards.length;
    cards.forEach((card, idx) => {
      // Reserve 0 -> 0.14 for heading, then distribute 0.12 -> 0.96 across all 6 cards
      const segStart = idx === 0 ? 0.08 : 0.12 + ((idx - 1) / Math.max(1, count - 1)) * 0.72;
      const segEnd = segStart + 0.18;
      const k = smoothstep(remap(holdProgress, segStart, segEnd));

      // Stacked offset so each incoming card layers cleanly over the previous one
      const stackY = idx * 18;
      const startY = idx === 0 ? 34 : 520;
      const y = idx === 0 ? (1 - k) * startY : startY * (1 - k) + stackY * k;
      const opacity = idx === 0 ? 0.15 + k * 0.85 : k < 0.02 ? 0 : Math.min(1, k * 2.2);

      card.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      card.style.opacity = opacity.toFixed(3);
      card.style.zIndex = String(idx + 1);
    });
  }

  // Work horizontal gallery slides cleanly left-to-right across holdProgress (0 -> 1)
  if (id === 'work') {
    const track = panel.querySelector<HTMLElement>('[data-work-track]');
    const viewport = panel.querySelector<HTMLElement>('[data-work-viewport]');
    if (track && viewport) {
      const maxX = Math.max(0, track.scrollWidth - viewport.clientWidth);
      const slideK = smoothstep(remap(holdProgress, 0.08, 0.96));
      track.style.transform = `translate3d(${(-slideK * maxX).toFixed(1)}px, 0, 0)`;
    }
  }
}

export function resetPanelAnimations(panel: HTMLElement): void {
  panel.querySelectorAll<HTMLElement>('[data-anim]').forEach((el) => {
    el.style.transform = '';
    el.style.opacity = '';
  });
  panel.querySelectorAll<HTMLElement>('[data-service-card]').forEach((card) => {
    card.style.transform = '';
    card.style.opacity = '';
    card.style.zIndex = '';
  });
  const track = panel.querySelector<HTMLElement>('[data-work-track]');
  if (track) track.style.transform = '';
  panel.querySelectorAll<HTMLElement>('[data-count]').forEach((numEl) => {
    numEl.textContent = numEl.dataset.count ?? '';
  });
}
