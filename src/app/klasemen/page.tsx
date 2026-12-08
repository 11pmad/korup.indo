import React from 'react';
import type { Metadata } from 'next';
import { V1AppShell } from '@/components/V1AppShell';
import { loadInitialPortalSnapshot } from '@/server/v1-compat';
import {
  buildBreadcrumbJsonLd,
  buildCaseListJsonLd,
  buildPageMetadata,
} from '@/lib/seo';

export const revalidate = 600;

export const metadata: Metadata = buildPageMetadata({
  title: 'Klasemen Korupsi Indonesia — Daftar Kasus & Kerugian Negara Terbesar',
  description:
    'Klasemen Liga Korupsi Indonesia: peringkat kasus korupsi terbesar, daftar pejabat terpidana/terdakwa, partai, dan kerugian negara dari putusan resmi.',
  path: '/klasemen',
  keywords: [
    'klasemen korupsi indonesia',
    'kasus korupsi terbesar di indonesia',
    'daftar koruptor indonesia',
    'peringkat korupsi indonesia',
  ],
});

export default async function KlasemenPage() {
  const initialData = await loadInitialPortalSnapshot();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Beranda', path: '/' },
    { name: 'Klasemen Liga Korupsi Indonesia', path: '/klasemen' },
  ]);
  const topCasesList = initialData.cases
    .filter((c) => Boolean(c.slug))
    .slice(0, 15)
    .map((c, idx) => ({
      position: idx + 1,
      name: c.title || c.official?.nama || 'Perkara Korupsi',
      slug: c.slug!,
    }));
  const itemListJsonLd = buildCaseListJsonLd(
    'Klasemen Kasus Korupsi Indonesia Terbesar',
    'Daftar peringkat perkara korupsi di Indonesia menurut akumulasi kerugian negara.',
    topCasesList
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {topCasesList.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
        />
      )}
      <V1AppShell initialTab="klasemen" initialData={initialData} />
    </>
  );
}
