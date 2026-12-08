import React from 'react';
import type { Metadata } from 'next';
import { V1AppShell } from '@/components/V1AppShell';
import { loadInitialPortalSnapshot } from '@/server/v1-compat';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

export const revalidate = 600;

export const metadata: Metadata = buildPageMetadata({
  title: 'Statistik Korupsi Indonesia — Total Kerugian Negara & Tren Perkara',
  description:
    'Statistik & grafik tren kasus korupsi Indonesia: total kerugian negara, sebaran sektor & partai politik, serta korporasi rekanan terkait.',
  path: '/statistik',
  keywords: [
    'statistik korupsi indonesia',
    'data kerugian negara korupsi indonesia',
    'grafik tren korupsi indonesia',
  ],
});

export default async function StatistikPage() {
  const initialData = await loadInitialPortalSnapshot();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Beranda', path: '/' },
    { name: 'Statistik Korupsi Indonesia', path: '/statistik' },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <V1AppShell initialTab="statistik" initialData={initialData} />
    </>
  );
}
