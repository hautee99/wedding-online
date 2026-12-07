'use client';

import React from 'react';
import Image from 'next/image';
import { AdminButtonPrimary, AdminButtonOutline, AdminButtonDangerSoft } from '../ui/AdminButtons';
import type { ClientUser } from '@/lib/auth';

export interface AccountsTabProps {
  user: ClientUser | null;
  openProfileModal: () => void;
  logout: () => void;
  openSocialPicker: (provider: 'google' | 'facebook', action: 'login' | 'link') => void;
  openAuthModal: (mode: 'login' | 'register') => void;
}

export const AccountsTab: React.FC<AccountsTabProps> = ({
  user,
  openProfileModal,
  logout,
  openSocialPicker,
  openAuthModal,
}) => {
  return (
    <div>
      <div className="section-heading" style={{ textAlign: 'left', marginBottom: '20px' }}>
        <span className="section-tag">
          <i className="fa-solid fa-users-gear" /> Đa Tài Khoản &amp; Mạng Xã Hội
        </span>
        <h2 className="section-title" style={{ fontSize: '1.5rem' }}>
          Quản Lý Tài Khoản Web &amp; Liên Kết Google / Facebook
        </h2>
        <p className="section-subtitle" style={{ margin: '0' }}>
          Mỗi người dùng sở hữu tài khoản độc lập trên website và có thể liên kết tài khoản Google &amp; Facebook tương ứng.
          Hệ thống không giới hạn hay cố định 1 tài khoản duy nhất, hoàn toàn tuân theo tiêu chuẩn web hiện đại.
        </p>
      </div>

      {/* Current User Card */}
      {user ? (
        <div
          style={{
            border: '1px solid var(--border-gold, var(--a-line))',
            borderRadius: 'var(--a-radius-lg)',
            padding: '24px',
            background: 'var(--a-card)',
            boxShadow: 'var(--shadow-sm)',
            marginBottom: '30px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '15px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div
                style={{
                  position: 'relative',
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  border: '2px solid var(--gold-primary, var(--a-line))',
                  flexShrink: 0,
                }}
              >
                {user.image ? (
                  <Image src={user.image} alt={user.name} fill style={{ objectFit: 'cover' }} unoptimized />
                ) : (
                  <i className="fa-solid fa-user-circle" style={{ fontSize: '3.5rem', color: 'var(--ruby-primary, var(--a-accent))' }} />
                )}
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <h3 style={{ fontSize: '1.25rem', margin: 0, color: 'var(--ruby-primary, var(--a-accent))', fontWeight: 600 }}>
                    {user.name}
                  </h3>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      padding: '2px 8px',
                      borderRadius: 'var(--a-radius)',
                      background: user.role === 'admin' ? 'var(--a-accent-soft)' : 'var(--a-soft)',
                      color: user.role === 'admin' ? 'var(--ruby-primary, var(--a-accent))' : 'var(--a-muted)',
                    }}
                  >
                    {user.role === 'admin' ? 'Quản trị viên' : 'Khách mời'}
                  </span>
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted, var(--a-muted))', marginTop: '2px' }}>
                  {user.email} {user.phone ? `• SĐT: ${user.phone}` : ''}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <AdminButtonPrimary
                type="button"
                size="sm"
                icon={<i className="fa-solid fa-gear" />}
                onClick={openProfileModal}
              >
                Cài Đặt Hồ Sơ &amp; Liên Kết
              </AdminButtonPrimary>
              <AdminButtonDangerSoft
                type="button"
                size="sm"
                icon={<i className="fa-solid fa-arrow-right-from-bracket" />}
                onClick={logout}
              >
                Đăng xuất
              </AdminButtonDangerSoft>
            </div>
          </div>

          {/* Linking Status Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            {/* Google Card */}
            <div
              style={{
                border: '1.5px solid var(--a-line)',
                borderRadius: 'var(--a-radius-lg)',
                padding: '16px',
                background: user.isGoogleLinked ? 'var(--a-success-soft)' : 'var(--a-soft)',
                borderColor: user.isGoogleLinked ? 'var(--a-success-line)' : 'var(--a-line)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, fontSize: '0.92rem' }}>
                  <i className="fa-brands fa-google" style={{ color: '#4285F4', fontSize: '1.1rem' }} />
                  <span>Google Account</span>
                </div>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    padding: '2px 8px',
                    borderRadius: 'var(--a-radius)',
                    background: user.isGoogleLinked ? 'var(--a-success-soft)' : 'var(--a-soft)',
                    color: user.isGoogleLinked ? 'var(--a-success)' : 'var(--a-muted)',
                  }}
                >
                  {user.isGoogleLinked ? 'Đã liên kết' : 'Chưa liên kết'}
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--a-muted)', margin: '0 0 12px' }}>
                {user.isGoogleLinked
                  ? `Đang liên kết với: ${user.linkedAccounts?.find((l) => l.provider === 'google')?.email || user.name}`
                  : 'Liên kết để đăng nhập nhanh 1-click vào tài khoản này bằng Google.'}
              </p>
              <button
                type="button"
                onClick={() => openSocialPicker('google', 'link')}
                style={{
                  padding: '6px 14px',
                  borderRadius: 'var(--a-radius-lg)',
                  border: '1px solid #4285f4',
                  background: 'var(--a-card)',
                  color: '#4285f4',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {user.isGoogleLinked ? 'Đổi tài khoản Google khác' : 'Liên kết tài khoản Google'}
              </button>
            </div>

            {/* Facebook Card */}
            <div
              style={{
                border: '1.5px solid var(--a-line)',
                borderRadius: 'var(--a-radius-lg)',
                padding: '16px',
                background: user.isFacebookLinked ? 'var(--a-info-soft)' : 'var(--a-soft)',
                borderColor: user.isFacebookLinked ? 'var(--a-info-line)' : 'var(--a-line)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, fontSize: '0.92rem' }}>
                  <i className="fa-brands fa-facebook" style={{ color: '#1877F2', fontSize: '1.1rem' }} />
                  <span>Facebook Profile</span>
                </div>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    padding: '2px 8px',
                    borderRadius: 'var(--a-radius)',
                    background: user.isFacebookLinked ? 'var(--a-info-soft)' : 'var(--a-soft)',
                    color: user.isFacebookLinked ? 'var(--a-info)' : 'var(--a-muted)',
                  }}
                >
                  {user.isFacebookLinked ? 'Đã liên kết' : 'Chưa liên kết'}
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--a-muted)', margin: '0 0 12px' }}>
                {user.isFacebookLinked
                  ? `Đang liên kết với: ${user.linkedAccounts?.find((l) => l.provider === 'facebook')?.name || user.name}`
                  : 'Liên kết để đăng nhập nhanh 1-click vào tài khoản này bằng Facebook.'}
              </p>
              <button
                type="button"
                onClick={() => openSocialPicker('facebook', 'link')}
                style={{
                  padding: '6px 14px',
                  borderRadius: 'var(--a-radius-lg)',
                  border: '1px solid #1877f2',
                  background: 'var(--a-card)',
                  color: '#1877f2',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {user.isFacebookLinked ? 'Đổi tài khoản Facebook khác' : 'Liên kết tài khoản Facebook'}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          style={{
            textAlign: 'center',
            padding: '40px 20px',
            background: 'var(--a-card)',
            borderRadius: 'var(--a-radius-lg)',
            border: '1px dashed var(--border-gold, var(--a-line))',
            marginBottom: '30px',
          }}
        >
          <i className="fa-regular fa-circle-user" style={{ fontSize: '3rem', color: 'var(--ruby-primary, var(--a-accent))', marginBottom: '12px' }} />
          <h3 style={{ fontSize: '1.2rem', color: 'var(--ruby-primary, var(--a-accent))', margin: '0 0 8px' }}>
            Bạn chưa đăng nhập tài khoản
          </h3>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-muted, var(--a-muted))', maxWidth: '440px', margin: '0 auto 18px' }}>
            Đăng nhập hoặc đăng ký tài khoản web để kích hoạt tính năng liên kết tài khoản Google &amp; Facebook.
          </p>
          <AdminButtonPrimary
            type="button"
            onClick={() => openAuthModal('login')}
          >
            Đăng Nhập Hoặc Đăng Ký Ngay
          </AdminButtonPrimary>
        </div>
      )}

      {/* Quick Explanatory Guide Box */}
      <div
        style={{
          background: 'var(--a-soft)',
          border: '1px solid var(--a-line)',
          borderRadius: 'var(--a-radius-lg)',
          padding: '20px',
          fontSize: '0.86rem',
          color: 'var(--a-ink)',
          lineHeight: 1.6,
        }}
      >
        <h4 style={{ margin: '0 0 8px', fontSize: '0.94rem', color: 'var(--ruby-primary, var(--a-accent))', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <i className="fa-solid fa-circle-info" /> Cơ Chế Hoạt Động Của Hệ Thống Tài Khoản Web &amp; SSO
        </h4>
        <ul style={{ margin: 0, paddingLeft: '20px' }}>
          <li>
            <strong>Tài khoản độc lập (Không cố định):</strong> Bất kỳ ai cũng có thể tạo tài khoản web mới với Email + Mật khẩu, hoặc đăng nhập lần đầu bằng Google / Facebook để tự động tạo tài khoản.
          </li>
          <li>
            <strong>Cơ chế liên kết (Account Linking):</strong> Khi một tài khoản web đã được liên kết với Google hoặc Facebook, bạn có thể bấm nút &quot;Đăng nhập với Google&quot; hoặc &quot;Đăng nhập với Facebook&quot; ở bất cứ thiết bị nào để truy cập ngay vào đúng tài khoản web của mình mà không cần nhập mật khẩu.
          </li>
          <li>
            <strong>Hỗ trợ song song cả 2 chế độ:</strong> Chạy mô phỏng chọn tài khoản linh hoạt khi phát triển và kết nối OAuth 2.0 chính thức với Google Cloud / Meta Developer khi đưa lên production.
          </li>
        </ul>
      </div>
    </div>
  );
};
