import React from 'react';
import type { Metadata } from 'next';
import { V1AppShell } from '@/components/V1AppShell';
import { loadInitialPortalSnapshot } from '@/server/v1-compat';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

export const revalidate = 600;

export const metadata: Metadata = buildPageMetadata({
  title: 'Peta Korupsi Indonesia — Sebaran Kasus Korupsi 38 Provinsi',
  description:
    'Peta spasial sebaran kasus korupsi di 38 provinsi Indonesia lengkap dengan jumlah perkara, total kerugian negara, dan arsip berkas per wilayah.',
  path: '/peta',
  keywords: [
    'peta korupsi indonesia',
    'sebaran kasus korupsi 38 provinsi',
    'kasus korupsi per provinsi indonesia',
  ],
});

export default async function PetaPage() {
  const initialData = await loadInitialPortalSnapshot();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Beranda', path: '/' },
    { name: 'Peta Korupsi 38 Provinsi', path: '/peta' },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <V1AppShell initialTab="peta" initialData={initialData} />
    </>
  );
}
