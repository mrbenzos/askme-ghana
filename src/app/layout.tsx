import type { Metadata } from 'next';
import './globals.css';
import SidebarShell from './components/SidebarShell';

export const metadata: Metadata = {
  title: 'ASKME - Peer-to-Peer Tutoring & AI Classroom',
  description: 'Join the premier peer-to-peer tutoring network and OpenMAIC AI Classroom for UMaT engineering and science students.',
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
      </body>
    </html>
  );
}
