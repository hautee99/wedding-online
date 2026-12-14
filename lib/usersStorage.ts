import fs from 'fs';
import path from 'path';
import type { User, LinkedSocialAccount, ClientUser } from './auth';
import { toClientUser } from './authServer';
import { hashPassword } from './password';
import { getAdminDb } from './firebaseAdmin';
import type { Firestore } from 'firebase-admin/firestore';

/**
 * Tài khoản người dùng. Có Firestore (FIREBASE_SERVICE_ACCOUNT_KEY) thì lưu ở collection `users` (rules chặn trình
 * duyệt đọc, chỉ server qua Admin SDK) để tài khoản bền trên Vercel. Không có Firestore (máy dev chưa cấu hình)
 * thì dùng file data/users.json như trước.
 */
const DATA_DIR = path.join(process.cwd(), 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

const INITIAL_USERS: User[] = [
  {
    id: 'usr_admin_phamxuanhau',
    name: 'Phạm Xuân Hậu (Admin)',
    email: 'phamxuanhaudevit@gmail.com',
    // Không seed mật khẩu mặc định: đăng nhập bằng Google rồi đặt mật khẩu trong Tài khoản.
    phone: '0988 888 999',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    role: 'admin',
    createdAt: '2026-01-01T00:00:00.000Z',
    linkedAccounts: [
      {
        provider: 'google',
        providerId: 'google_seed_phamxuanhau',
        email: 'phamxuanhaudevit@gmail.com',
        name: 'Phạm Xuân Hậu (Google)',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
        linkedAt: '2026-01-01T10:00:00.000Z',
      },
    ],
  },
];

let inMemoryUsers: User[] = [...INITIAL_USERS];
const ADMIN_SEED = INITIAL_USERS[0];

/* ----------------------------- Lưu file (dự phòng) ----------------------------- */

function ensureStorage(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(USERS_FILE)) fs.writeFileSync(USERS_FILE, JSON.stringify(INITIAL_USERS, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not initialize users.json filesystem store, falling back to memory:', err);
  }
}

function fileUsers(): User[] {
  try {
    ensureStorage();
    if (fs.existsSync(USERS_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8'));
      if (Array.isArray(parsed) && parsed.length > 0) {
        if (!parsed.some((u: User) => u.email.trim().toLowerCase() === ADMIN_SEED.email)) parsed.unshift(ADMIN_SEED);
        inMemoryUsers = parsed;
        return parsed;
      }
    }
  } catch (err) {
    console.error('Error reading users from filesystem:', err);
  }
  return inMemoryUsers;
}

function saveFileUsers(users: User[]): void {
  inMemoryUsers = users;
  try {
    ensureStorage();
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving users to filesystem:', err);
  }
}

/* ---------------------------------- Firestore ---------------------------------- */

const col = (db: Firestore) => db.collection('users');
/** Khoá tra nhanh tài khoản mạng xã hội: "google:<sub>". */
const keysOf = (u: User) => (u.linkedAccounts || []).map((l) => `${l.provider}:${l.providerId}`);

function toDoc(u: User): Record<string, unknown> {
  // Firestore không nhận undefined
  const clean = JSON.parse(JSON.stringify(u)) as Record<string, unknown>;
  return { ...clean, email: u.email.trim().toLowerCase(), providerKeys: keysOf(u) };
}

function fromDoc(data: FirebaseFirestore.DocumentData | undefined): User | null {
  if (!data) return null;
  const { providerKeys: _k, ...u } = data;
  return u as User;
}

async function put(db: Firestore, u: User): Promise<void> {
  await col(db).doc(u.id).set(toDoc(u));
}

/** Tài khoản admin có sẵn trong code: luôn tìm thấy, kể cả khi Firestore chưa có. */
async function withAdminSeed(db: Firestore, u: User | null, match: (x: User) => boolean): Promise<User | null> {
  if (u) return u;
  if (!match(ADMIN_SEED)) return null;
  await put(db, ADMIN_SEED);
  return ADMIN_SEED;
}

/* ----------------------------------- API chung ---------------------------------- */

export async function getAllUsers(): Promise<User[]> {
  const db = getAdminDb();
  if (!db) return fileUsers();
  const snap = await col(db).limit(1000).get();
  const users = snap.docs.map((d) => fromDoc(d.data()) as User);
  if (!users.some((u) => u.id === ADMIN_SEED.id || u.email === ADMIN_SEED.email)) users.unshift(ADMIN_SEED);
  return users;
}

export async function getUserById(id: string): Promise<User | null> {
  const db = getAdminDb();
  if (!db) return fileUsers().find((u) => u.id === id) || null;
  const doc = await col(db).doc(id).get();
  return withAdminSeed(db, fromDoc(doc.data()), (x) => x.id === id);
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const normalized = email.trim().toLowerCase();
  const db = getAdminDb();
  if (!db) return fileUsers().find((u) => u.email.trim().toLowerCase() === normalized) || null;
  const snap = await col(db).where('email', '==', normalized).limit(1).get();
  return withAdminSeed(db, snap.empty ? null : fromDoc(snap.docs[0].data()), (x) => x.email === normalized);
}

export async function getUserByProvider(provider: 'google' | 'facebook', providerId: string): Promise<User | null> {
  const db = getAdminDb();
  if (!db) {
    return fileUsers().find((u) => Array.isArray(u.linkedAccounts) && u.linkedAccounts.some((la) => la.provider === provider && la.providerId === providerId)) || null;
  }
  const snap = await col(db).where('providerKeys', 'array-contains', `${provider}:${providerId}`).limit(1).get();
  return snap.empty ? null : fromDoc(snap.docs[0].data());
}

async function save(u: User): Promise<void> {
  const db = getAdminDb();
  if (db) return put(db, u);
  const users = fileUsers();
  const idx = users.findIndex((x) => x.id === u.id);
  if (idx === -1) users.push(u); else users[idx] = u;
  saveFileUsers(users);
}

export async function createUser(data: {
  name: string;
  email: string;
  password?: string;
  phone?: string;
  image?: string;
  role?: 'admin' | 'guest' | 'user';
  linkedAccount?: LinkedSocialAccount;
}): Promise<User> {
  if (await getUserByEmail(data.email)) throw new Error('Email này đã được sử dụng bởi một tài khoản khác.');
  const newUser: User = {
    id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    name: data.name.trim(),
    email: data.email.trim().toLowerCase(),
    password: data.password ? hashPassword(data.password) : '',
    phone: data.phone || '',
    image: data.image || `https://api.dicebear.com/7.x/notionists/svg?seed=${encodeURIComponent(data.name)}`,
    role: data.role || 'user',
    createdAt: new Date().toISOString(),
    linkedAccounts: data.linkedAccount ? [data.linkedAccount] : [],
  };
  await save(newUser);
  return newUser;
}

export async function updateUser(id: string, updates: Partial<User>): Promise<User> {
  const user = await getUserById(id);
  if (!user) throw new Error('Không tìm thấy tài khoản người dùng.');
  const updated: User = { ...user, ...updates, id: user.id, updatedAt: new Date().toISOString() };
  await save(updated);
  return updated;
}

export async function linkSocialAccount(userId: string, account: LinkedSocialAccount): Promise<{ user: User; clientUser: ClientUser }> {
  const user = await getUserById(userId);
  if (!user) throw new Error('Không tìm thấy tài khoản để liên kết.');

  // Tài khoản mạng xã hội này đã gắn với người khác chưa (cùng mã, hoặc cùng email của nhà cung cấp)
  const byId = await getUserByProvider(account.provider, account.providerId);
  let otherUser = byId && byId.id !== userId ? byId : null;
  if (!otherUser && account.email) {
    const mail = account.email.toLowerCase();
    const all = await getAllUsers();
    otherUser = all.find((u) => u.id !== userId && (u.linkedAccounts || []).some((la) => la.provider === account.provider && la.email?.toLowerCase() === mail)) || null;
  }
  if (otherUser) {
    throw new Error(
      `Tài khoản ${account.provider === 'google' ? 'Google' : 'Facebook'} (${
        account.email || account.name || account.providerId
      }) đã được liên kết với tài khoản web khác (${otherUser.email}). Vui lòng đăng xuất và đăng nhập vào tài khoản đó!`
    );
  }

  const linked = Array.isArray(user.linkedAccounts) ? [...user.linkedAccounts] : [];
  const at = linked.findIndex((l) => l.provider === account.provider);
  if (at >= 0) linked[at] = account; else linked.push(account);
  user.linkedAccounts = linked;
  if (!user.image && account.avatar) user.image = account.avatar;
  user.updatedAt = new Date().toISOString();
  await save(user);
  return { user, clientUser: toClientUser(user) };
}

export async function unlinkSocialAccount(userId: string, provider: 'google' | 'facebook'): Promise<{ user: User; clientUser: ClientUser }> {
  const user = await getUserById(userId);
  if (!user) throw new Error('Không tìm thấy tài khoản người dùng.');
  const remaining = (Array.isArray(user.linkedAccounts) ? user.linkedAccounts : []).filter((l) => l.provider !== provider);
  // Không cho gỡ nếu không còn mật khẩu và không còn tài khoản liên kết nào, để khỏi mất quyền đăng nhập
  if (!(user.password && user.password.trim().length > 0) && remaining.length === 0) {
    throw new Error('Bạn cần đặt mật khẩu cho tài khoản hoặc liên kết tài khoản khác trước khi hủy liên kết này, để tránh mất quyền đăng nhập!');
  }
  user.linkedAccounts = remaining;
  user.updatedAt = new Date().toISOString();
  await save(user);
  return { user, clientUser: toClientUser(user) };
}
