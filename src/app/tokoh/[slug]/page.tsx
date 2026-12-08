import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Briefcase, ExternalLink, Flag, Gavel, MapPin, Scale, User } from 'lucide-react';
import { queryPersonDetailBySlugOrId } from '@/server/queries';
import { formatRupiah, LEGAL_STATUS_META, LegalStatusValue } from '@/lib/formatters';
import { getProvinceSlug, resolveProvinceId, getProvinceById } from '@/lib/provinces';
import { buildBreadcrumbJsonLd, buildPageMetadata, SITE_URL } from '@/lib/seo';
import { PortalPageShell } from '@/components/PortalPageShell';

export const revalidate = 600;

function formatSentence(months: number | null | undefined): string {
  if (!months || months <= 0) return '-';
  const y = Math.floor(months / 12);
  const m = months % 12;
  if (y > 0 && m > 0) return `${y} tahun ${m} bulan`;
  if (y > 0) return `${y} tahun`;
  return `${m} bulan`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const person = await queryPersonDetailBySlugOrId(slug);
  if (!person) return { title: 'Tokoh Tidak Ditemukan' };

  const caseCount = person.cases.length;
  const totalLoss = person.cases.reduce(
    (sum, c) => sum + (c.display_loss_amount || c.display_bribe_amount || 0),
    0
  );
  const lossSnippet = totalLoss > 0 ? ` Total nilai perkara ${formatRupiah(totalLoss, { compact: true })}.` : '';
  const description = `Profil ${person.full_name}${person.occupation ? ` (${person.occupation})` : ''} — ${caseCount} berkas perkara korupsi Indonesia.${lossSnippet} Rujukan putusan pengadilan resmi LKI.`;

  return buildPageMetadata({
    title: `Profil ${person.full_name} — Riwayat Kasus Korupsi Indonesia`,
    description: description.slice(0, 155),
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
  const person = await queryPersonDetailBySlugOrId(slug);
  if (!person) notFound();

  const totalLoss = person.cases.reduce(
    (sum, c) => sum + (c.display_loss_amount || c.display_bribe_amount || 0),
    0
  );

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
    <PortalPageShell activeTab="klasemen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />

      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748B]">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-[#DC2626] font-semibold">
              Beranda
            </Link>
          </li>
          <li>/</li>
          <li>
            <Link href="/klasemen" className="hover:text-[#DC2626] font-semibold">
              Klasemen Liga
            </Link>
          </li>
          <li>/</li>
          <li className="text-[#1E293B] font-bold">{person.full_name}</li>
        </ol>

        <Link
          href="/klasemen"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E7DECB] text-[#1E293B] font-bold hover:bg-[#FAF5E8] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Klasemen</span>
        </Link>
      </nav>

      <article className="space-y-6">
        {/* Profile Header */}
        <header className="relative bg-[#FFFDF9] border-2 border-[#E7DECB] rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="washi-tape washi-tape-yellow -top-3 left-8" />
          <div className="washi-tape washi-tape-blue -top-3 right-8" />

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            {person.photo_url ? (
              <img
                src={person.photo_url}
                alt={`Foto ${person.full_name}`}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-2 border-[#E7DECB] shadow-xs shrink-0"
              />
            ) : (
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-[#FEF3C7] border-2 border-[#FDE68A] flex items-center justify-center shrink-0">
                <User className="w-10 h-10 text-[#92400E]" />
              </div>
            )}

            <div className="space-y-2 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-[#FEE2E2] text-[#991B1B] border border-[#FECACA]">
                  Arsip Profil Perkara LKI
                </span>
                {person.party_memberships.map((pm) => (
                  <span
                    key={pm.id}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F5F0E6] text-[#44403C] border border-[#E7DECB]"
                  >
                    <Flag className="w-3 h-3 text-[#DC2626]" />
                    <span>{pm.party_name}</span>
                  </span>
                ))}
              </div>
              <h1 className="font-marker text-3xl sm:text-4xl text-[#1E293B] leading-tight">
                {person.full_name}
              </h1>
              {person.occupation && (
                <p className="text-sm text-[#57534E] font-medium">{person.occupation}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-[#FFF7ED] border border-[#FED7AA]">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#C2410C] block">
                Akumulasi Nilai Perkara
              </span>
              <div className="font-marker text-2xl sm:text-3xl text-[#EA580C] mt-1">
                {totalLoss > 0 ? formatRupiah(totalLoss) : '-'}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE]">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#1E40AF] block">
                Total Berkas Tercatat
              </span>
              <div className="font-marker text-2xl sm:text-3xl text-[#0284C7] mt-1">
                {person.cases.length} Perkara
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#FEFCE8] border border-[#FEF08A]">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#854D0E] block">
                Catatan Putusan
              </span>
              <div className="font-marker text-2xl sm:text-3xl text-[#CA8A04] mt-1">
                {person.verdicts.length} Putusan
              </div>
            </div>
          </div>
        </header>

        {/* Cases List */}
        <section className="bg-[#FFFDF8] border-2 border-[#E7DECB] rounded-3xl p-6 sm:p-8 shadow-2xs space-y-4">
          <h2 className="font-marker text-2xl text-[#1E293B] flex items-center gap-2">
            <Scale className="w-5 h-5 text-[#DC2626]" />
            <span>Daftar Berkas Perkara Korupsi ({person.cases.length})</span>
          </h2>
          {person.cases.length === 0 ? (
            <p className="text-sm text-[#64748B]">Belum ada berkas perkara yang ditautkan.</p>
          ) : (
            <div className="space-y-4">
              {person.cases.map((c) => {
                const statusLabel =
                  LEGAL_STATUS_META[c.legal_status as LegalStatusValue]?.label ?? c.legal_status;
                const provObj = c.province_name
                  ? getProvinceById(resolveProvinceId(c.province_name))
                  : undefined;
                const provSlug =
                  provObj && provObj.id !== 'nasional' ? getProvinceSlug(provObj) : null;
                return (
                  <div
                    key={c.id}
                    className="p-5 rounded-2xl bg-[#FAF7EE] border border-[#E7DECB] hover:border-[#DC2626] transition-colors space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FEE2E2] text-[#991B1B] border border-[#FECACA]">
                        {statusLabel}
                      </span>
                      <div className="flex items-center gap-3 text-xs text-[#64748B]">
                        {c.case_date && <span>{c.case_date}</span>}
                        {c.province_name &&
                          (provSlug ? (
                            <Link
                              href={`/provinsi/${provSlug}`}
                              className="inline-flex items-center gap-1 hover:text-[#DC2626] font-semibold"
                            >
                              <MapPin className="w-3.5 h-3.5" />
                              <span>{c.province_name}</span>
                            </Link>
                          ) : (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5" />
                              <span>{c.province_name}</span>
                            </span>
                          ))}
                      </div>
                    </div>

                    <h3 className="font-bold text-base sm:text-lg text-[#1E293B]">
                      <Link href={`/kasus/${c.slug}`} className="hover:text-[#DC2626] hover:underline">
                        {c.case_title}
                      </Link>
                    </h3>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="font-marker text-xl text-[#EA580C]">
                        {c.display_loss_amount > 0
                          ? formatRupiah(c.display_loss_amount)
                          : c.display_bribe_amount > 0
                            ? `Suap ${formatRupiah(c.display_bribe_amount)}`
                            : 'Lihat Detail Berkas'}
                      </div>
                      <Link
                        href={`/kasus/${c.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284C7] hover:underline"
                      >
                        <span>Baca Berkas Lengkap</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Positions & Verdicts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {person.positions.length > 0 && (
            <section className="bg-[#FFFDF8] border-2 border-[#E7DECB] rounded-3xl p-6 shadow-2xs space-y-3">
              <h2 className="font-marker text-2xl text-[#1E293B] flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-[#0284C7]" />
                <span>Riwayat Jabatan</span>
              </h2>
              <ul className="space-y-2.5">
                {person.positions.map((pos) => (
                  <li key={pos.id} className="p-3.5 rounded-2xl bg-[#FAF7EE] border border-[#E7DECB] text-xs sm:text-sm">
                    <div className="font-bold text-[#1E293B]">{pos.position_title}</div>
                    <div className="text-[#64748B]">
                      {[pos.institution, pos.period_start && `${pos.period_start}–${pos.period_end || 'Sekarang'}`]
                        .filter(Boolean)
                        .join(' • ')}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {person.verdicts.length > 0 && (
            <section className="bg-[#FFFDF8] border-2 border-[#E7DECB] rounded-3xl p-6 shadow-2xs space-y-3">
              <h2 className="font-marker text-2xl text-[#1E293B] flex items-center gap-2">
                <Gavel className="w-5 h-5 text-[#D97706]" />
                <span>Ringkasan Putusan</span>
              </h2>
              <ul className="space-y-2.5">
                {person.verdicts.map((v) => (
                  <li key={v.id} className="p-3.5 rounded-2xl bg-[#FAF7EE] border border-[#E7DECB] text-xs sm:text-sm space-y-1">
                    <div className="font-bold text-[#1E293B]">
                      {v.court || 'Pengadilan Tipikor'} {v.decision_number ? `(${v.decision_number})` : ''}
                    </div>
                    <div className="text-[#44403C]">
                      Pidana: <strong className="text-[#DC2626]">{formatSentence(v.prison_sentence_months)}</strong>
                      {v.fine_amount > 0 ? ` • Denda ${formatRupiah(v.fine_amount)}` : ''}
                      {v.restitution_amount > 0 ? ` • Uang Pengganti ${formatRupiah(v.restitution_amount)}` : ''}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </article>
    </PortalPageShell>
  );
}
