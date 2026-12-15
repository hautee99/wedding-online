import type { Metadata } from 'next';
import WeddingEditor from '@/components/my/WeddingEditor';

export const metadata: Metadata = { title: { absolute: 'Sửa thiệp' }, robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <WeddingEditor slug={(await params).slug} />;
}
