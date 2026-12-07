'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useAuth } from '@/context/AuthContext';
import { ClientUser } from '@/lib/auth';

export default function AccountModal() {
  const {
    user,
    isProfileModalOpen,
    closeProfileModal,
    updateProfile,
    changePassword,
    unlinkSocial,
    openSocialPicker,
    switchUser,
    logout,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<'linking' | 'profile' | 'password' | 'switch'>('linking');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [image, setImage] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [allUsers, setAllUsers] = useState<ClientUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setImage(user.image || '');
    }
  }, [user]);

  useEffect(() => {
    if (isProfileModalOpen) {
      fetch('/api/auth/users')
        .then((res) => res.json())
        .then((data) => {
          if (data.users) setAllUsers(data.users);
        })
        .catch(() => {});
    }
  }, [isProfileModalOpen]);

  if (!isProfileModalOpen || !user) return null;

  const showStatus = (type: 'success' | 'error', text: string) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg(null);
    try {
      await updateProfile({ name, phone, image });
      showStatus('success', 'Đã cập nhật thông tin hồ sơ thành công!');
    } catch (err: unknown) {
      const error = err as Error;
      showStatus('error', error?.message || 'Có lỗi khi cập nhật hồ sơ.');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    if (newPassword.length < 6) {
      showStatus('error', 'Mật khẩu mới phải có tối thiểu 6 ký tự.');
      return;
    }
    if (newPassword !== confirmPassword) {
      showStatus('error', 'Xác nhận mật khẩu mới không trùng khớp.');
      return;
    }

    setLoading(true);
    try {
      await changePassword(newPassword, currentPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showStatus('success', 'Đã cập nhật mật khẩu mới thành công!');
    } catch (err: unknown) {
      const error = err as Error;
      showStatus('error', error?.message || 'Có lỗi khi cập nhật mật khẩu.');
    } finally {
      setLoading(false);
    }
  };

  const handleUnlink = async (provider: 'google' | 'facebook') => {
    if (!confirm(`Bạn có chắc muốn hủy liên kết tài khoản ${provider === 'google' ? 'Google' : 'Facebook'}?`)) {
      return;
    }
    setLoading(true);
    setStatusMsg(null);
    try {
      await unlinkSocial(provider);
      showStatus('success', `Đã hủy liên kết tài khoản ${provider === 'google' ? 'Google' : 'Facebook'} thành công!`);
    } catch (err: unknown) {
      const error = err as Error;
      showStatus('error', error?.message || 'Không thể hủy liên kết tài khoản.');
    } finally {
      setLoading(false);
    }
  };

  const googleAccount = user.linkedAccounts.find((l) => l.provider === 'google');
  const fbAccount = user.linkedAccounts.find((l) => l.provider === 'facebook');

  return (
    <div
      className="modal-overlay active"
      style={{ zIndex: 99998, backdropFilter: 'blur(8px)', background: 'rgba(29, 29, 31, 0.6)' }}
      onClick={closeProfileModal}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="modal-card"
        style={{
          maxWidth: '560px',
          width: '92%',
          padding: '32px 28px',
          borderRadius: '24px',
          background: '#ffffff',
          border: '1px solid var(--border-gold)',
          boxShadow: '0 25px 60px rgba(0,0,0,0.22)',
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
          onClick={closeProfileModal}
          title="Đóng"
          style={{ top: '16px', right: '16px' }}
        >
          &times;
        </button>

        {/* Profile Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '22px' }}>
          <div
            style={{
              position: 'relative',
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              overflow: 'hidden',
              flexShrink: 0,
              border: '2px solid var(--gold-primary)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            }}
          >
            {user.image ? (
              <Image src={user.image} alt={user.name} fill style={{ objectFit: 'cover' }} unoptimized />
            ) : (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  background: 'var(--rose-soft)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.8rem',
                  color: 'var(--ruby-primary)',
                }}
              >
                <i className="fa-solid fa-user" />
              </div>
            )}
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <h2
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.4rem',
                  color: 'var(--ruby-primary)',
                  margin: 0,
                  fontWeight: 700,
                }}
              >
                {user.name}
              </h2>
              <span
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: '12px',
                  background: user.role === 'admin' ? 'rgba(133, 20, 43, 0.1)' : '#f3f4f6',
                  color: user.role === 'admin' ? 'var(--ruby-primary)' : '#4b5563',
                  textTransform: 'uppercase',
                }}
              >
                {user.role === 'admin' ? 'Quản trị viên' : 'Khách mời'}
              </span>
            </div>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '2px' }}>{user.email}</div>
          </div>
        </div>

        {/* Status Message */}
        {statusMsg && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: '12px',
              fontSize: '0.84rem',
              marginBottom: '16px',
              background: statusMsg.type === 'success' ? '#f0fdf4' : '#fef2f2',
              color: statusMsg.type === 'success' ? '#166534' : '#991b1b',
              border: `1px solid ${statusMsg.type === 'success' ? '#bbf7d0' : '#fecaca'}`,
            }}
          >
            <i
              className={`fa-solid ${statusMsg.type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation'}`}
              style={{ marginRight: '6px' }}
            />
            {statusMsg.text}
          </div>
        )}

        {/* Tab Buttons */}
        <div
          style={{
            display: 'flex',
            gap: '6px',
            borderBottom: '1px solid #e5e7eb',
            marginBottom: '20px',
            overflowX: 'auto',
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab('linking')}
            style={{
              padding: '8px 14px',
              fontSize: '0.84rem',
              fontWeight: 600,
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'linking' ? '2.5px solid var(--ruby-primary)' : '2.5px solid transparent',
              color: activeTab === 'linking' ? 'var(--ruby-primary)' : '#6b7280',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            <i className="fa-solid fa-link" style={{ marginRight: '6px' }} />
            Tài Khoản Liên Kết
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            style={{
              padding: '8px 14px',
              fontSize: '0.84rem',
              fontWeight: 600,
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'profile' ? '2.5px solid var(--ruby-primary)' : '2.5px solid transparent',
              color: activeTab === 'profile' ? 'var(--ruby-primary)' : '#6b7280',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            <i className="fa-solid fa-user-pen" style={{ marginRight: '6px' }} />
            Hồ Sơ
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('password')}
            style={{
              padding: '8px 14px',
              fontSize: '0.84rem',
              fontWeight: 600,
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'password' ? '2.5px solid var(--ruby-primary)' : '2.5px solid transparent',
              color: activeTab === 'password' ? 'var(--ruby-primary)' : '#6b7280',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            <i className="fa-solid fa-key" style={{ marginRight: '6px' }} />
            Mật Khẩu
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('switch')}
            style={{
              padding: '8px 14px',
              fontSize: '0.84rem',
              fontWeight: 600,
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'switch' ? '2.5px solid var(--ruby-primary)' : '2.5px solid transparent',
              color: activeTab === 'switch' ? 'var(--ruby-primary)' : '#6b7280',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            <i className="fa-solid fa-users" style={{ marginRight: '6px' }} />
            Đổi Tài Khoản ({allUsers.length})
          </button>
        </div>

        {/* TAB 1: SOCIAL ACCOUNT LINKING */}
        {activeTab === 'linking' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <p style={{ fontSize: '0.84rem', color: '#4b5563', margin: 0, lineHeight: 1.5 }}>
              Liên kết tài khoản Google và Facebook với tài khoản web của bạn. Sau khi liên kết, bạn có thể
              đăng nhập bằng Google hoặc Facebook chỉ với 1 cú click.
            </p>

            {/* Google Linking Card */}
            <div
              style={{
                border: '1.5px solid #e5e7eb',
                borderRadius: '16px',
                padding: '16px',
                background: user.isGoogleLinked ? '#f0fdf4' : '#ffffff',
                borderColor: user.isGoogleLinked ? '#86efac' : '#e5e7eb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '50%',
                    background: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                    flexShrink: 0,
                  }}
                >
                  <svg width="22" height="22" viewBox="0 0 24 24">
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
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#1f2937' }}>
                    Tài khoản Google
                  </div>
                  {user.isGoogleLinked ? (
                    <div style={{ fontSize: '0.78rem', color: '#15803d', fontWeight: 600 }}>
                      <i className="fa-solid fa-circle-check" style={{ marginRight: '4px' }} />
                      Đã liên kết: {googleAccount?.email || googleAccount?.name}
                    </div>
                  ) : (
                    <div style={{ fontSize: '0.78rem', color: '#6b7280' }}>Chưa liên kết tài khoản Google</div>
                  )}
                </div>
              </div>

              {user.isGoogleLinked ? (
                <button
                  type="button"
                  onClick={() => handleUnlink('google')}
                  disabled={loading}
                  style={{
                    padding: '7px 14px',
                    borderRadius: '20px',
                    border: '1px solid #fca5a5',
                    background: '#fff',
                    color: '#dc2626',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <i className="fa-solid fa-link-slash" style={{ marginRight: '4px' }} /> Hủy liên kết
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => openSocialPicker('google', 'link')}
                  disabled={loading}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '20px',
                    border: '1.5px solid #4285f4',
                    background: '#4285f4',
                    color: '#fff',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <i className="fa-solid fa-link" style={{ marginRight: '6px' }} /> Liên kết ngay
                </button>
              )}
            </div>

            {/* Facebook Linking Card */}
            <div
              style={{
                border: '1.5px solid #e5e7eb',
                borderRadius: '16px',
                padding: '16px',
                background: user.isFacebookLinked ? '#eff6ff' : '#ffffff',
                borderColor: user.isFacebookLinked ? '#93c5fd' : '#e5e7eb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '50%',
                    background: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                    flexShrink: 0,
                  }}
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="#1877F2">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#1f2937' }}>
                    Tài khoản Facebook
                  </div>
                  {user.isFacebookLinked ? (
                    <div style={{ fontSize: '0.78rem', color: '#1d4ed8', fontWeight: 600 }}>
                      <i className="fa-solid fa-circle-check" style={{ marginRight: '4px' }} />
                      Đã liên kết: {fbAccount?.name || fbAccount?.email}
                    </div>
                  ) : (
                    <div style={{ fontSize: '0.78rem', color: '#6b7280' }}>Chưa liên kết tài khoản Facebook</div>
                  )}
                </div>
              </div>

              {user.isFacebookLinked ? (
                <button
                  type="button"
                  onClick={() => handleUnlink('facebook')}
                  disabled={loading}
                  style={{
                    padding: '7px 14px',
                    borderRadius: '20px',
                    border: '1px solid #fca5a5',
                    background: '#fff',
                    color: '#dc2626',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <i className="fa-solid fa-link-slash" style={{ marginRight: '4px' }} /> Hủy liên kết
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => openSocialPicker('facebook', 'link')}
                  disabled={loading}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '20px',
                    border: '1.5px solid #1877f2',
                    background: '#1877f2',
                    color: '#fff',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <i className="fa-solid fa-link" style={{ marginRight: '6px' }} /> Liên kết ngay
                </button>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: PROFILE FORM */}
        {activeTab === 'profile' && (
          <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px' }}>
                Họ và tên hiển thị:
              </label>
              <input
                type="text"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                style={{ borderRadius: '12px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px' }}>
                Địa chỉ Email (Cố định theo tài khoản):
              </label>
              <input
                type="email"
                className="form-control"
                value={user.email}
                disabled
                style={{ borderRadius: '12px', background: '#f3f4f6', cursor: 'not-allowed' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px' }}>
                Số điện thoại liên hệ:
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

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px' }}>
                Đường dẫn ảnh đại diện (Avatar URL):
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="https://..."
                value={image}
                onChange={(e) => setImage(e.target.value)}
                style={{ borderRadius: '12px' }}
              />
            </div>

            <button
              type="submit"
              className="btn-submit-rsvp"
              disabled={loading}
              style={{ padding: '12px', borderRadius: '25px', fontSize: '0.88rem', marginTop: '6px' }}
            >
              {loading ? <i className="fa-solid fa-spinner fa-spin" /> : 'Lưu Thay Đổi Hồ Sơ'}
            </button>
          </form>
        )}

        {/* TAB 3: PASSWORD CHANGE */}
        {activeTab === 'password' && (
          <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <p style={{ fontSize: '0.82rem', color: '#6b7280', margin: 0 }}>
              {user.hasPassword
                ? 'Đổi mật khẩu bảo vệ tài khoản web của bạn.'
                : 'Bạn đang đăng nhập qua mạng xã hội và chưa có mật khẩu trên web. Bạn có thể đặt mật khẩu mới để đăng nhập bằng email bất cứ lúc nào.'}
            </p>

            {user.hasPassword && (
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px' }}>
                  Mật khẩu hiện tại:
                </label>
                <input
                  type="password"
                  className="form-control"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  style={{ borderRadius: '12px' }}
                />
              </div>
            )}

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px' }}>
                Mật khẩu mới (Tối thiểu 6 ký tự):
              </label>
              <input
                type="password"
                className="form-control"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                style={{ borderRadius: '12px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px' }}>
                Xác nhận mật khẩu mới:
              </label>
              <input
                type="password"
                className="form-control"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                style={{ borderRadius: '12px' }}
              />
            </div>

            <button
              type="submit"
              className="btn-submit-rsvp"
              disabled={loading}
              style={{ padding: '12px', borderRadius: '25px', fontSize: '0.88rem', marginTop: '6px' }}
            >
              {loading ? <i className="fa-solid fa-spinner fa-spin" /> : 'Cập Nhật Mật Khẩu'}
            </button>
          </form>
        )}

        {/* TAB 4: MULTI-ACCOUNT SWITCHER */}
        {activeTab === 'switch' && (
          <div>
            <p style={{ fontSize: '0.84rem', color: '#4b5563', marginBottom: '14px' }}>
              Hệ thống hỗ trợ nhiều tài khoản độc lập trên cùng website. Bấm vào tài khoản bất kỳ để chuyển
              đổi nhanh:
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '280px', overflowY: 'auto' }}>
              {allUsers.map((u) => {
                const isCurrent = u.id === user.id;
                return (
                  <div
                    key={u.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 14px',
                      borderRadius: '14px',
                      border: isCurrent ? '2px solid var(--ruby-primary)' : '1px solid #e5e7eb',
                      background: isCurrent ? 'rgba(133, 20, 43, 0.04)' : '#ffffff',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div
                        style={{
                          position: 'relative',
                          width: '36px',
                          height: '36px',
                          borderRadius: '50%',
                          overflow: 'hidden',
                          flexShrink: 0,
                        }}
                      >
                        {u.image ? (
                          <Image src={u.image} alt={u.name} fill style={{ objectFit: 'cover' }} unoptimized />
                        ) : (
                          <i className="fa-solid fa-user-circle" style={{ fontSize: '2rem', color: '#9ca3af' }} />
                        )}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.86rem', color: '#1f2937' }}>
                          {u.name} {isCurrent && <span style={{ color: 'var(--ruby-primary)', fontSize: '0.75rem' }}>(Hiện tại)</span>}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                          {u.email} • {u.linkedAccounts.length > 0 ? `Liên kết: ${u.linkedAccounts.map(l => l.provider).join(', ')}` : 'Chưa liên kết MXH'}
                        </div>
                      </div>
                    </div>

                    {!isCurrent && (
                      <button
                        type="button"
                        onClick={() => {
                          switchUser(u);
                          showStatus('success', `Đã chuyển sang tài khoản: ${u.name}`);
                        }}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '16px',
                          border: '1px solid var(--ruby-primary)',
                          background: 'none',
                          color: 'var(--ruby-primary)',
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Chuyển đổi
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer actions */}
        <div
          style={{
            marginTop: '24px',
            paddingTop: '16px',
            borderTop: '1px solid #e5e7eb',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <button
            type="button"
            onClick={logout}
            style={{
              background: 'none',
              border: 'none',
              color: '#dc2626',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <i className="fa-solid fa-arrow-right-from-bracket" /> Đăng xuất tài khoản
          </button>

          <button
            type="button"
            className="tool-btn"
            style={{ width: 'auto', padding: '0 18px', borderRadius: '20px', fontSize: '0.82rem' }}
            onClick={closeProfileModal}
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
