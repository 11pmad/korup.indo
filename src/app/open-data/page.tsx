import React from 'react';
import type { Metadata } from 'next';
import { V1AppShell } from '@/components/V1AppShell';
import { loadInitialPortalSnapshot } from '@/server/v1-compat';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

export const revalidate = 600;

export const metadata: Metadata = buildPageMetadata({
  title: 'Open Data Kasus Korupsi Indonesia (JSON & CSV — CC BY 4.0)',
  description:
    'Unduh dataset terbuka kasus korupsi Indonesia dalam format JSON dan CSV berlisensi CC BY 4.0 untuk riset, jurnalisme data, dan pemantauan transparansi publik.',
  path: '/open-data',
  keywords: [
    'open data korupsi indonesia',
    'dataset kasus korupsi indonesia',
    'download data korupsi csv json',
  ],
});

export default async function OpenDataPage() {
  const initialData = await loadInitialPortalSnapshot();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Beranda', path: '/' },
    { name: 'Open Data Korupsi Indonesia', path: '/open-data' },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <V1AppShell initialTab="beranda" initialOpenData={true} initialData={initialData} />
    </>
  );
}
