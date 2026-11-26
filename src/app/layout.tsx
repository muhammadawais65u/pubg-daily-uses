import type { Metadata, Viewport } from 'next';
import './globals.css';
import { TrackerProvider } from '@/lib/store';
import PwaRegister from '@/components/PwaRegister';

export const metadata: Metadata = {
  title: 'PUBG ID Tracker',
  description: 'Apni saari PUBG IDs ke missions, popularity aur stats track karo — offline bhi chalta hai.',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'ID Tracker' },
  icons: { icon: '/icon.svg', apple: '/icon-192.png' },
};

export const viewport: Viewport = {
  themeColor: '#0b0d12',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Barlow:wght@400;500;600&family=Teko:wght@500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <div className="bgfx" aria-hidden>
          <i />
          <i />
        </div>
        <TrackerProvider>{children}</TrackerProvider>
        <PwaRegister />
      </body>
    </html>
  );
}
