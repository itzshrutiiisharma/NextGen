export interface TimelineSlice {
  id: string;
  index: number;
  /** Scroll px where panel starts gliding up over the previous panel */
  enterStart: number;
  /** Scroll px where panel finishes locking at y = 0% */
  enterEnd: number;
  /** Scroll px where panel finishes all internal animations (next panel may start now) */
  holdEnd: number;
}

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function smoothstep(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

export function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

export function remap(value: number, inMin: number, inMax: number): number {
  return clamp01((value - inMin) / Math.max(0.0001, inMax - inMin));
}

export interface PanelBudgetInput {
  id: string;
  enterVh: number;
  holdVh: number;
}

/**
 * Converts panel vh budgets into contiguous pixel ranges.
 * Guarantees panel (i + 1) enterStart === panel (i) holdEnd.
 */
export function buildTimeline(
  panels: PanelBudgetInput[],
  vh: number,
): { slices: TimelineSlice[]; totalScrollHeight: number } {
  const slices: TimelineSlice[] = [];
  let cursor = 0;

  panels.forEach((panel, index) => {
    const enterPx = (panel.enterVh / 100) * vh;
    const holdPx = (panel.holdVh / 100) * vh;
    const enterStart = cursor;
    const enterEnd = enterStart + enterPx;
    const holdEnd = enterEnd + holdPx;

    slices.push({
      id: panel.id,
      index,
      enterStart,
      enterEnd,
      holdEnd,
    });

    cursor = holdEnd;
  });

  // Total track height = total scroll travel + one final 100vh viewport
  return {
    slices,
    totalScrollHeight: cursor + vh,
  };
}
