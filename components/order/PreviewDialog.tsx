'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { fetchPreviewHtml } from '@/lib/renderClient';
import s from './PreviewDialog.module.css';

const FRAME_W = 375;
const FRAME_H = 812;

/**
 * Xem thử mẫu ngay trên trang tạo thiệp: hộp thoại có khung điện thoại, thiệp dựng bằng tên và ngày đang điền.
 * Không rời trang nên không mất thông tin đang nhập. Đóng bằng Esc, nút Đóng hoặc bấm ra ngoài.
 */
export default function PreviewDialog({ open, onClose, template, name, tone, groom, bride, date }: {
  open: boolean; onClose: () => void; template: string; name: string; tone?: string; groom: string; bride: string; date: string;
}) {
  const dlg = useRef<HTMLDialogElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const [html, setHtml] = useState('');
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  const [scale, setScale] = useState(1);
  const titleId = useId();

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const ctrl = new AbortController();
    setState('loading');
    setHtml('');
    fetchPreviewHtml({ template, tone, groom: groom || 'Minh', bride: bride || 'An', date: date || '2027-02-14' }, ctrl.signal)
      .then(setHtml)
      .catch((err) => { if (!ctrl.signal.aborted) { console.error(err); setState('error'); } });
    return () => ctrl.abort();
  }, [open, template, tone, groom, bride, date, attempt]);

  // Thu nhỏ khung 375×812 cho vừa chiều cao màn hình
  useLayoutEffect(() => {
    const el = screen.current;
    if (!open || !el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / FRAME_W));
    ro.observe(el);
    return () => ro.disconnect();
  }, [open]);

  return (
    <dialog
      ref={dlg}
      className={s.dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
    >
      <div className={s.box}>
        <header className={s.head}>
          <div>
            <p className={s.kicker}>Xem thử mẫu</p>
            <h2 id={titleId}>{name}</h2>
          </div>
          <button type="button" className={s.close} onClick={() => dlg.current?.close()}>Đóng</button>
        </header>
        <div className={s.phone}>
          <span className={s.island} aria-hidden="true" />
          <div ref={screen} className={s.screen} aria-busy={state === 'loading'}>
            {html && (
              <iframe
                title={`Thiệp mẫu ${name}`}
                srcDoc={html}
                onLoad={() => setState('ready')}
                style={{ width: FRAME_W, height: FRAME_H, transform: `scale(${scale})` }}
              />
            )}
            {state === 'loading' && <p className={s.wait} role="status"><span className={s.spin} aria-hidden="true" />Đang dựng thiệp</p>}
            {state === 'error' && (
              <p className={s.wait} role="alert">
                Chưa tải được thiệp.
                <button type="button" onClick={() => setAttempt((n) => n + 1)}>Thử lại</button>
              </p>
            )}
          </div>
        </div>
        <p className={s.tip}>Chạm “Mở thiệp”, rồi cuộn trong máy để xem hết. Tên và ngày lấy theo thông tin bạn đang điền.</p>
      </div>
    </dialog>
  );
}
