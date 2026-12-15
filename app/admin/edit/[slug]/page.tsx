import type { Metadata } from 'next';
import { AdminWeddingEditor } from '@/components/my/WeddingEditor';

export const metadata: Metadata = { title: { absolute: 'Sửa thiệp (admin)' }, robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <AdminWeddingEditor slug={(await params).slug} />;
}
