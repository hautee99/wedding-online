import type { Metadata } from 'next';
import HomePage from '@/components/home/HomePage';

const title = 'Thiệp cưới online, làm sẵn cho hai bạn';
const description = 'Chọn mẫu thiệp, gửi ảnh và thông tin qua Zalo, nhận lại link mời có tên riêng cho từng khách.';
const image = { url: '/home/song-hy-anh.jpg', width: 750, height: 1624, alt: 'Thiệp cưới mẫu Song Hỷ' };

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/' },
  openGraph: { title, description, url: '/', images: [image] },
  twitter: { card: 'summary_large_image', title, description, images: [image.url] },
};

export default function Page() {
  return <HomePage />;
}
