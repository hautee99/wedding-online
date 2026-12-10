import { FieldValue, type Firestore } from 'firebase-admin/firestore';
import { AdminServiceError, normalizeSlug, requireAdminDb } from './adminWeddingService';
import { MAX_GUESTS, MAX_GUEST_NAME, guestCode, guestsOf, type GuestFormat, type GuestLink } from './guestLinks';

/**
 * Danh sách khách của thiệp nằm trong guestMap (mã trong link → tên có dấu), dùng chung cho
 * công cụ tạo link hàng loạt ở trang admin và mục "Link mời từng khách" ở trang sửa thiệp.
 */
const weddings = (db: Firestore) => db.collection('weddings');

export async function readGuests(rawSlug: unknown, db: Firestore = requireAdminDb()): Promise<GuestLink[]> {
  const doc = await weddings(db).doc(normalizeSlug(rawSlug)).get();
  if (!doc.exists) throw new AdminServiceError('Không tìm thấy thiệp này.', 404);
  return guestsOf(doc.data()?.guestMap);
}

/** Thêm khách vào danh sách đã lưu (khách cũ giữ nguyên để link đã gửi vẫn đúng tên). Trả cả danh sách sau khi lưu. */
export async function addGuests(rawSlug: unknown, raw: unknown, db: Firestore = requireAdminDb()): Promise<GuestLink[]> {
  const slug = normalizeSlug(rawSlug);
  const body = (raw && typeof raw === 'object' ? raw : {}) as { names?: unknown; format?: unknown };
  const format: GuestFormat = body.format === 'dash' || body.format === 'encoded' ? body.format : 'slug';
  const names = Array.isArray(body.names)
    ? [...new Set(body.names.filter((n): n is string => typeof n === 'string').map((n) => n.trim().slice(0, MAX_GUEST_NAME)).filter(Boolean))]
    : [];
  if (!names.length) throw new AdminServiceError('Bạn gõ ít nhất một tên khách nhé.', 422);
  if (names.length > MAX_GUESTS) throw new AdminServiceError(`Mỗi lần tạo tối đa ${MAX_GUESTS} khách.`, 422);
  const ref = weddings(db).doc(slug);
  return db.runTransaction(async (tx) => {
    const doc = await tx.get(ref);
    if (!doc.exists) throw new AdminServiceError('Không tìm thấy thiệp này.', 404);
    const map: Record<string, string> = { ...(doc.data()?.guestMap || {}) };
    for (const name of names) {
      const code = guestCode(name, format);
      if (code) map[code] = name;
    }
    if (Object.keys(map).length > 2000) throw new AdminServiceError('Thiệp đã có quá nhiều khách.', 422);
    tx.update(ref, { guestMap: map, updatedAt: FieldValue.serverTimestamp() });
    return guestsOf(map);
  });
}

/** Xoá một khách (mọi mã đang trỏ tới tên đó). Link đã gửi cho khách này sẽ không còn hiện đúng tên. */
export async function removeGuest(rawSlug: unknown, raw: unknown, db: Firestore = requireAdminDb()): Promise<GuestLink[]> {
  const slug = normalizeSlug(rawSlug);
  const name = typeof (raw as { name?: unknown })?.name === 'string' ? (raw as { name: string }).name.trim() : '';
  if (!name) throw new AdminServiceError('Thiếu tên khách cần xoá.', 422);
  const ref = weddings(db).doc(slug);
  return db.runTransaction(async (tx) => {
    const doc = await tx.get(ref);
    if (!doc.exists) throw new AdminServiceError('Không tìm thấy thiệp này.', 404);
    const map: Record<string, string> = { ...(doc.data()?.guestMap || {}) };
    for (const [code, n] of Object.entries(map)) if (n === name) delete map[code];
    tx.update(ref, { guestMap: map, updatedAt: FieldValue.serverTimestamp() });
    return guestsOf(map);
  });
}
