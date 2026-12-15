import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/** Ảnh hiện khi gửi link trang qua Zalo, Messenger, Facebook: logo Foreverlove trên nền ngà khung chỉ vàng. */
export const alt = 'Foreverlove - Thiệp cưới online';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const WORDMARK = 'Foreverlove';
const TAGLINE = 'THIỆP CƯỚI ONLINE';
const DOMAIN = 'foreverlove.info.vn';

/** Lấy đúng các ký tự cần vẽ từ Google Fonts (bản TTF). Lỗi mạng thì trả null để vẫn vẽ được bằng phông mặc định. */
async function googleFont(family: string, weight: number, text: string) {
  try {
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=${family}:wght@${weight}&text=${encodeURIComponent(text)}`)
    ).text();
    const src = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
    return src ? await (await fetch(src)).arrayBuffer() : null;
  } catch {
    return null;
  }
}

export default async function Image() {
  const [logo, script, serif, sans] = await Promise.all([
    readFile(join(process.cwd(), 'public/logo.svg'), 'utf8'),
    googleFont('Great+Vibes', 400, WORDMARK),
    googleFont('Cormorant+Garamond', 700, TAGLINE),
    googleFont('Be+Vietnam+Pro', 500, DOMAIN),
  ]);
  const fonts = [
    script && { name: 'Script', data: script, weight: 400 as const },
    serif && { name: 'Serif', data: serif, weight: 700 as const },
    sans && { name: 'Sans', data: sans, weight: 500 as const },
  ].filter((f): f is NonNullable<typeof f> => !!f);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#fffdf8',
          position: 'relative',
        }}
      >
        {/* Khung chỉ vàng kép như thiệp in */}
        <div style={{ position: 'absolute', top: 28, left: 28, right: 28, bottom: 28, border: '2px solid rgba(212,175,55,.7)' }} />
        <div style={{ position: 'absolute', top: 38, left: 38, right: 38, bottom: 38, border: '1px solid rgba(212,175,55,.45)' }} />

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`data:image/svg+xml;base64,${Buffer.from(logo).toString('base64')}`}
          width={184}
          height={184}
          alt=""
          style={{ borderRadius: 40, boxShadow: '0 16px 40px rgba(107,30,43,.18)' }}
        />
        <div style={{ marginTop: 26, fontFamily: 'Script', fontSize: 112, lineHeight: 1, color: '#6b1e2b' }}>{WORDMARK}</div>
        <div style={{ marginTop: 18, fontFamily: 'Serif', fontWeight: 700, fontSize: 26, letterSpacing: 9, color: '#7a5c2e' }}>
          {TAGLINE}
        </div>
        <div style={{ position: 'absolute', bottom: 64, fontFamily: 'Sans', fontSize: 20, letterSpacing: 1, color: '#8a7f74' }}>
          {DOMAIN}
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
