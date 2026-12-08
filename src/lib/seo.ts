import type { Metadata } from 'next';

const rawSiteUrl =
  process.env.NEXT_PUBLIC_APP_URL?.trim() || 'https://korup-indo.vercel.app';

export const SITE_URL = rawSiteUrl.replace(/\/+$/, '');
export const SITE_NAME = 'Liga Korupsi Indonesia (LKI)';
export const SITE_SHORT_NAME = 'LKI';
export const DEFAULT_OG_IMAGE = '/og-image.png';

export const CORE_SEO_KEYWORDS = [
  'korupsi indonesia',
  'kasus korupsi indonesia',
  'daftar kasus korupsi indonesia',
  'kasus korupsi terbesar di indonesia',
  'liga korupsi indonesia',
  'data korupsi indonesia',
  'peta korupsi indonesia',
  'klasemen korupsi indonesia',
  'statistik korupsi indonesia',
  'daftar koruptor indonesia',
  'putusan korupsi inkrah',
  'transparansi korupsi KPK Kejagung',
  'kerugian negara korupsi',
];

export const HOMEPAGE_FAQ_ITEMS = [
  {
    question: 'Apa itu Liga Korupsi Indonesia (LKI)?',
    answer:
      'Liga Korupsi Indonesia (LKI) adalah portal transparansi dan edukasi publik yang merangkum daftar kasus korupsi Indonesia, nilai kerugian keuangan negara, peta sebaran 38 provinsi, serta klasemen perkara secara terstruktur berdasarkan dokumen hukum resmi.',
  },
  {
    question: 'Dari mana sumber data kasus korupsi Indonesia di LKI?',
    answer:
      'Seluruh data perkara korupsi di LKI merujuk pada putusan pengadilan berkekuatan hukum tetap (inkrah) Mahkamah Agung, dakwaan dan tuntutan resmi KPK serta Kejaksaan Agung, laporan audit BPK/BPKP, dan pemberitaan media nasional terverifikasi.',
  },
  {
    question: 'Apakah semua tokoh yang tercatat di LKI sudah divonis bersalah?',
    answer:
      'Tidak. LKI mematuhi asas praduga tak bersalah (Pasal 8 ayat 1 UU No. 48 Tahun 2009). Setiap berkas secara transparan memisahkan status hukum Tersangka, Terdakwa, Divonis Inkrah, maupun Bebas/Praperadilan.',
  },
  {
    question: 'Bagaimana cara mencari kasus korupsi terbesar di Indonesia atau mengunduh datanya?',
    answer:
      'Pengguna dapat menelusuri peringkat kerugian negara di halaman Klasemen Liga, melihat sebaran wilayah di Peta Korupsi 38 Provinsi, mencari nama pejabat/sektor di menu Cari Kasus, atau mengunduh dataset terbuka berlisensi CC BY 4.0 di halaman Open Data.',
  },
] as const;

interface PageSeoOptions {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  ogType?: 'website' | 'article';
  ogImage?: string;
  publishedTime?: string;
  modifiedTime?: string;
  useAbsoluteTitle?: boolean;
}

export function buildPageMetadata({
  title,
  description,
  path,
  keywords = [],
  ogType = 'website',
  ogImage = DEFAULT_OG_IMAGE,
  publishedTime,
  modifiedTime,
  useAbsoluteTitle = false,
}: PageSeoOptions): Metadata {
  const normalizedPath = path === '/' ? '/' : path.startsWith('/') ? path : `/${path}`;
  const canonicalUrl = normalizedPath === '/' ? SITE_URL : `${SITE_URL}${normalizedPath}`;
  const fullTitle = useAbsoluteTitle ? title : `${title} — ${SITE_NAME}`;
  const mergedKeywords = Array.from(new Set([...keywords, ...CORE_SEO_KEYWORDS]));

  return {
    title: useAbsoluteTitle ? { absolute: title } : title,
    description,
    keywords: mergedKeywords,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        'id-ID': canonicalUrl,
        'x-default': canonicalUrl,
      },
    },
    openGraph: {
      type: ogType,
      locale: 'id_ID',
      siteName: SITE_NAME,
      url: canonicalUrl,
      title: fullTitle,
      description,
      ...(ogType === 'article' && publishedTime ? { publishedTime } : {}),
      ...(ogType === 'article' && modifiedTime ? { modifiedTime } : {}),
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: fullTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [ogImage],
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.path === '/' ? SITE_URL : `${SITE_URL}${item.path}`,
    })),
  };
}

export function buildFaqJsonLd(
  faqs: ReadonlyArray<{ question: string; answer: string }>
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildCaseListJsonLd(
  name: string,
  description: string,
  items: Array<{ name: string; slug: string; position?: number }>
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    description,
    numberOfItems: items.length,
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: item.position ?? idx + 1,
      name: item.name,
      url: `${SITE_URL}/kasus/${item.slug}`,
    })),
  };
}
