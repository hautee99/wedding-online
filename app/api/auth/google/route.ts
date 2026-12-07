import { NextResponse } from 'next/server';
import { getBaseUrl, createOAuthState } from '@/lib/oauth';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const returnTo = searchParams.get('returnTo') || '/';
  const action = searchParams.get('action') || 'login';

  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    const redirectUrl = new URL('/login', request.url);
    redirectUrl.searchParams.set('error', 'missing_google_credentials');
    redirectUrl.searchParams.set('provider', 'google');
    redirectUrl.searchParams.set('action', action);
    return NextResponse.redirect(redirectUrl);
  }

  const baseUrl = getBaseUrl(request);
  const redirectUri = `${baseUrl}/api/auth/callback/google`;

  const state = await createOAuthState(returnTo, action);

  const googleAuthUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  googleAuthUrl.searchParams.set('client_id', clientId);
  googleAuthUrl.searchParams.set('redirect_uri', redirectUri);
  googleAuthUrl.searchParams.set('response_type', 'code');
  googleAuthUrl.searchParams.set('scope', 'openid email profile');
  googleAuthUrl.searchParams.set('prompt', 'select_account');
  googleAuthUrl.searchParams.set('state', state);

  return NextResponse.redirect(googleAuthUrl.toString());
}
