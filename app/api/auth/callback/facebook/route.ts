import { NextResponse } from 'next/server';
import { getBaseUrl, setSessionCookie, getSessionUser, verifyOAuthState } from '@/lib/oauth';
import {
  getUserByProvider,
  getUserByEmail,
  createUser,
  linkSocialAccount,
} from '@/lib/usersStorage';
import type { LinkedSocialAccount } from '@/lib/auth';
import { toClientUser } from '@/lib/authServer';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const stateRaw = searchParams.get('state');
  const error = searchParams.get('error');

  const state = await verifyOAuthState(stateRaw);
  if (!state) {
    const errorUrl = new URL('/login', request.url);
    errorUrl.searchParams.set('error', 'invalid_oauth_state');
    return NextResponse.redirect(errorUrl);
  }
  const returnTo = state.returnTo;
  const isLinkingMode = state.action === 'link';

  if (error || !code) {
    const errorUrl = new URL('/login', request.url);
    errorUrl.searchParams.set('error', error || 'facebook_auth_failed');
    return NextResponse.redirect(errorUrl);
  }

  const appId = process.env.FACEBOOK_APP_ID;
  const appSecret = process.env.FACEBOOK_APP_SECRET;

  if (!appId || !appSecret) {
    const errorUrl = new URL('/login', request.url);
    errorUrl.searchParams.set('error', 'missing_facebook_credentials');
    return NextResponse.redirect(errorUrl);
  }

  const baseUrl = getBaseUrl(request);
  const redirectUri = `${baseUrl}/api/auth/callback/facebook`;

  try {
    // 1. Exchange code for Facebook Access Token
    const tokenUrl = new URL('https://graph.facebook.com/v19.0/oauth/access_token');
    tokenUrl.searchParams.set('client_id', appId);
    tokenUrl.searchParams.set('client_secret', appSecret);
    tokenUrl.searchParams.set('redirect_uri', redirectUri);
    tokenUrl.searchParams.set('code', code);

    const tokenResponse = await fetch(tokenUrl.toString());
    if (!tokenResponse.ok) {
      throw new Error('Failed to exchange Facebook token');
    }

    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;

    // 2. Fetch real Facebook User Profile
    const meUrl = new URL('https://graph.facebook.com/me');
    meUrl.searchParams.set('fields', 'id,name,email,picture.width(300).height(300)');
    meUrl.searchParams.set('access_token', accessToken);

    const meResponse = await fetch(meUrl.toString());
    if (!meResponse.ok) {
      throw new Error('Failed to fetch Facebook user profile');
    }

    const profile = await meResponse.json();
    const fbId = String(profile.id);
    const fbEmail = profile.email || '';
    const fbName = profile.name || 'Người dùng Facebook';
    const fbPicture = profile.picture?.data?.url || undefined;

    const socialData: LinkedSocialAccount = {
      provider: 'facebook',
      providerId: fbId,
      email: fbEmail,
      name: fbName,
      avatar: fbPicture,
      linkedAt: new Date().toISOString(),
    };

    // 3. Check if user is linking to currently active account
    const activeSession = await getSessionUser();
    // Chỉ liên kết vào tài khoản của phiên đăng nhập hiện tại (không tin userId từ client)
    const effectiveUserId = activeSession?.id;

    if (isLinkingMode && effectiveUserId) {
      const { clientUser } = await linkSocialAccount(effectiveUserId, socialData);
      await setSessionCookie(clientUser);

      const dest = new URL(returnTo, request.url);
      dest.searchParams.set('linked', 'facebook_success');
      return NextResponse.redirect(dest);
    }

    // 4. Login flow: Check if account is already linked to a web user
    let user = await getUserByProvider('facebook', fbId);

    if (user) {
      const clientUser = toClientUser(user);
      await setSessionCookie(clientUser);
      return NextResponse.redirect(new URL(returnTo, request.url));
    }

    // 5. Check if user exists by matching email
    if (fbEmail) {
      user = await getUserByEmail(fbEmail);
      if (user) {
        const { clientUser } = await linkSocialAccount(user.id, socialData);
        await setSessionCookie(clientUser);
        return NextResponse.redirect(new URL(returnTo, request.url));
      }
    }

    // 6. No existing account -> Create new web user linked to Facebook
    const newUser = await createUser({
      name: fbName,
      email: fbEmail || `facebook_${fbId}@thiepcuoi.local`,
      image: fbPicture,
      role: 'user',
      linkedAccount: socialData,
    });

    const clientUser = toClientUser(newUser);
    await setSessionCookie(clientUser);

    return NextResponse.redirect(new URL(returnTo, request.url));
  } catch (err) {
    console.error('Error during Facebook OAuth:', err);
    const errorUrl = new URL('/login', request.url);
    errorUrl.searchParams.set('error', 'facebook_profile_failed');
    return NextResponse.redirect(errorUrl);
  }
}
