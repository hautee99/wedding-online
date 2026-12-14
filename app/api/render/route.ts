import { NextResponse } from 'next/server';
import { renderInvitation } from '@/lib/templates';
import type { WeddingConfig } from '@/lib/types';

/**
 * Dựng HTML một tấm thiệp từ cấu hình gửi lên (trang thiệp khách khi cặp đôi sửa thiệp, trình sửa thiệp).
 * Trả JSON chứ không trả text/html, để đường dẫn này không bao giờ tự hiện thành trang trên tên miền.
 */
export const runtime = 'nodejs';

const MAX_BYTES = 1_000_000;
const HEADERS = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
const fail = (status: number, error: string) => NextResponse.json({ error }, { status, headers: HEADERS });

export async function POST(req: Request) {
  if (!(req.headers.get('content-type') || '').includes('application/json')) return fail(415, 'Cần gửi JSON');
  const text = await req.text();
  if (text.length > MAX_BYTES) return fail(413, 'Dữ liệu quá lớn');

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return fail(400, 'JSON không hợp lệ');
  }
  const { config, guest } = (body && typeof body === 'object' ? body : {}) as { config?: unknown; guest?: unknown };
  if (!config || typeof config !== 'object' || Array.isArray(config)) return fail(400, 'Thiếu cấu hình thiệp');
  const name = typeof guest === 'string' && guest.trim() ? guest.trim().slice(0, 80) : 'Quý Khách';

  try {
    return NextResponse.json({ html: renderInvitation(config as WeddingConfig, name) }, { headers: HEADERS });
  } catch (err) {
    console.error('Không dựng được thiệp:', err);
    return fail(422, 'Cấu hình thiệp không dựng được');
  }
}
