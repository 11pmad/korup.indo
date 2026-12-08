import type { MetadataRoute } from 'next';
import { isDatabaseConfigured } from '@/env';
import { db, schema } from '@/server/db';
import { getStaticDataset } from '@/server/static-dataset';
import { SITE_URL } from '@/lib/seo';
import { getProvinceSlug, THIRTY_EIGHT_PROVINCES } from '@/lib/provinces';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_URL;
  const staticRoutes = [
    { route: '', priority: 1, changeFrequency: 'daily' as const },
    { route: '/klasemen', priority: 0.95, changeFrequency: 'daily' as const },
    { route: '/peta', priority: 0.9, changeFrequency: 'daily' as const },
    { route: '/statistik', priority: 0.9, changeFrequency: 'daily' as const },
    { route: '/cari', priority: 0.9, changeFrequency: 'daily' as const },
    { route: '/open-data', priority: 0.8, changeFrequency: 'weekly' as const },
    { route: '/lapor', priority: 0.75, changeFrequency: 'monthly' as const },
  ].map(({ route, priority, changeFrequency }) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency,
    priority,
  }));

  const provinceRoutes = THIRTY_EIGHT_PROVINCES.map((prov) => ({
    url: `${baseUrl}/provinsi/${getProvinceSlug(prov)}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.85,
  }));

  const fallbackSitemap = () => {
    const ds = getStaticDataset();
    return [
      ...staticRoutes,
      ...provinceRoutes,
      ...ds.cases.map((c) => ({
        url: `${baseUrl}/kasus/${c.slug}`,
        lastModified: c.updated_at,
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      })),
      ...ds.persons.map((p) => ({
        url: `${baseUrl}/tokoh/${p.slug}`,
        lastModified: new Date(),
        changeFrequency: 'monthly' as const,
        priority: 0.7,
      })),
    ];
  };

  if (!isDatabaseConfigured) {
    return fallbackSitemap();
  }

  try {
    const [caseRows, personRows] = await Promise.all([
      db.select({ slug: schema.cases.slug, updated_at: schema.cases.updated_at }).from(schema.cases),
      db.select({ slug: schema.persons.slug, updated_at: schema.persons.updated_at }).from(schema.persons),
    ]);

    if (caseRows.length === 0) return fallbackSitemap();

    return [
      ...staticRoutes,
      ...provinceRoutes,
      ...caseRows.map((c) => ({
        url: `${baseUrl}/kasus/${c.slug}`,
        lastModified: c.updated_at ?? new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      })),
      ...personRows.map((p) => ({
        url: `${baseUrl}/tokoh/${p.slug}`,
        lastModified: p.updated_at ?? new Date(),
        changeFrequency: 'monthly' as const,
        priority: 0.7,
      })),
    ];
  } catch {
    return fallbackSitemap();
  }
}
