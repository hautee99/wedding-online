import type { Metadata, Viewport } from 'next';
import { cormorant, beVietnamPro, dancing, patrick, sedgwick } from './fonts';
import '@fortawesome/fontawesome-free/css/all.min.css';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://dungautomation-dev.github.io/thiepcuoionline';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Thiệp Cưới Online - Mạnh Dũng & Mai Chi 💍✨',
    template: '%s | Thiệp Cưới Online',
  },
  description:
    'Trân trọng kính mời quý khách đến tham dự lễ thành hôn của Mạnh Dũng & Mai Chi. Thiệp cưới online tương tác, nhạc nền lãng mạn, album ảnh 20 trang và xác nhận tham dự RSVP.',
  applicationName: 'Thiệp Cưới Online',
  authors: [{ name: 'Dung Automation', url: 'https://github.com/Dungautomation-dev' }],
  generator: 'Next.js',
  keywords: [
    'thiệp cưới online',
    'wedding invitation',
    'thiệp mừng đám cưới',
    'thiệp cưới tương tác',
    'RSVP online',
    'Mạnh Dũng Mai Chi',
    'thiệp cưới cao cấp',
  ],
  creator: 'Dung Automation',
  publisher: 'Dung Automation',
  formatDetection: {
    email: false,
    address: true,
    telephone: true,
  },
  icons: {
    icon: '/assets/images/wedding-rings.jpg',
    shortcut: '/assets/images/wedding-rings.jpg',
    apple: '/assets/images/wedding-rings.jpg',
  },
  openGraph: {
    title: 'Thiệp Cưới Online - Mạnh Dũng & Mai Chi 💍✨',
    description:
      'Trân trọng kính mời quý khách đến tham dự lễ thành hôn của chúng mình! Chạm để mở thiệp phong bì sáp và xem thông tin hôn lễ.',
    url: siteUrl,
    siteName: 'Thiệp Cưới Online Mạnh Dũng & Mai Chi',
    images: [
      {
        url: '/assets/images/wedding-hero.jpg',
        width: 1200,
        height: 630,
        alt: 'Ảnh Cưới Mạnh Dũng & Mai Chi',
      },
    ],
    locale: 'vi_VN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Thiệp Cưới Online - Mạnh Dũng & Mai Chi 💍✨',
    description:
      'Trân trọng kính mời quý khách đến tham dự lễ thành hôn của chúng mình! Chạm để mở thiệp và xem thông tin hôn lễ.',
    images: ['/assets/images/wedding-hero.jpg'],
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
      className={`${cormorant.variable} ${beVietnamPro.variable} ${dancing.variable} ${patrick.variable} ${sedgwick.variable}`}
    >
      <body data-theme="song-hy-v2-do">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
