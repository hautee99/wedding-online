'use client';

import React from 'react';
import { WeddingConfig } from '@/lib/types';
import { isSamplePhoto } from '@/lib/myWedding';

/** Ảnh riêng của cặp đôi: có link và không phải ảnh mẫu có sẵn trong dự án. */
const own = (src?: string) => !!src && !isSamplePhoto(src);

type ImageKey = keyof WeddingConfig['images'];

/** Ô ảnh chính: tên và chỗ ảnh nằm trong thiệp. */
const KEY_PHOTOS: { key: ImageKey; label: string; hint: string }[] = [
  { key: 'hero', label: 'Ảnh bìa', hint: 'Ảnh lớn đầu thiệp, sau khi mở bìa' },
  { key: 'groom', label: 'Chú rể', hint: 'Ảnh chân dung chú rể' },
  { key: 'bride', label: 'Cô dâu', hint: 'Ảnh chân dung cô dâu' },
  { key: 'rings', label: 'Nhẫn cưới', hint: 'Ảnh cận nhẫn hoặc hoa cầm tay' },
  { key: 'walk', label: 'Ảnh ngoại cảnh', hint: 'Ảnh ngang phủ kín màn hình giữa thiệp' },
];

export interface ImagesTabProps {
  config: WeddingConfig;
  activeWeddingSlug: string;
  uploadingSlot: string | null;
  onUpdateHeroImage: (key: ImageKey, val: string) => void;
  onUploadHeroImage: (key: ImageKey, file: File) => void;
  onRestoreDefaultPhotos: () => void;
  onUpdateLookbookSlot: (idx: number, field: 'title' | 'src' | 'caption', val: string) => void;
  onUploadLookbookPhoto: (idx: number, file: File) => void;
}

/** Ô nhập chỉ lưu khi rời ô hoặc bấm Enter, để không ghi lên máy chủ sau mỗi phím gõ. */
function CommitInput({ value, onCommit, ...rest }: { value: string; onCommit: (v: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue'>) {
  return (
    <input
      key={value}
      {...rest}
      className="form-control"
      defaultValue={value}
      onBlur={(e) => {
        const v = e.target.value.trim();
        if (v !== value) onCommit(v);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
        if (e.key === 'Escape') {
          (e.target as HTMLInputElement).value = value;
          (e.target as HTMLInputElement).blur();
        }
      }}
    />
  );
}

/** Ảnh xem trước; chưa có ảnh riêng thì báo thiệp đang dùng ảnh mẫu. */
function Thumb({ src, alt }: { src: string; alt: string }) {
  return own(src) ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} loading="lazy" decoding="async" />
  ) : (
    <span className="adm-img-empty">Đang dùng ảnh mẫu</span>
  );
}

/** Nút tải ảnh: thẻ label bọc ô chọn tệp, bấm được bằng bàn phím qua ô chọn tệp. */
function UploadButton({ busy, disabled, label, onFile }: { busy: boolean; disabled: boolean; label: string; onFile: (f: File) => void }) {
  return (
    <label className={`admin-btn admin-btn-primary admin-btn-sm adm-upload${disabled ? ' is-disabled' : ''}`} aria-busy={busy}>
      <i className={`fa-solid ${busy ? 'fa-spinner fa-spin' : 'fa-arrow-up-from-bracket'}`} aria-hidden="true" />
      {busy ? 'Đang tải…' : label}
      <input
        type="file"
        accept="image/*"
        disabled={disabled}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFile(file);
          e.target.value = '';
        }}
      />
    </label>
  );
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
  const images = config.images || ({} as WeddingConfig['images']);
  const album = config.albumPhotos || [];
  const busy = uploadingSlot !== null;
  const couple = [config.groom?.name, config.bride?.name].filter(Boolean).join(' & ');

  return (
    <div className="adm-img">
      <header className="adm-head">
        <div>
          <h2 className="section-title">Ảnh cưới</h2>
          <p className="section-subtitle">
            {couple ? `${couple} · ` : ''}/{activeWeddingSlug}. Ô nào chưa có ảnh thì thiệp dùng ảnh mẫu của mẫu đang chọn.
          </p>
        </div>
        <a className="admin-btn admin-btn-outline admin-btn-sm" href={`/${activeWeddingSlug}`} target="_blank" rel="noreferrer">
          <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
          Xem thiệp
        </a>
      </header>

      <section aria-labelledby="adm-key-photos">
        <h3 id="adm-key-photos" className="adm-sub">Ảnh chính</h3>
        <ul className="adm-key-grid">
          {KEY_PHOTOS.map(({ key, label, hint }) => {
            const src = images[key] || '';
            const mine = own(src);
            return (
              <li key={key} className="adm-card">
                <div className="adm-frame">
                  <Thumb src={src} alt={label} />
                </div>
                <div className="adm-card-body">
                  <p className="adm-card-title">{label}</p>
                  <p className="adm-card-hint">{hint}</p>
                  <div className="adm-acts">
                    <UploadButton busy={uploadingSlot === `hero-${key}`} disabled={busy} label={mine ? 'Đổi ảnh' : 'Tải ảnh'} onFile={(f) => onUploadHeroImage(key, f)} />
                    {mine && (
                      <button type="button" className="admin-btn admin-btn-ghost admin-btn-sm" onClick={() => onUpdateHeroImage(key, '')} aria-label={`${label}: bỏ ảnh, dùng ảnh mẫu`}>
                        Dùng ảnh mẫu
                      </button>
                    )}
                  </div>
                  <details className="adm-link">
                    <summary>Dán link ảnh</summary>
                    <CommitInput value={src} onCommit={(v) => onUpdateHeroImage(key, v)} type="url" inputMode="url" placeholder="https://…" aria-label={`Link ${label}`} />
                  </details>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="adm-album">
        <div className="adm-sub-row">
          <h3 id="adm-album" className="adm-sub">
            Album <span>{album.filter((p) => own(p.src)).length}/{album.length} ảnh riêng</span>
          </h3>
          <button
            type="button"
            className="admin-btn admin-btn-outline admin-btn-sm"
            onClick={() => {
              if (window.confirm('Bỏ toàn bộ ảnh album đang có và dùng lại bộ ảnh mẫu?')) onRestoreDefaultPhotos();
            }}
          >
            <i className="fa-solid fa-rotate-left" aria-hidden="true" />
            Dùng ảnh mẫu cho cả album
          </button>
        </div>

        {album.length === 0 ? (
          <p className="adm-empty">Album chưa có ảnh: thiệp đang dùng bộ ảnh mẫu.</p>
        ) : (
          <ol className="adm-album">
            {album.map((photo, idx) => {
              const no = String(idx + 1).padStart(2, '0');
              return (
                <li key={idx} className="adm-card adm-row">
                  <div className="adm-frame adm-frame-sm">
                    <Thumb src={photo.src} alt={photo.title || `Ảnh ${no}`} />
                  </div>
                  <div className="adm-card-body">
                    <p className="adm-card-title">Ảnh {no}</p>
                    <CommitInput value={photo.title || ''} onCommit={(v) => onUpdateLookbookSlot(idx, 'title', v)} placeholder="Tiêu đề (không bắt buộc)" aria-label={`Tiêu đề ảnh ${no}`} />
                    <CommitInput value={photo.caption || ''} onCommit={(v) => onUpdateLookbookSlot(idx, 'caption', v)} placeholder="Lời tựa (không bắt buộc)" aria-label={`Lời tựa ảnh ${no}`} />
                    <div className="adm-acts">
                      <UploadButton busy={uploadingSlot === `lookbook-${idx}`} disabled={busy} label={own(photo.src) ? 'Đổi ảnh' : 'Tải ảnh'} onFile={(f) => onUploadLookbookPhoto(idx, f)} />
                      {own(photo.src) && (
                        <button type="button" className="admin-btn admin-btn-ghost admin-btn-sm" onClick={() => onUpdateLookbookSlot(idx, 'src', '')} aria-label={`Ảnh ${no}: bỏ ảnh, dùng ảnh mẫu`}>
                          Dùng ảnh mẫu
                        </button>
                      )}
                    </div>
                    <details className="adm-link">
                      <summary>Dán link ảnh</summary>
                      <CommitInput value={photo.src || ''} onCommit={(v) => onUpdateLookbookSlot(idx, 'src', v)} type="url" inputMode="url" placeholder="https://…" aria-label={`Link ảnh ${no}`} />
                    </details>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
};
