import { randomBytes } from 'crypto';
import { FieldValue, type Firestore } from 'firebase-admin/firestore';
import { AdminServiceError, normalizeSlug, requireAdminDb } from './adminWeddingService';
import { generateWeddingSlug } from './guestMapping';
import { MAX_WEDDINGS, fromConfig, parseMyWedding, toConfig, type MyWedding } from './myWedding';
import type { WeddingConfig } from './types';

/**
 * Thiệp do cặp đôi tự làm. Chủ thiệp nằm ở collection riêng `weddingOwners`,
 * vì tài liệu trong `weddings` ai cũng đọc được.
 */
const owners = (db: Firestore) => db.collection('weddingOwners');
const weddings = (db: Firestore) => db.collection('weddings');

export interface MyWeddingItem { slug: string; groom: string; bride: string; date: string }

/** Chỉ nhận ảnh đã tải lên thư mục của chính thiệp này. */
export function ownPhoto(slug: string) {
  const prefix = `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/`;
  return (src: string) => src.startsWith(prefix) && src.includes(`/weddings/${slug}/`) && /^[\w:/.%-]+$/.test(src) && !src.includes('..');
}

function check(raw: unknown, allow: (s: string) => boolean): MyWedding {
  const { value, errors } = parseMyWedding(raw, allow);
  const first = Object.values(errors)[0];
  if (first) throw new AdminServiceError(first, 422);
  return value;
}

/** 404 cho cả "không có" lẫn "không phải của bạn", để không dò được thiệp người khác. */
export async function assertOwner(uid: string, rawSlug: unknown, db: Firestore = requireAdminDb()): Promise<string> {
  const slug = normalizeSlug(rawSlug);
  const owner = await owners(db).doc(slug).get();
  if (!owner.exists || owner.data()?.uid !== uid) throw new AdminServiceError('Không tìm thấy thiệp này trong tài khoản của bạn.', 404);
  return slug;
}

export async function listMine(uid: string, db: Firestore = requireAdminDb()): Promise<MyWeddingItem[]> {
  const snap = await owners(db).where('uid', '==', uid).get();
  const docs = await Promise.all(snap.docs.map((d) => weddings(db).doc(d.id).get()));
  return docs.filter((d) => d.exists).map((d) => {
    const c = d.data() as WeddingConfig;
    return { slug: d.id, groom: c.groom?.name || '', bride: c.bride?.name || '', date: (c.weddingDate || '').slice(0, 10) };
  });
}

export async function createMine(uid: string, raw: unknown, db: Firestore = requireAdminDb()): Promise<string> {
  const w = check(raw, () => false);
  const base = normalizeSlug(generateWeddingSlug(w.groom.name, w.bride.name, w.date).replace(/^-+/, '').slice(0, 70) || 'thiep');
  return db.runTransaction(async (tx) => {
    const mine = await tx.get(owners(db).where('uid', '==', uid));
    if (mine.size >= MAX_WEDDINGS) throw new AdminServiceError(`Mỗi tài khoản tạo được tối đa ${MAX_WEDDINGS} thiệp.`, 409);
    for (const slug of [base, `${base}-${randomBytes(2).toString('hex')}`, `${base}-${randomBytes(4).toString('hex')}`]) {
      const [doc, owner] = await Promise.all([tx.get(weddings(db).doc(slug)), tx.get(owners(db).doc(slug))]);
      if (doc.exists || owner.exists) continue;
      tx.create(weddings(db).doc(slug), { ...toConfig(w), createdAt: FieldValue.serverTimestamp() });
      tx.create(owners(db).doc(slug), { uid, createdAt: FieldValue.serverTimestamp() });
      return slug;
    }
    throw new AdminServiceError('Chưa tạo được đường dẫn cho thiệp, bạn thử lại nhé.', 409);
  });
}

export async function readMine(uid: string, rawSlug: unknown, db: Firestore = requireAdminDb()): Promise<MyWedding> {
  const slug = await assertOwner(uid, rawSlug, db);
  const doc = await weddings(db).doc(slug).get();
  if (!doc.exists) throw new AdminServiceError('Thiệp này không còn nữa.', 404);
  return fromConfig(doc.data() as WeddingConfig);
}

export async function saveMine(uid: string, rawSlug: unknown, raw: unknown, db: Firestore = requireAdminDb()): Promise<MyWedding> {
  const slug = await assertOwner(uid, rawSlug, db);
  const w = check(raw, ownPhoto(slug));
  // Danh sách khách (guestMap) do mục Link mời từng khách quản lý riêng: lưu thiệp không được xoá nó
  const { guestMap: _guests, ...config } = toConfig(w);
  await weddings(db).doc(slug).update({ ...config, updatedAt: FieldValue.serverTimestamp() });
  return w;
}
