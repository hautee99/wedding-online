import AdminToaster from '@/components/admin/AdminToaster';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <AdminToaster />
    </>
  );
}
