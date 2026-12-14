import type { Metadata } from 'next';
import QuickOrder from '@/components/order/QuickOrder';

export const metadata: Metadata = { title: { absolute: 'Tạo thiệp nhanh' }, robots: { index: false } };

export default function Page() {
  return <QuickOrder />;
}
