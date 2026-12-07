'use client';

import React from 'react';
import { RsvpEntry } from '@/lib/types';

export interface RsvpTabProps {
  rsvpList: RsvpEntry[];
  rsvpFilter: 'all' | 'trai' | 'gai' | 'yes' | 'no';
  setRsvpFilter: (v: 'all' | 'trai' | 'gai' | 'yes' | 'no') => void;
  totalAttendees: number;
  onExportCsv: () => void;
  onDeleteRsvp: (id: string | number) => void;
}

export const RsvpTab: React.FC<RsvpTabProps> = ({
  rsvpList,
  rsvpFilter,
  setRsvpFilter,
  totalAttendees,
  onExportCsv,
  onDeleteRsvp,
}) => {
  const filteredRsvps = rsvpList.filter((item) => {
    if (rsvpFilter === 'trai') return item.side === 'Nhà Trai';
    if (rsvpFilter === 'gai') return item.side === 'Nhà Gái';
    if (rsvpFilter === 'yes') return item.attending === 'yes';
    if (rsvpFilter === 'no') return item.attending === 'no';
    return true;
  });

  return (
    <div>
      <div className="section-heading" style={{ textAlign: 'left', marginBottom: '20px' }}>
        <span className="section-tag">
          <i className="fa-solid fa-users-viewfinder" /> Thống Kê RSVP
        </span>
        <h2 className="section-title" style={{ fontSize: '1.5rem' }}>
          Danh Sách Phản Hồi Tham Dự &amp; Sổ Lưu Bút
        </h2>
        <p className="section-subtitle" style={{ margin: '0' }}>
          Theo dõi số lượng khách tham dự, phân chia bạn nhà trai / bạn nhà gái và xuất file Excel.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="stat-card-grid">
        <div className="stat-card">
          <div className="stat-num">{rsvpList.length}</div>
          <div className="stat-label">Tổng Lượt Phản Hồi</div>
        </div>
        <div className="stat-card">
          <div className="stat-num" style={{ color: 'var(--a-success)' }}>
            {rsvpList.filter((r) => r.attending === 'yes').length}
          </div>
          <div className="stat-label">Chắc Chắn Sẽ Đến</div>
        </div>
        <div className="stat-card">
          <div className="stat-num" style={{ color: 'var(--a-danger)' }}>
            {rsvpList.filter((r) => r.attending === 'no').length}
          </div>
          <div className="stat-label">Rất Tiếc Vắng Mặt</div>
        </div>
        <div className="stat-card">
          <div className="stat-num" style={{ color: 'var(--gold-dark, var(--a-muted))' }}>
            {totalAttendees}
          </div>
          <div className="stat-label">Tổng Khách Dự Kiến</div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {(['all', 'trai', 'gai', 'yes', 'no'] as const).map((filter) => {
            const labels: Record<string, string> = {
              all: 'Tất Cả',
              trai: 'Bạn Nhà Trai',
              gai: 'Bạn Nhà Gái',
              yes: 'Sẽ Tham Dự',
              no: 'Không Thể Đến',
            };
            return (
              <button
                key={filter}
                type="button"
                className={`tool-btn ${rsvpFilter === filter ? 'active' : ''}`}
                style={{
                  width: 'auto',
                  padding: '0 14px',
                  borderRadius: 'var(--a-radius-lg)',
                  fontSize: '0.8rem',
                  background: rsvpFilter === filter ? 'var(--ruby-primary, var(--a-accent))' : 'var(--a-card)',
                  color: rsvpFilter === filter ? 'var(--a-card)' : 'var(--text-main, var(--a-ink))',
                }}
                onClick={() => setRsvpFilter(filter)}
              >
                {labels[filter]}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="tool-btn"
          style={{ width: 'auto', padding: '0 16px', borderRadius: 'var(--a-radius-lg)', fontSize: '0.82rem' }}
          onClick={onExportCsv}
        >
          <i className="fa-solid fa-file-excel" style={{ marginRight: '6px' }} /> Xuất File CSV / Excel
        </button>
      </div>

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Họ và Tên</th>
              <th>Khách Phía</th>
              <th>Trạng Thái</th>
              <th>Số Người</th>
              <th>Lời Chúc Phúc</th>
              <th>Hành Động</th>
            </tr>
          </thead>
          <tbody>
            {filteredRsvps.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted, var(--a-muted))' }}>
                  Chưa có phản hồi nào phù hợp bộ lọc.
                </td>
              </tr>
            ) : (
              filteredRsvps.map((item, idx) => (
                <tr key={item.id}>
                  <td>{idx + 1}</td>
                  <td style={{ fontWeight: 600, color: 'var(--ruby-primary, var(--a-accent))', fontSize: '0.94rem' }}>{item.name}</td>
                  <td>
                    <span className="wish-side-badge">{item.side}</span>
                  </td>
                  <td>
                    {item.attending === 'yes' ? (
                      <span style={{ color: 'var(--a-success)', fontWeight: 600 }}>
                        <i className="fa-solid fa-circle-check" /> Sẽ tham dự
                      </span>
                    ) : (
                      <span style={{ color: 'var(--a-danger)', fontWeight: 600 }}>
                        <i className="fa-solid fa-circle-xmark" /> Vắng mặt
                      </span>
                    )}
                  </td>
                  <td>{item.guestsCount || 0}</td>
                  <td style={{ maxWidth: '300px' }}>{item.message}</td>
                  <td>
                    <button
                      type="button"
                      className="tool-btn"
                      style={{ width: '30px', height: '30px', color: 'var(--a-danger)', borderRadius: '50%' }}
                      onClick={() => onDeleteRsvp(item.id)}
                      title="Xóa phản hồi"
                    >
                      <i className="fa-solid fa-trash-can" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
