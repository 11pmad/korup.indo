import React from 'react';
import type { Metadata } from 'next';
import { V1AppShell } from '@/components/V1AppShell';
import { loadInitialPortalSnapshot } from '@/server/v1-compat';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

export const revalidate = 600;

export const metadata: Metadata = buildPageMetadata({
  title: 'Lapor Kasus Korupsi Baru & Koreksi Data Publik',
  description:
    'Usulkan kasus korupsi Indonesia terbaru yang belum tercatat atau ajukan koreksi berkas putusan pengadilan beserta sumber resmi melalui kanal partisipasi warga LKI.',
  path: '/lapor',
  keywords: [
    'lapor kasus korupsi indonesia',
    'koreksi data korupsi',
    'usulan kasus korupsi baru',
  ],
});

export default async function LaporPage() {
  const initialData = await loadInitialPortalSnapshot();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Beranda', path: '/' },
    { name: 'Lapor Kasus & Koreksi Data', path: '/lapor' },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <V1AppShell initialTab="beranda" initialOpenReport={true} initialData={initialData} />
    </>
  );
}
