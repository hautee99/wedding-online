import 'server-only';
import type { ClientUser, User } from './auth';

/**
 * Phần xác thực chỉ chạy ở server: email quản trị không được lọt vào mã gửi xuống trình duyệt.
 * Đặt ADMIN_EMAIL trong biến môi trường để đổi tài khoản quản trị mà không sửa mã.
 */
/** Tài khoản Google duy nhất được quyền quản trị. */
export const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'phamxuanhaudevit@gmail.com').trim().toLowerCase();

export function isEmailAdmin(email?: string | null): boolean {
  return Boolean(email) && String(email).trim().toLowerCase() === ADMIN_EMAIL;
}

export function toClientUser(user: User): ClientUser {
  const linked = Array.isArray(user.linkedAccounts) ? user.linkedAccounts : [];
  const isAdmin = isEmailAdmin(user.email);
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

