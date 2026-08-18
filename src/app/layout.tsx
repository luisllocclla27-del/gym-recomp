import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Navbar } from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'Gym Recomp Coach',
  description: 'Tu coach personal de sobrecarga progresiva y recomposición corporal.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Gym Coach',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#09090b',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="dark">
      <body className="bg-zinc-950 text-zinc-100 min-h-screen antialiased flex flex-col selection:bg-emerald-500 selection:text-black">
        <main className="flex-1 w-full max-w-lg mx-auto px-4 pt-safe pb-24">
          {children}
        </main>
        <Navbar />
      </body>
    </html>
  );
}
