import { Metadata } from 'next';
import WeddingInvitationApp from '@/components/WeddingInvitationApp';
import JsonLd from '@/components/JsonLd';
import { resolveGuestName } from '@/lib/guestMapping';
import { getWeddingConfig, toPlainObject } from '@/lib/firebaseService';

interface WeddingSlugPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export async function generateMetadata({ params, searchParams }: WeddingSlugPageProps): Promise<Metadata> {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  const config = await getWeddingConfig(slug);

  const rawGuest =
    (typeof resolvedSearchParams.to === 'string' && resolvedSearchParams.to) ||
    (typeof resolvedSearchParams.guest === 'string' && resolvedSearchParams.guest) ||
    null;

  const guestName = resolveGuestName(rawGuest, config.guestMap);
  const couple = `${config.groom.name} & ${config.bride.name}`;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const pageUrl = `${siteUrl}/${encodeURIComponent(slug)}`;

  const title = `Kính mời ${guestName} - Thiệp Cưới ${couple} 💍✨`;
  const description = `Trân trọng kính mời ${guestName} đến tham dự lễ thành hôn của ${config.groom.fullName} & ${config.bride.fullName}. Chạm mở thiệp mời và thông tin hôn lễ.`;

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
          url: config.images.hero || '/assets/images/wedding-hero.jpg',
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
      images: [config.images.hero || '/assets/images/wedding-hero.jpg'],
    },
  };
}

export default async function WeddingSlugPage({ params, searchParams }: WeddingSlugPageProps) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;

  const rawGuest =
    (typeof resolvedSearchParams.to === 'string' && resolvedSearchParams.to) ||
    (typeof resolvedSearchParams.guest === 'string' && resolvedSearchParams.guest) ||
    (typeof resolvedSearchParams.u === 'string' && resolvedSearchParams.u) ||
    null;

  const themeParam = typeof resolvedSearchParams.theme === 'string' ? resolvedSearchParams.theme : undefined;
  const rawConfig = await getWeddingConfig(slug);
  const config = toPlainObject(rawConfig);
  const guestName = resolveGuestName(rawGuest, config.guestMap);

  return (
    <>
      <JsonLd config={config} guestName={guestName} />
      <WeddingInvitationApp
        initialConfig={config}
        guestName={guestName}
        themeParam={themeParam}
        weddingId={slug}
      />
    </>
  );
}
