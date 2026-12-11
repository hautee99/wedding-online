'use client';

import { Toaster } from 'sonner';
import s from './AdminToaster.module.css';

/** Thông báo sau mỗi thao tác của admin (lưu, tải ảnh, xoá…). Gọi bằng `toast.success/error/loading` từ 'sonner'. */
export default function AdminToaster() {
  return (
    <Toaster
      position="top-right"
      closeButton
      expand
      duration={3500}
      visibleToasts={4}
      gap={10}
      offset={16}
      mobileOffset={12}
      containerAriaLabel="Thông báo"
      toastOptions={{
        unstyled: true,
        classNames: {
          toast: s.toast,
          title: s.title,
          description: s.desc,
          icon: s.icon,
          closeButton: s.close,
          actionButton: s.action,
          success: s.success,
          error: s.error,
          warning: s.warning,
          info: s.info,
          loading: s.loading,
        },
      }}
    />
  );
}
