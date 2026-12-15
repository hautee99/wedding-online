import type { Metadata, Viewport } from 'next';
import { cormorant, beVietnamPro, dancing, greatVibes, patrick, sedgwick } from './fonts';
import '@fortawesome/fontawesome-free/css/all.min.css';
import './globals.css';
import { SITE_URL } from '@/lib/site';

const siteUrl = SITE_URL;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  // Mặc định cho mọi trang; trang thiệp của từng cặp tự đặt tiêu đề, mô tả và ảnh riêng (lib/shareMeta.ts)
  title: {
    default: 'Foreverlove · Thiệp cưới online',
    template: '%s | Foreverlove',
  },
  description:
    'Thiệp cưới online có nhạc, album ảnh, bản đồ, xác nhận tham dự và QR mừng cưới. Gửi link mời ghi tên riêng từng khách qua Zalo, Messenger.',
  applicationName: 'Foreverlove',
  keywords: [
    'thiệp cưới online',
    'thiệp cưới điện tử',
    'thiệp mời cưới online',
    'mẫu thiệp cưới đẹp',
    'thiệp cưới có tên khách',
    'xác nhận tham dự đám cưới',
    'QR mừng cưới',
  ],
  creator: 'Xuân Hậu',
  publisher: 'Foreverlove',
  formatDetection: {
    email: false,
    address: true,
    telephone: true,
  },
  // Favicon và icon iPhone lấy từ app/icon.svg và app/apple-icon.png; ảnh chia sẻ từ app/opengraph-image.tsx
  openGraph: {
    siteName: 'Foreverlove',
    locale: 'vi_VN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: '#6b1e2b',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

import Providers from '@/components/Providers';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="vi"
      className={`${cormorant.variable} ${beVietnamPro.variable} ${dancing.variable} ${patrick.variable} ${sedgwick.variable} ${greatVibes.variable}`}
    >
      <body data-theme="song-hy-v2-do">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
