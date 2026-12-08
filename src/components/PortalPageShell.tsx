import React from 'react';
import { Navbar } from '@/legacy-ui/components/Navbar';
import { DisclaimerBanner } from '@/legacy-ui/components/DisclaimerBanner';
import { Footer } from '@/legacy-ui/components/Footer';

interface PortalPageShellProps {
  activeTab: 'beranda' | 'peta' | 'klasemen' | 'statistik' | 'cari' | 'admin';
  children: React.ReactNode;
}

export function PortalPageShell({ activeTab, children }: PortalPageShellProps) {
  return (
    <div className="min-h-screen flex flex-col selection:bg-[#FDE047] selection:text-[#713F12]">
      <Navbar activeTab={activeTab} />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 space-y-8">
        <DisclaimerBanner />
        {children}
      </main>
      <Footer />
    </div>
  );
}
