import { NextResponse } from 'next/server';
import { getSessionUser, setSessionCookie, isDemoSocialLoginEnabled } from '@/lib/oauth';
import { linkSocialAccount } from '@/lib/usersStorage';
import { LinkedSocialAccount } from '@/lib/auth';

/** Liên kết GIẢ LẬP (hồ sơ do client khai báo) — chỉ bật khi dev. */
export async function POST(request: Request) {
  if (!isDemoSocialLoginEnabled()) {
    return NextResponse.json(
      { success: false, message: 'Vui lòng liên kết qua Google / Facebook chính thức.' },
      { status: 403 }
    );
  }

  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json(
        { success: false, message: 'Bạn cần đăng nhập tài khoản trên web trước khi liên kết.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { provider, providerId, email, name, avatar } = body;

    if (!provider || !providerId) {
      return NextResponse.json(
        { success: false, message: 'Thiếu thông tin tài khoản liên kết.' },
        { status: 400 }
      );
    }

    const linkedData: LinkedSocialAccount = {
      provider,
      providerId: String(providerId),
      email: email || undefined,
      name: name || (provider === 'google' ? 'Google Account' : 'Facebook Account'),
      avatar: avatar || undefined,
      linkedAt: new Date().toISOString(),
    };

    const { clientUser } = await linkSocialAccount(sessionUser.id, linkedData);
    await setSessionCookie(clientUser);

    return NextResponse.json({
      success: true,
      message: `Đã liên kết thành công tài khoản ${provider === 'google' ? 'Google' : 'Facebook'} với tài khoản web của bạn!`,
      user: clientUser,
    });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json(
      { success: false, message: error?.message || 'Lỗi khi liên kết tài khoản mạng xã hội.' },
      { status: 400 }
    );
  }
}
