import { NextResponse } from 'next/server';
import { getBaseUrl, setSessionCookie, getSessionUser, verifyOAuthState } from '@/lib/oauth';
import {
  getUserByProvider,
  getUserByEmail,
  createUser,
  linkSocialAccount,
} from '@/lib/usersStorage';
import type { LinkedSocialAccount } from '@/lib/auth';
import { toClientUser, isEmailAdmin } from '@/lib/authServer';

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
    errorUrl.searchParams.set('error', error || 'google_auth_failed');
    return NextResponse.redirect(errorUrl);
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    const errorUrl = new URL('/login', request.url);
    errorUrl.searchParams.set('error', 'missing_google_credentials');
    return NextResponse.redirect(errorUrl);
  }

  const baseUrl = getBaseUrl(request);
  const redirectUri = `${baseUrl}/api/auth/callback/google`;

  try {
    // 1. Exchange code for Google Access Token
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenResponse.ok) {
      const errText = await tokenResponse.text();
      console.error('Google token exchange error:', errText);
      const errorUrl = new URL('/login', request.url);
      errorUrl.searchParams.set('error', 'token_exchange_failed');
      return NextResponse.redirect(errorUrl);
    }

    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;

    // 2. Fetch real Google User Profile
    const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!userInfoResponse.ok) {
      throw new Error('Failed to fetch userinfo from Google');
    }

    const profile = await userInfoResponse.json();
    const googleSub = String(profile.sub);
    const googleEmail = profile.email || '';
    const googleName = profile.name || 'Người dùng Google';
    const googlePicture = profile.picture || undefined;

    const adminGoogle = profile.email_verified === true && isEmailAdmin(googleEmail);

    const socialData: LinkedSocialAccount = {
      provider: 'google',
      providerId: googleSub,
      email: googleEmail,
      name: googleName,
      avatar: googlePicture,
      linkedAt: new Date().toISOString(),
    };

    // 3. Check if user is linking to currently active account
    const activeSession = await getSessionUser();
    // Chỉ liên kết vào tài khoản của phiên đăng nhập hiện tại (không tin userId từ client)
    const effectiveUserId = activeSession?.id;

    if (isLinkingMode && effectiveUserId) {
      const { clientUser } = await linkSocialAccount(effectiveUserId, socialData);
      await setSessionCookie(clientUser, { adminGoogle });

      const dest = new URL(returnTo, request.url);
      dest.searchParams.set('linked', 'google_success');
      return NextResponse.redirect(dest);
    }

    // 4. Login flow: Check if account is already linked to a web user
    let user = await getUserByProvider('google', googleSub);

    if (user) {
      // Found web account linked to this Google profile
      const clientUser = toClientUser(user);
      await setSessionCookie(clientUser, { adminGoogle });
      return NextResponse.redirect(new URL(returnTo, request.url));
    }

    // 5. Check if user exists by matching email
    // Chỉ tự liên kết theo email khi Google xác nhận email đã được xác minh
    if (googleEmail && profile.email_verified === true) {
      user = await getUserByEmail(googleEmail);
      if (user) {
        // Automatically link this Google account to the existing web account
        const { clientUser } = await linkSocialAccount(user.id, socialData);
        await setSessionCookie(clientUser, { adminGoogle });
        return NextResponse.redirect(new URL(returnTo, request.url));
      }
    }

    // 6. No existing account -> Create new web user linked to Google
    const newUser = await createUser({
      name: googleName,
      // Email chưa xác minh không được dùng làm email tài khoản (tránh chiếm email admin)
      email: googleEmail && profile.email_verified === true ? googleEmail : `google_${googleSub}@thiepcuoi.local`,
      image: googlePicture,
      role: 'user',
      linkedAccount: socialData,
    });

    const clientUser = toClientUser(newUser);
    await setSessionCookie(clientUser, { adminGoogle });

    return NextResponse.redirect(new URL(returnTo, request.url));
  } catch (err) {
    console.error('Error during Google OAuth:', err);
    const errorUrl = new URL('/login', request.url);
    errorUrl.searchParams.set('error', 'google_profile_failed');
    return NextResponse.redirect(errorUrl);
  }
}
