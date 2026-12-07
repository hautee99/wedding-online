import { MetadataRoute } from 'next';
import { DEFAULT_CONFIG } from '@/lib/defaultData';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://dungautomation-dev.github.io/thiepcuoionline';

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
