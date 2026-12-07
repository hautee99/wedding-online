'use client';

import React from 'react';
import Link from 'next/link';
import type { ClientUser } from '@/lib/auth';

export interface AdminHeaderProps {
  activeWeddingSlug: string;
  user: ClientUser | null;
  isAuthenticated: boolean;
  openAuthModal: (mode: 'login' | 'register') => void;
  openProfileModal: () => void;
  logout: () => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  activeWeddingSlug,
  user,
  isAuthenticated,
  openAuthModal,
  openProfileModal,
  logout,
}) => {
  return (
    <header className="admin-nav">
      <div className="admin-nav-brand">
        <h1 className="admin-brand-title">Quản lý thiệp cưới</h1>
        <p className="admin-brand-sub">Đang sửa: /{activeWeddingSlug}</p>
      </div>

      <div className="admin-nav-tools">
        <Link href="/" className="admin-btn admin-btn-ghost admin-btn-md">
          <i className="fa-solid fa-house" aria-hidden="true" /> Trang chủ
        </Link>
        <Link href={`/${activeWeddingSlug}`} target="_blank" className="admin-btn admin-btn-outline admin-btn-md">
          <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" /> Xem thiệp
        </Link>

        {isAuthenticated && user ? (
          <div className="admin-user">
            {user.image ? (
              <img src={user.image} alt="" className="admin-avatar" />
            ) : (
              <span className="admin-avatar" aria-hidden="true">{user.name?.charAt(0)?.toUpperCase() || 'U'}</span>
            )}
            <span className="admin-user-name">{user.name}</span>
            <button type="button" className="admin-icon-btn" onClick={openProfileModal} aria-label="Cài đặt tài khoản" title="Cài đặt tài khoản">
              <i className="fa-solid fa-gear" aria-hidden="true" />
            </button>
            <button type="button" className="admin-icon-btn" onClick={logout} aria-label="Đăng xuất" title="Đăng xuất">
              <i className="fa-solid fa-right-from-bracket" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button type="button" className="admin-btn admin-btn-primary admin-btn-md" onClick={() => openAuthModal('login')}>
            Đăng nhập
          </button>
        )}
      </div>
    </header>
  );
};
