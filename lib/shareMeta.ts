import type { Metadata } from 'next';
import type { WeddingConfig } from './types';
import { SITE_URL } from './site';

const WEEKDAYS = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];

/** Ngày giờ cưới từ chuỗi "YYYY-MM-DDTHH:MM": đọc thẳng các số, không lệ thuộc múi giờ máy chủ. */
export function weddingWhen(iso?: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(iso || '');
  if (!m) return null;
  const [, y, mo, d, h, mi] = m;
  const weekday = WEEKDAYS[new Date(Date.UTC(+y, +mo - 1, +d)).getUTCDay()];
  const time = h && !(h === '00' && mi === '00') ? `${h}:${mi}` : '';
  return { weekday, date: `${d}/${mo}/${y}`, dotted: `${d}.${mo}.${y}`, time };
}

/** Nơi tổ chức do cặp đôi nhập; bỏ trống nếu chưa có, không lấy địa chỉ mẫu. */
export function weddingVenue(c: WeddingConfig): string {
  return (c.invite?.venue || c.ceremonyGroom?.venue || '').trim();
}

const NO_GUEST = 'Quý Khách & Gia Đình';

/**
 * Tiêu đề, mô tả và ảnh xem trước khi gửi link thiệp qua Zalo, Messenger, Facebook.
 * Ảnh dựng riêng cho từng khách tại /api/og.
 */
export function shareMetadata(opts: {
  config: WeddingConfig;
  guestName: string;
  pageUrl: string;
  slug?: string;
  guestParam?: string | null;
}): Metadata {
  const { config, guestName, pageUrl, slug, guestParam } = opts;
  const couple = `${config.groom.name} & ${config.bride.name}`;
  const who = guestName && guestName !== NO_GUEST ? guestName : 'bạn';
  const title = `Kính mời ${who} dự lễ cưới ${couple}`;

  const when = weddingWhen(config.weddingDate);
  const venue = weddingVenue(config);
  const facts = [when && `${when.weekday} ${when.date}`, when?.time, venue].filter(Boolean).join(' · ');
  const description = `${facts ? `${facts}. ` : ''}Chạm để xem thiệp, chỉ đường và gửi lời chúc.`;

  const q = new URLSearchParams();
  if (slug) q.set('slug', slug);
  if (guestParam) q.set('to', guestParam.slice(0, 80));
  const qs = q.toString();
  const image = {
    url: `${SITE_URL}/api/og${qs ? `?${qs}` : ''}`,
    width: 1200,
    height: 630,
    alt: `Thiệp cưới ${couple}${when ? `, ${when.weekday} ${when.date}` : ''}`,
  };
  // Link chia sẻ giữ nguyên ?to= để Facebook/Zalo hiện đúng tên khách thay vì gộp về link chung
  const shareUrl = guestParam ? `${pageUrl}?to=${encodeURIComponent(guestParam.slice(0, 80))}` : pageUrl;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: pageUrl },
    openGraph: { type: 'website', siteName: 'Forever Love', locale: 'vi_VN', title, description, url: shareUrl, images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
  };
}
