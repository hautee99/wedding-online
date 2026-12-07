'use client';

import { useState, useEffect } from 'react';
import { ClientUser } from './auth';

/**
 * Chế độ quản lý chỉ bật cho tài khoản admin đã đăng nhập (xác thực phía server
 * qua /api/auth/session). Đã bỏ các tham số URL bí mật (?admin=1, ?mode=manage...)
 * vì ai biết URL cũng bật được.
 */
export function isSecretManageMode(user?: ClientUser | null): boolean {
  return Boolean(user && user.isAdmin);
}

/**
 * React Hook theo dõi trạng thái chế độ quản lý (Manage Mode)
 */
export function useManageMode(user?: ClientUser | null): boolean {
  const [isManage, setIsManage] = useState(false);

  useEffect(() => {
    setIsManage(isSecretManageMode(user));
  }, [user]);

  return isManage;
}
