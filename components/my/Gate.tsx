'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import s from './my.module.css';

/** Khung chung và cửa đăng nhập cho khu của cặp đôi. */
export default function Gate({ children }: { children: ReactNode }) {
  const { user, isLoading, isAuthenticated, openAuthModal, logout } = useAuth();
  return (
    <div className={s.page}>
      <header className={s.bar}>
        <Link href="/" className={s.brand}>Thiệp cưới online</Link>
        {isAuthenticated && (
          <nav aria-label="Tài khoản">
            <Link href="/thiep-cua-toi">Thiệp của mình</Link>
            <button type="button" className={s.text} onClick={() => logout()}>Đăng xuất</button>
          </nav>
        )}
      </header>
      {isLoading && !user ? (
        <main className={s.narrow}><p role="status">Đang mở</p></main>
      ) : user ? (
        children
      ) : (
        <main className={s.narrow}>
          <h1>Đăng nhập để xem thiệp của bạn</h1>
          <p>Thiệp do chúng tôi làm sẽ hiện ở đây khi bạn đăng nhập.</p>
          <div className={s.acts}>
            <button type="button" className={s.dark} onClick={() => openAuthModal('login')}>Đăng nhập</button>
            <button type="button" className={s.text} onClick={() => openAuthModal('register')}>Tạo tài khoản</button>
          </div>
        </main>
      )}
    </div>
  );
}
