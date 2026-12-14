import { NextResponse } from 'next/server';
import { createUser, getUserByEmail } from '@/lib/usersStorage';
import { toClientUser, isEmailAdmin } from '@/lib/authServer';
import { setSessionCookie } from '@/lib/oauth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, password, phone } = body;

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json(
        { success: false, message: 'Địa chỉ email không hợp lệ.' },
        { status: 400 }
      );
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return NextResponse.json(
        { success: false, message: 'Mật khẩu phải có tối thiểu 6 ký tự.' },
        { status: 400 }
      );
    }

    // Không cho đăng ký bằng email admin khi chưa xác minh quyền sở hữu email
    if (isEmailAdmin(email)) {
      return NextResponse.json(
        { success: false, message: 'Email quản trị chỉ được đăng nhập bằng Google.' },
        { status: 403 }
      );
    }

    const existing = await getUserByEmail(email);
    if (existing) {
      return NextResponse.json(
        { success: false, message: 'Email này đã được sử dụng. Vui lòng đăng nhập hoặc chọn Quên mật khẩu.' },
        { status: 400 }
      );
    }

    const newUser = await createUser({
      name: name && name.trim() ? name.trim() : email.split('@')[0],
      email: email.trim().toLowerCase(),
      password: password.trim(),
      phone: phone || '',
      role: 'user',
    });

    const clientUser = toClientUser(newUser);
    await setSessionCookie(clientUser);

    return NextResponse.json({
      success: true,
      message: 'Đăng ký tài khoản thành công!',
      user: clientUser,
    });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json(
      { success: false, message: error?.message || 'Có lỗi xảy ra khi tạo tài khoản.' },
      { status: 500 }
    );
  }
}
