import { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';
import { FEATURED, HOME_TEMPLATES } from '@/lib/homeTemplates';

/** Chỉ khai trang chủ; trang thiệp của từng cặp và trang khách mẫu (/to/...) đều đặt noindex. */
export default function sitemap(): MetadataRoute.Sitemap {
  // Ảnh trang chủ: ảnh đại diện trước, sau đó bìa các mẫu nổi bật (Google dùng để chọn ảnh thu nhỏ)
  const images = [`${SITE_URL}/home/foreverlove-mau-thiep.jpg`, ...FEATURED.map((f) => f.img || HOME_TEMPLATES.find((t) => t.id === f.id)?.cover).filter(Boolean).map((src) => `${SITE_URL}${src}`)];
  return [{ url: SITE_URL, lastModified: new Date(), changeFrequency: 'weekly', priority: 1.0, images }];
}
