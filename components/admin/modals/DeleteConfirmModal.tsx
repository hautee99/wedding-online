'use client';

import React from 'react';
import { AdminButtonDanger, AdminButtonGhost } from '../ui/AdminButtons';

export interface DeleteConfirmModalProps {
  isOpen: boolean;
  target: { slug: string; coupleName?: string } | null;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  target,
  isDeleting,
  onClose,
  onConfirm,
}) => {
  if (!isOpen || !target) return null;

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
        zIndex: 10000,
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
          padding: '32px 28px',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.4)',
          border: '1.5px solid var(--a-line)',
          textAlign: 'center',
          position: 'relative',
        }}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={() => {
            if (!isDeleting) onClose();
          }}
          disabled={isDeleting}
          style={{
            position: 'absolute',
            top: '18px',
            right: '18px',
            background: 'var(--a-soft)',
            border: 'none',
            borderRadius: '50%',
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.95rem',
            color: 'var(--a-muted)',
            cursor: isDeleting ? 'not-allowed' : 'pointer',
          }}
        >
          <i className="fa-solid fa-xmark" />
        </button>

        {/* Danger Warning Icon */}
        <div
          style={{
            width: '74px',
            height: '74px',
            borderRadius: '50%',
            background: 'var(--a-danger-soft)',
            color: 'var(--a-danger)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2rem',
            marginBottom: '18px',
            boxShadow: 'none',
            border: '2px solid var(--a-danger-line)',
          }}
        >
          <i className="fa-solid fa-triangle-exclamation" />
        </div>

        <h3
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '1.55rem',
            color: 'var(--a-danger)',
            margin: '0 0 8px',
          }}
        >
          Xác Nhận Xóa Thiệp Cưới?
        </h3>

        <p style={{ color: 'var(--a-muted)', fontSize: '0.9rem', margin: '0 0 16px', lineHeight: 1.5 }}>
          Bạn có chắc chắn muốn xóa vĩnh viễn thiệp cưới của:
        </p>

        {/* Couple info card */}
        <div
          style={{
            background: 'var(--a-soft)',
            border: '1.5px dashed var(--a-danger-line)',
            borderRadius: 'var(--a-radius-lg)',
            padding: '14px 18px',
            marginBottom: '18px',
            textAlign: 'left',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--a-accent)', fontWeight: 600 }}>Cặp đôi:</span>
            <strong style={{ fontSize: '1.05rem', color: 'var(--a-danger)', fontFamily: 'var(--font-serif)' }}>
              {target.coupleName || target.slug}
            </strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--a-accent)', fontWeight: 600 }}>Đường dẫn (Slug):</span>
            <span
              style={{
                fontFamily: 'monospace',
                fontSize: '0.85rem',
                fontWeight: 600,
                background: 'var(--a-card)',
                color: 'var(--a-danger)',
                padding: '3px 8px',
                borderRadius: 'var(--a-radius)',
                border: '1px solid var(--a-line)',
              }}
            >
              /{target.slug}
            </span>
          </div>
        </div>

        {/* Warning Notice */}
        <div
          style={{
            background: 'var(--a-danger-soft)',
            borderRadius: 'var(--a-radius)',
            padding: '12px 14px',
            fontSize: '0.82rem',
            color: 'var(--a-danger)',
            lineHeight: 1.5,
            textAlign: 'left',
            marginBottom: '24px',
            border: '1px solid var(--a-danger-line)',
            display: 'flex',
            gap: '10px',
            alignItems: 'flex-start',
          }}
        >
          <i className="fa-solid fa-circle-exclamation" style={{ marginTop: '2px', color: 'var(--a-danger)' }} />
          <div>
            <strong>Cảnh báo quan trọng:</strong> Toàn bộ dữ liệu cấu hình hôn lễ, hình ảnh và danh sách lời chúc (RSVP) của thiệp này sẽ bị xóa vĩnh viễn khỏi Firestore. Hành động này không thể hoàn tác!
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <AdminButtonGhost
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            style={{ flex: 1 }}
          >
            Hủy Bỏ
          </AdminButtonGhost>

          <AdminButtonDanger
            type="button"
            onClick={onConfirm}
            isLoading={isDeleting}
            disabled={isDeleting}
            icon={<i className="fa-regular fa-trash-can" />}
            style={{ flex: 1.3 }}
          >
            {isDeleting ? 'Đang Xóa...' : 'Xác Nhận Xóa'}
          </AdminButtonDanger>
        </div>
      </div>
    </div>
  );
};
