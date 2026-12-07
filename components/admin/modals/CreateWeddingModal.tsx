'use client';

import React from 'react';
import { THEMES_CATALOG } from '@/lib/defaultData';
import { AdminButtonPrimary, AdminButtonGhost } from '../ui/AdminButtons';

export interface CreateWeddingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  groomName: string;
  setGroomName: (v: string) => void;
  groomFullName: string;
  setGroomFullName: (v: string) => void;
  brideName: string;
  setBrideName: (v: string) => void;
  brideFullName: string;
  setBrideFullName: (v: string) => void;
  weddingDate: string;
  setWeddingDate: (v: string) => void;
  theme: string;
  setTheme: (v: string) => void;
  slug: string;
  setSlug: (v: string) => void;
  isManualSlug: boolean;
  setIsManualSlug: (v: boolean) => void;
  isCreating: boolean;
  error: string | null;
}

export const CreateWeddingModal: React.FC<CreateWeddingModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  groomName,
  setGroomName,
  groomFullName,
  setGroomFullName,
  brideName,
  setBrideName,
  brideFullName,
  setBrideFullName,
  weddingDate,
  setWeddingDate,
  theme,
  setTheme,
  slug,
  setSlug,
  isManualSlug,
  setIsManualSlug,
  isCreating,
  error,
}) => {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        padding: '20px',
        animation: 'fadeIn 0.2s ease',
      }}
    >
      <div
        style={{
          background: 'var(--a-card)',
          borderRadius: 'var(--a-radius-lg)',
          maxWidth: '620px',
          width: '100%',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '32px',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.35)',
          border: '1.5px solid var(--border-gold, var(--a-line))',
          position: 'relative',
        }}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '18px',
            right: '18px',
            background: 'var(--rose-soft, var(--a-soft))',
            border: 'none',
            borderRadius: '50%',
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1rem',
            color: 'var(--ruby-primary, var(--a-accent))',
            cursor: 'pointer',
          }}
        >
          <i className="fa-solid fa-xmark" />
        </button>

        <div style={{ textAlign: 'center', marginBottom: '22px' }}>
          <span
            style={{
              display: 'inline-block',
              padding: '4px 14px',
              borderRadius: 'var(--a-radius-lg)',
              fontSize: '0.74rem',
              fontWeight: 600,
              textTransform: 'uppercase',
              color: 'var(--ruby-primary, var(--a-accent))',
              background: 'var(--rose-soft, var(--a-soft))',
              border: '1px solid var(--border-gold, var(--a-line))',
              marginBottom: '10px',
            }}
          >
            Quản Trị Viên Tạo Thiệp Cưới
          </span>
          <h3
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '1.65rem',
              color: 'var(--ruby-primary, var(--a-accent))',
              margin: '0 0 6px',
            }}
          >
            Khởi Tạo Thiệp Cho Cặp Đôi Mới
          </h3>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', margin: 0 }}>
            Hệ thống sẽ tự động tạo cấu hình riêng và không gian lưu trữ hình ảnh phân lập cho cặp đôi này.
          </p>
        </div>

        {error && (
          <div
            style={{
              background: 'var(--a-danger-soft)',
              border: '1px solid var(--a-danger-line)',
              borderRadius: 'var(--a-radius)',
              padding: '10px 14px',
              fontSize: '0.85rem',
              color: 'var(--a-danger)',
              marginBottom: '16px',
            }}
          >
            <i className="fa-solid fa-circle-exclamation" style={{ marginRight: '6px' }} />
            {error}
          </div>
        )}

        <form onSubmit={onSubmit}>
          {/* Groom Info */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label style={{ fontWeight: 600, fontSize: '0.84rem' }}>Tên Chú Rể (gọi tắt):</label>
              <input
                type="text"
                className="form-control"
                value={groomName}
                onChange={(e) => setGroomName(e.target.value)}
                placeholder="Quang Huy"
                required
              />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label style={{ fontWeight: 600, fontSize: '0.84rem' }}>Họ Tên Đầy Đủ Chú Rể:</label>
              <input
                type="text"
                className="form-control"
                value={groomFullName}
                onChange={(e) => setGroomFullName(e.target.value)}
                placeholder="Nguyễn Quang Huy"
              />
            </div>
          </div>

          {/* Bride Info */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label style={{ fontWeight: 600, fontSize: '0.84rem' }}>Tên Cô Dâu (gọi tắt):</label>
              <input
                type="text"
                className="form-control"
                value={brideName}
                onChange={(e) => setBrideName(e.target.value)}
                placeholder="Thùy Tiên"
                required
              />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label style={{ fontWeight: 600, fontSize: '0.84rem' }}>Họ Tên Đầy Đủ Cô Dâu:</label>
              <input
                type="text"
                className="form-control"
                value={brideFullName}
                onChange={(e) => setBrideFullName(e.target.value)}
                placeholder="Trần Thùy Tiên"
              />
            </div>
          </div>

          {/* Wedding Date & Theme */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '16px' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label style={{ fontWeight: 600, fontSize: '0.84rem' }}>Ngày Giờ Cưới:</label>
              <input
                type="datetime-local"
                className="form-control"
                value={weddingDate}
                onChange={(e) => setWeddingDate(e.target.value)}
                required
              />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label style={{ fontWeight: 600, fontSize: '0.84rem' }}>Mẫu Giao Diện (Theme):</label>
              <select
                className="form-control"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
              >
                {THEMES_CATALOG.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Slug Generation & Customization */}
          <div
            style={{
              background: 'var(--a-soft)',
              border: '1.5px solid var(--border-gold, var(--a-line))',
              borderRadius: 'var(--a-radius-lg)',
              padding: '16px',
              marginBottom: '22px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label style={{ fontWeight: 600, fontSize: '0.86rem', color: 'var(--ruby-primary, var(--a-accent))', margin: 0 }}>
                <i className="fa-solid fa-link" style={{ marginRight: '6px' }} />
                Mã Đường Dẫn Thiệp Cưới (Slug):
              </label>
              <label style={{ fontSize: '0.78rem', color: 'var(--a-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <input
                  type="checkbox"
                  checked={isManualSlug}
                  onChange={(e) => setIsManualSlug(e.target.checked)}
                />
                Tự nhập thủ công
              </label>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <span
                style={{
                  fontSize: '0.84rem',
                  color: 'var(--text-muted)',
                  background: 'var(--a-line)',
                  padding: '8px 10px',
                  borderRadius: 'var(--a-radius)',
                  fontWeight: 600,
                }}
              >
                /
              </span>
              <input
                type="text"
                className="form-control"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                disabled={!isManualSlug}
                placeholder="quanghuy-thuytien-2026"
                style={{
                  fontWeight: 600,
                  color: 'var(--ruby-primary, var(--a-accent))',
                  background: isManualSlug ? 'var(--a-card)' : 'var(--a-soft)',
                }}
                required
              />
            </div>

            <div style={{ fontSize: '0.78rem', color: 'var(--a-muted)', lineHeight: 1.5 }}>
              <i className="fa-solid fa-circle-info" style={{ color: 'var(--gold-primary, var(--a-line))', marginRight: '4px' }} />
              Khách mời sẽ truy cập thiệp cưới này tại: <strong>/{slug || '...'}</strong>
            </div>
          </div>

          {/* Submit Actions */}
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <AdminButtonGhost type="button" onClick={onClose}>
              Hủy Bỏ
            </AdminButtonGhost>

            <AdminButtonPrimary
              type="submit"
              isLoading={isCreating}
              icon={<i className="fa-solid fa-circle-check" />}
            >
              Tạo Thiệp Cưới Ngay
            </AdminButtonPrimary>
          </div>
        </form>
      </div>
    </div>
  );
};
