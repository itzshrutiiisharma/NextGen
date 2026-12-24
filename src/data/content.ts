export interface HeroChapter {
  id: string;
  start: number;
  end: number;
  shortName: string;
  heading: string;
  description: string;
  image: string;
}

export interface StatItem {
  value: number;
  label: string;
  detail: string;
}

export interface ServiceItem {
  title: string;
  description: string;
  tag: string;
  bg: string;
  fg: string;
  accent: string;
  border: string;
}

export interface WorkItem {
  title: string;
  category: string;
  image: string;
}

export interface MachineItem {
  name: string;
  qty: string;
  group: string;
}

export const HERO_CHAPTERS: HeroChapter[] = [
  {
    id: 'robotics',
    start: 0,
    end: 1.6,
    shortName: 'Robotics',
    heading: 'Robotic automation',
    description: 'Robotic cells and pedestals for consistent production.',
    image: '/images/robotics.jpg',
  },
  {
    id: 'machining',
    start: 1.6,
    end: 3.2,
    shortName: 'Machining',
    heading: 'In-house machining',
    description: 'VMC and milling capability for accurate components.',
    image: '/images/cnc.jpg',
  },
  {
    id: 'tooling',
    start: 3.2,
    end: 4.7,
    shortName: 'Tooling',
    heading: 'Jigs, fixtures and dies',
    description: 'Designed and built to your component.',
    image: '/images/tooling.jpg',
  },
  {
    id: 'spm',
    start: 4.7,
    end: 6.6,
    shortName: 'SPM',
    heading: 'Special purpose machines',
    description: 'Machines built around your process.',
    image: '/images/automation.jpg',
  },
  {
    id: 'conveyors',
    start: 6.6,
    end: 8.15,
    shortName: 'Conveyors',
    heading: 'Conveyor systems',
    description: 'Roller conveyors that keep parts moving.',
    image: '/images/conveyors.jpg',
  },
  {
    id: 'fabrication',
    start: 8.15,
    end: 10.03,
    shortName: 'Fabrication',
    heading: 'MS and SS fabrication',
    description: 'Durable, accurate structural fabrication.',
    image: '/images/fabrication.jpg',
  },
];

export const STATS: StatItem[] = [
  {
    value: 20,
    label: 'people: 5 staff and 15 associates',
    detail: 'Engineers, machinists, welders, and assembly specialists',
  },
  {
    value: 10,
    label: 'production machines in house',
    detail: 'VMC, milling, grinding, lathe, tapping & welding capability',
  },
  {
    value: 11,
    label: 'valued customers',
    detail: 'Serving automotive, EV, robotics, filtration & industrial OEMs',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    title: 'Jigs and fixtures',
    description: 'Welding and assembly fixtures designed around your component.',
    tag: 'Tooling',
    bg: '#081534',
    fg: '#ffffff',
    accent: '#ffb81c',
    border: 'rgba(255,255,255,0.14)',
  },
  {
    title: 'Receiving gauges',
    description: 'Checking gauges that help you accept only correct parts.',
    tag: 'Inspection',
    bg: '#1f4fd8',
    fg: '#ffffff',
    accent: '#ffb81c',
    border: 'rgba(255,255,255,0.16)',
  },
  {
    title: 'Dies',
    description: 'Design and manufacture of dies to your drawing.',
    tag: 'Toolroom',
    bg: '#ffffff',
    fg: '#0a1733',
    accent: '#1f4fd8',
    border: 'rgba(8,21,52,0.14)',
  },
  {
    title: 'Special purpose machines',
    description: 'SPMs built for one job and built to repeat it.',
    tag: 'Automation',
    bg: '#0f234f',
    fg: '#ffffff',
    accent: '#8fb0ff',
    border: 'rgba(255,255,255,0.14)',
  },
  {
    title: 'Robotic automation',
    description: 'Robotic cells and robotic pedestals.',
    tag: 'Robotics',
    bg: '#ffb81c',
    fg: '#081534',
    accent: '#081534',
    border: 'rgba(8,21,52,0.14)',
  },
  {
    title: 'MS and SS fabrication',
    description: 'Complete structural fabrication, durable and accurate.',
    tag: 'Fabrication',
    bg: '#163ba5',
    fg: '#ffffff',
    accent: '#ffb81c',
    border: 'rgba(255,255,255,0.16)',
  },
];

export const WORK_GALLERY: WorkItem[] = [
  {
    title: 'Welding fixture for tubular frame',
    category: 'Tooling',
    image: '/images/work-fixture.jpg',
  },
  {
    title: 'Checking gauge',
    category: 'Inspection',
    image: '/images/work-gauge.jpg',
  },
  {
    title: 'Precision fixture assembly',
    category: 'Tooling',
    image: '/images/tooling.jpg',
  },
  {
    title: 'Rotary indexing SPM',
    category: 'Automation',
    image: '/images/work-rotary-spm.jpg',
  },
  {
    title: 'Welding fixture',
    category: 'Fabrication',
    image: '/images/fabrication.jpg',
  },
  {
    title: 'Special purpose machine',
    category: 'SPM',
    image: '/images/automation.jpg',
  },
  {
    title: 'Enclosed SPM station',
    category: 'Machining',
    image: '/images/cnc.jpg',
  },
  {
    title: 'Robotic cell design',
    category: 'Robotics',
    image: '/images/robotics.jpg',
  },
  {
    title: 'Roller conveyor design',
    category: 'Handling',
    image: '/images/conveyors.jpg',
  },
];

export const MACHINES: MachineItem[] = [
  { name: 'VMC (STM VL1000)', qty: '1', group: 'CNC Milling' },
  { name: 'M-1TR milling machine', qty: '3', group: 'Conventional' },
  { name: 'Surface grinder', qty: '2', group: 'Finishing' },
  { name: 'Lathe machine', qty: '1', group: 'Turning' },
  { name: 'Welding set, 500 A', qty: '1', group: 'Fabrication' },
  { name: 'Welding set, 250 A', qty: '1', group: 'Fabrication' },
  { name: 'Tapping machine', qty: '1', group: 'Threading' },
  { name: 'DG set, 25 kVA', qty: '1', group: 'Power Backup' },
];

export const STRENGTHS: string[] = [
  'Customer satisfaction',
  'Economy of products',
  'Absolute reliability',
  'Qualified and motivated people',
  'No tolerance for errors',
  'Continuous process optimisation',
  'Continuous improvement',
];

export interface CustomerFeedback {
  rating: number;
  score: string;
  quote: string;
  author: string;
  sector: string;
}

export const CUSTOMER_FEEDBACK: CustomerFeedback[] = [
  {
    rating: 5,
    score: '5.0',
    quote:
      'Welding fixtures arrived dimensionally accurate on the first trial. Our line setup time dropped significantly.',
    author: 'Tooling Manager',
    sector: 'Automotive Tier-1 · Sample',
  },
  {
    rating: 5,
    score: '4.9',
    quote:
      'Clear communication from CAD review through runoff. Receiving gauges matched every drawing tolerance we specified.',
    author: 'Quality Lead',
    sector: 'EV Components · Sample',
  },
  {
    rating: 5,
    score: '4.8',
    quote:
      'Dependable SPM build and quick on-site support whenever our production floor needed adjustments.',
    author: 'Plant Engineer',
    sector: 'Industrial OEM · Sample',
  },
];

export const CUSTOMERS: string[] = [
  'Hero',
  'Uno Minda ADAS',
  'Minda Nabtesco',
  'Minda Buhler',
  'Senior India',
  'Horst Engg.',
  'A2Z Filtration',
  'FMI Automotive',
  'Techvers Robotics',
  'Technavia India',
  'Vision Rx Lab',
];
