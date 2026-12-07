'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

interface AuthModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  redirectUrl?: string;
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const {
    isAuthModalOpen,
    authModalMode,
    closeAuthModal,
    loginWithGoogle,
    loginWithFacebook,
    loginWithEmail,
    registerWithEmail,
  } = useAuth();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loadingProvider, setLoadingProvider] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [showOAuthGuide, setShowOAuthGuide] = useState<'google' | 'facebook' | null>(null);

  useEffect(() => {
    if (authModalMode) {
      setMode(authModalMode);
    }
  }, [authModalMode]);

  const modalActive = isOpen !== undefined ? isOpen : isAuthModalOpen;
  const handleClose = onClose || closeAuthModal;

  // Check URL error params from OAuth callbacks
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const err = params.get('error');
      if (err === 'missing_google_credentials') {
        setErrorMsg('Chưa cấu hình GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET trong file .env.local.');
        setShowOAuthGuide('google');
      } else if (err === 'missing_facebook_credentials') {
        setErrorMsg('Chưa cấu hình FACEBOOK_APP_ID & FACEBOOK_APP_SECRET trong file .env.local.');
        setShowOAuthGuide('facebook');
      } else if (err) {
        setErrorMsg(`Xác thực không thành công: ${err}`);
      }
    }
  }, []);

  if (!modalActive) return null;

  const handleGoogle = () => {
    loginWithGoogle('login');
  };

  const handleFacebook = () => {
    loginWithFacebook('login');
  };

  const handleFillDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setErrorMsg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setShowOAuthGuide(null);

    if (!email) {
      setErrorMsg('Vui lòng nhập địa chỉ email.');
      return;
    }
    if (!password || password.length < 6) {
      setErrorMsg('Mật khẩu cần tối thiểu 6 ký tự.');
      return;
    }

    try {
      setLoadingProvider('email');
      if (mode === 'login') {
        await loginWithEmail(email, password);
      } else {
        await registerWithEmail(name || 'Bạn', email, password, phone);
      }
      handleClose();
    } catch (err: unknown) {
      const error = err as Error;
      setErrorMsg(error?.message || 'Có lỗi xảy ra. Vui lòng kiểm tra lại thông tin.');
    } finally {
      setLoadingProvider(null);
    }
  };

  return (
    <div
      className="modal-overlay active"
      style={{ zIndex: 99999, backdropFilter: 'blur(8px)', background: 'rgba(29, 29, 31, 0.55)' }}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="modal-card"
        style={{
          maxWidth: '480px',
          width: '92%',
          padding: '36px 30px',
          borderRadius: '24px',
          border: '1px solid var(--border-gold)',
          boxShadow: '0 25px 60px rgba(0,0,0,0.22)',
          background: '#ffffff',
          position: 'relative',
          maxHeight: '90vh',
          overflowY: 'auto',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          className="modal-close-btn"
          onClick={handleClose}
          title="Đóng cửa sổ"
          aria-label="Đóng"
          style={{ top: '16px', right: '16px' }}
        >
          &times;
        </button>

        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '22px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: 'var(--rose-soft)',
              color: 'var(--ruby-primary)',
              fontSize: '1.6rem',
              marginBottom: '10px',
            }}
          >
            <i className="fa-solid fa-rings-wedding fa-beat" style={{ animationDuration: '3s' }} />
          </div>

          <h2
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '1.75rem',
              color: 'var(--ruby-primary)',
              marginBottom: '6px',
              fontWeight: 700,
            }}
          >
            {mode === 'login' ? 'Chào mừng trở lại' : 'Tạo tài khoản mới'}
          </h2>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            Đăng nhập hoặc liên kết bằng tài khoản Google &amp; Facebook độc lập
          </p>
        </div>

        {errorMsg && (
          <div
            style={{
              background: '#fef2f2',
              color: '#991b1b',
              border: '1px solid #fecaca',
              padding: '12px 14px',
              borderRadius: '12px',
              fontSize: '0.84rem',
              marginBottom: '18px',
              textAlign: 'left',
              lineHeight: 1.5,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, marginBottom: '4px' }}>
              <i className="fa-solid fa-circle-exclamation" /> Thông báo hệ thống
            </div>
            <div>{errorMsg}</div>

            {showOAuthGuide && (
              <div
                style={{
                  marginTop: '10px',
                  paddingTop: '8px',
                  borderTop: '1px dashed #fca5a5',
                  fontSize: '0.8rem',
                  color: '#7f1d1d',
                }}
              >
                <strong>📌 Cách cấu hình nhanh trong 1 phút:</strong>
                <ol style={{ paddingLeft: '20px', marginTop: '6px', marginBottom: 0 }}>
                  {showOAuthGuide === 'google' ? (
                    <>
                      <li>Vào Google Cloud Console &gt; APIs &amp; Services &gt; Credentials.</li>
                      <li>Tạo <strong>OAuth 2.0 Client ID</strong> (Web application).</li>
                      <li>
                        Thêm Authorized redirect URI:
                        <code style={{ background: '#fff', padding: '2px 4px', borderRadius: '4px', marginLeft: '4px' }}>
                          http://localhost:3000/api/auth/callback/google
                        </code>
                      </li>
                      <li>Dán <code>GOOGLE_CLIENT_ID</code> và <code>GOOGLE_CLIENT_SECRET</code> vào file <code>.env.local</code>.</li>
                    </>
                  ) : (
                    <>
                      <li>Vào Meta for Developers (developers.facebook.com) &gt; Tạo App.</li>
                      <li>Thêm sản phẩm <strong>Facebook Login</strong>.</li>
                      <li>
                        Thêm Valid OAuth Redirect URI:
                        <code style={{ background: '#fff', padding: '2px 4px', borderRadius: '4px', marginLeft: '4px' }}>
                          http://localhost:3000/api/auth/callback/facebook
                        </code>
                      </li>
                      <li>Dán <code>FACEBOOK_APP_ID</code> và <code>FACEBOOK_APP_SECRET</code> vào file <code>.env.local</code>.</li>
                    </>
                  )}
                </ol>
              </div>
            )}
          </div>
        )}

        {/* Real OAuth Login Buttons (Google & Facebook) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
          {/* Google Button */}
          <button
            type="button"
            onClick={handleGoogle}
            disabled={!!loadingProvider}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              width: '100%',
              padding: '13px 20px',
              borderRadius: '9999px',
              border: '1.5px solid #e5e7eb',
              background: '#ffffff',
              color: '#1f2937',
              fontSize: '0.94rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#f9fafb';
              e.currentTarget.style.borderColor = '#d1d5db';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#ffffff';
              e.currentTarget.style.borderColor = '#e5e7eb';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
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
            <span>Đăng nhập với Google</span>
          </button>

          {/* Facebook Button */}
          <button
            type="button"
            onClick={handleFacebook}
            disabled={!!loadingProvider}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              width: '100%',
              padding: '13px 20px',
              borderRadius: '9999px',
              border: '1.5px solid #e5e7eb',
              background: '#ffffff',
              color: '#1f2937',
              fontSize: '0.94rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#f9fafb';
              e.currentTarget.style.borderColor = '#d1d5db';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#ffffff';
              e.currentTarget.style.borderColor = '#e5e7eb';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#1877F2" aria-hidden="true">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
            </svg>
            <span>Đăng nhập với Facebook</span>
          </button>
        </div>

        {/* Divider */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            textAlign: 'center',
            margin: '18px 0',
            color: 'var(--text-muted)',
            fontSize: '0.8rem',
          }}
        >
          <div style={{ flex: 1, height: '1px', background: '#e5e7eb' }} />
          <span style={{ padding: '0 12px', textTransform: 'lowercase' }}>hoặc tài khoản email web</span>
          <div style={{ flex: 1, height: '1px', background: '#e5e7eb' }} />
        </div>

        {/* Quick Demo Account Chips */}
        {mode === 'login' && (
          <div
            style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '14px',
              padding: '10px 12px',
              marginBottom: '16px',
            }}
          >
            <div style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: 600, marginBottom: '6px' }}>
              💡 Điền nhanh tài khoản mẫu:
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => handleFillDemo('phamxuanhaudevit@gmail.com', 'admin123')}
                style={{
                  padding: '5px 12px',
                  borderRadius: '12px',
                  border: '1.5px solid var(--ruby-primary)',
                  background: 'var(--rose-soft)',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: 'var(--ruby-primary)',
                  cursor: 'pointer',
                  boxShadow: '0 2px 4px rgba(133, 20, 43, 0.1)',
                }}
              >
                👑 Xuân Hậu (Admin: phamxuanhaudevit@gmail.com)
              </button>
              <button
                type="button"
                onClick={() => handleFillDemo('admin@thiepcuoi.vn', 'admin123')}
                style={{
                  padding: '4px 10px',
                  borderRadius: '12px',
                  border: '1px solid #cbd5e1',
                  background: '#ffffff',
                  fontSize: '0.76rem',
                  fontWeight: 600,
                  color: 'var(--ruby-primary)',
                  cursor: 'pointer',
                }}
              >
                👑 Hoàng Nam (Admin)
              </button>
              <button
                type="button"
                onClick={() => handleFillDemo('guest@example.com', 'guest123')}
                style={{
                  padding: '4px 10px',
                  borderRadius: '12px',
                  border: '1px solid #cbd5e1',
                  background: '#ffffff',
                  fontSize: '0.76rem',
                  fontWeight: 600,
                  color: '#4b5563',
                  cursor: 'pointer',
                }}
              >
                👤 Nguyễn Văn An (Khách Mời)
              </button>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {mode === 'register' && (
            <>
              <div>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: '6px' }}>
                  Họ và tên của bạn:
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Ví dụ: Hoàng Nam hoặc Thùy Linh"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required={mode === 'register'}
                  style={{ borderRadius: '12px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: '6px' }}>
                  Số điện thoại (tùy chọn):
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Ví dụ: 0988 123 456"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  style={{ borderRadius: '12px' }}
                />
              </div>
            </>
          )}

          <div>
            <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: '6px' }}>
              Địa chỉ Email:
            </label>
            <input
              type="email"
              className="form-control"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ borderRadius: '12px' }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <label style={{ fontSize: '0.84rem', fontWeight: 600 }}>Mật khẩu:</label>
              {mode === 'login' && (
                <button
                  type="button"
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    fontSize: '0.78rem',
                    color: 'var(--ruby-primary)',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                  }}
                  onClick={() => alert('Vui lòng sử dụng chức năng đăng nhập Google / Facebook hoặc nhập mật khẩu đúng.')}
                >
                  Quên mật khẩu?
                </button>
              )}
            </div>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-control"
                placeholder="Tối thiểu 6 ký tự"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ borderRadius: '12px', paddingRight: '40px' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                }}
                title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              >
                <i className={showPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'} />
              </button>
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.84rem', marginTop: '4px' }}>
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            <span>Ghi nhớ thiết bị này</span>
          </label>

          <button
            type="submit"
            className="btn-submit-rsvp"
            disabled={!!loadingProvider}
            style={{
              marginTop: '8px',
              padding: '13px',
              borderRadius: '9999px',
              width: '100%',
              fontSize: '0.95rem',
            }}
          >
            {loadingProvider === 'email' ? (
              <>
                <i className="fa-solid fa-spinner fa-spin" style={{ marginRight: '8px' }} /> Đang xử lý...
              </>
            ) : mode === 'login' ? (
              'Đăng nhập'
            ) : (
              'Đăng ký tài khoản'
            )}
          </button>
        </form>

        {/* Switch Login / Register */}
        <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
          {mode === 'login' ? (
            <>
              Bạn chưa có tài khoản?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMsg('');
                  setShowOAuthGuide(null);
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--ruby-primary)',
                  fontWeight: 700,
                  cursor: 'pointer',
                  padding: 0,
                  textDecoration: 'underline',
                }}
              >
                Tạo tài khoản mới
              </button>
            </>
          ) : (
            <>
              Đã có tài khoản?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg('');
                  setShowOAuthGuide(null);
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--ruby-primary)',
                  fontWeight: 700,
                  cursor: 'pointer',
                  padding: 0,
                  textDecoration: 'underline',
                }}
              >
                Đăng nhập ngay
              </button>
            </>
          )}
        </div>

        {/* CineLove Style Trust Proof */}
        <div
          style={{
            marginTop: '24px',
            paddingTop: '16px',
            borderTop: '1px solid #f3f4f6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            fontSize: '0.82rem',
            color: 'var(--text-muted)',
          }}
        >
          <i className="fa-solid fa-shield-heart" style={{ color: 'var(--ruby-primary)' }} />
          <span>
            Hệ thống xác thực đa tài khoản &amp; liên kết Google / Facebook bảo mật
          </span>
        </div>
      </div>
    </div>
  );
}
