import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  orderBy,
  limit,
  serverTimestamp,
  DocumentData,
  Unsubscribe,
  deleteField,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { RsvpEntry, WeddingConfig } from './types';
import { getClientRsvpList, addClientRsvp } from './rsvpStorage';
import { getClientConfig, saveClientConfig } from './config';
import { getErrorCode, getErrorMessage } from './errors';

export const DEFAULT_WEDDING_ID = 'manhdung-maichi-2026';

export interface WeddingSummary {
  id: string; // slug
  groomName: string;
  brideName: string;
  coupleName: string;
  weddingDate: string;
  theme: string;
  heroImage?: string;
  createdAt?: string;
}

/**
 * Lấy danh sách tất cả các thiệp cưới đã tạo trên Firestore
 */
export async function getAllWeddings(): Promise<WeddingSummary[]> {
  const defaultItem: WeddingSummary = {
    id: 'manhdung-maichi-2026',
    groomName: 'Mạnh Dũng',
    brideName: 'Mai Chi',
    coupleName: 'Mạnh Dũng & Mai Chi',
    weddingDate: '2026-11-20T11:00:00',
    theme: 'song-hy-v2-do',
    heroImage: '/assets/images/wedding-hero.jpg',
  };

  if (!isFirebaseConfigured || !db) {
    return [defaultItem];
  }

  try {
    const colRef = collection(db, 'weddings');
    const snap = await getDocs(colRef);
    if (snap.empty) return [];

    const list: WeddingSummary[] = snap.docs.map((docSnap) => {
      const data = docSnap.data() as Partial<WeddingConfig>;
      const gName = data.groom?.name || 'Chú Rể';
      const bName = data.bride?.name || 'Cô Dâu';
      return {
        id: docSnap.id,
        groomName: gName,
        brideName: bName,
        coupleName: `${gName} & ${bName}`,
        weddingDate: data.weddingDate || '2026-11-20T11:00:00',
        theme: data.theme || 'song-hy-v2-do',
        heroImage: data.images?.hero || '/assets/images/wedding-hero.jpg',
      };
    });

    return list;
  } catch (error) {
    console.warn('⚠️ Lỗi đọc danh sách đám cưới từ Firestore:', error);
    return [];
  }
}

/**
 * Tạo thiệp cưới mới cho cặp đôi (Chỉ Quản Trị Viên)
 */
export async function createNewWedding(
  slug: string,
  initialData: Partial<WeddingConfig>
): Promise<WeddingConfig> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!cleanSlug) {
    throw new Error('Đường dẫn slug không được để trống.');
  }

  const baseConfig = getClientConfig();
  const fullConfig: WeddingConfig = {
    ...baseConfig,
    ...initialData,
    groom: { ...baseConfig.groom, ...(initialData.groom || {}) },
    bride: { ...baseConfig.bride, ...(initialData.bride || {}) },
    ceremonyGroom: { ...baseConfig.ceremonyGroom, ...(initialData.ceremonyGroom || {}) },
    ceremonyBride: { ...baseConfig.ceremonyBride, ...(initialData.ceremonyBride || {}) },
    images: { ...baseConfig.images, ...(initialData.images || {}) },
    albumPhotos:
      initialData.albumPhotos && initialData.albumPhotos.length > 0
        ? initialData.albumPhotos
        : baseConfig.albumPhotos,
    guestMap: { ...(initialData.guestMap || {}) },
  };

  if (!isFirebaseConfigured || !db) {
    saveClientConfig(fullConfig);
    return fullConfig;
  }

  return adminApi<WeddingConfig>('POST', '/api/admin/weddings', { slug: cleanSlug, data: fullConfig });
}

/**
 * Gọi API ghi dữ liệu phía server (kiểm tra quyền admin + Firebase Admin SDK).
 * Firestore Rules chặn mọi thao tác ghi trực tiếp từ trình duyệt.
 */
async function adminApi<T = unknown>(method: 'POST' | 'PUT' | 'DELETE', url: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
  });
  let payload: { success?: boolean; message?: string; data?: T } | null = null;
  try {
    payload = await res.json();
  } catch {
    // ignore
  }
  if (!res.ok || !payload?.success) {
    throw new Error(payload?.message || `Lỗi máy chủ (${res.status}).`);
  }
  return payload.data as T;
}

/** JSON bỏ mất undefined → đổi thành null để server hiểu là "xoá trường". */
function undefinedToNull<T extends object>(obj: T): Record<string, unknown> {
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, v === undefined ? null : v]));
}

/**
 * Cập nhật thông tin thiệp cưới (hỗ trợ đổi slug và bảo lưu ảnh/lời chúc)
 */
export async function updateWedding(
  oldSlug: string,
  newSlug: string,
  updatedData: Partial<WeddingConfig>
): Promise<WeddingConfig> {
  const cleanOld = oldSlug.trim().toLowerCase();
  const cleanNew = newSlug.trim().toLowerCase();

  if (!cleanNew) {
    throw new Error('Đường dẫn slug không được để trống.');
  }

  const existingConfig = (await getWeddingConfig(cleanOld)) || getClientConfig();
  const newConfig: WeddingConfig = {
    ...existingConfig,
    ...updatedData,
    groom: { ...existingConfig.groom, ...(updatedData.groom || {}) },
    bride: { ...existingConfig.bride, ...(updatedData.bride || {}) },
    ceremonyGroom: { ...existingConfig.ceremonyGroom, ...(updatedData.ceremonyGroom || {}) },
    ceremonyBride: { ...existingConfig.ceremonyBride, ...(updatedData.ceremonyBride || {}) },
    images: { ...existingConfig.images, ...(updatedData.images || {}) },
    albumPhotos:
      updatedData.albumPhotos && updatedData.albumPhotos.length > 0
        ? updatedData.albumPhotos
        : existingConfig.albumPhotos,
  };

  if (!isFirebaseConfigured || !db) {
    saveClientConfig(newConfig);
    return newConfig;
  }

  // Server xử lý đổi slug, kiểm tra trùng và chuyển lời chúc sang slug mới
  return adminApi<WeddingConfig>('PUT', '/api/admin/weddings', {
    mode: 'update',
    oldSlug: cleanOld,
    newSlug: cleanNew,
    data: newConfig,
  });
}

/**
 * Xóa thiệp cưới khỏi Firestore (Chỉ Quản Trị Viên)
 */
export async function deleteWedding(slug: string): Promise<boolean> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!cleanSlug) {
    throw new Error('Đường dẫn slug không hợp lệ.');
  }

  if (!isFirebaseConfigured || !db) {
    return true;
  }

  try {
    // Server xoá document + lời chúc thuộc về thiệp cưới này
    await adminApi('DELETE', `/api/admin/weddings?slug=${encodeURIComponent(cleanSlug)}`);
    return true;
  } catch (error) {
    console.error('Lỗi khi xóa thiệp cưới:', error);
    throw new Error(getErrorMessage(error, 'Có lỗi xảy ra khi xóa thiệp cưới trên Firestore.'));
  }
}

/**
 * Lắng nghe danh sách Lời chúc (RSVP) Realtime từ Firestore của một đám cưới cụ thể.
 * Tương thích trực tiếp với Collection 'wishes' trên Firebase Console.
 */
export function subscribeToWishes(
  weddingId: string = DEFAULT_WEDDING_ID,
  callback: (wishes: RsvpEntry[]) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    const local = getClientRsvpList();
    callback(local);
    return () => {};
  }

  try {
    const wishesRef = collection(db, 'wishes');
    const q = query(wishesRef, orderBy('createdAt', 'desc'));

    return onSnapshot(
      q,
      (snapshot) => {
        // Lấy tất cả wishes và lọc theo weddingId
        const wishes: RsvpEntry[] = snapshot.docs
          .map((docSnap) => {
            const data = docSnap.data() as DocumentData;
            return {
              id: docSnap.id,
              weddingId: data.weddingId || DEFAULT_WEDDING_ID,
              name: data.name || 'Khách Quý',
              side: data.side || 'Nhà Trai',
              attending: data.attending || 'yes',
              guestsCount: Number(data.guestsCount) || 1,
              message: data.message || '',
              createdAt: data.createdAt?.toDate
                ? data.createdAt.toDate().toISOString()
                : (data.createdAt || new Date().toISOString()),
            };
          })
          .filter((item) => !item.weddingId || item.weddingId === weddingId);

        // Nếu trên Firestore trống, nạp dữ liệu từ local để hiển thị
        if (wishes.length === 0) {
          callback(getClientRsvpList());
        } else {
          callback(wishes);
        }
      },
      (error) => {
        console.warn('⚠️ Lỗi lắng nghe realtime từ Firestore, chuyển sang LocalStorage:', error);
        callback(getClientRsvpList());
      }
    );
  } catch (error) {
    console.warn('⚠️ Lỗi Firestore, fallback về LocalStorage:', error);
    callback(getClientRsvpList());
    return () => {};
  }
}

/**
 * Thêm lời chúc mới vào Firestore (Lưu trực tiếp vào Collection 'wishes' và có trường weddingId).
 */
export async function addWish(
  weddingId: string = DEFAULT_WEDDING_ID,
  wish: Omit<RsvpEntry, 'id' | 'createdAt'>
): Promise<RsvpEntry> {
  const localEntry = addClientRsvp(wish);

  if (!isFirebaseConfigured || !db) {
    return localEntry;
  }

  try {
    // 1. Lưu vào collection chính 'wishes'
    const wishesRef = collection(db, 'wishes');
    const docRef = await addDoc(wishesRef, {
      ...wish,
      weddingId,
      createdAt: serverTimestamp(),
    });

    // 2. Đồng thời lưu vào subcollection 'weddings/{weddingId}/wishes' để dự phòng
    try {
      const subRef = collection(db, 'weddings', weddingId, 'wishes');
      await addDoc(subRef, {
        ...wish,
        createdAt: serverTimestamp(),
      });
    } catch {
      // Bỏ qua nếu subcollection không cần thiết
    }

    console.log('✅ Đã lưu lời chúc thành công vào Firestore!', docRef.id);

    return {
      ...wish,
      id: docRef.id,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error('❌ Lỗi khi lưu lời chúc lên Firestore:', error);
    if (getErrorCode(error) === 'permission-denied') {
      console.error('🚨 Firestore Rules từ chối lời chúc: kiểm tra dữ liệu hợp lệ và thiệp cưới đã tồn tại (xem firestore.rules).');
    }
    return localEntry;
  }
}

/**
 * Khách gửi form xác nhận trong thiệp. Giống addWish (ghi cả `wishes` gốc cho trang thống kê và
 * `weddings/{id}/wishes` cho live lời chúc) nhưng ném lỗi khi Firestore từ chối, để thiệp báo khách gửi lại.
 */
export async function submitRsvp(weddingId: string, wish: Omit<RsvpEntry, 'id' | 'createdAt'>): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    addClientRsvp(wish);
    return;
  }
  await addDoc(collection(db, 'wishes'), { ...wish, weddingId, createdAt: serverTimestamp() });
  try {
    await addDoc(collection(db, 'weddings', weddingId, 'wishes'), { ...wish, createdAt: serverTimestamp() });
  } catch (error) {
    console.warn('⚠️ Không chép được lời chúc sang live chat:', error);
  }
}

export interface ChatWish {
  id: string;
  name: string;
  message: string;
  createdAt: number;
  /** Chưa được máy chủ xác nhận. */
  pending: boolean;
}

/**
 * Live chat lời chúc: lắng nghe 100 lời chúc mới nhất trong weddings/{id}/wishes, trả về cũ → mới.
 * `added` là các tin vừa tới sau lần tải đầu. Không dùng dữ liệu mẫu: thiệp thật không được hiện khách giả.
 */
export function subscribeToChat(
  weddingId: string,
  onData: (list: ChatWish[], added: ChatWish[]) => void,
  onError: () => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    onError();
    return () => {};
  }
  let first = true;
  const q = query(collection(db, 'weddings', weddingId, 'wishes'), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    (snap) => {
      const read = (d: (typeof snap.docs)[number]): ChatWish => {
        const data = d.data({ serverTimestamps: 'estimate' });
        return {
          id: d.id,
          name: String(data.name || 'Khách quý').slice(0, 100),
          message: String(data.message || '').slice(0, 1000),
          createdAt: data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now(),
          pending: d.metadata.hasPendingWrites,
        };
      };
      const list = snap.docs.map(read).filter((w) => w.message.trim()).reverse();
      const added = first
        ? []
        : snap.docChanges().filter((c) => c.type === 'added').map((c) => read(c.doc)).filter((w) => w.message.trim());
      first = false;
      onData(list, added);
    },
    (error) => {
      console.warn('⚠️ Không tải được lời chúc:', error);
      onError();
    }
  );
}

/** Gửi lời chúc vào live chat. Ném lỗi nếu Firestore từ chối. */
export async function sendChatWish(weddingId: string, name: string, message: string): Promise<void> {
  if (!isFirebaseConfigured || !db) throw new Error('Chưa cấu hình Firebase');
  // side/attending/guestsCount là các trường bắt buộc của validWish trong firestore.rules;
  // trang thống kê RSVP đọc collection `wishes` ở gốc nên tin chat không làm sai số khách.
  await addDoc(collection(db, 'weddings', weddingId, 'wishes'), {
    name,
    message,
    side: 'Nhà Trai',
    attending: 'no',
    guestsCount: 0,
    createdAt: serverTimestamp(),
  });
}

/**
 * Chuyển đổi mọi đối tượng (đặc biệt là Timestamp của Firestore) thành plain object
 * để có thể truyền an toàn từ Server Component sang Client Component trong Next.js App Router
 */
export function toPlainObject<T>(obj: T): T {
  return toPlain(obj) as T;
}

function toPlain(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(toPlain);
  if (typeof value !== 'object') return value;

  const record = value as Record<string, unknown>;
  if (typeof record.toDate === 'function') {
    return (record.toDate as () => Date)().toISOString();
  }
  if (typeof record.seconds === 'number' && typeof record.nanoseconds === 'number') {
    return new Date(record.seconds * 1000 + Math.floor(record.nanoseconds / 1e6)).toISOString();
  }

  const plain: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(record)) {
    if (val !== undefined) plain[key] = toPlain(val);
  }
  return plain;
}

/**
 * Tải cấu hình thiệp cưới của một cặp đôi (weddingId) từ Firestore
 */
export async function getWeddingConfig(weddingId: string = DEFAULT_WEDDING_ID): Promise<WeddingConfig> {
  const localConfig = getClientConfig();

  if (!isFirebaseConfigured || !db) {
    return toPlainObject(localConfig);
  }

  try {
    const docRef = doc(db, 'weddings', weddingId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const remoteData = docSnap.data() as Partial<WeddingConfig>;
      const mergedConfig = {
        ...localConfig,
        ...remoteData,
        images: { ...localConfig.images, ...(remoteData.images || {}) },
        albumPhotos: remoteData.albumPhotos && remoteData.albumPhotos.length > 0
          ? remoteData.albumPhotos
          : localConfig.albumPhotos,
      };
      return toPlainObject(mergedConfig);
    } else {
      // Document chưa tồn tại trên Firestore -> Khởi tạo cho cặp đôi này
      let initialData: WeddingConfig = { ...localConfig };

      if (weddingId && weddingId !== 'default' && weddingId !== 'manhdung-maichi-2026') {
        const parts = weddingId.split('-');
        if (parts.length >= 2) {
          const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
          const lastPart = parts[parts.length - 1];
          const hasYear = /^\d{4}$/.test(lastPart);
          const nameParts = hasYear ? parts.slice(0, -1) : parts;
          const groomName = cap(nameParts[0]);
          const brideName = cap(nameParts.slice(1).join(' '));
          initialData = {
            ...initialData,
            groom: {
              ...initialData.groom,
              name: groomName,
              fullName: `${groomName}`,
            },
            bride: {
              ...initialData.bride,
              name: brideName,
              fullName: `${brideName}`,
            },
            ceremonyGroom: {
              ...initialData.ceremonyGroom,
              title: `Lễ Thành Hôn (Tiệc Nhà Trai ${groomName})`,
            },
            ceremonyBride: {
              ...initialData.ceremonyBride,
              title: `Lễ Vu Quy (Tiệc Nhà Gái ${brideName})`,
            },
          };
        }
      }

      // Không tự tạo document khi chỉ đọc (tránh ai cũng tạo được thiệp bằng cách
      // truy cập slug bất kỳ). Thiệp mới được tạo qua trang Admin.
      return toPlainObject(initialData);
    }
  } catch (error) {
    console.warn('⚠️ Lỗi đọc cấu hình Firestore, dùng local:', error);
    return toPlainObject(localConfig);
  }
}

/**
 * Chuẩn hóa cấu hình trước khi lưu Firestore:
 * - Thay thế các trường undefined ở cấp cao nhất bằng deleteField() để xóa trường khỏi Firestore nếu merge: true
 * - Loại bỏ các trường undefined lồng nhau tránh lỗi Firestore
 */
export function sanitizeConfigForFirestore(config: WeddingConfig | Partial<WeddingConfig>): Record<string, any> {
  const result: Record<string, any> = {};

  for (const [key, value] of Object.entries(config)) {
    if (value === undefined) {
      result[key] = deleteField();
    } else if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      const nested: Record<string, any> = {};
      for (const [nKey, nVal] of Object.entries(value)) {
        if (nVal !== undefined) {
          nested[nKey] = nVal;
        }
      }
      result[key] = nested;
    } else {
      result[key] = value;
    }
  }

  return result;
}

/**
 * Lưu cấu hình thiệp cưới của một cặp đôi lên Firestore
 */
export async function saveWeddingConfig(
  weddingId: string = DEFAULT_WEDDING_ID,
  config: WeddingConfig
): Promise<void> {
  saveClientConfig(config);

  if (!isFirebaseConfigured || !db) {
    return;
  }

  await adminApi('PUT', '/api/admin/weddings', {
    mode: 'save',
    slug: weddingId,
    config: undefinedToNull(config),
  });
}

