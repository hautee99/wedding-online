import { Cormorant_Garamond, Be_Vietnam_Pro, Dancing_Script, Great_Vibes, Patrick_Hand, Sedgwick_Ave_Display } from 'next/font/google';

/**
 * DESIGN.md:
 * - font.family.display = Cormorant Garamond → tiêu đề, tên cô dâu chú rể, số liệu lớn.
 * - font.family.primary = Be Vietnam Pro → chữ thường, nút, form.
 * Cả hai đều có subset tiếng Việt đầy đủ. next/font tự tải và tự host khi build.
 */
export const cormorant = Cormorant_Garamond({
  subsets: ['latin', 'latin-ext', 'vietnamese'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
});

export const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['latin', 'latin-ext', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-primary',
  display: 'swap',
});

/** Chữ viết tay của thiệp (theo hau-profile), dùng cho lưu bút, lời chúc và trình phát nhạc nằm ngoài khung thiệp. */
export const dancing = Dancing_Script({ subsets: ['latin', 'vietnamese'], weight: ['600', '700'], variable: '--font-dancing', display: 'swap', preload: false });
export const patrick = Patrick_Hand({ subsets: ['latin', 'vietnamese'], weight: '400', variable: '--font-patrick', display: 'swap', preload: false });
export const sedgwick = Sedgwick_Ave_Display({ subsets: ['latin', 'vietnamese'], weight: '400', variable: '--font-sedgwick', display: 'swap', preload: false });

/** Chữ ký thương hiệu Foreverlove cạnh logo (cùng kiểu chữ tên cô dâu chú rể trong thiệp Song Hỷ). */
export const greatVibes = Great_Vibes({ subsets: ['latin'], weight: '400', variable: '--font-brand', display: 'swap' });
