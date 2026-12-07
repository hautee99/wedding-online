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

export function isEmailAdmin(email?: string | null): boolean {
  if (!email) return false;
  // Danh sách admin chỉ lấy từ biến môi trường NEXT_PUBLIC_ADMIN_EMAILS
  const list = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  return list.includes(email.trim().toLowerCase());
}

export function toClientUser(user: User): ClientUser {
  const linked = Array.isArray(user.linkedAccounts) ? user.linkedAccounts : [];
  const isAdmin = isEmailAdmin(user.email) || user.role === 'admin';
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image,
    phone: user.phone,
    provider: user.provider || (linked.length > 0 ? linked[0].provider : 'email'),
    role: isAdmin ? 'admin' : (user.role || 'user'),
    createdAt: user.createdAt,
    linkedAccounts: linked,
    isGoogleLinked: linked.some((l) => l.provider === 'google'),
    isFacebookLinked: linked.some((l) => l.provider === 'facebook'),
    hasPassword: Boolean(user.password && user.password.length > 0),
    isAdmin,
  };
}

const AUTH_STORAGE_KEY = 'thiepcuoi_auth_user';

export function getStoredUser(): ClientUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return toClientUser(parsed);
  } catch (e) {
    console.error('Error reading auth state:', e);
    return null;
  }
}

export function setStoredUser(user: ClientUser | User | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (user) {
      const clientUser = toClientUser(user as User);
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
