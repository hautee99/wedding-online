import { MetadataRoute } from 'next';
import { DEFAULT_CONFIG } from '@/lib/defaultData';
import { SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_URL;

  const guestRoutes: MetadataRoute.Sitemap = Object.keys(DEFAULT_CONFIG.guestMap).map((slug) => ({
    url: `${baseUrl}/to/${slug}`,
    lastModified: new Date(),
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    ...guestRoutes,
  ];
}
