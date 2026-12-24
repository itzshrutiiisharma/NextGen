export interface NavLink {
  label: string;
  href: string;
  panelId?: string;
}

export const SITE_META = {
  brand: 'Newtech Engineering & Automation',
  shortBrand: 'Newtech',
  tagline: 'We turn “No” into “Yes”',
  location: 'Gurugram, Haryana',
  title: 'Newtech Engineering & Automation | Jigs, fixtures, SPM, Gurugram',
  description:
    'Specialised manufacturing and engineering service provider in Gurugram designing and building jigs, fixtures, gauges, dies, robotic cells, and special purpose machines.',
  gstin: '06AAQFN9593B1ZT',
};

export const HOME_NAV_LINKS: NavLink[] = [
  { label: 'About', href: '/#about', panelId: 'about' },
  { label: 'Services', href: '/services', panelId: 'services' },
  { label: 'Our work', href: '/work', panelId: 'work' },
  { label: 'Facility', href: '/facility', panelId: 'facility' },
];

export const PAGE_NAV_LINKS: NavLink[] = [
  { label: 'Home', href: '/' },
  { label: 'Services', href: '/services' },
  { label: 'Our work', href: '/work' },
  { label: 'Facility', href: '/facility' },
];

export const CONTACT_INFO = {
  people: 'Prakash Bisht and Sunil Kumar',
  phones: [
    { display: '+91 97113 84561', href: 'tel:+919711384561' },
    { display: '+91 99115 10541', href: 'tel:+919911510541' },
  ],
  emails: ['engg.newtech@gmail.com', 'designnewtech42@gmail.com'],
  worksAddress: 'Khasra No. 973, Ghari More, Basai Industrial Area, Gurgaon, Haryana 122001',
  registeredOffice: 'Plot No. 593/22, Street No. 13A, Gandhi Nagar, Gurgaon 22001',
};
