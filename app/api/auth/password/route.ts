import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/oauth';
import { getUserById, updateUser } from '@/lib/usersStorage';
import { hashPassword, verifyPassword } from '@/lib/password';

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
    const { currentPassword, newPassword } = body;

    if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 6) {
      return NextResponse.json(
        { success: false, message: 'Mật khẩu mới phải có tối thiểu 6 ký tự.' },
        { status: 400 }
      );
    }

    const fullUser = await getUserById(sessionUser.id);
    if (!fullUser) {
      return NextResponse.json(
        { success: false, message: 'Không tìm thấy tài khoản.' },
        { status: 404 }
      );
    }

    // If user already had a password, verify currentPassword
    if (fullUser.password && fullUser.password.length > 0) {
      if (!currentPassword || !verifyPassword(String(currentPassword), fullUser.password).valid) {
        return NextResponse.json(
          { success: false, message: 'Mật khẩu hiện tại không đúng.' },
          { status: 400 }
        );
      }
    }

    await updateUser(sessionUser.id, { password: hashPassword(newPassword) });

    return NextResponse.json({
      success: true,
      message: 'Cập nhật mật khẩu thành công!',
    });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json(
      { success: false, message: error?.message || 'Lỗi khi cập nhật mật khẩu.' },
      { status: 500 }
    );
  }
}
