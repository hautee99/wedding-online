'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { WeddingSummary } from '@/lib/firebaseService';
import { AdminButtonPrimary } from '../ui/AdminButtons';

export interface WeddingsTabProps {
  weddingList: WeddingSummary[];
  activeWeddingSlug: string;
  searchTerm: string;
  onSearchChange: (v: string) => void;
  onSelectWedding: (slug: string) => void;
  onEditWedding: (w: WeddingSummary) => void;
  onDeleteWedding: (slug: string, coupleName?: string) => void;
  onCreateClick: () => void;
  onCopyLink: (url: string) => void;
}

export const WeddingsTab: React.FC<WeddingsTabProps> = ({
  weddingList,
  activeWeddingSlug,
  searchTerm,
  onSearchChange,
  onSelectWedding,
  onEditWedding,
  onDeleteWedding,
  onCreateClick,
  onCopyLink,
}) => {
  const filteredWeddings = weddingList.filter((w) => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;
    return (
      (w.coupleName && w.coupleName.toLowerCase().includes(term)) ||
      (w.groomName && w.groomName.toLowerCase().includes(term)) ||
      (w.brideName && w.brideName.toLowerCase().includes(term)) ||
      (w.id && w.id.toLowerCase().includes(term))
    );
  });

  return (
    <div>
      <div className="section-heading" style={{ textAlign: 'left', marginBottom: '22px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <span className="section-tag">
              <i className="fa-solid fa-list-check" /> Quản Trị Hệ Thống
            </span>
            <h2 className="section-title" style={{ fontSize: '1.5rem', margin: '4px 0 6px' }}>
              Danh Sách Tất Cả Thiệp Cưới Đã Tạo ({weddingList.length})
            </h2>
            <p className="section-subtitle" style={{ margin: 0 }}>
              Quản lý toàn bộ thiệp cưới các cặp đôi, chuyển đổi quản trị, chỉnh sửa thông tin hoặc xóa khỏi Firestore.
            </p>
          </div>

          <AdminButtonPrimary
            type="button"
            onClick={onCreateClick}
            icon={<i className="fa-solid fa-circle-plus" style={{ color: 'var(--gold-primary, var(--a-line))' }} />}
          >
            + Tạo Thiệp Cưới Mới
          </AdminButtonPrimary>
        </div>
      </div>

      {/* Controls & Search Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
          flexWrap: 'wrap',
          marginBottom: '20px',
          background: 'var(--a-card)',
          padding: '12px 18px',
          borderRadius: 'var(--a-radius-lg)',
          border: '1px solid var(--border-gold, var(--a-line))',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <div style={{ position: 'relative', flex: '1 1 280px', maxWidth: '420px' }}>
          <i
            className="fa-solid fa-magnifying-glass"
            style={{
              position: 'absolute',
              left: '14px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted, var(--a-muted))',
              fontSize: '0.9rem',
            }}
          />
          <input
            type="text"
            className="form-control"
            placeholder="Tìm kiếm cô dâu, chú rể hoặc mã slug..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            style={{
              paddingLeft: '38px',
              borderRadius: 'var(--a-radius-lg)',
              fontSize: '0.86rem',
              border: '1px solid var(--a-line)',
              background: 'var(--a-soft)',
            }}
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                color: 'var(--a-muted)',
                cursor: 'pointer',
              }}
            >
              <i className="fa-solid fa-xmark" />
            </button>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.84rem' }}>
          <span style={{ color: 'var(--text-muted, var(--a-muted))' }}>
            Hiển thị <strong>{filteredWeddings.length}</strong> / <strong>{weddingList.length}</strong> thiệp cưới
          </span>
        </div>
      </div>

      {/* Wedding Cards Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '20px',
        }}
      >
        {filteredWeddings.map((w) => {
          const isActive = w.id === activeWeddingSlug;
          return (
            <div
              key={w.id}
              style={{
                background: 'var(--a-card)',
                borderRadius: 'var(--a-radius-lg)',
                border: isActive ? '2px solid var(--a-primary-line)' : '1px solid var(--border-gold, var(--a-line))',
                overflow: 'hidden',
                boxShadow: 'none',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
              }}
            >
              {/* Card Header Banner */}
              <div
                style={{
                  height: '140px',
                  position: 'relative',
                  background: 'var(--a-ink)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                }}
              >
                {w.heroImage ? (
                  <div style={{ position: 'absolute', inset: 0, opacity: 0.7 }}>
                    <Image
                      src={w.heroImage}
                      alt={w.coupleName}
                      fill
                      style={{ objectFit: 'cover' }}
                      unoptimized
                    />
                  </div>
                ) : null}

                {/* Gradient overlay */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 100%)',
                  }}
                />

                {/* Status Badge */}
                <div
                  style={{
                    position: 'absolute',
                    top: '12px',
                    left: '12px',
                    background: isActive ? 'var(--a-primary-bg)' : 'rgba(0,0,0,0.65)',
                    color: isActive ? 'var(--a-primary-fg)' : 'var(--a-card)',
                    padding: '3px 10px',
                    borderRadius: 'var(--a-radius)',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    letterSpacing: '0.5px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    backdropFilter: 'blur(4px)',
                    border: '1px solid rgba(255,255,255,0.2)',
                  }}
                >
                  {isActive ? (
                    <>
                      ĐANG QUẢN TRỊ
                    </>
                  ) : (
                    <>
                      <i className="fa-solid fa-circle-check" />
                      ĐÃ KÍCH HOẠT
                    </>
                  )}
                </div>

                <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', padding: '0 16px' }}>
                  <h3
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '1.35rem',
                      color: 'var(--a-card)',
                      margin: '0 0 4px',
                      textShadow: '0 2px 8px rgba(0,0,0,0.6)',
                    }}
                  >
                    {w.coupleName}
                  </h3>
                  <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.85)' }}>
                    <i className="fa-regular fa-calendar-days" style={{ marginRight: '5px' }} />
                    {w.weddingDate ? w.weddingDate.replace('T', ' ') : 'Chưa định ngày'}
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div style={{ padding: '16px 18px', flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div
                  style={{
                    background: 'var(--a-soft)',
                    borderRadius: 'var(--a-radius)',
                    padding: '8px 12px',
                    fontSize: '0.82rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    border: '1px solid var(--a-line)',
                  }}
                >
                  <span style={{ color: 'var(--text-muted, var(--a-muted))' }}>Mã đường dẫn (Slug):</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <strong style={{ color: 'var(--ruby-primary, var(--a-accent))' }}>/{w.id}</strong>
                    <button
                      type="button"
                      onClick={() => {
                        const url = `${typeof window !== 'undefined' ? window.location.origin : ''}/${w.id}`;
                        onCopyLink(url);
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--gold-primary, var(--a-line))',
                        cursor: 'pointer',
                        fontSize: '0.88rem',
                        padding: '2px',
                      }}
                      title="Sao chép liên kết thiệp cưới"
                    >
                      <i className="fa-regular fa-copy" />
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--a-muted)' }}>
                  <span>Giao diện (Theme):</span>
                  <span style={{ fontWeight: 600, color: 'var(--a-ink)' }}>{w.theme}</span>
                </div>

                {/* Action buttons */}
                <div
                  style={{
                    marginTop: 'auto',
                    paddingTop: '12px',
                    borderTop: '1px solid var(--a-soft)',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '8px',
                  }}
                >
                  <Link
                    href={`/admin/edit/${w.id}`}
                    style={{
                      gridColumn: '1 / -1',
                      background: 'var(--a-primary-bg)',
                      color: 'var(--a-primary-fg)',
                      border: '1px solid var(--a-primary-line)',
                      borderRadius: 'var(--a-radius)',
                      padding: '10px',
                      fontWeight: 600,
                      fontSize: '0.85rem',
                      textDecoration: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                    }}
                  >
                    <i className="fa-solid fa-wand-magic-sparkles" />
                    Sửa thiệp (ảnh, tên, ngày, mẫu)
                  </Link>

                  {!isActive ? (
                    <button
                      type="button"
                      onClick={() => onSelectWedding(w.id)}
                      style={{
                        background: 'var(--rose-soft, var(--a-soft))',
                        color: 'var(--ruby-primary, var(--a-accent))',
                        border: '1px solid var(--border-gold, var(--a-line))',
                        borderRadius: 'var(--a-radius)',
                        padding: '8px',
                        fontWeight: 600,
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '5px',
                      }}
                    >
                      <i className="fa-solid fa-sliders" />
                      Chọn Quản Trị
                    </button>
                  ) : (
                    <div
                      style={{
                        background: 'var(--a-success-soft)',
                        color: 'var(--a-success)',
                        border: '1px solid var(--a-success-line)',
                        borderRadius: 'var(--a-radius)',
                        padding: '8px',
                        fontWeight: 600,
                        fontSize: '0.8rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '5px',
                      }}
                    >
                      <i className="fa-solid fa-check" />
                      Đang Chọn
                    </div>
                  )}

                  <Link
                    href={`/${w.id}`}
                    target="_blank"
                    style={{
                      background: 'var(--a-card)',
                      color: 'var(--a-ink)',
                      border: '1px solid var(--a-line)',
                      borderRadius: 'var(--a-radius)',
                      padding: '8px',
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      textDecoration: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '5px',
                    }}
                  >
                    <i className="fa-solid fa-arrow-up-right-from-square" />
                    Xem Thiệp
                  </Link>

                  <button
                    type="button"
                    onClick={() => onEditWedding(w)}
                    style={{
                      background: 'var(--a-card)',
                      color: 'var(--ruby-primary, var(--a-accent))',
                      border: '1px solid var(--border-gold, var(--a-line))',
                      borderRadius: 'var(--a-radius)',
                      padding: '8px',
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '5px',
                    }}
                  >
                    <i className="fa-solid fa-pen-to-square" />
                    Sửa Thông Tin
                  </button>

                  <button
                      type="button"
                      onClick={() => onDeleteWedding(w.id, w.coupleName)}
                      style={{
                        background: 'var(--a-soft)',
                        color: 'var(--a-danger)',
                        border: '1px solid var(--a-line)',
                        borderRadius: 'var(--a-radius)',
                        padding: '8px',
                        fontWeight: 600,
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '5px',
                      }}
                    >
                      <i className="fa-regular fa-trash-can" />
                      Xóa Thiệp
                    </button>
                </div>
              </div>
            </div>
          );
        })}

        {filteredWeddings.length === 0 && (
          <div
            style={{
              gridColumn: '1 / -1',
              textAlign: 'center',
              padding: '48px 20px',
              background: 'var(--a-card)',
              borderRadius: 'var(--a-radius-lg)',
              border: '1px dashed var(--a-line)',
            }}
          >
            <i className="fa-solid fa-folder-open" style={{ fontSize: '2.5rem', color: 'var(--a-line)', marginBottom: '12px' }} />
            <h4 style={{ color: 'var(--text-main, var(--a-ink))', margin: '0 0 6px' }}>Không tìm thấy thiệp cưới phù hợp</h4>
            <p style={{ color: 'var(--text-muted, var(--a-muted))', fontSize: '0.88rem', margin: 0 }}>
              Thử thay đổi từ khóa tìm kiếm hoặc bấm &quot;Tạo Thiệp Cưới Mới&quot;.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
