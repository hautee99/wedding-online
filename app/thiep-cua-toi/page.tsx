import type { Metadata } from 'next';
import MyWeddings from '@/components/my/MyWeddings';

export const metadata: Metadata = { title: { absolute: 'Thiệp của mình' }, robots: { index: false } };

export default function Page() {
  return <MyWeddings />;
}
