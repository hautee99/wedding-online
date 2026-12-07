import { NextResponse } from 'next/server';
import { getBaseUrl, createOAuthState } from '@/lib/oauth';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const returnTo = searchParams.get('returnTo') || '/';
  const action = searchParams.get('action') || 'login';

  const appId = process.env.FACEBOOK_APP_ID;
  if (!appId) {
    const redirectUrl = new URL('/login', request.url);
    redirectUrl.searchParams.set('error', 'missing_facebook_credentials');
    redirectUrl.searchParams.set('provider', 'facebook');
    redirectUrl.searchParams.set('action', action);
    return NextResponse.redirect(redirectUrl);
  }

  const baseUrl = getBaseUrl(request);
  const redirectUri = `${baseUrl}/api/auth/callback/facebook`;

  const state = await createOAuthState(returnTo, action);

  const fbAuthUrl = new URL('https://www.facebook.com/v19.0/dialog/oauth');
  fbAuthUrl.searchParams.set('client_id', appId);
  fbAuthUrl.searchParams.set('redirect_uri', redirectUri);
  fbAuthUrl.searchParams.set('scope', 'email,public_profile');
  fbAuthUrl.searchParams.set('state', state);

  return NextResponse.redirect(fbAuthUrl.toString());
}
