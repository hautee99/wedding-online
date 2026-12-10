import { ImageResponse } from 'next/og';
import { getWeddingConfig } from '@/lib/firebaseService';
import { DEFAULT_CONFIG } from '@/lib/defaultData';
import { resolveGuestName } from '@/lib/guestMapping';
import { weddingVenue, weddingWhen } from '@/lib/shareMeta';
import type { WeddingConfig } from '@/lib/types';

/** Ảnh xem trước 1200×630 khi gửi link thiệp: tên khách, tên cô dâu chú rể, ngày cưới, phong cách Song Hỷ. */

const RED = '#7a0c12';
const RED_DEEP = '#3e0306';
const GOLD = '#e7c77d';
const GOLD_HI = '#f3dfa6';
const IVORY = '#fffdf8';

/** Tải đúng các ký tự cần vẽ từ Google Fonts (bản TTF, đủ dấu tiếng Việt). */
async function googleFont(family: string, weight: number, text: string): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch(
      `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, '+')}:wght@${weight}&text=${encodeURIComponent(text)}`,
      { cache: 'force-cache' },
    ).then((r) => r.text());
    const src = /src: url\((.+?)\) format\('(opentype|truetype)'\)/.exec(css)?.[1];
    if (!src) return null;
    const res = await fetch(src, { cache: 'force-cache' });
    return res.ok ? res.arrayBuffer() : null;
  } catch {
    return null;
  }
}

/** Ảnh tròn nhỏ từ Cloudinary (cắt vuông, tự canh mặt); ảnh nơi khác thì bỏ qua. */
function couplePhoto(c: WeddingConfig): string {
  const src = c.images?.hero || '';
  if (!/^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//.test(src)) return '';
  return src.replace('/image/upload/', '/image/upload/c_fill,g_auto,w_440,h_440,q_auto,f_jpg/');
}

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const slug = q.get('slug')?.slice(0, 80) || '';
  const config = slug ? await getWeddingConfig(slug).catch(() => DEFAULT_CONFIG) : DEFAULT_CONFIG;

  const raw = resolveGuestName(q.get('to')?.slice(0, 80) || null, config.guestMap);
  const guest = raw === 'Quý Khách & Gia Đình' ? 'Quý Khách & Gia Đình' : raw.slice(0, 40);
  const groom = config.groom.name || 'Chú rể';
  const bride = config.bride.name || 'Cô dâu';
  const when = weddingWhen(config.weddingDate);
  const venue = weddingVenue(config).slice(0, 60);
  const photo = couplePhoto(config);

  const label = 'TRÂN TRỌNG KÍNH MỜI';
  const dateLine = when ? [when.weekday.toUpperCase(), when.dotted, when.time].filter(Boolean).join('  ·  ') : '';
  const footer = venue || 'Chạm để mở thiệp';

  const [serif, serifBold, script, sans, hy] = await Promise.all([
    googleFont('Cormorant Garamond', 600, `${label}${dateLine}LỄ THÀNH HÔN `),
    googleFont('Cormorant Garamond', 700, `${guest} `),
    googleFont('Great Vibes', 400, `${groom} ${bride}&`),
    googleFont('Be Vietnam Pro', 500, `${footer} `),
    googleFont('Noto Serif SC', 700, '囍'),
  ]);
  const fonts = [
    serif && { name: 'Serif', data: serif, weight: 600 as const },
    serifBold && { name: 'Serif', data: serifBold, weight: 700 as const },
    script && { name: 'Script', data: script, weight: 400 as const },
    sans && { name: 'Sans', data: sans, weight: 500 as const },
    hy && { name: 'Hy', data: hy, weight: 700 as const },
  ].filter(Boolean) as { name: string; data: ArrayBuffer; weight: 400 | 500 | 600 | 700 }[];

  const names = `${groom} & ${bride}`;
  const nameSize = names.length > 22 ? 84 : names.length > 16 ? 100 : 116;

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: `radial-gradient(circle at 30% 40%, ${RED} 0%, ${RED_DEEP} 100%)`, padding: 28 }}>
        <div style={{ flex: 1, display: 'flex', border: `2px solid ${GOLD}`, padding: 8 }}>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', border: `1px solid ${GOLD}`, padding: '0 64px', gap: 56 }}>
            {/* Ảnh cặp đôi hoặc dấu 囍 */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 360, height: 360, borderRadius: 999, border: `3px solid ${GOLD}`, padding: 10, flexShrink: 0 }}>
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photo} width={334} height={334} style={{ borderRadius: 999, objectFit: 'cover' }} alt="" />
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 334, height: 334, borderRadius: 999, background: RED_DEEP, color: GOLD_HI, fontFamily: 'Hy', fontSize: 200, fontWeight: 700 }}>囍</div>
              )}
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', color: IVORY }}>
              <div style={{ display: 'flex', fontFamily: 'Serif', fontWeight: 600, fontSize: 26, letterSpacing: 8, color: GOLD_HI }}>{label}</div>
              <div style={{ display: 'flex', fontFamily: 'Serif', fontWeight: 700, fontSize: guest.length > 24 ? 44 : 56, marginTop: 10, lineHeight: 1.1 }}>{guest}</div>
              <div style={{ display: 'flex', fontFamily: 'Serif', fontWeight: 600, fontSize: 22, letterSpacing: 10, color: GOLD, marginTop: 34 }}>LỄ THÀNH HÔN</div>
              <div style={{ display: 'flex', fontFamily: 'Script', fontSize: nameSize, color: GOLD_HI, lineHeight: 1.15, marginTop: 4, flexWrap: 'wrap', justifyContent: 'center', columnGap: Math.round(nameSize * 0.22) }}>
                <span>{groom}</span>
                <span>&amp;</span>
                <span>{bride}</span>
              </div>
              {dateLine && (
                <div style={{ display: 'flex', fontFamily: 'Serif', fontWeight: 600, fontSize: 32, letterSpacing: 4, marginTop: 12, paddingTop: 14, borderTop: `1px solid ${GOLD}` }}>{dateLine}</div>
              )}
              <div style={{ display: 'flex', fontFamily: 'Sans', fontWeight: 500, fontSize: 22, color: GOLD_HI, marginTop: 18 }}>{footer}</div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts,
      headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800' },
    },
  );
}
