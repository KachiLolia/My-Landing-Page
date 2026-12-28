import type { Metadata, Viewport } from 'next';
import { DM_Mono, Silkscreen } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

const px = Silkscreen({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-px' });
const mono = DM_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono' });

// The full web address, needed for the share picture. Vercel fills it in by itself; elsewhere set SITE_URL.
const siteUrl = process.env.SITE_URL;

export const metadata: Metadata = {
  ...(siteUrl && { metadataBase: new URL(siteUrl) }),
  openGraph: { type: 'website', siteName: 'lolia.os' },
  twitter: { card: 'summary_large_image' },
  title: 'Lolia | Developer portfolio',
  description: 'Pharmacist by day. When not fighting crime, Lolia builds management software for businesses. Open the projects, see how they are built, and play a game.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

// Runs before first paint, so the page never flashes the wrong theme.
const applyTheme = `var t;try{t=localStorage.getItem('theme')}catch(e){}if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${px.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: applyTheme }} />
        <script defer src="/_vercel/insights/script.js" />
      </head>
      <body>{children}</body>
    </html>
  );
}
