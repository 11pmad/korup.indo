import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { queryPersonDetailBySlugOrId } from '@/server/queries';
import { loadInitialPortalSnapshot } from '@/server/v1-compat';
import { buildBreadcrumbJsonLd, buildPageMetadata, SITE_URL } from '@/lib/seo';
import { V1AppShell } from '@/components/V1AppShell';

export const revalidate = 600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const person = await queryPersonDetailBySlugOrId(slug);
  if (!person) return { title: 'Tokoh Tidak Ditemukan' };

  const caseCount = person.cases.length;
  const description = `Profil ${person.full_name}${person.occupation ? ` (${person.occupation})` : ''} — riwayat ${caseCount} berkas perkara korupsi Indonesia, status hukum, dan rujukan putusan pengadilan resmi di LKI.`;

  return buildPageMetadata({
    title: `Profil ${person.full_name} — Riwayat Perkara Korupsi Indonesia`,
    description: description.slice(0, 165),
    path: `/tokoh/${person.slug}`,
    keywords: [
      person.full_name,
      `kasus korupsi ${person.full_name.toLowerCase()}`,
      person.occupation || 'pejabat korupsi indonesia',
    ],
  });
}

export default async function TokohSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [person, initialData] = await Promise.all([
    queryPersonDetailBySlugOrId(slug),
    loadInitialPortalSnapshot(),
  ]);
  if (!person) notFound();

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Beranda', path: '/' },
    { name: 'Klasemen Liga Korupsi', path: '/klasemen' },
    { name: person.full_name, path: `/tokoh/${person.slug}` },
  ]);

  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: person.full_name,
    url: `${SITE_URL}/tokoh/${person.slug}`,
    ...(person.occupation ? { jobTitle: person.occupation } : {}),
    ...(person.photo_url ? { image: person.photo_url } : {}),
    nationality: {
      '@type': 'Country',
      name: 'Indonesia',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      <V1AppShell
        initialTab="klasemen"
        initialCaseId={person.cases[0]?.id ?? null}
        initialData={initialData}
      />
    </>
  );
}
