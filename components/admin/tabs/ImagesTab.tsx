'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { WeddingConfig } from '@/lib/types';

/** Ô chưa có ảnh riêng: thiệp hiện ảnh mẫu của mẫu đang chọn. */
function SampleSlot() {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'grid',
        placeItems: 'center',
        padding: '4px',
        textAlign: 'center',
        background: 'var(--a-soft)',
        border: '1px dashed var(--a-line)',
        borderRadius: 'inherit',
        color: 'var(--a-muted)',
        fontSize: '12px',
        lineHeight: 1.3,
      }}
    >
      Ảnh mẫu
    </div>
  );
}

export interface ImagesTabProps {
  config: WeddingConfig;
  activeWeddingSlug: string;
  uploadingSlot: string | null;
  onUpdateHeroImage: (key: keyof WeddingConfig['images'], val: string) => void;
  onUploadHeroImage: (key: keyof WeddingConfig['images'], file: File) => void;
  onRestoreDefaultPhotos: () => void;
  onUpdateLookbookSlot: (idx: number, field: 'title' | 'src' | 'caption', val: string) => void;
  onUploadLookbookPhoto: (idx: number, file: File) => void;
}

export const ImagesTab: React.FC<ImagesTabProps> = ({
  config,
  activeWeddingSlug,
  uploadingSlot,
  onUpdateHeroImage,
  onUploadHeroImage,
  onRestoreDefaultPhotos,
  onUpdateLookbookSlot,
  onUploadLookbookPhoto,
}) => {
  return (
    <div>
      <div className="section-heading" style={{ textAlign: 'left', marginBottom: '20px' }}>
        <span className="section-tag">
          <i className="fa-solid fa-images" /> Quản Lý Hình Ảnh
        </span>
        <h2 className="section-title" style={{ fontSize: '1.5rem' }}>
          Tùy Chỉnh Hình Ảnh Cưới &amp; Cuốn Sách Ảnh 20 Trang
        </h2>
        <p className="section-subtitle" style={{ margin: '0' }}>
          Tải ảnh trực tiếp lên Cloudinary và lưu trữ riêng biệt theo mã thiệp của từng cặp đôi.
        </p>
      </div>

      {/* Active Couple Banner */}
      <div
        style={{
          background: 'var(--a-warn-soft)',
          border: '1px solid var(--border-gold, var(--a-line))',
          borderRadius: 'var(--a-radius-lg)',
          padding: '12px 18px',
          fontSize: '0.86rem',
          color: 'var(--a-warn)',
          marginBottom: '22px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
          boxShadow: 'none',
        }}
      >
        <div>
          <i className="fa-solid fa-cloud-arrow-up" style={{ marginRight: '8px', color: 'var(--gold-primary, var(--a-line))', fontSize: '1rem' }} />
          Đang upload ảnh cho cặp đôi: <strong style={{ color: 'var(--ruby-primary, var(--a-accent))', fontSize: '0.92rem' }}>{config.groom.name} &amp; {config.bride.name}</strong>
          <span style={{ fontSize: '0.8rem', color: 'var(--a-warn)', marginLeft: '8px' }}>
            (Đường dẫn: <code>/{activeWeddingSlug}</code> • Thư mục Cloudinary: <code>weddings/{activeWeddingSlug}/...</code>)
          </span>
        </div>
        <Link
          href={`/${activeWeddingSlug}`}
          target="_blank"
          style={{
            color: 'var(--ruby-primary, var(--a-accent))',
            fontWeight: 600,
            fontSize: '0.82rem',
            textDecoration: 'none',
            background: 'var(--a-card)',
            padding: '4px 12px',
            borderRadius: 'var(--a-radius-lg)',
            border: '1px solid var(--border-gold, var(--a-line))',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          <i className="fa-solid fa-arrow-up-right-from-square" />
          Xem thiệp trực tiếp
        </Link>
      </div>

      {/* Thông báo ánh xạ riêng khi đang dùng theme Song Hỷ V2 Đỏ */}
      {config.theme === 'song-hy-v2-do' && (
        <div
          style={{
            background: 'var(--a-soft)',
            border: '1px solid var(--a-line)',
            borderRadius: 'var(--a-radius-lg)',
            padding: '14px 18px',
            fontSize: '0.88rem',
            color: 'var(--a-accent)',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px',
            boxShadow: 'none',
          }}
        >
          <span style={{ fontSize: '1.6rem', lineHeight: 1 }}>囍</span>
          <div>
            <strong style={{ fontSize: '0.95rem' }}>Giao diện đang dùng: Song Hỷ V2 Đỏ Hoàng Triều</strong>
            <div style={{ fontSize: '0.84rem', color: 'var(--a-muted)', marginTop: '4px', lineHeight: 1.5 }}>
              • <strong>Ảnh Cổng Hoa / Banner Bìa (Hero)</strong>: Sẽ tự động áp dụng vào <em>Khung Cổng Cung Đình</em> trên đầu thiệp cưới (nếu chưa tải ảnh mới, thiệp sẽ giữ ảnh mẫu Song Hỷ V2 gốc).<br />
              • <strong>Ảnh Ngoại Cảnh / Toàn Cảnh (Walk)</strong>: Sẽ hiển thị tràn viền tại khối <em>Nghỉ Mắt Điện Ảnh (Cinematic Break)</em> nằm giữa Lịch Trình và Trang Phục.<br />
              • <strong>9 ảnh đầu tiên của Album Cưới</strong> bên dưới sẽ tự động hiển thị trong <em>Cuốn Album Lật 3D Swiper Coverflow</em>.
            </div>
          </div>
        </div>
      )}

      <h3 style={{ fontSize: '1.2rem', color: 'var(--ruby-primary, var(--a-accent))', marginBottom: '15px' }}>
        1. Ảnh Đại Diện Chính &amp; Cặp Đôi (Key Photos)
      </h3>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: '20px',
          marginBottom: '35px',
        }}
      >
        {(['hero', 'groom', 'bride', 'rings', 'walk'] as (keyof WeddingConfig['images'])[]).map((key) => {
          const labels: Record<string, string> = {
            hero: 'Ảnh Cổng Hoa / Banner Bìa',
            groom: 'Ảnh Chân Dung Chú Rể',
            bride: 'Ảnh Chân Dung Cô Dâu',
            rings: 'Ảnh Nhẫn Cưới & Hoa Cầm Tay',
            walk: 'Ảnh Toàn Cảnh Ngoại Cảnh (Cinematic Break)',
          };
          return (
            <div
              key={key}
              style={{
                border: '1px solid var(--border-gold, var(--a-line))',
                borderRadius: 'var(--a-radius-lg)',
                padding: '15px',
                background: 'var(--a-card)',
              }}
            >
              <label style={{ fontWeight: 600, fontSize: '0.85rem', display: 'block', marginBottom: '6px' }}>
                {labels[key] || key}
              </label>
              <div style={{ position: 'relative', width: '100%', height: '160px', borderRadius: 'var(--a-radius)', overflow: 'hidden', marginBottom: '10px' }}>
                {config.images[key] ? (
                  <Image
                    src={config.images[key]}
                    alt={labels[key]}
                    fill
                    style={{ objectFit: 'cover' }}
                    unoptimized
                  />
                ) : (
                  <SampleSlot />
                )}
              </div>
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                <input
                  type="text"
                  className="form-control"
                  value={config.images[key] || ''}
                  onChange={(e) => onUpdateHeroImage(key, e.target.value)}
                  placeholder="/assets/images/... hoặc link Cloudinary"
                  style={{ fontSize: '0.8rem', flex: 1 }}
                />
                <label
                  style={{
                    background: uploadingSlot === `hero-${key}` ? 'var(--a-muted)' : 'var(--ruby-primary, var(--a-accent))',
                    color: 'var(--a-card)',
                    padding: '6px 12px',
                    borderRadius: 'var(--a-radius)',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    cursor: uploadingSlot === `hero-${key}` ? 'wait' : 'pointer',
                    whiteSpace: 'nowrap',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    flexShrink: 0,
                  }}
                  title="Tải ảnh trực tiếp lên Cloudinary"
                >
                  <i className={`fa-solid ${uploadingSlot === `hero-${key}` ? 'fa-spinner fa-spin' : 'fa-cloud-arrow-up'}`} />
                  <span>{uploadingSlot === `hero-${key}` ? 'Đang tải...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    disabled={uploadingSlot !== null}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) onUploadHeroImage(key, file);
                    }}
                  />
                </label>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h3 style={{ fontSize: '1.2rem', color: 'var(--ruby-primary, var(--a-accent))', margin: 0 }}>
          2. Sách Ảnh Kỷ Niệm 20 Trang (Lookbook Slots)
        </h3>
        <button
          type="button"
          className="tool-btn"
          style={{ width: 'auto', padding: '0 16px', borderRadius: 'var(--a-radius-lg)', fontSize: '0.82rem' }}
          onClick={onRestoreDefaultPhotos}
        >
          <i className="fa-solid fa-rotate-left" style={{ marginRight: '6px' }} /> Khôi Phục 20 Ảnh Mặc Định
        </button>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '15px',
          maxHeight: '600px',
          overflowY: 'auto',
          paddingRight: '6px',
        }}
      >
        {config.albumPhotos.map((photo, idx) => (
          <div
            key={idx}
            style={{
              border: '1px solid var(--a-line)',
              borderRadius: 'var(--a-radius)',
              padding: '12px',
              background: 'var(--a-soft)',
            }}
          >
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '8px' }}>
              <div style={{ position: 'relative', width: '60px', height: '60px', borderRadius: 'var(--a-radius)', overflow: 'hidden', flexShrink: 0 }}>
                {photo.src ? (
                  <Image
                    src={photo.src}
                    alt={photo.title || `Trang ${idx + 1}`}
                    fill
                    style={{ objectFit: 'cover' }}
                    unoptimized
                  />
                ) : (
                  <SampleSlot />
                )}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--gold-dark, var(--a-muted))' }}>
                  Trang {String(idx + 1).padStart(2, '0')} / 20
                </span>
                <input
                  type="text"
                  className="form-control"
                  value={photo.title}
                  onChange={(e) => onUpdateLookbookSlot(idx, 'title', e.target.value)}
                  placeholder="Tiêu đề trang ảnh"
                  style={{ fontSize: '0.82rem', padding: '4px 8px', height: 'auto', marginTop: '4px' }}
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginBottom: '6px' }}>
              <input
                type="text"
                className="form-control"
                value={photo.src}
                onChange={(e) => onUpdateLookbookSlot(idx, 'src', e.target.value)}
                placeholder="Đường dẫn ảnh / URL Cloudinary"
                style={{ fontSize: '0.78rem', padding: '4px 8px', height: 'auto', flex: 1 }}
              />
              <label
                style={{
                  background: uploadingSlot === `lookbook-${idx}` ? 'var(--a-muted)' : 'var(--gold-dark, var(--a-muted))',
                  color: 'var(--a-card)',
                  padding: '4px 8px',
                  borderRadius: 'var(--a-radius)',
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  cursor: uploadingSlot === `lookbook-${idx}` ? 'wait' : 'pointer',
                  whiteSpace: 'nowrap',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  flexShrink: 0,
                }}
                title="Tải ảnh lên Cloudinary"
              >
                <i className={`fa-solid ${uploadingSlot === `lookbook-${idx}` ? 'fa-spinner fa-spin' : 'fa-cloud-arrow-up'}`} />
                <span>{uploadingSlot === `lookbook-${idx}` ? '...' : 'Upload'}</span>
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  disabled={uploadingSlot !== null}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onUploadLookbookPhoto(idx, file);
                  }}
                />
              </label>
            </div>
            <input
              type="text"
              className="form-control"
              value={photo.caption}
              onChange={(e) => onUpdateLookbookSlot(idx, 'caption', e.target.value)}
              placeholder="Lời tựa lãng mạn"
              style={{ fontSize: '0.78rem', padding: '4px 8px', height: 'auto' }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
