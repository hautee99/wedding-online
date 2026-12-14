import { NextResponse } from 'next/server';
import {
  getUserByProvider,
  getUserByEmail,
  createUser,
  linkSocialAccount,
} from '@/lib/usersStorage';
import type { LinkedSocialAccount } from '@/lib/auth';
import { toClientUser } from '@/lib/authServer';
import { setSessionCookie, isDemoSocialLoginEnabled } from '@/lib/oauth';

/**
 * Đăng nhập mạng xã hội GIẢ LẬP: hồ sơ do client tự khai báo, không được xác minh.
 * Chỉ bật khi dev (hoặc ALLOW_DEMO_SOCIAL_LOGIN=true). Production dùng
 * /api/auth/google và /api/auth/facebook (OAuth thật).
 */
export async function POST(request: Request) {
  if (!isDemoSocialLoginEnabled()) {
    return NextResponse.json(
      { success: false, message: 'Vui lòng đăng nhập bằng Google / Facebook chính thức.' },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const { provider, providerId, email, name, avatar } = body;

    if (!provider || !providerId) {
      return NextResponse.json(
        { success: false, message: 'Thiếu thông tin nhà cung cấp OAuth.' },
        { status: 400 }
      );
    }

    const linkedData: LinkedSocialAccount = {
      provider,
      providerId: String(providerId),
      email: email || undefined,
      name: name || (provider === 'google' ? 'Người dùng Google' : 'Người dùng Facebook'),
      avatar: avatar || undefined,
      linkedAt: new Date().toISOString(),
    };

    // 1. Check if user already linked this social account
    let user = await getUserByProvider(provider, String(providerId));

    if (user) {
      // Existing linked account -> log in!
      const clientUser = toClientUser(user);
      await setSessionCookie(clientUser);
      return NextResponse.json({
        success: true,
        message: `Đăng nhập thành công với tài khoản ${provider === 'google' ? 'Google' : 'Facebook'}!`,
        user: clientUser,
      });
    }

    // 2. Check if user exists by matching email
    if (email) {
      user = await getUserByEmail(email);
      if (user) {
        // Link this social account to the existing user!
        const { clientUser } = await linkSocialAccount(user.id, linkedData);
        await setSessionCookie(clientUser);
        return NextResponse.json({
          success: true,
          message: `Đã tự động liên kết tài khoản ${provider === 'google' ? 'Google' : 'Facebook'} với tài khoản web (${user.email}) và đăng nhập thành công!`,
          user: clientUser,
        });
      }
    }

    // 3. Brand new user -> Create new web account linked to this provider
    const newUser = await createUser({
      name: linkedData.name || (email ? email.split('@')[0] : 'Khách quý'),
      email: email || `${provider}_${providerId}@thiepcuoi.local`,
      image: linkedData.avatar,
      role: 'user',
      linkedAccount: linkedData,
    });

    const clientUser = toClientUser(newUser);
    await setSessionCookie(clientUser);

    return NextResponse.json({
      success: true,
      message: `Đã khởi tạo tài khoản web mới liên kết với ${provider === 'google' ? 'Google' : 'Facebook'} thành công!`,
      user: clientUser,
      isNewUser: true,
    });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json(
      { success: false, message: error?.message || 'Lỗi xác thực mạng xã hội.' },
      { status: 500 }
    );
  }
}
