import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  Building2,
  Calendar,
  ExternalLink,
  FileText,
  Gavel,
  MapPin,
  Scale,
  ShieldAlert,
  User,
} from 'lucide-react';
import { queryCaseDetailBySlugOrId, queryCases } from '@/server/queries';
import { formatRupiah, LEGAL_STATUS_META, LegalStatusValue } from '@/lib/formatters';
import { getProvinceById, getProvinceSlug } from '@/lib/provinces';
import { buildBreadcrumbJsonLd, buildPageMetadata, SITE_NAME, SITE_URL } from '@/lib/seo';
import { PortalPageShell } from '@/components/PortalPageShell';
import { CaseReactionsSection } from '@/legacy-ui/components/CaseReactionsSection';
import { CaseCommentsSection } from '@/legacy-ui/components/CaseCommentsSection';

export const revalidate = 600;

function formatMonthsToSentence(months: number | null | undefined): string {
  if (!months || months <= 0) return '-';
  const years = Math.floor(months / 12);
  const rem = months % 12;
  if (years > 0 && rem > 0) return `${years} tahun ${rem} bulan`;
  if (years > 0) return `${years} tahun`;
  return `${rem} bulan`;
}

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
  const description = `${summaryPrefix}${detail.summary}`.slice(0, 155);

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
      ...detail.persons.map((p) => p.full_name),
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
  const detail = await queryCaseDetailBySlugOrId(slug);
  if (!detail) notFound();

  const provinceObj = getProvinceById(detail.primary_province_id);
  const provinceSlug = provinceObj ? getProvinceSlug(provinceObj) : null;
  const provinceName = detail.province_name || provinceObj?.name || 'Indonesia';

  const relatedQuery = await queryCases({
    province: detail.primary_province_id || undefined,
    limit: 6,
    sort: 'loss',
    order: 'desc',
  });
  const relatedCases = relatedQuery.items
    .filter((item) => item.id !== detail.id)
    .slice(0, 4);

  const statusMeta = LEGAL_STATUS_META[detail.current_legal_status as LegalStatusValue];
  const statusLabel = statusMeta?.label ?? detail.current_legal_status;

  const breadcrumbItems = [
    { name: 'Beranda', path: '/' },
    { name: 'Cari Kasus Korupsi', path: '/cari' },
    ...(provinceSlug && provinceObj && provinceObj.id !== 'nasional'
      ? [{ name: `Korupsi ${provinceName}`, path: `/provinsi/${provinceSlug}` }]
      : []),
    { name: detail.case_title, path: `/kasus/${detail.slug}` },
  ];

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(breadcrumbItems);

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
    <PortalPageShell activeTab="cari">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      {/* Breadcrumb & Back Link */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748B]">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-[#DC2626] font-semibold">
              Beranda
            </Link>
          </li>
          <li>/</li>
          <li>
            <Link href="/cari" className="hover:text-[#DC2626] font-semibold">
              Cari Kasus
            </Link>
          </li>
          {provinceSlug && provinceObj && provinceObj.id !== 'nasional' && (
            <>
              <li>/</li>
              <li>
                <Link href={`/provinsi/${provinceSlug}`} className="hover:text-[#DC2626] font-semibold">
                  {provinceName}
                </Link>
              </li>
            </>
          )}
          <li>/</li>
          <li className="text-[#1E293B] font-bold truncate max-w-[260px] sm:max-w-md">
            {detail.case_title}
          </li>
        </ol>

        <Link
          href="/cari"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E7DECB] text-[#1E293B] font-bold hover:bg-[#FAF5E8] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Semua Kasus Korupsi</span>
        </Link>
      </nav>

      {/* Main Editorial Dossier Article */}
      <article className="space-y-6">
        <header className="relative bg-[#FFFDF9] border-2 border-[#E7DECB] rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="washi-tape washi-tape-pink -top-3 left-8" />
          <div className="washi-tape washi-tape-yellow -top-3 right-8" />

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-3 py-1 rounded-full font-bold bg-[#FEE2E2] text-[#991B1B] border border-[#FECACA]">
              {statusLabel}
            </span>
            {detail.sector_label && (
              <span className="px-3 py-1 rounded-full font-semibold bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]">
                {detail.sector_label}
              </span>
            )}
            {detail.era_name && (
              <span className="px-3 py-1 rounded-full font-semibold bg-[#E0F2FE] text-[#075985] border border-[#BAE6FD]">
                {detail.era_name}
              </span>
            )}
            {provinceSlug && provinceObj && provinceObj.id !== 'nasional' ? (
              <Link
                href={`/provinsi/${provinceSlug}`}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full font-semibold bg-[#F5F0E6] text-[#44403C] border border-[#E7DECB] hover:border-[#DC2626] hover:text-[#DC2626] transition-colors"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{provinceName}</span>
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full font-semibold bg-[#F5F0E6] text-[#44403C] border border-[#E7DECB]">
                <MapPin className="w-3.5 h-3.5" />
                <span>{provinceName}</span>
              </span>
            )}
          </div>

          <h1 className="font-marker text-3xl sm:text-4xl text-[#1E293B] leading-tight">
            {detail.case_title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#64748B]">
            {detail.case_number && (
              <span className="inline-flex items-center gap-1.5 font-mono">
                <FileText className="w-3.5 h-3.5 text-[#D97706]" />
                <span>No. Perkara: {detail.case_number}</span>
              </span>
            )}
            {detail.case_date && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#0284C7]" />
                <span>Tanggal Perkara: {detail.case_date}</span>
              </span>
            )}
            {detail.final_decision_date && (
              <span className="inline-flex items-center gap-1.5">
                <Gavel className="w-3.5 h-3.5 text-[#DC2626]" />
                <span>Putusan Inkrah: {detail.final_decision_date}</span>
              </span>
            )}
          </div>

          {/* Financial Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-[#FFF7ED] border border-[#FED7AA]">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#C2410C] block">
                Kerugian Keuangan Negara
              </span>
              <div className="font-marker text-2xl sm:text-3xl text-[#EA580C] mt-1">
                {detail.display_loss_amount > 0
                  ? formatRupiah(detail.display_loss_amount)
                  : 'Tidak Tercatat / Suap'}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#FEF2F2] border border-[#FECACA]">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#991B1B] block">
                Nilai Suap / Gratifikasi
              </span>
              <div className="font-marker text-2xl sm:text-3xl text-[#DC2626] mt-1">
                {detail.display_bribe_amount > 0
                  ? formatRupiah(detail.display_bribe_amount)
                  : '-'}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0]">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#065F46] block">
                Pemulihan / Rampasan Aset
              </span>
              <div className="font-marker text-2xl sm:text-3xl text-[#059669] mt-1">
                {detail.display_recovery_amount > 0
                  ? formatRupiah(detail.display_recovery_amount)
                  : '-'}
              </div>
            </div>
          </div>

          {/* Presumption of Innocence reminder for non-inkrah cases */}
          {detail.current_legal_status !== 'divonis_inkrah' && (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p>
                <strong>Asas Praduga Tak Bersalah:</strong> Status perkara ini adalah{' '}
                <strong>{statusLabel}</strong>. Sesuai Pasal 8 ayat (1) UU No. 48 Tahun 2009, setiap pihak
                dianggap tidak bersalah sampai ada putusan pengadilan berkekuatan hukum tetap (inkrah).
              </p>
            </div>
          )}
        </header>

        {/* Summary & Charges */}
        <section className="bg-[#FFFDF8] border-2 border-[#E7DECB] rounded-3xl p-6 sm:p-8 shadow-2xs space-y-4">
          <h2 className="font-marker text-2xl text-[#1E293B]">
            Ringkasan &amp; Kronologi Perkara
          </h2>
          <p className="text-sm sm:text-base text-[#334155] leading-relaxed whitespace-pre-line">
            {detail.summary}
          </p>
          {detail.charges_articles && (
            <div className="p-4 rounded-2xl bg-[#FAF7EE] border border-[#E7DECB] text-xs sm:text-sm text-[#44403C]">
              <strong className="text-[#1E293B] block mb-1">Pasal Dakwaan / Tuntutan:</strong>
              {detail.charges_articles}
            </div>
          )}
        </section>

        {/* Persons & Companies Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-[#FFFDF8] border-2 border-[#E7DECB] rounded-3xl p-6 shadow-2xs space-y-4">
            <h2 className="font-marker text-2xl text-[#1E293B] flex items-center gap-2">
              <User className="w-5 h-5 text-[#DC2626]" />
              <span>Tokoh &amp; Pihak Terkait ({detail.persons.length})</span>
            </h2>
            {detail.persons.length === 0 ? (
              <p className="text-sm text-[#64748B]">Belum ada profil tokoh terpisah yang ditautkan.</p>
            ) : (
              <ul className="space-y-3">
                {detail.persons.map((person) => (
                  <li
                    key={person.id}
                    className="p-3.5 rounded-2xl bg-[#FAF7EE] border border-[#E7DECB] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/tokoh/${person.slug}`}
                        className="font-bold text-sm text-[#1E293B] hover:text-[#DC2626] hover:underline block truncate"
                      >
                        {person.full_name}
                      </Link>
                      <p className="text-xs text-[#64748B] truncate">
                        {person.role_in_case || person.occupation || 'Pihak Terkait'}
                      </p>
                    </div>
                    <Link
                      href={`/tokoh/${person.slug}`}
                      className="text-xs font-bold text-[#0284C7] hover:underline shrink-0"
                    >
                      Lihat Profil →
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="bg-[#FFFDF8] border-2 border-[#E7DECB] rounded-3xl p-6 shadow-2xs space-y-4">
            <h2 className="font-marker text-2xl text-[#1E293B] flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#0284C7]" />
              <span>Korporasi / Institusi Terkait ({detail.companies.length})</span>
            </h2>
            {detail.companies.length === 0 ? (
              <p className="text-sm text-[#64748B]">Tidak ada korporasi rekanan khusus yang tercatat pada berkas ini.</p>
            ) : (
              <ul className="space-y-3">
                {detail.companies.map((comp) => (
                  <li
                    key={comp.id}
                    className="p-3.5 rounded-2xl bg-[#FAF7EE] border border-[#E7DECB] space-y-1"
                  >
                    <div className="font-bold text-sm text-[#1E293B]">{comp.name}</div>
                    <div className="text-xs text-[#64748B]">
                      {[comp.company_role_in_case, comp.industry].filter(Boolean).join(' • ') || 'Pihak Terkait'}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Verdicts Table */}
        {detail.verdicts.length > 0 && (
          <section className="bg-[#FFFDF8] border-2 border-[#E7DECB] rounded-3xl p-6 shadow-2xs space-y-4">
            <h2 className="font-marker text-2xl text-[#1E293B] flex items-center gap-2">
              <Scale className="w-5 h-5 text-[#D97706]" />
              <span>Amar Putusan Pengadilan</span>
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-[#E7DECB] text-[#64748B]">
                    <th className="py-2.5 pr-4">Nama</th>
                    <th className="py-2.5 pr-4">Pengadilan &amp; No. Putusan</th>
                    <th className="py-2.5 pr-4">Pidana Penjara</th>
                    <th className="py-2.5 pr-4">Denda</th>
                    <th className="py-2.5">Uang Pengganti</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1EBD9]">
                  {detail.verdicts.map((v) => (
                    <tr key={v.id}>
                      <td className="py-3 pr-4 font-bold text-[#1E293B]">{v.person_name}</td>
                      <td className="py-3 pr-4 text-[#44403C]">
                        <div>{v.court || 'Pengadilan Tipikor'}</div>
                        <div className="font-mono text-xs text-[#64748B]">{v.decision_number || '-'}</div>
                      </td>
                      <td className="py-3 pr-4 font-semibold text-[#DC2626]">
                        {formatMonthsToSentence(v.prison_sentence_months)}
                      </td>
                      <td className="py-3 pr-4">{v.fine_amount > 0 ? formatRupiah(v.fine_amount) : '-'}</td>
                      <td className="py-3">
                        {v.restitution_amount > 0 ? formatRupiah(v.restitution_amount) : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Timeline Events */}
        {detail.timeline_events.length > 0 && (
          <section className="bg-[#FFFDF8] border-2 border-[#E7DECB] rounded-3xl p-6 shadow-2xs space-y-4">
            <h2 className="font-marker text-2xl text-[#1E293B]">Linimasa Penanganan Perkara</h2>
            <ol className="space-y-3 border-l-2 border-[#E7DECB] pl-4">
              {detail.timeline_events.map((ev) => (
                <li key={ev.id} className="space-y-0.5">
                  <div className="text-xs font-mono font-bold text-[#0284C7]">
                    {ev.event_date || '-'} {ev.institution ? `• ${ev.institution}` : ''}
                  </div>
                  <p className="text-sm text-[#334155]">{ev.event_description}</p>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Primary Sources */}
        {detail.sources.length > 0 && (
          <section className="bg-[#FFFDF8] border-2 border-[#E7DECB] rounded-3xl p-6 shadow-2xs space-y-3">
            <h2 className="font-marker text-2xl text-[#1E293B]">Sumber Resmi &amp; Rujukan Berkas</h2>
            <ul className="space-y-2">
              {detail.sources.map((src) => (
                <li key={src.id} className="text-xs sm:text-sm">
                  <a
                    href={src.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#0284C7] hover:underline font-semibold"
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    <span>{src.source_title || src.source_institution || src.source_url}</span>
                  </a>
                  {src.publication_date && (
                    <span className="text-[#64748B] ml-2">({src.publication_date})</span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Interactive Citizen Reactions & Comments */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#FFFDF8] border-2 border-[#E7DECB] rounded-3xl p-5 shadow-2xs">
            <CaseReactionsSection caseId={detail.id} caseTitle={detail.case_title} embedded />
          </div>
          <div className="bg-[#FFFDF8] border-2 border-[#E7DECB] rounded-3xl p-5 shadow-2xs">
            <CaseCommentsSection caseId={detail.id} caseTitle={detail.case_title} embedded />
          </div>
        </section>

        {/* Related Cases in Same Province for Internal Linking */}
        {relatedCases.length > 0 && (
          <section className="bg-[#FFFDF8] border-2 border-[#E7DECB] rounded-3xl p-6 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-marker text-2xl text-[#1E293B]">
                Kasus Korupsi Terkait di {provinceName}
              </h2>
              {provinceSlug && provinceObj && provinceObj.id !== 'nasional' && (
                <Link
                  href={`/provinsi/${provinceSlug}`}
                  className="text-xs font-bold text-[#0284C7] hover:underline"
                >
                  Lihat semua kasus {provinceName} →
                </Link>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {relatedCases.map((rc) => (
                <Link
                  key={rc.id}
                  href={`/kasus/${rc.slug}`}
                  className="p-4 rounded-2xl bg-[#FAF7EE] border border-[#E7DECB] hover:border-[#DC2626] transition-colors space-y-1.5 block"
                >
                  <div className="font-bold text-sm text-[#1E293B] line-clamp-2">{rc.case_title}</div>
                  <div className="text-xs font-marker text-[#EA580C]">
                    {rc.display_loss_amount > 0 ? formatRupiah(rc.display_loss_amount) : 'Perkara Suap / Gratifikasi'}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </PortalPageShell>
  );
}
