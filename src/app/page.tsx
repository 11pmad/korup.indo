import React from 'react';
import type { Metadata } from 'next';
import { V1AppShell } from '@/components/V1AppShell';
import { loadInitialPortalSnapshot } from '@/server/v1-compat';
import {
  buildCaseListJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
  HOMEPAGE_FAQ_ITEMS,
} from '@/lib/seo';

export const revalidate = 600;

export const metadata: Metadata = buildPageMetadata({
  title: 'Korupsi Indonesia & Daftar Kasus Korupsi Terbesar — Liga Korupsi Indonesia (LKI)',
  useAbsoluteTitle: true,
  description:
    'Database terbuka kasus korupsi Indonesia dari putusan pengadilan inkrah: klasemen kerugian negara, peta 38 provinsi, dan arsip resmi KPK & Kejagung.',
  path: '/',
  keywords: [
    'korupsi indonesia',
    'kasus korupsi indonesia',
    'daftar kasus korupsi indonesia',
    'kasus korupsi terbaru indonesia',
    'liga korupsi indonesia',
  ],
});

export default async function HomePage() {
  const initialData = await loadInitialPortalSnapshot();
  const topCasesList = initialData.cases
    .filter((c) => Boolean(c.slug))
    .slice(0, 10)
    .map((c, idx) => ({
      position: idx + 1,
      name: c.title || c.official?.nama || 'Perkara Korupsi Indonesia',
      slug: c.slug!,
    }));

  const faqJsonLd = buildFaqJsonLd(HOMEPAGE_FAQ_ITEMS);
  const itemListJsonLd = buildCaseListJsonLd(
    'Daftar Kasus Korupsi Terbesar di Indonesia',
    'Peringkat perkara korupsi Indonesia berdasarkan nilai kerugian keuangan negara terverifikasi.',
    topCasesList
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      {topCasesList.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
        />
      )}
      <V1AppShell initialTab="beranda" initialData={initialData} />
    </>
  );
}
