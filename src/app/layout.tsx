import type { Metadata } from 'next';
import './globals.css';
import { ClientProviders } from '@/components/ClientProviders';
import {
  CORE_SEO_KEYWORDS,
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_SHORT_NAME,
  SITE_URL,
} from '@/lib/seo';

const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: 'Korupsi Indonesia & Daftar Kasus Korupsi Terbesar — Liga Korupsi Indonesia (LKI)',
    template: `%s — ${SITE_NAME}`,
  },
  description:
    'Portal transparansi & database kasus korupsi Indonesia berbasis putusan pengadilan inkrah, klasemen korupsi terbesar, peta sebaran 38 provinsi, statistik kerugian negara, dan asas praduga tak bersalah.',
  keywords: CORE_SEO_KEYWORDS,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: 'transparansi hukum & data publik',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  alternates: {
    canonical: SITE_URL,
    languages: {
      'id-ID': SITE_URL,
      'x-default': SITE_URL,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    url: SITE_URL,
    siteName: SITE_NAME,
    title: 'Korupsi Indonesia & Daftar Kasus Korupsi Terbesar — Liga Korupsi Indonesia (LKI)',
    description:
      'Database terbuka kasus korupsi Indonesia, klasemen kerugian negara, peta spasial 38 provinsi, dan arsip putusan pengadilan berkekuatan hukum tetap (inkrah).',
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'Liga Korupsi Indonesia — Portal Data & Daftar Kasus Korupsi Indonesia',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Korupsi Indonesia & Daftar Kasus Korupsi Terbesar — LKI',
    description:
      'Pantau daftar kasus korupsi Indonesia, total kerugian negara, peta 38 provinsi, dan putusan pengadilan inkrah secara terbuka.',
    images: [DEFAULT_OG_IMAGE],
  },
  ...(googleVerification
    ? {
        verification: {
          google: googleVerification,
        },
      }
    : {}),
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.png', type: 'image/png', sizes: '32x32' },
    ],
    apple: [{ url: '/favicon.png', sizes: '180x180' }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: SITE_NAME,
        alternateName: [SITE_SHORT_NAME, 'Liga Korupsi Indonesia', 'Korup Indo', 'Portal Korupsi Indonesia'],
        url: SITE_URL,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_URL}/favicon.png`,
        },
        description:
          'Portal transparansi dan edukasi publik untuk basis data perkara korupsi Indonesia berbasis putusan pengadilan resmi.',
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        alternateName: ['Korupsi Indonesia', 'Kasus Korupsi Indonesia', 'Liga Korupsi Indonesia'],
        publisher: { '@id': `${SITE_URL}/#organization` },
        inLanguage: 'id-ID',
        potentialAction: {
          '@type': 'SearchAction',
          target: `${SITE_URL}/cari?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'Dataset',
        '@id': `${SITE_URL}/#dataset`,
        name: 'Basis Data Kasus Korupsi Indonesia Terverifikasi',
        alternateName: 'Dataset Perkara Korupsi Indonesia — Liga Korupsi Indonesia (LKI)',
        description:
          'Agregasi data kasus korupsi Indonesia, nilai kerugian keuangan negara, profil pejabat terpidana/terdakwa, amar putusan berkekuatan hukum tetap (inkrah), dan pemetaan 38 provinsi.',
        url: `${SITE_URL}/open-data`,
        creator: { '@id': `${SITE_URL}/#organization` },
        inLanguage: 'id-ID',
        keywords: CORE_SEO_KEYWORDS,
        license: 'https://creativecommons.org/licenses/by/4.0/',
        isAccessibleForFree: true,
        spatialCoverage: { '@type': 'Place', name: 'Indonesia' },
      },
    ],
  };

  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=Caveat:wght@600;700&family=Chewy&family=Comic+Neue:ital,wght@0,400;0,700;1,400&family=Patrick+Hand&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#FFFDF6] text-[#2D2A26] antialiased selection:bg-[#FDE047] selection:text-[#1E1B18]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}
