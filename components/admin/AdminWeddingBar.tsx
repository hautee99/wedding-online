'use client';

import React from 'react';
import Link from 'next/link';
import { WeddingSummary } from '@/lib/firebaseService';
import { WeddingConfig } from '@/lib/types';
import { AdminButtonPrimary, AdminButtonOutline, AdminButtonDangerSoft } from './ui/AdminButtons';

export interface AdminWeddingBarProps {
  weddingList: WeddingSummary[];
  activeWeddingSlug: string;
  config: WeddingConfig;
  isLoadingWeddingData: boolean;
  onSwitchWedding: (slug: string) => void;
  onOpenCreateModal: () => void;
  onOpenEditModal: () => void;
  onOpenDeleteModal: (slug: string, coupleName?: string) => void;
}

export const AdminWeddingBar: React.FC<AdminWeddingBarProps> = ({
  weddingList,
  activeWeddingSlug,
  config,
  isLoadingWeddingData,
  onSwitchWedding,
  onOpenCreateModal,
  onOpenEditModal,
  onOpenDeleteModal,
}) => {
  return (
    <div
      style={{
        background: 'var(--a-card)',
        borderRadius: 'var(--a-radius-lg)',
        border: '1px solid var(--border-gold, var(--a-line))',
        padding: '16px 22px',
        marginBottom: '22px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '14px',
        boxShadow: 'none',
      }}
    >
      {/* Left: Couple Switcher */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
        <div
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, var(--rose-soft, var(--a-soft)) 0%, var(--a-card) 80%)',
            color: 'var(--ruby-primary, var(--a-accent))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.25rem',
            border: '1.5px solid var(--border-gold, var(--a-line))',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <i className="fa-solid fa-ring" style={{ color: 'var(--gold-primary, var(--a-line))' }} />
        </div>

        <div>
          <div
            style={{
              fontSize: '0.74rem',
              fontWeight: 600,
              color: 'var(--text-muted, var(--a-muted))',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              marginBottom: '4px',
            }}
          >
            Đang Quản Trị Thiệp Cưới Của:
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <select
              value={activeWeddingSlug}
              onChange={(e) => onSwitchWedding(e.target.value)}
              style={{
                fontWeight: 600,
                fontSize: '1rem',
                color: 'var(--ruby-primary, var(--a-accent))',
                border: '1.5px solid var(--border-gold, var(--a-line))',
                borderRadius: 'var(--a-radius)',
                padding: '7px 14px',
                background: 'var(--a-card)',
                cursor: 'pointer',
                outline: 'none',
                minWidth: '260px',
                boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.05)',
              }}
            >
              {weddingList.length > 0 ? (
                weddingList.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.coupleName} (/{w.id})
                  </option>
                ))
              ) : (
                <option value={activeWeddingSlug}>
                  {config.groom.name} &amp; {config.bride.name} (/{activeWeddingSlug})
                </option>
              )}
            </select>
            {isLoadingWeddingData && (
              <i className="fa-solid fa-spinner fa-spin" style={{ color: 'var(--gold-primary, var(--a-line))' }} />
            )}
          </div>
        </div>
      </div>

      {/* Right: Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
        <AdminButtonPrimary
          type="button"
          onClick={onOpenCreateModal}
          icon={<i className="fa-solid fa-circle-plus" style={{ color: 'var(--gold-primary, var(--a-line))' }} />}
        >
          + Tạo Thiệp Cưới Mới
        </AdminButtonPrimary>

        {/* Mở màn sửa thiệp chính: ảnh, chữ, giờ lễ, mẫu, nhạc, xem trước trực tiếp */}
        <Link
          href={`/admin/edit/${encodeURIComponent(activeWeddingSlug)}`}
          className="admin-btn admin-btn-outline admin-btn-md"
          aria-disabled={!activeWeddingSlug || undefined}
        >
          <span className="admin-btn-icon" aria-hidden="true">
            <i className="fa-solid fa-pen-to-square" style={{ color: 'var(--gold-primary, var(--a-line))' }} />
          </span>
          Chỉnh Sửa Thiệp Này
        </Link>

        <AdminButtonOutline
          type="button"
          onClick={onOpenEditModal}
          icon={<i className="fa-solid fa-link" style={{ color: 'var(--gold-primary, var(--a-line))' }} />}
          title="Đổi tên dâu rể, ngày cưới hoặc đường dẫn (slug) của thiệp này"
        >
          Đổi Tên & Đường Dẫn
        </AdminButtonOutline>

        <Link
          href={`/${activeWeddingSlug}`}
          target="_blank"
          style={{
            background: 'var(--a-card)',
            color: 'var(--ruby-primary, var(--a-accent))',
            border: '1px solid var(--border-gold, var(--a-line))',
            borderRadius: 'var(--a-radius-lg)',
            padding: '9px 18px',
            fontWeight: 600,
            fontSize: '0.86rem',
            textDecoration: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            transition: 'all 0.2s ease',
          }}
          title="Mở tab mới xem thiệp cưới trực tiếp"
        >
          <i className="fa-solid fa-arrow-up-right-from-square" />
          Xem Trang Thiệp Cưới
        </Link>

        <AdminButtonDangerSoft
            type="button"
            onClick={() => onOpenDeleteModal(activeWeddingSlug, `${config.groom.name} & ${config.bride.name}`)}
            icon={<i className="fa-regular fa-trash-can" />}
            title="Xóa vĩnh viễn thiệp cưới này khỏi hệ thống"
          >
            Xóa Thiệp
          </AdminButtonDangerSoft>
      </div>
    </div>
  );
};
