import { NextResponse } from 'next/server';
import { previewHtml } from '@/lib/homePreview';

/** Thiệp xem thử ở trang chủ: mọi tham số đều được làm sạch trong previewHtml, nên kết quả lưu đệm được ở CDN. */
export const runtime = 'nodejs';

/**
 * Trình duyệt luôn hỏi lại máy chủ (max-age=0) để sửa mẫu là thấy ngay; CDN của Vercel giữ bản dựng sẵn
 * và tự xoá khi có bản deploy mới. Khi chạy dev thì không lưu đệm gì.
 */
const CACHE = process.env.NODE_ENV === 'production'
  ? 'public, max-age=0, must-revalidate, s-maxage=86400, stale-while-revalidate=604800'
  : 'no-store';

export function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const get = (k: string) => (q.get(k) || '').slice(0, 40);
  const html = previewHtml(get('groom'), get('bride'), get('date'), (get('template') || get('mau')) || undefined, get('tone') || undefined);
  return NextResponse.json(
    { html },
    { headers: { 'Cache-Control': CACHE, 'X-Content-Type-Options': 'nosniff' } },
  );
}
