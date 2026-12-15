import type { Metadata } from 'next';
import HomePage from '@/components/home/HomePage';
import { HOME_TEMPLATES } from '@/lib/homeTemplates';
import { SITE_URL } from '@/lib/site';

// Ảnh xem trước khi gửi link lấy từ app/opengraph-image.tsx (logo Foreverlove)
const title = 'Foreverlove · Thiệp cưới online đẹp, link mời riêng từng khách';
const description = `${HOME_TEMPLATES.length} mẫu thiệp cưới online có nhạc, album ảnh, bản đồ, xác nhận tham dự và QR mừng cưới. Xem thử miễn phí, gửi thông tin qua Zalo là có thiệp.`;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', locale: 'vi_VN', siteName: 'Foreverlove', title, description, url: '/' },
  twitter: { card: 'summary_large_image', title, description },
};

/** Dữ liệu có cấu trúc để Google hiểu tên thương hiệu và logo. */
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'Foreverlove',
      alternateName: 'Thiệp cưới online Foreverlove',
      inLanguage: 'vi-VN',
      publisher: { '@id': `${SITE_URL}/#org` },
    },
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#org`,
      name: 'Foreverlove',
      url: SITE_URL,
      logo: `${SITE_URL}/icons/icon-512.png`,
      description,
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <HomePage />
    </>
  );
}
