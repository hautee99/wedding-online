import { NextResponse } from 'next/server';
import { getSessionUser, setSessionCookie } from '@/lib/oauth';
import { updateUser } from '@/lib/usersStorage';
import { toClientUser } from '@/lib/authServer';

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
    const { name, phone, image } = body;

    const updates: Record<string, string> = {};
    if (typeof name === 'string' && name.trim()) {
      updates.name = name.trim();
    }
    if (typeof phone === 'string') {
      updates.phone = phone.trim();
    }
    if (typeof image === 'string' && image.trim()) {
      updates.image = image.trim();
    }

    const updated = await updateUser(sessionUser.id, updates);
    const clientUser = toClientUser(updated);
    await setSessionCookie(clientUser);

    return NextResponse.json({
      success: true,
      message: 'Cập nhật hồ sơ tài khoản thành công!',
      user: clientUser,
    });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json(
      { success: false, message: error?.message || 'Lỗi khi cập nhật hồ sơ.' },
      { status: 500 }
    );
  }
}
