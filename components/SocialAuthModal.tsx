'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useAuth } from '@/context/AuthContext';

const PRESET_GOOGLE_ACCOUNTS = [
  {
    providerId: 'google_seed_phamxuanhau',
    name: 'Phạm Xuân Hậu (Admin)',
    email: 'phamxuanhaudevit@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  },
  {
    providerId: 'google_1092837461523',
    name: 'Hoàng Nam (Google)',
    email: 'hoangnam.wedding@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  },
  {
    providerId: 'google_2938471928374',
    name: 'Thùy Linh (Google)',
    email: 'thuylinh.bride@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
  },
  {
    providerId: 'google_8374619283746',
    name: 'Khách Quý (Google)',
    email: 'khachmoi.vip@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
  },
];

const PRESET_FB_ACCOUNTS = [
  {
    providerId: 'fb_1029384756',
    name: 'Hoàng Nam (Facebook Profile)',
    email: 'hoangnam.fb@facebook.com',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  },
  {
    providerId: 'fb_9823471029',
    name: 'Thùy Linh (Facebook Profile)',
    email: 'thuylinh.fb@facebook.com',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  },
  {
    providerId: 'fb_7625341092',
    name: 'Bạn Thân (Facebook)',
    email: 'banthan.fb@facebook.com',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  },
];

export default function SocialAuthModal() {
  const {
    isSocialPickerOpen,
    socialPickerProvider,
    socialPickerAction,
    closeSocialPicker,
    loginWithSocial,
    linkSocial,
    user: currentLoggedInUser,
  } = useAuth();

  const [useCustom, setUseCustom] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customEmail, setCustomEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isSocialPickerOpen || !socialPickerProvider) return null;

  const isGoogle = socialPickerProvider === 'google';
  const isLinking = socialPickerAction === 'link';
  const presets = isGoogle ? PRESET_GOOGLE_ACCOUNTS : PRESET_FB_ACCOUNTS;

  const handleSelectAccount = async (account: {
    providerId: string;
    name: string;
    email: string;
    avatar?: string;
  }) => {
    setErrorMsg('');
    setLoading(true);
    try {
      if (isLinking) {
        await linkSocial({
          provider: socialPickerProvider,
          providerId: account.providerId,
          email: account.email,
          name: account.name,
          avatar: account.avatar,
        });
      } else {
        await loginWithSocial({
          provider: socialPickerProvider,
          providerId: account.providerId,
          email: account.email,
          name: account.name,
          avatar: account.avatar,
        });
      }
    } catch (err: unknown) {
      const error = err as Error;
      setErrorMsg(error?.message || 'Có lỗi khi xử lý tài khoản mạng xã hội.');
    } finally {
      setLoading(false);
    }
  };

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEmail || !customEmail.includes('@')) {
      setErrorMsg('Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }
    const generatedId = `${socialPickerProvider}_${Date.now()}`;
    await handleSelectAccount({
      providerId: generatedId,
      name: customName.trim() || customEmail.split('@')[0],
      email: customEmail.trim().toLowerCase(),
      avatar: `https://api.dicebear.com/7.x/notionists/svg?seed=${encodeURIComponent(
        customEmail
      )}`,
    });
  };

  const handleRedirectToRealOAuth = () => {
    const returnTo = typeof window !== 'undefined' ? window.location.pathname : '/';
    const action = isLinking ? 'link' : 'login';
    const userId = currentLoggedInUser?.id || '';
    window.location.href = `/api/auth/${socialPickerProvider}?returnTo=${encodeURIComponent(
      returnTo
    )}&action=${action}&userId=${encodeURIComponent(userId)}`;
  };

  return (
    <div
      className="modal-overlay active"
      style={{ zIndex: 100000, backdropFilter: 'blur(8px)', background: 'rgba(20, 20, 25, 0.65)' }}
      onClick={closeSocialPicker}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="modal-card"
        style={{
          maxWidth: '440px',
          width: '92%',
          padding: '30px 24px',
          borderRadius: '24px',
          background: '#ffffff',
          border: '1px solid var(--border-gold)',
          boxShadow: '0 25px 50px rgba(0,0,0,0.25)',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          className="modal-close-btn"
          onClick={closeSocialPicker}
          title="Đóng"
          style={{ top: '14px', right: '14px' }}
        >
          &times;
        </button>

        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div
            style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              margin: '0 auto 10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: isGoogle ? '#f8fafc' : '#eff6ff',
              border: `1.5px solid ${isGoogle ? '#e2e8f0' : '#bfdbfe'}`,
            }}
          >
            {isGoogle ? (
              <svg width="28" height="28" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.65v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.14z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.94H1.27v3.15C3.25 21.31 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.26c-.25-.72-.38-1.49-.38-2.26s.13-1.54.38-2.26V6.59H1.27C.46 8.21 0 10.05 0 12s.46 3.79 1.27 5.41l4.01-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.69 1.27 6.59l4.01 3.15c.95-2.84 3.6-4.99 6.72-4.99z"
                />
              </svg>
            ) : (
              <svg width="28" height="28" viewBox="0 0 24 24" fill="#1877F2">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
            )}
          </div>

          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 4px', color: '#1e293b' }}>
            {isLinking
              ? `Liên kết tài khoản ${isGoogle ? 'Google' : 'Facebook'}`
              : `Đăng nhập bằng ${isGoogle ? 'Google' : 'Facebook'}`}
          </h3>
          <p style={{ fontSize: '0.82rem', color: '#64748b', margin: 0 }}>
            {isLinking
              ? `Liên kết với tài khoản web đang đăng nhập: ${currentLoggedInUser?.name || ''}`
              : 'Chọn hoặc nhập tài khoản bạn muốn liên kết và đăng nhập vào website'}
          </p>
        </div>

        {errorMsg && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: '10px',
              background: '#fef2f2',
              color: '#991b1b',
              fontSize: '0.82rem',
              marginBottom: '14px',
              border: '1px solid #fecaca',
            }}
          >
            <i className="fa-solid fa-circle-exclamation" style={{ marginRight: '6px' }} />
            {errorMsg}
          </div>
        )}

        {/* Account Selector List */}
        {!useCustom ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>
              Chọn tài khoản {isGoogle ? 'Google' : 'Facebook'}:
            </div>

            {presets.map((acc, idx) => (
              <button
                key={idx}
                type="button"
                disabled={loading}
                onClick={() => handleSelectAccount(acc)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '14px',
                  border: '1px solid #e2e8f0',
                  background: '#ffffff',
                  textAlign: 'left',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#f8fafc';
                  e.currentTarget.style.borderColor = '#cbd5e1';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#ffffff';
                  e.currentTarget.style.borderColor = '#e2e8f0';
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    flexShrink: 0,
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <Image src={acc.avatar} alt={acc.name} fill style={{ objectFit: 'cover' }} unoptimized />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#1e293b' }}>{acc.name}</div>
                  <div
                    style={{
                      fontSize: '0.75rem',
                      color: '#64748b',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {acc.email}
                  </div>
                </div>
                <i className="fa-solid fa-chevron-right" style={{ fontSize: '0.75rem', color: '#cbd5e1' }} />
              </button>
            ))}

            {/* Custom Account Button */}
            <button
              type="button"
              onClick={() => setUseCustom(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 14px',
                borderRadius: '14px',
                border: '1px dashed #cbd5e1',
                background: '#f8fafc',
                color: 'var(--ruby-primary)',
                fontSize: '0.84rem',
                fontWeight: 600,
                cursor: 'pointer',
                textAlign: 'left',
                justifyContent: 'center',
              }}
            >
              <i className="fa-solid fa-user-plus" />
              <span>Sử dụng một tài khoản {isGoogle ? 'Google' : 'Facebook'} khác</span>
            </button>
          </div>
        ) : (
          /* Custom Form */
          <form onSubmit={handleCustomSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>
                Họ tên tài khoản {isGoogle ? 'Google' : 'Facebook'}:
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="Ví dụ: Nguyễn Văn A"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                style={{ borderRadius: '10px', padding: '8px 12px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>
                Email tài khoản:
              </label>
              <input
                type="email"
                className="form-control"
                placeholder="user@gmail.com"
                value={customEmail}
                onChange={(e) => setCustomEmail(e.target.value)}
                required
                style={{ borderRadius: '10px', padding: '8px 12px' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
              <button
                type="button"
                className="tool-btn"
                style={{ width: 'auto', flex: 1, borderRadius: '20px', fontSize: '0.82rem' }}
                onClick={() => setUseCustom(false)}
              >
                Quay lại
              </button>
              <button
                type="submit"
                className="btn-submit-rsvp"
                disabled={loading}
                style={{ flex: 2, padding: '10px', borderRadius: '20px', fontSize: '0.84rem' }}
              >
                {loading ? <i className="fa-solid fa-spinner fa-spin" /> : isLinking ? 'Xác nhận liên kết' : 'Đăng nhập ngay'}
              </button>
            </div>
          </form>
        )}

        {/* Real OAuth Fallback Link */}
        <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '12px', textAlign: 'center' }}>
          <button
            type="button"
            onClick={handleRedirectToRealOAuth}
            style={{
              background: 'none',
              border: 'none',
              color: '#64748b',
              fontSize: '0.76rem',
              cursor: 'pointer',
              textDecoration: 'underline',
            }}
          >
            <i className="fa-solid fa-arrow-up-right-from-square" style={{ marginRight: '4px' }} />
            Hoặc kết nối trực tiếp qua {isGoogle ? 'Google Cloud OAuth' : 'Meta OAuth'} (Cần cấu hình .env.local)
          </button>
        </div>
      </div>
    </div>
  );
}
