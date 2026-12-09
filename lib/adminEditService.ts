import { FieldValue, type Firestore } from 'firebase-admin/firestore';
import { AdminServiceError, normalizeSlug, requireAdminDb } from './adminWeddingService';
import { fromConfig, parseMyWedding, toConfig, type MyWedding } from './myWedding';
import type { WeddingConfig } from './types';

/**
 * Admin sửa thiệp bằng cùng form với cặp đôi, áp được cho mọi mẫu.
 * Khác cặp đôi: không cần là chủ thiệp, nhận ảnh từ mọi link https hoặc đường dẫn trong trang,
 * và giữ nguyên những phần form không quản lý (danh sách khách, lễ nhà gái, chú thích ảnh...).
 */
const weddings = (db: Firestore) => db.collection('weddings');

/** Link ảnh admin được dùng: https hoặc đường dẫn nội bộ, không có ký tự lạ. */
export const adminPhoto = (src: string) => /^(https:\/\/[^\s"'<>\\]+|\/(?!\/)[^\s"'<>\\]+)$/.test(src);

async function load(db: Firestore, rawSlug: unknown) {
  const slug = normalizeSlug(rawSlug);
  const doc = await weddings(db).doc(slug).get();
  if (!doc.exists) throw new AdminServiceError('Không tìm thấy thiệp này.', 404);
  return { slug, old: doc.data() as WeddingConfig };
}

/**
 * Mỗi thiệp chỉ dùng ảnh trong thư mục `weddings/<slug>/` của chính nó: ảnh tải lên thiệp khác (dù cùng mẫu)
 * không được gắn sang, để sửa hay xoá ảnh của cặp này không bao giờ đụng tới thiệp của cặp khác.
 */
export function foreignPhoto(raw: unknown, slug: string): string {
  const text = JSON.stringify(raw ?? '');
  for (const m of text.matchAll(/res\.cloudinary\.com\/[^"\s]*?\/weddings\/([^/"\s]+)\//g)) {
    if (m[1] !== slug) return m[1];
  }
  return '';
}

export async function adminReadWedding(rawSlug: unknown, db: Firestore = requireAdminDb()): Promise<MyWedding> {
  return fromConfig((await load(db, rawSlug)).old);
}

export async function adminSaveWedding(rawSlug: unknown, raw: unknown, db: Firestore = requireAdminDb()): Promise<MyWedding> {
  const { slug, old } = await load(db, rawSlug);
  const other = foreignPhoto(raw, slug);
  if (other) throw new AdminServiceError(`Có ảnh lấy từ thiệp /${other}. Mỗi thiệp cần ảnh riêng: tải ảnh lên lại cho thiệp này nhé.`, 422);
  const { value: w, errors } = parseMyWedding(raw, adminPhoto);
  const first = Object.values(errors)[0];
  if (first) throw new AdminServiceError(first, 422);
  const n = toConfig(w);
  const person = (prev: WeddingConfig['groom'] | undefined, next: WeddingConfig['groom']) => ({
    ...(prev || {}),
    name: next.name, fullName: next.fullName, father: next.father, mother: next.mother, fatherName: next.fatherName, motherName: next.motherName,
  });
  const captions = new Map((old.albumPhotos || []).map((p) => [p.src, p]));
  await weddings(db).doc(slug).update({
    theme: n.theme,
    coupleQuote: n.coupleQuote,
    weddingDate: n.weddingDate,
    groom: person(old.groom, n.groom),
    bride: person(old.bride, n.bride),
    ceremonyGroom: { ...(old.ceremonyGroom || {}), ...n.ceremonyGroom, title: old.ceremonyGroom?.title || n.ceremonyGroom.title },
    images: { ...(old.images || {}), hero: w.hero, walk: w.walk, groom: w.groomPhoto, bride: w.bridePhoto },
    albumPhotos: w.album.map((src) => ({ title: '', caption: '', ...(captions.get(src) || {}), src })),
    // Form quản lý cả tài khoản chú rể lẫn cô dâu, nên lưu đúng những gì form gửi
    bankAccounts: n.bankAccounts || [],
    invite: { ...(old.invite || {}), ...n.invite },
    music: n.music || '',
    musicTitle: n.musicTitle || '',
    updatedAt: FieldValue.serverTimestamp(),
  });
  return w;
}
