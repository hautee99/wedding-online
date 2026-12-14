import { cookies } from 'next/headers';
import { createHmac, randomBytes, timingSafeEqual } from 'crypto';
import type { User, ClientUser } from './auth';
import { toClientUser, isEmailAdmin } from './authServer';
import { getUserById } from './usersStorage';
import { SITE_URL } from './site';

const SESSION_COOKIE_NAME = 'thiepcuoi_session';
const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days
const OAUTH_STATE_COOKIE_NAME = 'thiepcuoi_oauth_state';

export function getBaseUrl(request?: Request): string {
  if (request) {
    try {
      const url = new URL(request.url);
      if (url.host) {
        return `${url.protocol}//${url.host}`;
      }
    } catch {
      // ignore
    }
  }
  return SITE_URL;
}

/**
 * Khoá ký phiên. Bắt buộc SESSION_SECRET ở production; khi dev nếu chưa đặt
 * thì dùng khoá ngẫu nhiên theo tiến trình (phiên mất khi khởi động lại server).
 */
function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET?.trim();
  if (secret && secret.length >= 32) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET chưa được cấu hình (tối thiểu 32 ký tự).');
  }
  const g = globalThis as unknown as { __thiepcuoiDevSessionSecret?: string };
  if (!g.__thiepcuoiDevSessionSecret) {
    g.__thiepcuoiDevSessionSecret = randomBytes(48).toString('base64url');
    console.warn('⚠️ SESSION_SECRET chưa được đặt — dùng khoá tạm cho môi trường dev.');
  }
  return g.__thiepcuoiDevSessionSecret;
}

function sign(payload: string): string {
  return createHmac('sha256', getSessionSecret()).update(payload).digest('base64url');
}

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export function encodeSignedValue(data: unknown): string {
  const payload = Buffer.from(JSON.stringify(data)).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

export function decodeSignedValue<T>(value: string | undefined | null): T | null {
  if (!value) return null;
  const dot = value.lastIndexOf('.');
  if (dot <= 0) return null;
  const payload = value.slice(0, dot);
  const signature = value.slice(dot + 1);
  if (!safeEqual(signature, sign(payload))) return null;
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as T;
  } catch {
    return null;
  }
}

interface SessionPayload {
  uid: string;
  exp: number;
  /** true khi phiên quản trị được mở bằng Google của admin hoặc mật khẩu admin (ADMIN_PASSWORD_HASH). */
  g?: boolean;
}

/**
 * Cookie phiên chỉ chứa user id + hạn dùng, được ký HMAC và httpOnly.
 * Client lấy thông tin user qua GET /api/auth/session.
 */
export async function setSessionCookie(user: User | ClientUser, opts: { adminGoogle?: boolean; admin?: boolean } = {}): Promise<void> {
  const cookieStore = await cookies();
  // Giữ cờ quản trị khi làm mới phiên của cùng người dùng (sửa hồ sơ, liên kết tài khoản…)
  const prev = decodeSignedValue<SessionPayload>(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  const keepAdmin = Boolean(prev?.g && prev.uid === user.id && prev.exp > Date.now());
  const payload: SessionPayload = {
    uid: user.id,
    exp: Date.now() + SESSION_MAX_AGE * 1000,
    g: Boolean(opts.adminGoogle || opts.admin || keepAdmin) && isEmailAdmin(user.email),
  };

  cookieStore.set(SESSION_COOKIE_NAME, encodeSignedValue(payload), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_MAX_AGE,
    path: '/',
  });
}

export async function getSessionUser(): Promise<ClientUser | null> {
  const cookieStore = await cookies();
  const cookie = cookieStore.get(SESSION_COOKIE_NAME);
  const session = decodeSignedValue<SessionPayload>(cookie?.value);
  if (!session || typeof session.uid !== 'string' || typeof session.exp !== 'number' || session.exp < Date.now()) {
    return null;
  }
  const fresh = await getUserById(session.uid);
  if (!fresh) return null;
  const client = toClientUser(fresh);
  // Quyền quản trị chỉ có khi phiên được mở bằng Google của ADMIN_EMAIL hoặc mật khẩu admin
  if (client.isAdmin && !session.g) return { ...client, isAdmin: false, role: 'user' };
  return client;
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

/** Trả về user nếu phiên hiện tại là admin, ngược lại null. */
export async function getAdminSessionUser(): Promise<ClientUser | null> {
  const user = await getSessionUser();
  return user && user.isAdmin ? user : null;
}

/** Chỉ cho phép đường dẫn nội bộ (chống open redirect). */
export function sanitizeReturnTo(raw: string | null | undefined): string {
  if (!raw || typeof raw !== 'string') return '/';
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) return '/';
  return raw;
}

export interface OAuthState {
  nonce: string;
  returnTo: string;
  action: 'login' | 'link';
}

/** Tạo state OAuth có nonce chống CSRF; nonce được lưu vào cookie httpOnly. */
export async function createOAuthState(returnTo: string, action: string): Promise<string> {
  const nonce = randomBytes(24).toString('base64url');
  const cookieStore = await cookies();
  cookieStore.set(OAUTH_STATE_COOKIE_NAME, nonce, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 10,
    path: '/api/auth',
  });
  const state: OAuthState = {
    nonce,
    returnTo: sanitizeReturnTo(returnTo),
    action: action === 'link' ? 'link' : 'login',
  };
  return encodeSignedValue(state);
}

/** Xác minh state OAuth (chữ ký + nonce khớp cookie). Trả về null nếu không hợp lệ. */
export async function verifyOAuthState(raw: string | null): Promise<OAuthState | null> {
  const state = decodeSignedValue<OAuthState>(raw);
  const cookieStore = await cookies();
  const nonce = cookieStore.get(OAUTH_STATE_COOKIE_NAME)?.value;
  cookieStore.delete({ name: OAUTH_STATE_COOKIE_NAME, path: '/api/auth' });
  if (!state || !nonce || typeof state.nonce !== 'string' || !safeEqual(state.nonce, nonce)) {
    return null;
  }
  return { ...state, returnTo: sanitizeReturnTo(state.returnTo) };
}

/**
 * API đăng nhập mạng xã hội giả lập (client tự khai báo hồ sơ) chỉ bật khi dev
 * hoặc khi đặt ALLOW_DEMO_SOCIAL_LOGIN=true. Không bao giờ bật ở production.
 */
export function isDemoSocialLoginEnabled(): boolean {
  if (process.env.ALLOW_DEMO_SOCIAL_LOGIN === 'true') return true;
  if (process.env.ALLOW_DEMO_SOCIAL_LOGIN === 'false') return false;
  return process.env.NODE_ENV === 'development';
}
