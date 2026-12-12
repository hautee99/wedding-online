/**
 * Đổi tông cho mẫu vẽ sẵn bằng một bảng màu đỏ: mọi màu thuộc dải đỏ (đỏ son, đỏ rượu, hồng đỏ) được xoay sang sắc đích,
 * còn vàng kim, ngà, đen trắng giữ nguyên. Dùng chung cho HTML của mẫu và cảnh 3D (lib/three), nên không phụ thuộc gì.
 */
export interface ToneShift {
  /** Sắc đích (0-360) */
  h: number;
  /** Hệ số độ bão hoà */
  s: number;
  /** Hệ số độ sáng, chỉ áp cho màu tối và vừa (sáng dưới 60%) để màu nhạt vẫn nhạt */
  l: number;
}

/** Tông của Song Hỷ (id trùng TEMPLATE_TONES['song-hy-v2-do']); null là giữ đỏ son gốc. */
export const SONG_HY_SHIFTS: Record<string, ToneShift | null> = {
  'do-son': null,
  'hong-dao': { h: 343, s: 0.82, l: 1.3 },
  'tim-man': { h: 318, s: 0.62, l: 1.12 },
  'xanh-than': { h: 222, s: 0.6, l: 1.08 },
  /** Trắng đỏ: giữ đỏ son cho điểm nhấn, chỉ đổi nền đỏ thành trắng ngà (xem WHITE_CSS trong mẫu) */
  trang: null,
};

function toHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}

function toRgb(h: number, s: number, l: number): [number, number, number] {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)].map((v) => Math.round(v * 255)) as [number, number, number];
}

/** Màu thuộc dải đỏ thì đổi sang tông đích; màu khác trả nguyên. */
export function shiftRgb(r: number, g: number, b: number, t: ToneShift): [number, number, number] {
  const [h, s, l] = toHsl(r, g, b);
  if (s < 0.18 || (h > 22 && h < 330)) return [r, g, b];
  return toRgb(t.h, Math.min(1, s * t.s), l < 0.6 ? Math.min(0.6, l * t.l) : l);
}

const hex2 = (n: number) => n.toString(16).padStart(2, '0');

export function shiftHex(hex: string, t: ToneShift | null | undefined): string {
  if (!t) return hex;
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const full = m[1].length === 3 ? m[1].replace(/./g, (c) => c + c) : m[1];
  const [r, g, b] = shiftRgb(parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16), t);
  return `#${hex2(r)}${hex2(g)}${hex2(b)}`;
}

export const shiftNum = (n: number, t: ToneShift | null | undefined): number =>
  t ? parseInt(shiftHex(`#${n.toString(16).padStart(6, '0')}`, t).slice(1), 16) : n;

/** Đổi màu trong một đoạn CSS/HTML: mã hex (không phải đường dẫn #id) và rgb()/rgba(). */
export function shiftCss(text: string, t: ToneShift | null | undefined): string {
  if (!t) return text;
  return text
    .replace(/(?<!&|href="|url\()#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g, (all) => shiftHex(all, t))
    .replace(/rgb(a?)\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/g, (_all, a, r, g, b) => {
      const [x, y, z] = shiftRgb(+r, +g, +b, t);
      return `rgb${a}(${x}, ${y}, ${z}`;
    });
}
