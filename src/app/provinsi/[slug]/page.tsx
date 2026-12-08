import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ExternalLink, MapPin, Scale, Sparkles } from 'lucide-react';
import { queryCases } from '@/server/queries';
import { formatRupiah, LEGAL_STATUS_META, LegalStatusValue } from '@/lib/formatters';
import {
  getProvinceBySlug,
  getProvinceSlug,
  THIRTY_EIGHT_PROVINCES,
} from '@/lib/provinces';
import {
  buildBreadcrumbJsonLd,
  buildCaseListJsonLd,
  buildPageMetadata,
} from '@/lib/seo';
import { PortalPageShell } from '@/components/PortalPageShell';

export const revalidate = 600;

export function generateStaticParams() {
  return THIRTY_EIGHT_PROVINCES.map((prov) => ({
    slug: getProvinceSlug(prov),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const prov = getProvinceBySlug(slug);
  if (!prov) return { title: 'Provinsi Tidak Ditemukan' };

  const canonicalSlug = getProvinceSlug(prov);
  const { items, total } = await queryCases({
    province: prov.id,
    limit: 50,
    sort: 'loss',
    order: 'desc',
  });
  const totalLoss = items.reduce(
    (sum, c) => sum + (c.display_loss_amount || c.display_bribe_amount || 0),
    0
  );
  const lossNote = totalLoss > 0 ? ` Total nilai perkara ${formatRupiah(totalLoss, { compact: true })}.` : '';
  const description = `Daftar ${total} kasus korupsi di ${prov.name} (${prov.island_cluster}) berdasarkan putusan pengadilan inkrah & dakwaan resmi.${lossNote}`.slice(
    0,
    155
  );

  return buildPageMetadata({
    title: `Kasus Korupsi ${prov.name} — Daftar Perkara & Kerugian Negara`,
    description,
    path: `/provinsi/${canonicalSlug}`,
    keywords: [
      `kasus korupsi ${prov.name.toLowerCase()}`,
      `korupsi ${prov.name.toLowerCase()}`,
      `daftar koruptor ${prov.name.toLowerCase()}`,
      `peta korupsi ${prov.name.toLowerCase()}`,
      ...prov.aliases.map((a) => `kasus korupsi ${a}`),
    ],
  });
}

export default async function ProvinsiSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const prov = getProvinceBySlug(slug);
  if (!prov) notFound();

  const canonicalSlug = getProvinceSlug(prov);
  const { items: cases, total } = await queryCases({
    province: prov.id,
    limit: 100,
    sort: 'loss',
    order: 'desc',
  });

  const totalLoss = cases.reduce(
    (sum, c) => sum + (c.display_loss_amount || c.display_bribe_amount || 0),
    0
  );
  const inkrahCount = cases.filter((c) => c.current_legal_status === 'divonis_inkrah').length;

  const sameClusterProvinces = THIRTY_EIGHT_PROVINCES.filter(
    (p) => p.island_cluster === prov.island_cluster && p.id !== prov.id
  );

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Beranda', path: '/' },
    { name: 'Peta Korupsi 38 Provinsi', path: '/peta' },
    { name: `Kasus Korupsi ${prov.name}`, path: `/provinsi/${canonicalSlug}` },
  ]);

  const itemListJsonLd = buildCaseListJsonLd(
    `Daftar Kasus Korupsi di ${prov.name}`,
    `Arsip perkara korupsi yang tercatat di Provinsi ${prov.name} berdasarkan nilai kerugian keuangan negara.`,
    cases.slice(0, 20).map((c, idx) => ({
      position: idx + 1,
      name: c.case_title,
      slug: c.slug,
    }))
  );

  return (
    <PortalPageShell activeTab="peta">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {cases.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
        />
      )}

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748B]">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-[#DC2626] font-semibold">
              Beranda
            </Link>
          </li>
          <li>/</li>
          <li>
            <Link href="/peta" className="hover:text-[#DC2626] font-semibold">
              Peta 38 Provinsi
            </Link>
          </li>
          <li>/</li>
          <li className="text-[#1E293B] font-bold">{prov.name}</li>
        </ol>

        <Link
          href="/peta"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E7DECB] text-[#1E293B] font-bold hover:bg-[#FAF5E8] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Peta Nasional</span>
        </Link>
      </nav>

      {/* Province Header */}
      <header className="relative bg-[#FFFDF9] border-2 border-[#E7DECB] rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
        <div className="washi-tape washi-tape-blue -top-3 left-8" />
        <div className="washi-tape washi-tape-yellow -top-3 right-8" />

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full font-bold bg-[#E0F2FE] text-[#075985] border border-[#BAE6FD]">
            <MapPin className="w-3.5 h-3.5" />
            <span>Wilayah {prov.island_cluster}</span>
          </span>
          <span className="px-3 py-1 rounded-full font-mono font-semibold bg-[#F5F0E6] text-[#44403C] border border-[#E7DECB]">
            Kode BPS: {prov.bps_code}
          </span>
        </div>

        <h1 className="font-marker text-3xl sm:text-4xl text-[#1E293B] leading-tight">
          Kasus Korupsi Provinsi {prov.name}
        </h1>

        <p className="text-sm sm:text-base text-[#57534E] leading-relaxed max-w-3xl">
          Ringkasan arsip <strong>kasus korupsi di {prov.name}</strong> yang tercatat dalam basis data
          terbuka Liga Korupsi Indonesia (LKI), merujuk pada putusan pengadilan berkekuatan hukum tetap
          (inkrah), dakwaan resmi KPK/Kejaksaan, serta laporan audit keuangan negara.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-2xl bg-[#FFF7ED] border border-[#FED7AA]">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#C2410C] block">
              Akumulasi Kerugian Negara
            </span>
            <div className="font-marker text-2xl sm:text-3xl text-[#EA580C] mt-1">
              {totalLoss > 0 ? formatRupiah(totalLoss) : 'Rp 0'}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE]">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#1E40AF] block">
              Total Perkara Tercatat
            </span>
            <div className="font-marker text-2xl sm:text-3xl text-[#0284C7] mt-1">
              {total} Perkara
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0]">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#065F46] block">
              Sudah Divonis Inkrah
            </span>
            <div className="font-marker text-2xl sm:text-3xl text-[#059669] mt-1">
              {inkrahCount} Perkara
            </div>
          </div>
        </div>
      </header>

      {/* Case Directory for This Province */}
      <section className="bg-[#FFFDF8] border-2 border-[#E7DECB] rounded-3xl p-6 sm:p-8 shadow-2xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-marker text-2xl text-[#1E293B] flex items-center gap-2">
            <Scale className="w-5 h-5 text-[#DC2626]" />
            <span>Daftar Berkas Perkara Korupsi {prov.name}</span>
          </h2>
          <Link
            href="/lapor"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] text-xs font-bold hover:bg-[#FDE68A] transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Usulkan Kasus di {prov.name}</span>
          </Link>
        </div>

        {cases.length === 0 ? (
          <div className="p-6 rounded-2xl bg-[#FAF7EE] border border-dashed border-[#D4C7AA] text-center space-y-3">
            <p className="text-sm text-[#57534E]">
              Belum ada berkas perkara terverifikasi yang dipetakan secara khusus ke Provinsi{' '}
              <strong>{prov.name}</strong> pada basis data saat ini.
            </p>
            <p className="text-xs text-[#64748B]">
              Anda mengetahui perkara korupsi berkekuatan hukum tetap atau dakwaan resmi di {prov.name}?
              Bantu lengkapi arsip publik melalui kanal laporan warga.
            </p>
            <div className="pt-1 flex flex-wrap justify-center gap-2">
              <Link
                href="/lapor"
                className="px-4 py-2 rounded-xl bg-[#DC2626] text-white text-xs font-bold hover:bg-[#B91C1C]"
              >
                Usulkan Berkas Baru
              </Link>
              <Link
                href="/klasemen"
                className="px-4 py-2 rounded-xl bg-white border border-[#E7DECB] text-[#1E293B] text-xs font-bold hover:bg-[#FAF5E8]"
              >
                Lihat Klasemen Nasional
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {cases.map((c) => {
              const statusLabel =
                LEGAL_STATUS_META[c.current_legal_status as LegalStatusValue]?.label ??
                c.current_legal_status;
              return (
                <article
                  key={c.id}
                  className="p-5 rounded-2xl bg-[#FAF7EE] border border-[#E7DECB] hover:border-[#DC2626] transition-colors space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full font-bold bg-[#FEE2E2] text-[#991B1B] border border-[#FECACA]">
                        {statusLabel}
                      </span>
                      {c.sector_label && (
                        <span className="px-2.5 py-0.5 rounded-full font-semibold bg-white text-[#44403C] border border-[#E7DECB]">
                          {c.sector_label}
                        </span>
                      )}
                    </div>
                    {c.case_date && <span className="text-[#64748B] font-mono">{c.case_date}</span>}
                  </div>

                  <h3 className="font-bold text-base sm:text-lg text-[#1E293B]">
                    <Link href={`/kasus/${c.slug}`} className="hover:text-[#DC2626] hover:underline">
                      {c.case_title}
                    </Link>
                  </h3>

                  <p className="text-xs sm:text-sm text-[#57534E] line-clamp-2 leading-relaxed">
                    {c.summary}
                  </p>

                  {c.persons.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="text-[#64748B] font-semibold">Tokoh terkait:</span>
                      {c.persons.map((p) => (
                        <Link
                          key={p.id}
                          href={`/tokoh/${p.slug}`}
                          className="px-2 py-0.5 rounded-lg bg-white border border-[#E7DECB] text-[#1E293B] font-semibold hover:border-[#0284C7] hover:text-[#0284C7]"
                        >
                          {p.full_name}
                        </Link>
                      ))}
                    </div>
                  )}

                  <div className="pt-2 border-t border-[#E7DECB] flex flex-wrap items-center justify-between gap-2">
                    <span className="font-marker text-xl text-[#EA580C]">
                      {c.display_loss_amount > 0
                        ? formatRupiah(c.display_loss_amount)
                        : c.display_bribe_amount > 0
                          ? `Suap ${formatRupiah(c.display_bribe_amount)}`
                          : 'Lihat Nilai Perkara'}
                    </span>
                    <Link
                      href={`/kasus/${c.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284C7] hover:underline"
                    >
                      <span>Buka Berkas Lengkap</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Neighboring Provinces Internal Links */}
      <section className="bg-[#FFFDF8] border-2 border-[#E7DECB] rounded-3xl p-6 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-marker text-2xl text-[#1E293B]">
            Provinsi Lain di Wilayah {prov.island_cluster}
          </h2>
          <Link
            href="/peta"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0284C7] hover:underline"
          >
            <span>Lihat seluruh 38 provinsi</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          {sameClusterProvinces.map((other) => (
            <Link
              key={other.id}
              href={`/provinsi/${getProvinceSlug(other)}`}
              className="px-3 py-1.5 rounded-xl bg-[#FAF7EE] border border-[#E7DECB] text-xs font-bold text-[#1E293B] hover:border-[#DC2626] hover:text-[#DC2626] transition-colors"
            >
              Korupsi {other.name}
            </Link>
          ))}
        </div>
      </section>
    </PortalPageShell>
  );
}
