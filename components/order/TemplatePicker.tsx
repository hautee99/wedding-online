'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import s from './TemplatePicker.module.css';

export interface PickerTemplate { tid: string; name: string; kind: string; cover: string }

/** Bỏ dấu, chữ thường: gõ "duyen dang" vẫn tìm ra "Duyên Dáng". */
const plain = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

/**
 * Chọn mẫu thiệp bằng thư viện ảnh bìa thay cho ô select dài: nút mở hộp thoại có ô tìm, lọc theo phong cách và lưới bìa.
 * Hộp thoại dùng <dialog> gốc: Esc để đóng, focus quay về nút mở.
 */
export default function TemplatePicker({ templates, value, onChange }: { templates: PickerTemplate[]; value: string; onChange: (tid: string) => void }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState('');
  const [kind, setKind] = useState('Tất cả');
  const titleId = useId();
  const current = templates.find((t) => t.tid === value);

  const kinds = useMemo(() => ['Tất cả', ...Array.from(new Set(templates.map((t) => t.kind)))], [templates]);
  const shown = useMemo(() => {
    const k = plain(q.trim());
    return templates.filter((t) => (kind === 'Tất cả' || t.kind === kind) && (!k || plain(`${t.name} ${t.kind}`).includes(k)));
  }, [templates, q, kind]);

  const open = () => {
    setQ('');
    setKind('Tất cả');
    dlg.current?.showModal();
    // Đưa mẫu đang chọn vào giữa tầm nhìn
    requestAnimationFrame(() => dlg.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'center' }));
  };
  const close = () => dlg.current?.close();
  const pick = (tid: string) => {
    onChange(tid);
    close();
  };

  // Bấm ra ngoài khung (vùng nền mờ) thì đóng
  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    const onClick = (e: MouseEvent) => { if (e.target === d) d.close(); };
    d.addEventListener('click', onClick);
    return () => d.removeEventListener('click', onClick);
  }, []);

  return (
    <>
      <button type="button" className={s.trigger} onClick={open} aria-haspopup="dialog">
        <span className={s.label}>Mẫu thiệp</span>
        <span className={s.value}><b>{current?.name || 'Chưa chọn'}</b>{current && <span>{current.kind}</span>}</span>
        <span className={s.change}>Đổi mẫu
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
        </span>
      </button>

      <dialog ref={dlg} className={s.dialog} aria-labelledby={titleId}>
        <div className={s.box}>
          <header className={s.head}>
            <h2 id={titleId}>Chọn mẫu thiệp</h2>
            <button type="button" className={s.close} onClick={close} aria-label="Đóng">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </header>
          <div className={s.tools}>
            <label className={s.search}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
              <span className={s.sr}>Tìm mẫu</span>
              <input ref={search} type="search" value={q} placeholder="Tìm theo tên mẫu…" onChange={(e) => setQ(e.target.value)} />
            </label>
            <div className={s.chips} role="group" aria-label="Lọc theo phong cách">
              {kinds.map((k) => (
                <button key={k} type="button" className={s.chip} aria-pressed={kind === k} onClick={() => setKind(k)}>{k}</button>
              ))}
            </div>
          </div>

          <p className={s.count} role="status">{shown.length} mẫu</p>
          {shown.length ? (
            <ul className={s.grid}>
              {shown.map((t) => (
                <li key={t.tid}>
                  <button type="button" className={s.card} aria-pressed={t.tid === value} onClick={() => pick(t.tid)}>
                    <span className={s.cover}>
                      <img src={t.cover} alt="" loading="lazy" width={150} height={325} />
                      {t.tid === value && (
                        <span className={s.tick} aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
                      )}
                    </span>
                    <b>{t.name}</b>
                    <span>{t.kind}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className={s.empty}>Không có mẫu nào khớp. <button type="button" onClick={() => { setQ(''); setKind('Tất cả'); search.current?.focus(); }}>Xem tất cả mẫu</button></p>
          )}
        </div>
      </dialog>
    </>
  );
}
