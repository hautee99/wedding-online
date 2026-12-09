import { generateGuestSlug } from './guestMapping';

/** Kiểu mã khách trong link: liền không dấu (khuyên dùng), có gạch nối, hoặc giữ nguyên có dấu. */
export type GuestFormat = 'slug' | 'dash' | 'encoded';

export const GUEST_FORMATS: { id: GuestFormat; label: string; example: string }[] = [
  { id: 'slug', label: 'Rút gọn không dấu (khuyên dùng)', example: '?to=anhnam' },
  { id: 'dash', label: 'Rút gọn có gạch nối', example: '?to=anh-nam' },
  { id: 'encoded', label: 'Giữ nguyên có dấu', example: '?to=Anh%20Nam' },
];

export interface GuestLink { name: string; code: string }

export const MAX_GUESTS = 500;
export const MAX_GUEST_NAME = 60;

/** Mã khách theo kiểu đã chọn; cùng cách với công cụ tạo link hàng loạt ở trang admin. */
export function guestCode(name: string, format: GuestFormat): string {
  if (format === 'encoded') return encodeURIComponent(name).toLowerCase();
  const slug = generateGuestSlug(name);
  return format === 'slug' ? slug.replace(/-/g, '') : slug;
}

/** Danh sách tên từ ô nhập: bỏ dòng trống, tên trùng, cắt tên quá dài. */
export function guestNames(text: string): string[] {
  return [...new Set(text.split('\n').map((n) => n.trim().slice(0, MAX_GUEST_NAME)).filter(Boolean))].slice(0, MAX_GUESTS);
}

/** Danh sách khách đã lưu của thiệp (guestMap: mã → tên), mỗi tên lấy mã tạo gần nhất. */
export function guestsOf(map: Record<string, string> | undefined): GuestLink[] {
  const byName = new Map<string, string>();
  for (const [code, name] of Object.entries(map || {})) {
    if (typeof name !== 'string' || !name.trim()) continue;
    byName.delete(name);
    byName.set(name, code);
  }
  return [...byName].map(([name, code]) => ({ name, code }));
}

/** Link mời của một khách: cùng dạng với trang admin, /{thiệp}?to={mã}. */
export const guestUrl = (origin: string, wedding: string, code: string) => `${origin.replace(/\/+$/, '')}/${wedding}?to=${code}`;
