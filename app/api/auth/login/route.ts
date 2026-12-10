import { NextResponse } from 'next/server';
import { getUserByEmail, updateUser } from '@/lib/usersStorage';
import { hashPassword, verifyPassword } from '@/lib/password';
import { toClientUser, isEmailAdmin } from '@/lib/auth';
import { setSessionCookie } from '@/lib/oauth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: 'Vui lòng nhập đầy đủ email và mật khẩu.' },
        { status: 400 }
      );
    }

    if (isEmailAdmin(email)) {
      return NextResponse.json(
        { success: false, message: 'Tài khoản quản trị chỉ đăng nhập bằng Google.' },
        { status: 403 }
      );
    }

    const user = getUserByEmail(email);
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Tài khoản không tồn tại. Vui lòng đăng ký mới hoặc đăng nhập bằng Google / Facebook.' },
        { status: 401 }
      );
    }

    // If user registered solely with Google/Facebook and never set a password
    if (!user.password && user.linkedAccounts && user.linkedAccounts.length > 0) {
      const providers = user.linkedAccounts.map((l) => l.provider).join(' hoặc ');
      return NextResponse.json(
        {
          success: false,
          message: `Tài khoản này được đăng ký thông qua ${providers}. Vui lòng đăng nhập bằng nút ${providers} tương ứng!`,
        },
        { status: 401 }
      );
    }

    const { valid, needsRehash } = verifyPassword(String(password), user.password);
    if (!valid) {
      return NextResponse.json(
        { success: false, message: 'Email hoặc mật khẩu không chính xác. Vui lòng thử lại!' },
        { status: 401 }
      );
    }

    // Nâng cấp mật khẩu cũ lưu plaintext sang hash
    if (needsRehash) {
      updateUser(user.id, { password: hashPassword(String(password)) });
    }

    const clientUser = toClientUser(user);
    await setSessionCookie(clientUser);

    return NextResponse.json({
      success: true,
      message: 'Đăng nhập thành công!',
      user: clientUser,
    });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json(
      { success: false, message: error?.message || 'Có lỗi xảy ra khi đăng nhập.' },
      { status: 500 }
    );
  }
}
