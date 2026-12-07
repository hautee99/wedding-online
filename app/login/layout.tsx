import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Đăng nhập | Thiệp Cưới Online',
  description: 'Đăng nhập để chỉnh sửa thiệp cưới, tạo link mời hàng loạt, theo dõi khách xác nhận tham dự và đọc lời chúc.',
  robots: {
    index: false,
    follow: true,
  },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
