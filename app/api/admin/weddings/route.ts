import { NextResponse } from 'next/server';
import { getAdminSessionUser } from '@/lib/oauth';
import {
  AdminServiceError,
  adminCreateWedding,
  adminUpdateWedding,
  adminSaveWeddingConfig,
  adminDeleteWedding,
} from '@/lib/adminWeddingService';

export const runtime = 'nodejs';

function errorResponse(err: unknown) {
  if (err instanceof AdminServiceError) {
    return NextResponse.json({ success: false, message: err.message }, { status: err.status });
  }
  console.error('Lỗi API admin/weddings:', err);
  return NextResponse.json({ success: false, message: 'Có lỗi xảy ra khi ghi dữ liệu thiệp cưới.' }, { status: 500 });
}

async function forbidden() {
  if (await getAdminSessionUser()) return null;
  return NextResponse.json({ success: false, message: 'Chỉ quản trị viên mới được chỉnh sửa thiệp cưới.' }, { status: 403 });
}

/** Tạo thiệp mới: { slug, data } */
export async function POST(request: Request) {
  const denied = await forbidden();
  if (denied) return denied;
  try {
    const { slug, data } = await request.json();
    const config = await adminCreateWedding(slug, data);
    return NextResponse.json({ success: true, data: config });
  } catch (err) {
    return errorResponse(err);
  }
}

/**
 * Cập nhật thiệp:
 *  - { mode: 'update', oldSlug, newSlug, data } — merge từng phần, hỗ trợ đổi slug
 *  - { mode: 'save', slug, config } — lưu cấu hình (null ở cấp cao nhất = xoá trường)
 */
export async function PUT(request: Request) {
  const denied = await forbidden();
  if (denied) return denied;
  try {
    const body = await request.json();
    if (body?.mode === 'update') {
      const config = await adminUpdateWedding(body.oldSlug, body.newSlug, body.data);
      return NextResponse.json({ success: true, data: config });
    }
    await adminSaveWeddingConfig(body?.slug, body?.config);
    return NextResponse.json({ success: true });
  } catch (err) {
    return errorResponse(err);
  }
}

/** Xoá thiệp: ?slug=... */
export async function DELETE(request: Request) {
  const denied = await forbidden();
  if (denied) return denied;
  try {
    const slug = new URL(request.url).searchParams.get('slug');
    await adminDeleteWedding(slug);
    return NextResponse.json({ success: true });
  } catch (err) {
    return errorResponse(err);
  }
}
