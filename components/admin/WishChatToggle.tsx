'use client';

import { useState } from 'react';

/**
 * Công tắc live lời chúc cho thiệp đang chọn: tắt thì trang thiệp không hiện bong bóng lời chúc
 * lẫn thanh gửi lời chúc. Lời chúc đã gửi vẫn còn trong dữ liệu, bật lại là hiện như cũ.
 */
export function WishChatToggle({ hidden, onToggle }: { hidden: boolean; onToggle: (hide: boolean) => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const on = !hidden;
  const flip = async () => {
    setBusy(true);
    try {
      await onToggle(on);
    } catch {
      /* trang quản trị đã báo lỗi */
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="adm-card adm-css" aria-labelledby="live-chuc-title">
      <div className="adm-card-body adm-sub-row">
        <div>
          <p className="adm-card-title" id="live-chuc-title">Live lời chúc trên thiệp này</p>
          <p className="adm-card-hint" id="live-chuc-hint" style={{ margin: '4px 0 0' }}>
            {on
              ? 'Đang hiện: lời chúc của khách nổi lên góc thiệp và có thanh gửi lời chúc ở dưới.'
              : 'Đang ẩn: khách không thấy và không gửi được lời chúc trên thiệp. Lời chúc cũ vẫn giữ nguyên.'}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-labelledby="live-chuc-title"
          aria-describedby="live-chuc-hint"
          aria-busy={busy}
          disabled={busy}
          className="adm-switch"
          onClick={flip}
        >
          <span aria-hidden="true" />
          {busy ? 'Đang lưu' : on ? 'Đang hiện' : 'Đang ẩn'}
        </button>
      </div>
    </section>
  );
}
