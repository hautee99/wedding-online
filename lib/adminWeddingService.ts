import { FieldValue, Firestore } from 'firebase-admin/firestore';
import { getAdminDb } from './firebaseAdmin';
import { DEFAULT_CONFIG } from './defaultData';
import { WeddingConfig } from './types';
import { getErrorCode } from './errors';

/**
 * Các thao tác GHI Firestore dành cho quản trị viên, chạy phía server qua Admin SDK.
 * Nơi gọi (API route) phải kiểm tra quyền admin trước.
 */

const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,79}$/;

export class AdminServiceError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

export function requireAdminDb(): Firestore {
  const db = getAdminDb();
  if (!db) {
    throw new AdminServiceError(
      process.env.FIREBASE_SERVICE_ACCOUNT_KEY?.trim()
        ? 'FIREBASE_SERVICE_ACCOUNT_KEY không đọc được: cần dán nguyên nội dung file JSON của service account (hoặc bản base64 của file đó), không phải mã khoá.'
        : 'Server chưa cấu hình FIREBASE_SERVICE_ACCOUNT_KEY nên chưa thể ghi dữ liệu lên Firestore.',
      503
    );
  }
  return db;
}

export function normalizeSlug(raw: unknown): string {
  const slug = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  if (!SLUG_RE.test(slug)) {
    throw new AdminServiceError('Đường dẫn slug chỉ gồm chữ thường không dấu, số và dấu gạch ngang (tối đa 80 ký tự).');
  }
  return slug;
}

function asObject(raw: unknown): Record<string, any> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new AdminServiceError('Dữ liệu thiệp không hợp lệ.');
  }
  return raw as Record<string, any>;
}

/** Bỏ các trường không được phép client tự đặt và các giá trị undefined lồng nhau. */
function sanitize(data: Record<string, any>, deleteUndefinedTopLevel: boolean): Record<string, any> {
  const result: Record<string, any> = {};
  for (const [key, value] of Object.entries(data)) {
    if (key === 'createdAt' || key === 'updatedAt') continue;
    if (value === undefined || value === null) {
      if (deleteUndefinedTopLevel) result[key] = FieldValue.delete();
      continue;
    }
    if (typeof value === 'object' && !Array.isArray(value)) {
      const nested: Record<string, any> = {};
      for (const [nKey, nVal] of Object.entries(value)) {
        if (nVal !== undefined) nested[nKey] = nVal;
      }
      result[key] = nested;
    } else {
      result[key] = value;
    }
  }
  return result;
}

function mergeConfig(base: WeddingConfig, patch: Partial<WeddingConfig>): WeddingConfig {
  return {
    ...base,
    ...patch,
    groom: { ...base.groom, ...(patch.groom || {}) },
    bride: { ...base.bride, ...(patch.bride || {}) },
    ceremonyGroom: { ...base.ceremonyGroom, ...(patch.ceremonyGroom || {}) },
    ceremonyBride: { ...base.ceremonyBride, ...(patch.ceremonyBride || {}) },
    images: { ...base.images, ...(patch.images || {}) },
    albumPhotos:
      patch.albumPhotos && patch.albumPhotos.length > 0 ? patch.albumPhotos : base.albumPhotos,
  };
}

export async function adminCreateWedding(rawSlug: unknown, rawData: unknown): Promise<WeddingConfig> {
  const db = requireAdminDb();
  const slug = normalizeSlug(rawSlug);
  const data = asObject(rawData) as Partial<WeddingConfig>;

  const fullConfig = mergeConfig(DEFAULT_CONFIG, data);
  fullConfig.guestMap = { ...(data.guestMap || {}) };

  const docRef = db.collection('weddings').doc(slug);
  try {
    await docRef.create({ ...sanitize({ ...fullConfig }, false), createdAt: FieldValue.serverTimestamp() });
  } catch (err) {
    if (getErrorCode(err) === 6 /* ALREADY_EXISTS */) {
      throw new AdminServiceError(`Đường dẫn "/${slug}" đã tồn tại. Vui lòng chọn tên slug khác hoặc thêm năm cưới!`, 409);
    }
    throw err;
  }
  return fullConfig;
}

export async function adminUpdateWedding(
  rawOldSlug: unknown,
  rawNewSlug: unknown,
  rawData: unknown
): Promise<WeddingConfig> {
  const db = requireAdminDb();
  const oldSlug = normalizeSlug(rawOldSlug);
  const newSlug = normalizeSlug(rawNewSlug);
  const data = asObject(rawData) as Partial<WeddingConfig>;

  const oldRef = db.collection('weddings').doc(oldSlug);
  const oldSnap = await oldRef.get();
  const existing = oldSnap.exists
    ? mergeConfig(DEFAULT_CONFIG, oldSnap.data() as Partial<WeddingConfig>)
    : DEFAULT_CONFIG;
  const newConfig = mergeConfig(existing, data);

  if (newSlug === oldSlug) {
    await oldRef.set(
      { ...sanitize({ ...newConfig }, false), updatedAt: FieldValue.serverTimestamp() },
      { merge: true }
    );
    return newConfig;
  }

  const newRef = db.collection('weddings').doc(newSlug);
  if ((await newRef.get()).exists) {
    throw new AdminServiceError(`Đường dẫn "/${newSlug}" đã tồn tại. Vui lòng chọn slug khác!`, 409);
  }
  await newRef.set({ ...sanitize({ ...newConfig }, false), updatedAt: FieldValue.serverTimestamp() });

  // Cặp đôi vẫn giữ quyền sửa khi quản trị viên đổi đường dẫn
  const owner = await db.collection('weddingOwners').doc(oldSlug).get();
  if (owner.exists) {
    await db.collection('weddingOwners').doc(newSlug).set(owner.data()!);
    await owner.ref.delete();
  }

  await oldRef.delete().catch((e) => console.warn('Không thể xóa document cũ:', e));

  // Chuyển các lời chúc sang weddingId mới
  const wishes = await db.collection('wishes').where('weddingId', '==', oldSlug).get();
  if (!wishes.empty) {
    const batch = db.batch();
    wishes.forEach((d) => batch.update(d.ref, { weddingId: newSlug }));
    await batch.commit();
  }

  return newConfig;
}

export async function adminSaveWeddingConfig(rawSlug: unknown, rawConfig: unknown): Promise<void> {
  const db = requireAdminDb();
  const slug = normalizeSlug(rawSlug);
  const config = asObject(rawConfig);
  await db
    .collection('weddings')
    .doc(slug)
    .set({ ...sanitize(config, true), updatedAt: FieldValue.serverTimestamp() }, { merge: true });
}

export async function adminDeleteWedding(rawSlug: unknown): Promise<void> {
  const db = requireAdminDb();
  const slug = normalizeSlug(rawSlug);

  const docRef = db.collection('weddings').doc(slug);
  // Xoá cả subcollection weddings/{slug}/wishes
  await db.recursiveDelete(docRef);
  await db.collection('weddingOwners').doc(slug).delete();

  const wishes = await db.collection('wishes').where('weddingId', '==', slug).get();
  if (!wishes.empty) {
    const batch = db.batch();
    wishes.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }
}
