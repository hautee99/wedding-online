import { WeddingConfig } from '@/lib/types';

interface JsonLdProps {
  config: WeddingConfig;
  siteUrl?: string;
  guestName?: string;
}

/** JSON trong thẻ script: chặn chuỗi đóng thẻ do người dùng nhập. */
const safeJson = (v: unknown) => JSON.stringify(v).replace(/</g, '\\u003c');

export default function JsonLd({ config, siteUrl = 'https://dungautomation-dev.github.io/thiepcuoionline', guestName }: JsonLdProps) {
  const weddingEventSchema = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: `Lễ Thành Hôn & Vu Quy - ${config.groom.name} & ${config.bride.name}`,
    description: `Trân trọng kính mời ${guestName ? guestName : 'quý khách'} tham dự lễ thành hôn của ${config.groom.fullName} & ${config.bride.fullName}.`,
    startDate: config.weddingDate,
    endDate: '2026-11-20T15:00:00+07:00',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    image: [
      `${siteUrl}${config.images.hero}`,
      `${siteUrl}${config.images.rings}`,
      `${siteUrl}${config.images.walk}`
    ],
    location: {
      '@type': 'Place',
      name: config.ceremonyGroom.venue,
      address: {
        '@type': 'PostalAddress',
        streetAddress: config.ceremonyGroom.address,
        addressLocality: 'Hà Nội',
        addressRegion: 'Hà Nội',
        addressCountry: 'VN'
      }
    },
    organizer: [
      {
        '@type': 'Person',
        name: config.groom.fullName,
        jobTitle: 'Chú Rể'
      },
      {
        '@type': 'Person',
        name: config.bride.fullName,
        jobTitle: 'Cô Dâu'
      }
    ],
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'VND',
      availability: 'https://schema.org/InStock',
      url: siteUrl
    }
  };

  const breadcrumbsSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Trang Chủ Thiệp Cưới',
        item: siteUrl
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: `${config.groom.name} & ${config.bride.name}`,
        item: `${siteUrl}/`
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJson(weddingEventSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJson(breadcrumbsSchema) }}
      />
    </>
  );
}
