'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import s from './my.module.css';

/**
 * Đã tự chuyển sang Google trong phiên này. Có cờ thì không chuyển lần nữa (khách bấm huỷ ở Google, đăng nhập lỗi,
 * hoặc vừa đăng xuất), để không bị đẩy qua lại mãi; khi đó hiện nút đăng nhập như thường.
 */
const TRIED_KEY = 'thiepcuoi_google_tried';

const tried = () => {
  try { return !!sessionStorage.getItem(TRIED_KEY); } catch { return true; }
};
const markTried = (on: boolean) => {
  try { if (on) sessionStorage.setItem(TRIED_KEY, '1'); else sessionStorage.removeItem(TRIED_KEY); } catch { /* bỏ qua */ }
};

/** Khung chung và cửa đăng nhập cho khu của cặp đôi. Chưa đăng nhập thì chuyển thẳng sang đăng nhập Google. */
export default function Gate({ children, title = 'Đăng nhập để xem thiệp của bạn', lede = 'Thiệp do chúng tôi làm sẽ hiện ở đây khi bạn đăng nhập.' }: { children: ReactNode; title?: string; lede?: string; googleFirst?: boolean }) {
  const { user, isLoading, isAuthenticated, loginWithGoogle, logout } = useAuth();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (user) { markTried(false); return; }
    if (tried() || new URLSearchParams(window.location.search).has('error')) return;
    markTried(true);
    setLeaving(true);
    loginWithGoogle('login');
  }, [isLoading, user, loginWithGoogle]);

  const signOut = () => {
    markTried(true);
    logout();
  };

  return (
    <div className={s.page}>
      <header className={s.bar}>
        <Link href="/" className={s.brand} aria-label="Foreverlove, Thiệp cưới online: về trang chủ">
          <img src="/logo.svg" alt="" width={34} height={34} className={s.brandLogo} />
          <span className={s.brandText}>
            <b>Foreverlove</b>
            <small>Thiệp cưới online</small>
          </span>
        </Link>
        {isAuthenticated && (
          <nav aria-label="Tài khoản">
            <Link href="/thiep-cua-toi">Thiệp của mình</Link>
            <button type="button" className={s.text} onClick={signOut}>Đăng xuất</button>
          </nav>
        )}
      </header>
      {(isLoading && !user) || leaving ? (
        <main className={s.narrow}><p role="status">{leaving ? 'Đang chuyển sang đăng nhập Google…' : 'Đang mở'}</p></main>
      ) : user ? (
        children
      ) : (
        <main className={s.narrow}>
          <h1>{title}</h1>
          <p>{lede}</p>
          <div className={s.acts}>
            <button type="button" className={s.dark} onClick={() => loginWithGoogle('login')}>Đăng nhập bằng Google</button>
          </div>
        </main>
      )}
    </div>
  );
}
