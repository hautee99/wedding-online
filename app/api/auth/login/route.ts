import { NextResponse } from 'next/server';
import { getUserByEmail, updateUser } from '@/lib/usersStorage';
import { createHash, timingSafeEqual } from 'crypto';
import { hashPassword, verifyPassword } from '@/lib/password';
import { toClientUser, isEmailAdmin } from '@/lib/authServer';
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

    if (isEmailAdmin(email)) return adminLogin(request, String(email), String(password));

    const user = await getUserByEmail(email);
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
      await updateUser(user.id, { password: hashPassword(String(password)) });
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

/**
 * Admin đăng nhập bằng mật khẩu riêng của web (không phải mật khẩu Gmail: web không kiểm tra được mật khẩu Google).
 * Mật khẩu đặt ở biến môi trường ADMIN_PASSWORD (ít nhất 12 ký tự). Để trống thì admin vẫn chỉ đăng nhập bằng Google.
 * Sai 5 lần thì khoá 15 phút.
 */
const FAILS = new Map<string, { n: number; until: number }>();
const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000;
const MIN_LEN = 12;

/** So khớp không lộ thời gian: băm cả hai về cùng độ dài rồi so. */
const same = (a: string, b: string) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());

async function adminLogin(request: Request, email: string, password: string) {
  const secret = process.env.ADMIN_PASSWORD || '';
  if (secret.length < MIN_LEN) {
    return NextResponse.json({ success: false, message: 'Tài khoản quản trị đăng nhập bằng Google.' }, { status: 403 });
  }
  const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';
  const key = `${ip}|${email.trim().toLowerCase()}`;
  const now = Date.now();
  const rec = FAILS.get(key);
  if (rec && rec.until > now) {
    const min = Math.ceil((rec.until - now) / 60000);
    return NextResponse.json({ success: false, message: `Sai mật khẩu quá nhiều lần. Thử lại sau ${min} phút hoặc đăng nhập bằng Google.` }, { status: 429 });
  }
  if (!same(password, secret)) {
    const n = (rec && rec.until <= now && rec.n >= MAX_FAILS ? 0 : rec?.n || 0) + 1;
    FAILS.set(key, { n, until: n >= MAX_FAILS ? now + LOCK_MS : 0 });
    return NextResponse.json({ success: false, message: 'Email hoặc mật khẩu không chính xác. Vui lòng thử lại!' }, { status: 401 });
  }
  FAILS.delete(key);
  const user = await getUserByEmail(email);
  if (!user) {
    return NextResponse.json({ success: false, message: 'Tài khoản quản trị chưa có trên máy chủ này: đăng nhập bằng Google một lần trước nhé.' }, { status: 403 });
  }
  const clientUser = toClientUser(user);
  await setSessionCookie(clientUser, { admin: true });
  return NextResponse.json({ success: true, message: 'Đăng nhập thành công!', user: clientUser });
}
