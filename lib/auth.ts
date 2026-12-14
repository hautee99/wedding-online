export interface LinkedSocialAccount {
  provider: 'google' | 'facebook';
  providerId: string;
  email?: string;
  name?: string;
  avatar?: string;
  linkedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  image?: string;
  phone?: string;
  provider?: 'google' | 'facebook' | 'email';
  role: 'admin' | 'guest' | 'user';
  createdAt: string;
  updatedAt?: string;
  linkedAccounts?: LinkedSocialAccount[];
  isAdmin?: boolean;
}

export interface ClientUser {
  id: string;
  name: string;
  email: string;
  image?: string;
  phone?: string;
  provider?: 'google' | 'facebook' | 'email';
  role: 'admin' | 'guest' | 'user';
  createdAt: string;
  linkedAccounts: LinkedSocialAccount[];
  isGoogleLinked: boolean;
  isFacebookLinked: boolean;
  hasPassword: boolean;
  isAdmin?: boolean;
}

export interface AuthState {
  user: ClientUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

const AUTH_STORAGE_KEY = 'thiepcuoi_auth_user';

/**
 * Chuẩn hoá thông tin người dùng lưu trên máy. Quyền admin lấy nguyên từ server (ClientUser.isAdmin), trình duyệt
 * không tự suy ra từ email; server vẫn kiểm tra quyền ở mọi API.
 */
function asClientUser(raw: ClientUser | User): ClientUser {
  const u = raw as Partial<ClientUser> & Partial<User>;
  const linked = Array.isArray(u.linkedAccounts) ? u.linkedAccounts : [];
  return {
    id: String(u.id || ''),
    name: String(u.name || ''),
    email: String(u.email || ''),
    image: u.image,
    phone: u.phone,
    provider: u.provider || (linked.length > 0 ? linked[0].provider : 'email'),
    role: u.isAdmin ? 'admin' : u.role === 'admin' ? 'user' : (u.role || 'user'),
    createdAt: String(u.createdAt || ''),
    linkedAccounts: linked,
    isGoogleLinked: linked.some((l) => l.provider === 'google'),
    isFacebookLinked: linked.some((l) => l.provider === 'facebook'),
    hasPassword: typeof u.hasPassword === 'boolean' ? u.hasPassword : Boolean(u.password),
    isAdmin: Boolean(u.isAdmin),
  };
}

export function getStoredUser(): ClientUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return asClientUser(parsed);
  } catch (e) {
    console.error('Error reading auth state:', e);
    return null;
  }
}

export function setStoredUser(user: ClientUser | User | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (user) {
      const clientUser = asClientUser(user);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(clientUser));
      document.cookie = `thiepcuoi_user=${encodeURIComponent(clientUser.name)}; path=/; max-age=2592000`;
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      document.cookie = 'thiepcuoi_user=; path=/; max-age=0';
    }
  } catch (e) {
    console.error('Error saving auth state:', e);
  }
}
