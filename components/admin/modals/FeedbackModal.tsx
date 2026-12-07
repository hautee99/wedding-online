'use client';

import React from 'react';
import Link from 'next/link';
import { AdminButtonPrimary, AdminButtonOutline, AdminButtonGhost } from '../ui/AdminButtons';

export interface FeedbackModalProps {
  isOpen: boolean;
  type: 'success_edit' | 'success_delete' | 'success_create' | 'error';
  title: string;
  message: string;
  slug?: string;
  coupleName?: string;
  onClose: () => void;
  onCopyLink: (url: string) => void;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  isOpen,
  type,
  title,
  message,
  slug,
  onClose,
  onCopyLink,
}) => {
  if (!isOpen) return null;

  const isDelete = type === 'success_delete';

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.7)',
        backdropFilter: 'blur(7px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10002,
        padding: '20px',
        animation: 'fadeIn 0.2s ease',
      }}
    >
      <div
        style={{
          background: 'var(--a-card)',
          borderRadius: 'var(--a-radius-lg)',
          maxWidth: '500px',
          width: '100%',
          padding: '32px 28px',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.35)',
          border: '1.5px solid var(--border-gold, var(--a-line))',
          textAlign: 'center',
          position: 'relative',
        }}
      >
        {/* Top Icon Badge */}
        <div
          style={{
            width: '72px',
            height: '72px',
            borderRadius: '50%',
            background: isDelete
              ? 'var(--a-danger-soft)'
              : 'var(--a-success-soft)',
            color: isDelete ? 'var(--a-danger)' : 'var(--a-success)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2rem',
            marginBottom: '16px',
            border: isDelete ? '2px solid var(--a-danger-line)' : '2px solid var(--a-success-line)',
            boxShadow: isDelete
              ? '0 6px 18px var(--a-danger-soft)'
              : '0 6px 18px var(--a-success-soft)',
          }}
        >
          {isDelete ? (
            <i className="fa-solid fa-trash-can" />
          ) : (
            <i className="fa-solid fa-circle-check" />
          )}
        </div>

        <h3
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '1.55rem',
            color: isDelete ? 'var(--a-danger)' : 'var(--ruby-primary, var(--a-accent))',
            margin: '0 0 8px',
          }}
        >
          {title}
        </h3>

        <p style={{ color: 'var(--a-ink)', fontSize: '0.92rem', lineHeight: 1.5, margin: '0 0 20px' }}>
          {message}
        </p>

        {slug && !isDelete && (
          <div
            style={{
              background: 'var(--a-soft)',
              borderRadius: 'var(--a-radius)',
              padding: '12px 16px',
              border: '1px solid var(--a-line)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '22px',
              fontSize: '0.86rem',
            }}
          >
            <span style={{ color: 'var(--a-muted)' }}>Đường dẫn:</span>
            <strong style={{ color: 'var(--ruby-primary, var(--a-accent))' }}>/{slug}</strong>
          </div>
        )}

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
          {slug && !isDelete && (
            <>
              <Link
                href={`/${slug}`}
                target="_blank"
                style={{
                  flex: '1 1 140px',
                  background: 'var(--a-primary-bg)',
                  color: 'var(--a-primary-fg)',
                  border: '1px solid var(--a-primary-line)',
                  borderRadius: 'var(--a-radius-lg)',
                  padding: '11px 18px',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  boxShadow: 'none',
                }}
              >
                <i className="fa-solid fa-arrow-up-right-from-square" />
                Xem Thiệp
              </Link>

              <AdminButtonOutline
                type="button"
                onClick={() => {
                  const url = `${typeof window !== 'undefined' ? window.location.origin : ''}/${slug}`;
                  onCopyLink(url);
                }}
                icon={<i className="fa-regular fa-copy" />}
                style={{ flex: '1 1 140px' }}
              >
                Sao Chép Link
              </AdminButtonOutline>
            </>
          )}

          <AdminButtonPrimary
            type="button"
            onClick={onClose}
            style={{
              flex: isDelete ? '1 1 200px' : '1 1 100%',
              background: isDelete ? 'var(--a-accent)' : 'var(--a-soft)',
              color: isDelete ? 'var(--a-card)' : 'var(--a-ink)',
              boxShadow: 'none',
            }}
          >
            {isDelete ? 'Đã Hiểu' : 'Tiếp Tục Quản Trị'}
          </AdminButtonPrimary>
        </div>
      </div>
    </div>
  );
};
