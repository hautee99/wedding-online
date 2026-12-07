'use client';

import React from 'react';
import Link from 'next/link';
import { WeddingConfig } from '@/lib/types';
import { AdminButtonPrimary } from '../ui/AdminButtons';

export interface CeremonyTabProps {
  config: WeddingConfig;
  setConfig: React.Dispatch<React.SetStateAction<WeddingConfig>>;
  activeWeddingSlug: string;
  onSave: (e: React.FormEvent) => void;
}

export const CeremonyTab: React.FC<CeremonyTabProps> = ({
  config,
  setConfig,
  activeWeddingSlug,
  onSave,
}) => {
  return (
    <div>
      <div className="section-heading" style={{ textAlign: 'left', marginBottom: '20px' }}>
        <span className="section-tag">
          <i className="fa-solid fa-sliders" /> Cài Đặt Chi Tiết
        </span>
        <h2 className="section-title" style={{ fontSize: '1.5rem' }}>
          Thông Tin Hôn Lễ &amp; Tài Khoản Mừng Cưới
        </h2>
        <p className="section-subtitle" style={{ margin: '0' }}>
          Cập nhật tên dâu rể, phụ mẫu hai bên, số điện thoại, tài khoản ngân hàng VietQR và địa điểm lễ cưới.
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
        }}
      >
        <div>
          <i className="fa-solid fa-file-pen" style={{ marginRight: '8px', color: 'var(--gold-primary, var(--a-line))' }} />
          Đang cấu hình dữ liệu cho thiệp: <strong style={{ color: 'var(--ruby-primary, var(--a-accent))' }}>/{activeWeddingSlug}</strong>
          <span style={{ fontSize: '0.8rem', color: 'var(--a-warn)', marginLeft: '8px' }}>
            (Lưu trực tiếp lên Firestore: <code>weddings/{activeWeddingSlug}</code>)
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

      <form onSubmit={onSave}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px', marginBottom: '25px' }}>
          {/* Groom Details */}
          <div style={{ background: 'var(--a-soft)', padding: '20px', borderRadius: 'var(--a-radius-lg)', border: '1px solid var(--border-gold, var(--a-line))' }}>
            <h3 style={{ color: 'var(--ruby-primary, var(--a-accent))', fontSize: '1.15rem', marginBottom: '12px' }}>
              <i className="fa-solid fa-user-tie" style={{ marginRight: '8px' }} /> Thông Tin Chú Rể
            </h3>
            <div className="form-group">
              <label>Tên gọi / Biệt danh:</label>
              <input
                type="text"
                className="form-control"
                value={config.groom.name}
                onChange={(e) =>
                  setConfig({ ...config, groom: { ...config.groom, name: e.target.value } })
                }
              />
            </div>
            <div className="form-group">
              <label>Họ và tên đầy đủ:</label>
              <input
                type="text"
                className="form-control"
                value={config.groom.fullName}
                onChange={(e) =>
                  setConfig({ ...config, groom: { ...config.groom, fullName: e.target.value } })
                }
              />
            </div>
            <div className="form-group">
              <label>Thân Phụ Chú Rể:</label>
              <input
                type="text"
                className="form-control"
                value={config.groom.father}
                onChange={(e) =>
                  setConfig({ ...config, groom: { ...config.groom, father: e.target.value } })
                }
              />
            </div>
            <div className="form-group">
              <label>Thân Mẫu Chú Rể:</label>
              <input
                type="text"
                className="form-control"
                value={config.groom.mother}
                onChange={(e) =>
                  setConfig({ ...config, groom: { ...config.groom, mother: e.target.value } })
                }
              />
            </div>
            <div className="form-group">
              <label>Số điện thoại Chú Rể:</label>
              <input
                type="text"
                className="form-control"
                value={config.groom.phone}
                onChange={(e) =>
                  setConfig({ ...config, groom: { ...config.groom, phone: e.target.value } })
                }
              />
            </div>
            <div className="form-group">
              <label>Ngân hàng &amp; STK VietQR:</label>
              <input
                type="text"
                className="form-control"
                placeholder="MB Bank - 0988123456"
                value={`${config.groom.bankName} - ${config.groom.bankNumber}`}
                onChange={(e) => {
                  const parts = e.target.value.split('-');
                  setConfig({
                    ...config,
                    groom: {
                      ...config.groom,
                      bankName: (parts[0] || '').trim(),
                      bankNumber: (parts[1] || '').trim(),
                    },
                  });
                }}
              />
            </div>
          </div>

          {/* Bride Details */}
          <div style={{ background: 'var(--a-bg)', padding: '20px', borderRadius: 'var(--a-radius-lg)', border: '1px solid var(--border-gold, var(--a-line))' }}>
            <h3 style={{ color: 'var(--ruby-primary, var(--a-accent))', fontSize: '1.15rem', marginBottom: '12px' }}>
              <i className="fa-solid fa-person-dress" style={{ marginRight: '8px' }} /> Thông Tin Cô Dâu
            </h3>
            <div className="form-group">
              <label>Tên gọi / Biệt danh:</label>
              <input
                type="text"
                className="form-control"
                value={config.bride.name}
                onChange={(e) =>
                  setConfig({ ...config, bride: { ...config.bride, name: e.target.value } })
                }
              />
            </div>
            <div className="form-group">
              <label>Họ và tên đầy đủ:</label>
              <input
                type="text"
                className="form-control"
                value={config.bride.fullName}
                onChange={(e) =>
                  setConfig({ ...config, bride: { ...config.bride, fullName: e.target.value } })
                }
              />
            </div>
            <div className="form-group">
              <label>Thân Phụ Cô Dâu:</label>
              <input
                type="text"
                className="form-control"
                value={config.bride.father}
                onChange={(e) =>
                  setConfig({ ...config, bride: { ...config.bride, father: e.target.value } })
                }
              />
            </div>
            <div className="form-group">
              <label>Thân Mẫu Cô Dâu:</label>
              <input
                type="text"
                className="form-control"
                value={config.bride.mother}
                onChange={(e) =>
                  setConfig({ ...config, bride: { ...config.bride, mother: e.target.value } })
                }
              />
            </div>
            <div className="form-group">
              <label>Số điện thoại Cô Dâu:</label>
              <input
                type="text"
                className="form-control"
                value={config.bride.phone}
                onChange={(e) =>
                  setConfig({ ...config, bride: { ...config.bride, phone: e.target.value } })
                }
              />
            </div>
            <div className="form-group">
              <label>Ngân hàng &amp; STK VietQR:</label>
              <input
                type="text"
                className="form-control"
                placeholder="Techcombank - 1903678910"
                value={`${config.bride.bankName} - ${config.bride.bankNumber}`}
                onChange={(e) => {
                  const parts = e.target.value.split('-');
                  setConfig({
                    ...config,
                    bride: {
                      ...config.bride,
                      bankName: (parts[0] || '').trim(),
                      bankNumber: (parts[1] || '').trim(),
                    },
                  });
                }}
              />
            </div>
          </div>
        </div>

        {/* Wedding Date & Venues */}
        <div style={{ background: 'var(--a-card)', padding: '20px', borderRadius: 'var(--a-radius-lg)', border: '1px solid var(--border-gold, var(--a-line))', marginBottom: '25px' }}>
          <h3 style={{ color: 'var(--ruby-primary, var(--a-accent))', fontSize: '1.15rem', marginBottom: '12px' }}>
            <i className="fa-solid fa-calendar-check" style={{ marginRight: '8px' }} /> Thời Gian &amp; Địa Điểm Tổ Chức
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="form-group">
              <label>Ngày giờ hôn lễ chính (ISO/Date):</label>
              <input
                type="text"
                className="form-control"
                value={config.weddingDate}
                onChange={(e) => setConfig({ ...config, weddingDate: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Địa điểm Tiệc Nhà Trai:</label>
              <input
                type="text"
                className="form-control"
                value={config.ceremonyGroom.venue}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    ceremonyGroom: { ...config.ceremonyGroom, venue: e.target.value },
                  })
                }
              />
            </div>
            <div className="form-group">
              <label>Địa chỉ Tiệc Nhà Trai:</label>
              <input
                type="text"
                className="form-control"
                value={config.ceremonyGroom.address}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    ceremonyGroom: { ...config.ceremonyGroom, address: e.target.value },
                  })
                }
              />
            </div>
            <div className="form-group">
              <label>Địa điểm Tiệc Nhà Gái:</label>
              <input
                type="text"
                className="form-control"
                value={config.ceremonyBride.venue}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    ceremonyBride: { ...config.ceremonyBride, venue: e.target.value },
                  })
                }
              />
            </div>
          </div>
        </div>

        <AdminButtonPrimary
          type="submit"
          size="lg"
          icon={<i className="fa-solid fa-floppy-disk" />}
          style={{ padding: '14px 28px' }}
        >
          Lưu Toàn Bộ Cài Đặt Hôn Lễ
        </AdminButtonPrimary>
      </form>
    </div>
  );
};
