import type { SpriteName } from '@/lib/sprites';

/** Every project folder on the projects desktop. One entry here is one folder. */
export interface Project {
  /** Folder name. "haven-store" opens as haven-store.exe */
  slug: string;
  title: string;
  status: 'live demo' | 'live site' | 'team only';
  /** Pixel sticker on the folder. */
  icon: SpriteName;
  /** Live link. Opens in a new tab. Leave out if the public should not open it. */
  url?: string;
  /** File name inside public/assets/projects/ (960 wide). */
  screenshot: string;
  about: string;
  /** How it works, three to five short points. */
  breakdown: string[];
  tools: string[];
  /** How to get in, or why there is no link. */
  note?: string;
  /** Made without a client. Shows "sample build". */
  isSample?: boolean;
}

export const projects: Project[] = [
  {
    slug: 'school-portal',
    title: 'Royal Academy school management system',
    status: 'live demo',
    icon: 'cap',
    url: 'https://school-management-system-lac-nine.vercel.app/login',
    screenshot: 'school-portal.webp',
    about:
      'One place to run a whole school, in place of spreadsheets, paper registers and five different apps. Built around how Nigerian schools work, from Primary 1 to SS3.',
    breakdown: [
      'Five workspaces: super admin, school admin, teacher, parent and student',
      'Attendance, continuous assessment, exams and report cards',
      'Timetables, fees, library, transport and announcements',
      'The school can edit its public website from inside the portal',
    ],
    tools: ['Next.js', 'TypeScript', 'Tailwind CSS', 'PostgreSQL', 'Neon', 'Paystack'],
    note: 'No password needed. Tap any name on the sign-in page to look around as an admin, teacher, parent or student. Everyone in it is made up.',
    isSample: true,
  },
  {
    slug: 'haven-store',
    title: 'Haven Store',
    status: 'live demo',
    icon: 'bag',
    url: 'https://e-commerce-store-flame-kappa.vercel.app',
    screenshot: 'haven-store.webp',
    about:
      'A wholesale store for a home appliance importer in Port Harcourt. Buyers order in bulk, pay by transfer and follow the order, without making an account.',
    breakdown: [
      'The unit price drops as the quantity goes up',
      'One cart splits itself into in-stock and pre-order items',
      'Each order gets its own bank account number, held for 30 minutes',
      'A private link shows where the order is and keeps the receipt',
    ],
    tools: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Neon', 'Paystack'],
    isSample: true,
  },
  {
    slug: 'haven-admin',
    title: 'Haven Management',
    status: 'live demo',
    icon: 'computer',
    url: 'https://e-commerce-xi-liard.vercel.app',
    screenshot: 'haven-admin.webp',
    about:
      'The owner side of Haven Store. It opens on one question: what needs doing now? The aim is that nothing depends on remembering a WhatsApp message.',
    breakdown: [
      'Orders, payments, sales, refunds and delivery zones in one dashboard',
      'Pre-orders are grouped into rounds, with the supplier cost and profit for each',
      'Payments that do not match an order go to an issues list',
      'Shares one database with the store',
    ],
    tools: ['Next.js', 'TypeScript', 'Tailwind CSS', 'shadcn/ui', 'Neon', 'Recharts'],
    isSample: true,
  },
  {
    slug: 'the-conductor',
    title: 'The Conductor',
    status: 'live site',
    icon: 'bus',
    url: 'https://the-conductor-five.vercel.app',
    screenshot: 'the-conductor.webp',
    about:
      'A 3D bus ride through Port Harcourt, with a conductor who wants his money. Episode one of Websites Nobody Asked For, my series of websites that nobody asked for.',
    breakdown: [
      'Pick a stop, from Eliozu to Choba, then scroll to ride',
      'Pay the fare in notes and see how the conductor takes it',
      'The driver and passengers talk around you',
      'Shout "Dropping!" when you reach your stop',
    ],
    tools: ['React', 'TypeScript', 'Three.js', 'GSAP', 'Vite'],
    note: 'Best with the sound on.',
  },
  {
    slug: 'bondly',
    title: 'Bondly',
    status: 'live site',
    icon: 'flask',
    url: 'https://bondly-dusky.vercel.app',
    screenshot: 'bondly.webp',
    about:
      'A chemistry site where you can pick up a molecule and turn it around. It shows how the shape of a molecule decides what it does.',
    breakdown: [
      'Molecules in 3D, from aspirin onwards',
      'Click a functional group to light it up on the model',
      'Compare similar compounds side by side',
      'A full periodic table to explore',
    ],
    tools: ['HTML', 'CSS', 'JavaScript', '3Dmol.js', 'PubChem data'],
  },
  {
    slug: 'school-website',
    title: 'Royal Academy website',
    status: 'live demo',
    icon: 'window',
    url: 'https://school-website-steel-xi.vercel.app',
    screenshot: 'school-website.webp',
    about:
      'The public face of the school system. It is written for parents who are choosing a school, and it leads them from the first page to admissions.',
    breakdown: [
      'Pages for academics, admissions, news and contact',
      'Planned to take its content from the school portal, so staff can update it without a developer',
      'Links students, parents and staff to the portal',
    ],
    tools: ['Next.js', 'TypeScript', 'Tailwind CSS'],
    isSample: true,
  },
  {
    slug: 'santas-wishlist',
    title: "Santa's Wish List",
    status: 'live site',
    icon: 'star',
    url: 'https://santas-wishlist-rho.vercel.app',
    screenshot: 'santas-wishlist.webp',
    about: 'Are you naughty or nice? Answer five questions, face your score, then write to Santa anyway.',
    breakdown: [
      'Five questions, picked at random',
      'A naughty or nice meter gives the verdict',
      'Your wish list becomes a picture you can download and share',
    ],
    tools: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
  },
  {
    slug: 'secret-santa',
    title: 'Project Writer Secret Santa',
    status: 'team only',
    icon: 'gift',
    screenshot: 'secret-santa.webp',
    about:
      "A Secret Santa for a team of 11. It grew out of Santa's Wish List, with a real draw and a way to pass wish lists along without giving anyone away.",
    breakdown: [
      'Pick your name, set a PIN and make a card',
      'Choose a floating card and it turns over to show your person',
      'Your wish list goes to your Santa, and you never learn who that is',
    ],
    tools: ['Next.js', 'TypeScript', 'Framer Motion', 'Three.js', 'PostgreSQL'],
    note: 'Made for one team, so there is no public link.',
  },
  {
    slug: 'pharmacy-pos',
    title: 'Pharmly',
    status: 'live demo',
    icon: 'pill',
    url: 'https://pharmacy-inventory-e2dw.vercel.app',
    screenshot: 'pharmacy-pos.webp',
    about: 'A counter and records system for a single pharmacy, where every sale can be traced to the person who made it.',
    breakdown: [
      'One admin account and as many staff accounts as needed',
      'A sale waits as pending until the payment is confirmed',
      'Sales and profit reports by date and by staff member',
      'Only the admin can change prices or refund a sale',
    ],
    tools: ['Next.js', 'TypeScript', 'Tailwind CSS', 'shadcn/ui', 'Neon'],
    note: 'The sign-in page tells you what to type for the demo.',
    isSample: true,
  },
  {
    slug: 'pharmacy-store',
    title: 'Pharmacy online store',
    status: 'live demo',
    icon: 'heart',
    url: 'https://pharmacy-otc-storefront-a71t.vercel.app',
    screenshot: 'pharmacy-store.webp',
    about: 'An online store for the medicines you can buy without a prescription. It works alongside Pharmly.',
    breakdown: [
      'No account needed to order',
      'Pay by bank transfer, then choose pickup or delivery',
      'Items are held for you while you pay, so nobody buys the last one twice',
    ],
    tools: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Neon', 'Paystack'],
    isSample: true,
  },
];
