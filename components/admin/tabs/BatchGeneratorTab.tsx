'use client';

import React from 'react';
import { AdminButtonPrimary } from '../ui/AdminButtons';

export interface BatchGeneratorTabProps {
  /** Thiệp đang chọn ở thanh trên: danh sách khách và link bên dưới là của thiệp này. */
  wedding: { slug: string; title: string; saved: number };
  batchInput: string;
  setBatchInput: (v: string) => void;
  urlFormat: 'slug' | 'dash' | 'encoded';
  setUrlFormat: (v: 'slug' | 'dash' | 'encoded') => void;
  domainPrefix: string;
  setDomainPrefix: (v: string) => void;
  generatedLinks: { originalName: string; slug: string; fullUrl: string }[];
  onGenerateBatch: () => void;
  onCopyLink: (text: string) => void;
  onExportTxt: () => void;
  onExportCsv: () => void;
}

export const BatchGeneratorTab: React.FC<BatchGeneratorTabProps> = ({
  wedding,
  batchInput,
  setBatchInput,
  urlFormat,
  setUrlFormat,
  domainPrefix,
  setDomainPrefix,
  generatedLinks,
  onGenerateBatch,
  onCopyLink,
  onExportTxt,
  onExportCsv,
}) => {
  return (
    <div>
      <div className="section-heading" style={{ textAlign: 'left', marginBottom: '20px' }}>
        <span className="section-tag">
          <i className="fa-solid fa-wand-magic-sparkles" /> Công Cụ Tự Động Hóa
        </span>
        <h2 className="section-title" style={{ fontSize: '1.5rem' }}>
          Tạo Đường Link Mời Khách Hàng Loạt Siêu Đẹp
        </h2>
        <p className="section-subtitle" style={{ margin: '0' }}>
          Nhập danh sách tên khách mời (mỗi người 1 dòng). Hệ thống sẽ tự động tạo link rút gọn,
          tự động sinh mã SEO và ánh xạ tên khách có dấu trang trọng khi mở thiệp!
        </p>
        <p style={{ margin: '12px 0 0', fontSize: '0.92rem' }} role="status">
          Đang làm cho thiệp <b>{wedding.title || wedding.slug}</b> (<code>/{wedding.slug}</code>)
          {wedding.saved > 0 ? ' · đã nạp danh sách khách lưu trước đó.' : ' · thiệp này chưa có khách nào.'}
          {' '}Đổi thiệp ở thanh chọn phía trên.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div>
          <label style={{ fontWeight: 600, fontSize: '0.88rem', display: 'block', marginBottom: '6px' }}>
            Danh sách khách mời (Mỗi khách 1 dòng):
          </label>
          <textarea
            className="form-control"
            rows={8}
            value={batchInput}
            onChange={(e) => setBatchInput(e.target.value)}
            placeholder="Ví dụ:&#10;Anh Nam & Gia Đình&#10;Chị Lan & Người Thương&#10;Bác Ba & Gia Đình"
            style={{ fontFamily: 'monospace', fontSize: '0.9rem' }}
          />
        </div>

        <div>
          <label style={{ fontWeight: 600, fontSize: '0.88rem', display: 'block', marginBottom: '6px' }}>
            Định dạng đường link rút gọn:
          </label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '15px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input
                type="radio"
                name="url-format"
                checked={urlFormat === 'slug'}
                onChange={() => setUrlFormat('slug')}
              />
              <span>Rút gọn không dấu (Khuyên dùng): <code>/to/anhnam</code></span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input
                type="radio"
                name="url-format"
                checked={urlFormat === 'dash'}
                onChange={() => setUrlFormat('dash')}
              />
              <span>Rút gọn có gạch nối: <code>/to/anh-nam</code></span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input
                type="radio"
                name="url-format"
                checked={urlFormat === 'encoded'}
                onChange={() => setUrlFormat('encoded')}
              />
              <span>Giữ nguyên có dấu (URI Encoded): <code>/to/Anh%20Nam</code></span>
            </label>
          </div>

          <label style={{ fontWeight: 600, fontSize: '0.88rem', display: 'block', marginBottom: '6px' }}>
            Tên miền gốc (Domain Prefix):
          </label>
          <input
            type="text"
            className="form-control"
            value={domainPrefix}
            onChange={(e) => setDomainPrefix(e.target.value)}
            placeholder="https://thiepcuoi.com"
          />

          <div style={{ marginTop: '16px' }}>
            <AdminButtonPrimary
              type="button"
              onClick={onGenerateBatch}
              icon={<i className="fa-solid fa-bolt" />}
              style={{ width: '100%', padding: '12px', fontSize: '0.92rem' }}
            >
              Sinh Danh Sách Link Tự Động
            </AdminButtonPrimary>
          </div>
        </div>
      </div>

      {generatedLinks.length > 0 && (
        <div style={{ marginTop: '30px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h3 style={{ fontSize: '1.2rem', color: 'var(--ruby-primary, var(--a-accent))', margin: 0 }}>
              Kết Quả Tạo Link ({generatedLinks.length} khách mời):
            </h3>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className="tool-btn"
                style={{ width: 'auto', padding: '0 14px', borderRadius: 'var(--a-radius-lg)', fontSize: '0.8rem' }}
                onClick={onExportTxt}
              >
                <i className="fa-solid fa-file-arrow-down" style={{ marginRight: '6px' }} /> Xuất file TXT
              </button>
              <button
                type="button"
                className="tool-btn"
                style={{ width: 'auto', padding: '0 14px', borderRadius: 'var(--a-radius-lg)', fontSize: '0.8rem' }}
                onClick={onExportCsv}
              >
                <i className="fa-solid fa-file-excel" style={{ marginRight: '6px' }} /> Xuất file Excel (CSV)
              </button>
            </div>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th style={{ width: '50px' }}>STT</th>
                  <th>Tên Khách Mời</th>
                  <th>Mã Slug</th>
                  <th>Đường Dẫn Chi Tiết</th>
                  <th style={{ width: '120px' }}>Thao Tác</th>
                </tr>
              </thead>
              <tbody>
                {generatedLinks.map((item, idx) => (
                  <tr key={idx}>
                    <td>{idx + 1}</td>
                    <td><strong>{item.originalName}</strong></td>
                    <td><code>{item.slug}</code></td>
                    <td>
                      <a href={item.fullUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--ruby-primary, var(--a-accent))', textDecoration: 'none' }}>
                        {item.fullUrl}
                      </a>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="tool-btn"
                        style={{ width: 'auto', padding: '4px 10px', fontSize: '0.75rem', borderRadius: 'var(--a-radius)' }}
                        onClick={() => onCopyLink(item.fullUrl)}
                      >
                        <i className="fa-regular fa-copy" /> Copy
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
