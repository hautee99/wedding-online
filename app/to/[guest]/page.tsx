import { Metadata } from 'next';
import WeddingInvitationApp from '@/components/WeddingInvitationApp';
import JsonLd from '@/components/JsonLd';
import { DEFAULT_CONFIG } from '@/lib/defaultData';
import { resolveGuestName } from '@/lib/guestMapping';
import { SITE_URL } from '@/lib/site';
import { shareMetadata } from '@/lib/shareMeta';
import { renderInvitation } from '@/lib/templates';

interface GuestPageProps {
  params: Promise<{ guest: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export async function generateMetadata({ params }: GuestPageProps): Promise<Metadata> {
  const { guest } = await params;
  return shareMetadata({
    config: DEFAULT_CONFIG,
    guestName: resolveGuestName(guest, DEFAULT_CONFIG.guestMap),
    pageUrl: `${SITE_URL}/to/${encodeURIComponent(guest)}`,
  });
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
        initialHtml={renderInvitation(DEFAULT_CONFIG, guestName)}
        guestName={guestName}
        themeParam={themeParam}
      />
    </>
  );
}
