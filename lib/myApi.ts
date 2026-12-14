import { NextResponse } from 'next/server';
import { AdminServiceError } from './adminWeddingService';
import type { ClientUser } from './auth';
import { getAdminSessionUser, getSessionUser } from './oauth';

export const EDIT_CLOSED = 'Hiện thiệp do chúng tôi làm giúp. Bạn liên hệ để gửi ảnh và thông tin, chúng tôi sẽ sửa thiệp cho bạn.';

/** Bọc API của cặp đôi: bắt đăng nhập, chặn gọi từ trang khác, trả lỗi bằng lời dễ hiểu. */
export const withOwner = (request: Request, run: (user: ClientUser) => Promise<unknown>) => guarded(request, run, false);

/** Như withOwner nhưng người dùng thường cũng được gửi (POST): dùng cho yêu cầu "Tạo thiệp nhanh". */
export const withUser = (request: Request, run: (user: ClientUser) => Promise<unknown>) => guarded(request, run, false, true);

/** Như withOwner nhưng chỉ cho tài khoản admin. */
export const withAdmin = (request: Request, run: (user: ClientUser) => Promise<unknown>) => guarded(request, run, true);

async function guarded(request: Request, run: (user: ClientUser) => Promise<unknown>, admin: boolean, userWrites = false) {
  try {
    if (request.method !== 'GET') {
      const origin = request.headers.get('origin');
      const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
      if (!origin || !host || new URL(origin).host !== host) throw new AdminServiceError('Yêu cầu không hợp lệ.', 403);
    }
    const user = admin ? await getAdminSessionUser() : await getSessionUser();
    if (!user) throw new AdminServiceError(admin ? 'Chỉ admin mới sửa được thiệp. Bạn đăng nhập bằng tài khoản admin nhé.' : 'Bạn cần đăng nhập để làm tiếp.', admin ? 403 : 401);
    // Tạm thời chỉ admin làm và sửa thiệp; cặp đôi chỉ xem được thiệp của mình
    if (!admin && !userWrites && request.method !== 'GET' && !user.isAdmin) throw new AdminServiceError(EDIT_CLOSED, 403);
    return NextResponse.json({ success: true, data: await run(user) }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    if (err instanceof AdminServiceError) {
      const message = err.status === 503 ? 'Trang chưa bật phần lưu thiệp. Nội dung bạn gõ vẫn giữ trên máy này.' : err.message;
      return NextResponse.json({ success: false, message }, { status: err.status });
    }
    if (err instanceof SyntaxError) return NextResponse.json({ success: false, message: 'Dữ liệu gửi lên không đúng.' }, { status: 400 });
    console.error('Lỗi API thiệp của tôi:', err);
    return NextResponse.json({ success: false, message: 'Chưa làm được, bạn thử lại sau ít phút.' }, { status: 500 });
  }
}

export async function readJson(request: Request): Promise<unknown> {
  const text = await request.text();
  if (text.length > 60_000) throw new AdminServiceError('Nội dung quá dài.', 413);
  return JSON.parse(text);
}
