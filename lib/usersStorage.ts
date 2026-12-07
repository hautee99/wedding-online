import fs from 'fs';
import path from 'path';
import { User, LinkedSocialAccount, toClientUser, ClientUser } from './auth';
import { hashPassword } from './password';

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
  {
    id: 'usr_admin_default',
    name: 'Hoàng Nam & Thùy Linh',
    email: 'admin@thiepcuoi.vn',
    phone: '0988 123 456',
    image: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=400&auto=format&fit=crop&q=80',
    role: 'admin',
    createdAt: '2026-01-01T00:00:00.000Z',
    linkedAccounts: [
      {
        provider: 'google',
        providerId: 'google_seed_hoangnam',
        email: 'hoangnam.wedding@gmail.com',
        name: 'Hoàng Nam (Google)',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
        linkedAt: '2026-01-10T10:00:00.000Z',
      },
    ],
  },
  {
    id: 'usr_guest_demo',
    name: 'Nguyễn Văn An',
    email: 'guest@example.com',
    phone: '0912 345 678',
    image: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&auto=format&fit=crop&q=80',
    role: 'guest',
    createdAt: '2026-01-15T00:00:00.000Z',
    linkedAccounts: [],
  },
];

let inMemoryUsers: User[] = [...INITIAL_USERS];

function ensureStorage(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(USERS_FILE)) {
      fs.writeFileSync(USERS_FILE, JSON.stringify(INITIAL_USERS, null, 2), 'utf-8');
    }
  } catch (err) {
    console.warn('Could not initialize users.json filesystem store, falling back to memory:', err);
  }
}

export function getAllUsers(): User[] {
  try {
    ensureStorage();
    if (fs.existsSync(USERS_FILE)) {
      const raw = fs.readFileSync(USERS_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const hasAdmin = parsed.some(
          (u: User) => u.email.trim().toLowerCase() === 'phamxuanhaudevit@gmail.com'
        );
        if (!hasAdmin) {
          parsed.unshift(INITIAL_USERS[0]);
          saveAllUsers(parsed);
        }
        inMemoryUsers = parsed;
        return parsed;
      }
    }
  } catch (err) {
    console.error('Error reading users from filesystem:', err);
  }
  return inMemoryUsers;
}

export function saveAllUsers(users: User[]): void {
  inMemoryUsers = users;
  try {
    ensureStorage();
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving users to filesystem:', err);
  }
}

export function getUserById(id: string): User | null {
  const users = getAllUsers();
  return users.find((u) => u.id === id) || null;
}

export function getUserByEmail(email: string): User | null {
  const normalized = email.trim().toLowerCase();
  const users = getAllUsers();
  return users.find((u) => u.email.trim().toLowerCase() === normalized) || null;
}

export function getUserByProvider(
  provider: 'google' | 'facebook',
  providerId: string
): User | null {
  const users = getAllUsers();
  return (
    users.find(
      (u) =>
        Array.isArray(u.linkedAccounts) &&
        u.linkedAccounts.some(
          (la) => la.provider === provider && la.providerId === providerId
        )
    ) || null
  );
}

export function createUser(data: {
  name: string;
  email: string;
  password?: string;
  phone?: string;
  image?: string;
  role?: 'admin' | 'guest' | 'user';
  linkedAccount?: LinkedSocialAccount;
}): User {
  const users = getAllUsers();
  const existing = getUserByEmail(data.email);
  if (existing) {
    throw new Error('Email này đã được sử dụng bởi một tài khoản khác.');
  }

  const newUser: User = {
    id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    name: data.name.trim(),
    email: data.email.trim().toLowerCase(),
    password: data.password ? hashPassword(data.password) : '',
    phone: data.phone || '',
    image:
      data.image ||
      `https://api.dicebear.com/7.x/notionists/svg?seed=${encodeURIComponent(
        data.name
      )}`,
    role: data.role || 'user',
    createdAt: new Date().toISOString(),
    linkedAccounts: data.linkedAccount ? [data.linkedAccount] : [],
  };

  users.push(newUser);
  saveAllUsers(users);
  return newUser;
}

export function updateUser(id: string, updates: Partial<User>): User {
  const users = getAllUsers();
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) {
    throw new Error('Không tìm thấy tài khoản người dùng.');
  }

  const updated: User = {
    ...users[idx],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  users[idx] = updated;
  saveAllUsers(users);
  return updated;
}

export function linkSocialAccount(
  userId: string,
  account: LinkedSocialAccount
): { user: User; clientUser: ClientUser } {
  const users = getAllUsers();
  const user = users.find((u) => u.id === userId);
  if (!user) {
    throw new Error('Không tìm thấy tài khoản để liên kết.');
  }

  // Check if this provider account is already linked to another user
  const otherUser = users.find(
    (u) =>
      u.id !== userId &&
      Array.isArray(u.linkedAccounts) &&
      u.linkedAccounts.some(
        (la) =>
          la.provider === account.provider &&
          (la.providerId === account.providerId ||
            (account.email && la.email && la.email.toLowerCase() === account.email.toLowerCase()))
      )
  );

  if (otherUser) {
    throw new Error(
      `Tài khoản ${account.provider === 'google' ? 'Google' : 'Facebook'} (${
        account.email || account.name || account.providerId
      }) đã được liên kết với tài khoản web khác (${otherUser.email}). Vui lòng đăng xuất và đăng nhập vào tài khoản đó!`
    );
  }

  const currentLinked = Array.isArray(user.linkedAccounts) ? [...user.linkedAccounts] : [];
  const existingIdx = currentLinked.findIndex((l) => l.provider === account.provider);

  if (existingIdx >= 0) {
    currentLinked[existingIdx] = account;
  } else {
    currentLinked.push(account);
  }

  user.linkedAccounts = currentLinked;
  // If user didn't have an avatar yet and provider offers one, sync it
  if (!user.image && account.avatar) {
    user.image = account.avatar;
  }

  user.updatedAt = new Date().toISOString();
  saveAllUsers(users);

  return { user, clientUser: toClientUser(user) };
}

export function unlinkSocialAccount(
  userId: string,
  provider: 'google' | 'facebook'
): { user: User; clientUser: ClientUser } {
  const users = getAllUsers();
  const user = users.find((u) => u.id === userId);
  if (!user) {
    throw new Error('Không tìm thấy tài khoản người dùng.');
  }

  const currentLinked = Array.isArray(user.linkedAccounts) ? user.linkedAccounts : [];
  const remaining = currentLinked.filter((l) => l.provider !== provider);

  // Security check: cannot unlink if user has no password AND no other linked account
  const hasPassword = Boolean(user.password && user.password.trim().length > 0);
  if (!hasPassword && remaining.length === 0) {
    throw new Error(
      'Bạn cần đặt mật khẩu cho tài khoản hoặc liên kết tài khoản khác trước khi hủy liên kết này, để tránh mất quyền đăng nhập!'
    );
  }

  user.linkedAccounts = remaining;
  user.updatedAt = new Date().toISOString();
  saveAllUsers(users);

  return { user, clientUser: toClientUser(user) };
}
