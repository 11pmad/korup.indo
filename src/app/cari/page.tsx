import React from 'react';
import type { Metadata } from 'next';
import { V1AppShell } from '@/components/V1AppShell';
import { loadInitialPortalSnapshot } from '@/server/v1-compat';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

export const revalidate = 600;

export const metadata: Metadata = buildPageMetadata({
  title: 'Cari Kasus Korupsi Indonesia — Arsip Berkas & Putusan Pengadilan',
  description:
    'Cari arsip kasus korupsi Indonesia berdasarkan nama pejabat, provinsi, tahun, sektor, status inkrah/terdakwa/tersangka, dan nomor putusan.',
  path: '/cari',
  keywords: [
    'cari kasus korupsi indonesia',
    'arsip perkara korupsi indonesia',
    'putusan pengadilan korupsi inkrah',
  ],
});

export default async function CariPage() {
  const initialData = await loadInitialPortalSnapshot();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Beranda', path: '/' },
    { name: 'Cari Kasus Korupsi', path: '/cari' },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <V1AppShell initialTab="cari" initialData={initialData} />
    </>
  );
}
