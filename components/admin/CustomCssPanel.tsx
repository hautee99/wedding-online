'use client';

import { useEffect, useRef, useState } from 'react';
import type { WeddingConfig } from '@/lib/types';
import { CUSTOM_CSS_MAX, cleanCustomCss } from '@/lib/customCss';
import { fetchInvitationHtml } from '@/lib/renderClient';

const FRAME_W = 375;
const FRAME_H = 812;
const EXAMPLE = `/* Ví dụ: chỉ ảnh hưởng thiệp này */
h1, h2 { color: #8b3a62; }
.film { display: none; }`;

/**
 * CSS riêng cho thiệp đang chọn: chèn sau CSS của mẫu khi dựng thiệp, nên chỉ đổi giao diện đúng thiệp này,
 * không đụng mẫu gốc hay thiệp khác dùng chung mẫu. Xem thử dựng bằng /api/render với CSS đang gõ, chưa lưu.
 */
export function CustomCssPanel({ config, onSave }: { config: WeddingConfig; onSave: (css: string) => Promise<void> }) {
  const saved = config.customCss || '';
  const [css, setCss] = useState(saved);
  const [saving, setSaving] = useState(false);
  const [html, setHtml] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  // Đổi thiệp đang chọn ở trang quản trị thì nạp lại CSS của thiệp đó
  useEffect(() => setCss(saved), [saved]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.min(1, el.clientHeight / FRAME_H, el.clientWidth / FRAME_W)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [html, loading]);

  const dirty = css.trim() !== saved.trim();
  const stripped = css.includes('<');

  const preview = async () => {
    dialog.current?.showModal();
    setLoading(true);
    setError('');
    try {
      setHtml(await fetchInvitationHtml({ ...config, customCss: css }, 'Quý Khách'));
    } catch {
      setError('Chưa dựng được thiệp xem thử. Thử lại sau ít giây.');
    } finally {
      setLoading(false);
    }
  };

  const save = async (value: string) => {
    setSaving(true);
    try {
      await onSave(cleanCustomCss(value));
      setCss(cleanCustomCss(value));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="adm-card adm-css" aria-labelledby="css-rieng-title">
      <div className="adm-card-body">
        <div className="adm-sub-row">
          <p className="adm-card-title" id="css-rieng-title">
            CSS riêng cho thiệp này {saved ? <span className="adm-css-on">Đang dùng</span> : null}
          </p>
          <span className="adm-card-hint" style={{ margin: 0 }}>{css.length.toLocaleString('vi-VN')} / {CUSTOM_CSS_MAX.toLocaleString('vi-VN')} ký tự</span>
        </div>
        <p className="adm-card-hint">
          Chỉ đổi giao diện thiệp đang chọn, không ảnh hưởng mẫu gốc và thiệp khác. CSS chèn sau CSS của mẫu; nếu chưa đè được thì thêm
          bộ chọn cụ thể hơn hoặc <code>!important</code>. Đổi mẫu khác thì CSS vẫn giữ, nên xem thử lại.
        </p>
        <textarea
          id="css-rieng"
          aria-labelledby="css-rieng-title"
          className="form-control adm-css-input"
          value={css}
          onChange={(e) => setCss(e.target.value.slice(0, CUSTOM_CSS_MAX))}
          placeholder={EXAMPLE}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          rows={8}
          aria-describedby={stripped ? 'css-rieng-warn' : undefined}
        />
        {stripped && <p className="adm-card-hint adm-css-warn" id="css-rieng-warn">Dấu &ldquo;&lt;&rdquo; sẽ bị bỏ khi lưu để không phá trang thiệp.</p>}
        <div className="adm-acts">
          <button type="button" className="admin-btn admin-btn-outline admin-btn-sm" onClick={preview} disabled={!css.trim() && !saved}>
            <i className="fa-solid fa-mobile-screen" aria-hidden="true" /> Xem thử
          </button>
          <button type="button" className="admin-btn admin-btn-primary admin-btn-sm" onClick={() => save(css)} disabled={!dirty || saving} aria-busy={saving}>
            {saving ? 'Đang lưu…' : 'Lưu CSS riêng'}
          </button>
          {dirty && (
            <button type="button" className="admin-btn admin-btn-ghost admin-btn-sm" onClick={() => setCss(saved)} disabled={saving}>Hoàn tác</button>
          )}
          {saved && (
            <button
              type="button"
              className="admin-btn admin-btn-ghost admin-btn-sm"
              disabled={saving}
              onClick={() => { if (window.confirm('Xoá CSS riêng? Thiệp sẽ trở về giao diện gốc của mẫu.')) void save(''); }}
            >
              Xoá CSS riêng
            </button>
          )}
        </div>
      </div>

      <dialog
        ref={dialog}
        className="adm-css-dialog"
        aria-labelledby="css-rieng-preview"
        onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}
        onClose={() => setHtml('')}
      >
        <div className="adm-css-dialog-head">
          <p id="css-rieng-preview" className="adm-card-title">Xem thử CSS riêng (chưa lưu)</p>
          <button type="button" className="admin-btn admin-btn-outline admin-btn-sm" onClick={() => dialog.current?.close()}>Đóng</button>
        </div>
        <div className="adm-css-stage" ref={box}>
          {loading && <p className="adm-card-hint" role="status">Đang dựng thiệp…</p>}
          {error && <p className="adm-card-hint adm-css-warn" role="alert">{error}</p>}
          {html && !loading && (
            <div style={{ width: FRAME_W * scale, height: FRAME_H * scale }}>
              <iframe
                title="Thiệp xem thử với CSS riêng"
                srcDoc={html}
                style={{ width: FRAME_W, height: FRAME_H, transform: `scale(${scale})`, transformOrigin: '0 0' }}
              />
            </div>
          )}
        </div>
      </dialog>
    </section>
  );
}
