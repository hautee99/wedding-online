import { initializeApp, getApps, getApp, cert, App } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

/**
 * Firebase Admin SDK — CHỈ dùng phía server. Bỏ qua Firestore Security Rules,
 * nên mọi thao tác ghi đi qua đây phải được kiểm tra quyền admin trước.
 *
 * Cấu hình bằng FIREBASE_SERVICE_ACCOUNT_KEY: nội dung JSON của service account
 * (Firebase Console → Project settings → Service accounts → Generate new private key),
 * dán nguyên JSON hoặc mã hoá base64.
 */
function loadServiceAccount(): Record<string, string> | null {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_KEY?.trim();
  if (!raw) return null;
  try {
    const json = raw.startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf8');
    const parsed = JSON.parse(json);
    if (typeof parsed.private_key === 'string') {
      parsed.private_key = parsed.private_key.replace(/\\n/g, '\n');
    }
    return parsed;
  } catch (err) {
    console.error('FIREBASE_SERVICE_ACCOUNT_KEY không hợp lệ:', err);
    return null;
  }
}

let cachedDb: Firestore | null | undefined;

export function getAdminDb(): Firestore | null {
  if (cachedDb !== undefined) return cachedDb;

  const serviceAccount = loadServiceAccount();
  if (!serviceAccount) {
    cachedDb = null;
    return cachedDb;
  }

  const app: App = getApps().length > 0
    ? getApp()
    : initializeApp({
        credential: cert(serviceAccount as Parameters<typeof cert>[0]),
        projectId: serviceAccount.project_id || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      });
  cachedDb = getFirestore(app);
  return cachedDb;
}
