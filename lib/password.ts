import { randomBytes, scryptSync, timingSafeEqual } from 'crypto';

const PREFIX = 'scrypt';
const KEY_LEN = 64;

export function isPasswordHashed(stored: string | undefined | null): boolean {
  return typeof stored === 'string' && stored.startsWith(`${PREFIX}$`);
}

export function hashPassword(plain: string): string {
  const salt = randomBytes(16).toString('base64url');
  const hash = scryptSync(plain, salt, KEY_LEN).toString('base64url');
  return `${PREFIX}$${salt}$${hash}`;
}

/**
 * So khớp mật khẩu. Vẫn đọc được dữ liệu cũ lưu plaintext; khi khớp sẽ trả
 * needsRehash = true để nơi gọi nâng cấp sang hash ngay.
 */
export function verifyPassword(
  plain: string,
  stored: string | undefined | null
): { valid: boolean; needsRehash: boolean } {
  if (!stored || typeof plain !== 'string' || plain.length === 0) {
    return { valid: false, needsRehash: false };
  }

  if (isPasswordHashed(stored)) {
    const [, salt, hash] = stored.split('$');
    if (!salt || !hash) return { valid: false, needsRehash: false };
    const expected = Buffer.from(hash, 'base64url');
    const actual = scryptSync(plain, salt, expected.length);
    return {
      valid: actual.length === expected.length && timingSafeEqual(actual, expected),
      needsRehash: false,
    };
  }

  const a = Buffer.from(plain);
  const b = Buffer.from(stored);
  const valid = a.length === b.length && timingSafeEqual(a, b);
  return { valid, needsRehash: valid };
}
