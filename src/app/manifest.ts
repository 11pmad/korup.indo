import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Liga Korupsi Indonesia (LKI) — Portal Data Kasus Korupsi Indonesia',
    short_name: 'LKI',
    description:
      'Portal transparansi daftar kasus korupsi Indonesia, klasemen kerugian negara, peta sebaran 38 provinsi, dan arsip putusan pengadilan inkrah.',
    start_url: '/',
    display: 'standalone',
    background_color: '#FAF7EE',
    theme_color: '#DC2626',
    lang: 'id',
    icons: [
      {
        src: '/favicon.png',
        sizes: '32x32',
        type: 'image/png',
      },
      {
        src: '/favicon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
