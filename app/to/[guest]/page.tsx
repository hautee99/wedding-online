import { Metadata } from 'next';
import WeddingInvitationApp from '@/components/WeddingInvitationApp';
import JsonLd from '@/components/JsonLd';
import { DEFAULT_CONFIG } from '@/lib/defaultData';
import { resolveGuestName } from '@/lib/guestMapping';

interface GuestPageProps {
  params: Promise<{ guest: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export async function generateMetadata({ params }: GuestPageProps): Promise<Metadata> {
  const { guest } = await params;
  const guestName = resolveGuestName(guest, DEFAULT_CONFIG.guestMap);
  const couple = `${DEFAULT_CONFIG.groom.name} & ${DEFAULT_CONFIG.bride.name}`;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://dungautomation-dev.github.io/thiepcuoionline';
  const pageUrl = `${siteUrl}/to/${encodeURIComponent(guest)}`;

  const title = `Kính mời ${guestName} - Thiệp Cưới ${couple} 💍✨`;
  const description = `Trân trọng kính mời ${guestName} đến tham dự lễ thành hôn của ${DEFAULT_CONFIG.groom.fullName} & ${DEFAULT_CONFIG.bride.fullName}. Chạm mở thiệp mời và thông tin hôn lễ.`;

  return {
    title,
    description,
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      title,
      description,
      url: pageUrl,
      images: [
        {
          url: DEFAULT_CONFIG.images.hero,
          width: 1200,
          height: 630,
          alt: `Ảnh Cưới ${couple}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [DEFAULT_CONFIG.images.hero],
    },
  };
}

export default async function GuestPage({ params, searchParams }: GuestPageProps) {
  const { guest } = await params;
  const resolvedSearchParams = await searchParams;
  const themeParam = typeof resolvedSearchParams.theme === 'string' ? resolvedSearchParams.theme : undefined;
  const guestName = resolveGuestName(guest, DEFAULT_CONFIG.guestMap);

  return (
    <>
      <JsonLd config={DEFAULT_CONFIG} guestName={guestName} />
      <WeddingInvitationApp
        initialConfig={DEFAULT_CONFIG}
        guestName={guestName}
        themeParam={themeParam}
      />
    </>
  );
}
