import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { queryCaseDetailBySlugOrId } from '@/server/queries';
import { loadInitialPortalSnapshot } from '@/server/v1-compat';
import { formatRupiah, LEGAL_STATUS_META, LegalStatusValue } from '@/lib/formatters';
import { buildBreadcrumbJsonLd, buildPageMetadata, SITE_NAME, SITE_URL } from '@/lib/seo';
import { V1AppShell } from '@/components/V1AppShell';

export const revalidate = 600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const detail = await queryCaseDetailBySlugOrId(slug);
  if (!detail) return { title: 'Perkara Tidak Ditemukan' };

  const statusLabel =
    LEGAL_STATUS_META[detail.current_legal_status as LegalStatusValue]?.shortLabel ??
    detail.current_legal_status;
  const amount =
    detail.display_loss_amount > 0
      ? formatRupiah(detail.display_loss_amount, { compact: true })
      : detail.display_bribe_amount > 0
        ? formatRupiah(detail.display_bribe_amount, { compact: true })
        : '';
  const province = detail.province_name || 'Indonesia';
  const summaryPrefix = amount
    ? `Kerugian negara ${amount} di ${province} (${statusLabel}). `
    : `Perkara korupsi di ${province} (${statusLabel}). `;
  const description = `${summaryPrefix}${detail.summary}`.slice(0, 165);

  const publishedTime = detail.case_date ? new Date(detail.case_date).toISOString() : undefined;
  const modifiedTime = detail.updated_at ? new Date(detail.updated_at).toISOString() : undefined;

  return buildPageMetadata({
    title: `Kasus Korupsi ${detail.case_title} (${statusLabel})`,
    description,
    path: `/kasus/${detail.slug}`,
    ogType: 'article',
    ogImage: `/kasus/${detail.slug}/opengraph-image`,
    publishedTime,
    modifiedTime,
    keywords: [
      detail.case_title,
      `kasus korupsi ${province.toLowerCase()}`,
      `kasus korupsi ${detail.case_title.toLowerCase()}`,
      detail.sector_label || 'kasus korupsi indonesia',
      statusLabel,
    ],
  });
}

export default async function CaseSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [detail, initialData] = await Promise.all([
    queryCaseDetailBySlugOrId(slug),
    loadInitialPortalSnapshot(),
  ]);
  if (!detail) notFound();

  const statusLabel =
    LEGAL_STATUS_META[detail.current_legal_status as LegalStatusValue]?.label ??
    detail.current_legal_status;

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Beranda', path: '/' },
    { name: 'Cari Kasus Korupsi', path: '/cari' },
    { name: detail.case_title, path: `/kasus/${detail.slug}` },
  ]);

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: `${detail.case_title} (${statusLabel})`,
    description: detail.summary,
    inLanguage: 'id-ID',
    mainEntityOfPage: `${SITE_URL}/kasus/${detail.slug}`,
    image: `${SITE_URL}/kasus/${detail.slug}/opengraph-image`,
    ...(detail.case_date ? { datePublished: detail.case_date } : {}),
    ...(detail.updated_at ? { dateModified: new Date(detail.updated_at).toISOString() } : {}),
    author: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/favicon.png`,
      },
    },
    about: [
      { '@type': 'Thing', name: 'Kasus Korupsi Indonesia' },
      ...(detail.province_name ? [{ '@type': 'Place', name: detail.province_name }] : []),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <V1AppShell initialTab="cari" initialCaseId={detail.id} initialData={initialData} />
    </>
  );
}
