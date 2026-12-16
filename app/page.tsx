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

/** Ảnh vuông ghép 3 bìa thiệp: Google lấy làm ảnh thu nhỏ bên phải kết quả tìm kiếm. */
const HOME_THUMB = `${SITE_URL}/home/foreverlove-mau-thiep.jpg`;

/** Dữ liệu có cấu trúc để Google hiểu tên thương hiệu, logo và ảnh chính của trang. */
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
      '@type': 'WebPage',
      '@id': `${SITE_URL}/#webpage`,
      url: SITE_URL,
      name: title,
      description,
      inLanguage: 'vi-VN',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${SITE_URL}/#org` },
      primaryImageOfPage: { '@id': `${SITE_URL}/#thumb` },
      image: { '@id': `${SITE_URL}/#thumb` },
    },
    {
      '@type': 'ImageObject',
      '@id': `${SITE_URL}/#thumb`,
      url: HOME_THUMB,
      contentUrl: HOME_THUMB,
      width: 1200,
      height: 1200,
      caption: 'Mẫu thiệp cưới online Foreverlove: Hồng Pastel, Thanh Mảnh, Thư Máy Chữ',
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
