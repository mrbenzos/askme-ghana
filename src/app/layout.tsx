import type { Metadata, Viewport } from 'next';
import './globals.css';
import SidebarShell from './components/SidebarShell';
import PwaInstallPrompt from './components/PwaInstallPrompt';

export const viewport: Viewport = {
  themeColor: '#0022CC',
};

export const metadata: Metadata = {
  title: 'ASKME Ghana - Peer-to-Peer Learning & AI Classroom',
  description: 'Join the premier peer-to-peer tutoring network and AI Classroom for UMaT engineering and science students.',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'ASKME Ghana',
  },
  icons: {
    icon: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/icons/apple-touch-icon.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-slate-900">
        <SidebarShell>{children}</SidebarShell>
        <PwaInstallPrompt />
      </body>
    </html>
  );
}
