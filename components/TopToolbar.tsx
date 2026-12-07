'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/context/AuthContext';
import { useManageMode } from '@/lib/manageMode';

/** `music={false}`: thiệp tắt nhạc nền, không bao giờ hiện nút nhạc. */
export default function TopToolbar({ music = true }: { music?: boolean }) {
  const { user, isAuthenticated, openAuthModal, openProfileModal, logout } = useAuth();
  const isManageMode = useManageMode(user);
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Nút nhạc chỉ hiện sau khi khách bấm "Mở thiệp"
  const [musicReady, setMusicReady] = useState(false);
  useEffect(() => {
    const onPlay = () => setMusicReady(true);
    window.addEventListener('wedding:play-audio', onPlay);
    return () => window.removeEventListener('wedding:play-audio', onPlay);
  }, []);

  const toggleMusic = () => {
    window.dispatchEvent(new CustomEvent('wedding:toggle-audio'));
  };

  const triggerHearts = () => {
    if (typeof window.triggerHeartBurst === 'function') {
      window.triggerHeartBurst(window.innerWidth / 2, window.innerHeight * 0.35, 32);
    }
  };

  return (
    <header className="top-toolbar" role="banner">
      {/* <a
        href="https://github.com/Dungautomation-dev/thiepcuoionline"
        target="_blank"
        rel="noopener noreferrer"
        className="tool-btn btn-github"
        title="Mã nguồn GitHub / View GitHub Repository"
        aria-label="GitHub Repository"
      >
        <i className="fa-brands fa-github" />
      </a> */}

      {/* Nút Quản Trị: chỉ hiện với tài khoản admin */}
      {isManageMode && (
        <>
          <Link
            href="/admin"
            className="tool-btn btn-admin"
            title="Trang Quản Trị &amp; Tạo Link Mời Hàng Loạt"
          >
            <i className="fa-solid fa-crown" />
            <span>Quản Trị</span>
          </Link>
        </>
      )}

      {music && musicReady && <button
        type="button"
        className="tool-btn"
        onClick={toggleMusic}
        title="Bật/Tắt Nhạc Nền"
        aria-label="Bật hoặc tắt nhạc nền"
      >
        <i className="fa-solid fa-music" />
      </button>}

      <button
        type="button"
        className="tool-btn"
        onClick={triggerHearts}
        title="Thả Tim Chúc Mừng"
        aria-label="Thả hiệu ứng tim chúc mừng"
      >
        <i className="fa-solid fa-heart" style={{ color: 'var(--rose-blush)' }} />
      </button>

      {/* Auth Profile / Login Button: Chỉ hiển thị khi có tham số bí mật (?mode=manage hoặc ?admin=true) */}
      {isManageMode && (
        isAuthenticated && user ? (
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              className="tool-btn"
              style={{
                width: 'auto',
                borderRadius: '25px',
                padding: '0 12px 0 6px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.82rem',
                fontWeight: 600,
              }}
              onClick={() => setShowUserMenu((prev) => !prev)}
              title={`Tài khoản: ${user.name}`}
            >
              {user.image ? (
                <div
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    position: 'relative',
                  }}
                >
                  <Image src={user.image} alt={user.name} fill style={{ objectFit: 'cover' }} unoptimized />
                </div>
              ) : (
                <i className="fa-solid fa-user-circle" style={{ fontSize: '1.2rem', color: 'var(--ruby-primary)' }} />
              )}
              <span style={{ maxWidth: '80px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.name.split(' ').slice(-1)[0]}
              </span>
            </button>

            {showUserMenu && (
              <div
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 8px)',
                  right: 0,
                  background: '#ffffff',
                  border: '1px solid var(--border-gold)',
                  borderRadius: '16px',
                  boxShadow: 'var(--shadow-md)',
                  minWidth: '230px',
                  padding: '8px 0',
                  zIndex: 1000,
                }}
              >
                <div style={{ padding: '10px 16px', borderBottom: '1px solid #f3f4f6' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-main)' }}>{user.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.email}</div>
                  <div style={{ display: 'flex', gap: '6px', marginTop: '6px', flexWrap: 'wrap' }}>
                    <span
                      style={{
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: '10px',
                        background: user.isGoogleLinked ? '#e8f0fe' : '#f3f4f6',
                        color: user.isGoogleLinked ? '#1967d2' : '#9ca3af',
                      }}
                    >
                      <i className="fa-brands fa-google" style={{ marginRight: '4px' }} />
                      {user.isGoogleLinked ? 'Google ✓' : 'Chưa nối GG'}
                    </span>
                    <span
                      style={{
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: '10px',
                        background: user.isFacebookLinked ? '#e7f3ff' : '#f3f4f6',
                        color: user.isFacebookLinked ? '#1877f2' : '#9ca3af',
                      }}
                    >
                      <i className="fa-brands fa-facebook" style={{ marginRight: '4px' }} />
                      {user.isFacebookLinked ? 'FB ✓' : 'Chưa nối FB'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    width: '100%',
                    padding: '10px 16px',
                    fontSize: '0.84rem',
                    color: 'var(--text-main)',
                    background: 'none',
                    border: 'none',
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                  onClick={() => {
                    openProfileModal();
                    setShowUserMenu(false);
                  }}
                >
                  <i className="fa-solid fa-id-card" style={{ color: 'var(--ruby-primary)' }} />
                  <span>Quản Lý Tài Khoản &amp; MXH</span>
                </button>

                <Link
                  href="/admin"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 16px',
                    fontSize: '0.84rem',
                    color: 'var(--text-main)',
                    textDecoration: 'none',
                  }}
                  onClick={() => setShowUserMenu(false)}
                >
                  <i className="fa-solid fa-crown" style={{ color: 'var(--gold-primary)' }} />
                  <span>Bảng Quản Trị</span>
                </Link>

                <button
                  type="button"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    width: '100%',
                    padding: '10px 16px',
                    fontSize: '0.84rem',
                    color: '#4b5563',
                    background: 'none',
                    border: 'none',
                    textAlign: 'left',
                    cursor: 'pointer',
                    borderTop: '1px solid #f3f4f6',
                  }}
                  onClick={() => {
                    openAuthModal('login');
                    setShowUserMenu(false);
                  }}
                >
                  <i className="fa-solid fa-users" />
                  <span>Đổi tài khoản khác</span>
                </button>

                <button
                  type="button"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    width: '100%',
                    padding: '10px 16px',
                    fontSize: '0.84rem',
                    color: '#dc2626',
                    background: 'none',
                    border: 'none',
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                  onClick={() => {
                    logout();
                    setShowUserMenu(false);
                  }}
                >
                  <i className="fa-solid fa-arrow-right-from-bracket" />
                  <span>Đăng xuất</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            type="button"
            className="tool-btn"
            style={{
              width: 'auto',
              borderRadius: '25px',
              padding: '0 14px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.82rem',
              fontWeight: 700,
              background: 'var(--rose-soft)',
              color: 'var(--ruby-primary)',
            }}
            onClick={() => openAuthModal('login')}
            title="Đăng nhập quản trị viên"
          >
            <i className="fa-regular fa-circle-user" />
            <span>Đăng nhập</span>
          </button>
        )
      )}
    </header>
  );
}
