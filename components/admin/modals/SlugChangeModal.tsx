'use client';

import React from 'react';
import { AdminButtonPrimary, AdminButtonGhost } from '../ui/AdminButtons';

export interface SlugChangeModalProps {
  isOpen: boolean;
  oldSlug: string;
  newSlug: string;
  isUpdating: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const SlugChangeModal: React.FC<SlugChangeModalProps> = ({
  isOpen,
  oldSlug,
  newSlug,
  isUpdating,
  onClose,
  onConfirm,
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
        background: 'rgba(0, 0, 0, 0.72)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10001,
        padding: '20px',
        animation: 'fadeIn 0.2s ease',
      }}
    >
      <div
        style={{
          background: 'var(--a-card)',
          borderRadius: 'var(--a-radius-lg)',
          maxWidth: '520px',
          width: '100%',
          padding: '30px',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.4)',
          border: '1.5px solid var(--border-gold, var(--a-line))',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            width: '68px',
            height: '68px',
            borderRadius: '50%',
            background: 'var(--a-warn-soft)',
            color: 'var(--a-warn)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.8rem',
            marginBottom: '16px',
            border: '2px solid var(--a-warn-line)',
          }}
        >
          <i className="fa-solid fa-link-slash" />
        </div>

        <h3
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '1.5rem',
            color: 'var(--ruby-primary, var(--a-accent))',
            margin: '0 0 8px',
          }}
        >
          Xác Nhận Đổi Đường Dẫn (Slug)?
        </h3>

        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: '0 0 16px', lineHeight: 1.5 }}>
          Bạn đang thay đổi đường dẫn URL của thiệp cưới này:
        </p>

        {/* Slug comparison */}
        <div
          style={{
            background: 'var(--a-soft)',
            border: '1px solid var(--a-line)',
            borderRadius: 'var(--a-radius-lg)',
            padding: '14px 16px',
            marginBottom: '16px',
            textAlign: 'left',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--a-muted)' }}>Đường dẫn cũ:</span>
            <span
              style={{
                fontFamily: 'monospace',
                fontSize: '0.85rem',
                fontWeight: 600,
                color: 'var(--a-danger)',
                textDecoration: 'line-through',
                background: 'var(--a-danger-soft)',
                padding: '2px 8px',
                borderRadius: 'var(--a-radius)',
              }}
            >
              /{oldSlug}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--a-muted)' }}>Đường dẫn mới:</span>
            <span
              style={{
                fontFamily: 'monospace',
                fontSize: '0.88rem',
                fontWeight: 600,
                color: 'var(--a-success)',
                background: 'var(--a-success-soft)',
                padding: '3px 10px',
                borderRadius: 'var(--a-radius)',
                border: '1px solid var(--a-success-line)',
              }}
            >
              /{newSlug}
            </span>
          </div>
        </div>

        <div
          style={{
            background: 'var(--a-warn-soft)',
            borderRadius: 'var(--a-radius)',
            padding: '12px',
            fontSize: '0.82rem',
            color: 'var(--a-warn)',
            lineHeight: 1.5,
            textAlign: 'left',
            marginBottom: '22px',
            border: '1px solid var(--a-warn-line)',
            display: 'flex',
            gap: '8px',
          }}
        >
          <i className="fa-solid fa-triangle-exclamation" style={{ marginTop: '2px', color: 'var(--a-warn)' }} />
          <span>
            Các khách mời nhận đường dẫn cũ sẽ không còn xem được thiệp nếu không có link mới. Toàn bộ hình ảnh và lời chúc đã có sẽ được tự động chuyển sang đường dẫn mới.
          </span>
        </div>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <AdminButtonGhost
            type="button"
            onClick={onClose}
            disabled={isUpdating}
            style={{ flex: 1 }}
          >
            Quay Lại Sửa
          </AdminButtonGhost>

          <AdminButtonPrimary
            type="button"
            onClick={onConfirm}
            isLoading={isUpdating}
            disabled={isUpdating}
            icon={<i className="fa-solid fa-check" />}
            style={{ flex: 1.3 }}
          >
            {isUpdating ? 'Đang Lưu...' : 'Xác Nhận Đổi & Lưu'}
          </AdminButtonPrimary>
        </div>
      </div>
    </div>
  );
};
