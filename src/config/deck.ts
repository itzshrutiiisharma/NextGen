export type PanelId =
  | 'hero'
  | 'arm'
  | 'customers'
  | 'about'
  | 'services'
  | 'work'
  | 'facility'
  | 'strengths'
  | 'contact';

export interface DeckPanelConfig {
  id: PanelId;
  index: string;
  railLabel: string;
  navLabel?: string;
  /** Scroll distance in vh for this panel to slide up over the previous panel */
  enterVh: number;
  /** Scroll distance in vh while this panel is held full-screen completing its internal animations */
  holdVh: number;
  /** Visual theme tone for the 90° vertical side heading text color */
  tone: 'dark' | 'blue' | 'light' | 'white' | 'amber';
}

/**
 * Single source of truth for the sheet-over-sheet scroll deck.
 * Customers marquee & key numbers sit immediately after the 2nd section (arm).
 */
export const DECK_PANELS: DeckPanelConfig[] = [
  {
    id: 'hero',
    index: '01',
    railLabel: 'Showreel',
    enterVh: 0,
    holdVh: 220,
    tone: 'dark',
  },
  {
    id: 'arm',
    index: '02',
    railLabel: 'Robotic Cell',
    enterVh: 78,
    holdVh: 72,
    tone: 'dark',
  },
  {
    id: 'customers',
    index: '03',
    railLabel: 'Customers',
    enterVh: 78,
    holdVh: 86,
    tone: 'amber',
  },
  {
    id: 'about',
    index: '04',
    railLabel: 'About Us',
    navLabel: 'About',
    enterVh: 78,
    holdVh: 82,
    tone: 'white',
  },
  {
    id: 'services',
    index: '05',
    railLabel: 'Capabilities',
    navLabel: 'Services',
    enterVh: 78,
    holdVh: 165,
    tone: 'light',
  },
  {
    id: 'work',
    index: '06',
    railLabel: 'Our Work',
    navLabel: 'Our work',
    enterVh: 78,
    holdVh: 185,
    tone: 'white',
  },
  {
    id: 'facility',
    index: '07',
    railLabel: 'Facility',
    navLabel: 'Facility',
    enterVh: 78,
    holdVh: 95,
    tone: 'dark',
  },
  {
    id: 'strengths',
    index: '08',
    railLabel: 'Quality',
    enterVh: 78,
    holdVh: 92,
    tone: 'light',
  },
  {
    id: 'contact',
    index: '09',
    railLabel: 'Request a Demo',
    navLabel: 'Contact',
    enterVh: 78,
    holdVh: 82,
    tone: 'blue',
  },
];

export function getPanelConfig(id: PanelId): DeckPanelConfig {
  const found = DECK_PANELS.find((p) => p.id === id);
  if (!found) {
    throw new Error(`Unknown deck panel id: ${id}`);
  }
  return found;
}
