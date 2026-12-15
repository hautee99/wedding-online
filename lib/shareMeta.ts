import type { Metadata } from 'next';
import type { WeddingConfig } from './types';

/** Ảnh chính của thiệp, giữ nguyên khung hình; ảnh trên Cloudinary được đổi sang JPG rộng 1200px cho Facebook, Zalo tải nhanh. */
function shareImage(src: string): string {
  if (!src) return '/assets/images/wedding-hero.jpg';
  return /^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//.test(src)
    ? src.replace('/image/upload/', '/image/upload/c_limit,w_1200,q_auto,f_jpg/')
    : src;
}

/** Tiêu đề, mô tả và ảnh xem trước khi gửi link thiệp qua Zalo, Messenger, Facebook. */
export function shareMetadata(opts: {
  config: WeddingConfig;
  guestName: string;
  pageUrl: string;
  guestParam?: string | null;
}): Metadata {
  const { config, guestName, pageUrl, guestParam } = opts;
  const couple = `${config.groom.name} & ${config.bride.name}`;
  const title = `Kính mời ${guestName} - Thiệp Cưới ${couple} 💍✨`;
  const description = `Trân trọng kính mời ${guestName} đến tham dự lễ thành hôn của ${config.groom.fullName} & ${config.bride.fullName}. Chạm mở thiệp mời và thông tin hôn lễ.`;
  const image = { url: shareImage(config.images?.hero || ''), alt: `Ảnh Cưới ${couple}` };
  // Link chia sẻ giữ nguyên ?to= để mỗi khách thấy đúng tên mình
  const shareUrl = guestParam ? `${pageUrl}?to=${encodeURIComponent(guestParam.slice(0, 80))}` : pageUrl;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: pageUrl },
    // Thiệp có tên, địa chỉ, số tài khoản của từng cặp: không cho Google lập chỉ mục, link gửi qua Zalo vẫn hiện xem trước
    robots: { index: false, follow: false },
    openGraph: { type: 'website', locale: 'vi_VN', title, description, url: shareUrl, images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
  };
}
