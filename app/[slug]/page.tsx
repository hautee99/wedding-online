import { Metadata } from 'next';
import WeddingInvitationApp from '@/components/WeddingInvitationApp';
import JsonLd from '@/components/JsonLd';
import { resolveGuestName } from '@/lib/guestMapping';
import { getWeddingConfig, toPlainObject } from '@/lib/firebaseService';
import { SITE_URL } from '@/lib/site';
import { shareMetadata } from '@/lib/shareMeta';
import { renderInvitation } from '@/lib/templates';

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
    (typeof resolvedSearchParams.u === 'string' && resolvedSearchParams.u) ||
    null;

  return shareMetadata({
    config,
    guestName: resolveGuestName(rawGuest, config.guestMap),
    pageUrl: `${SITE_URL}/${encodeURIComponent(slug)}`,
    guestParam: rawGuest,
  });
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
        initialHtml={renderInvitation(config, guestName)}
        guestName={guestName}
        themeParam={themeParam}
        weddingId={slug}
      />
    </>
  );
}
