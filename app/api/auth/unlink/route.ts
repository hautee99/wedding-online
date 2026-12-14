import { NextResponse } from 'next/server';
import { getSessionUser, setSessionCookie } from '@/lib/oauth';
import { unlinkSocialAccount } from '@/lib/usersStorage';

export async function POST(request: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json(
        { success: false, message: 'Bạn chưa đăng nhập.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { provider } = body;

    if (provider !== 'google' && provider !== 'facebook') {
      return NextResponse.json(
        { success: false, message: 'Nhà cung cấp không hợp lệ.' },
        { status: 400 }
      );
    }

    const { clientUser } = await unlinkSocialAccount(sessionUser.id, provider);
    await setSessionCookie(clientUser);

    return NextResponse.json({
      success: true,
      message: `Đã hủy liên kết tài khoản ${provider === 'google' ? 'Google' : 'Facebook'} thành công!`,
      user: clientUser,
    });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json(
      { success: false, message: error?.message || 'Lỗi khi hủy liên kết tài khoản.' },
      { status: 400 }
    );
  }
}
