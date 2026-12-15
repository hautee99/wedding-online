import { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

/** Chỉ khai trang chủ; trang thiệp của từng cặp và trang khách mẫu (/to/...) đều đặt noindex. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_URL, lastModified: new Date(), changeFrequency: 'weekly', priority: 1.0 }];
}
