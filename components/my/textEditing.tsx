'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { EDITOR_GUEST, GUEST_TOKEN, TEXT_HELPERS_JS, normText, type TextEdit } from '@/lib/textEdits';
import s from './my.module.css';

type Helpers = {
  teOk(el: Element): boolean;
  teText(el: Element): string;
  teAll(doc: Document): Element[];
};
let helpers: Helpers | null = null;
/** Dùng đúng hàm chọn đoạn chữ mà thiệp dùng khi áp chỗ sửa, để hai bên đếm giống nhau. */
function te(): Helpers {
  // eslint-disable-next-line @typescript-eslint/no-implied-eval
  helpers ??= new Function(`${TEXT_HELPERS_JS}; return { teOk: teOk, teText: teText, teAll: teAll };`)() as Helpers;
  return helpers;
}

const low = (x: string) => x.toLocaleLowerCase('vi');
/** Tên khách giả trong bản xem trước thành GUEST_TOKEN, không phân biệt hoa thường. */
const tokenize = (x: string) => x.replace(new RegExp(EDITOR_GUEST, 'gi'), GUEST_TOKEN);
const shown = (x: string) => x.split(GUEST_TOKEN).join(EDITOR_GUEST);

/** Chữ gốc của một đoạn: đoạn đã sửa thì lấy chữ gốc thiệp ghi lại khi áp chỗ sửa. */
function originalOf(el: Element): string {
  const from = el.getAttribute('data-te-from');
  return from != null ? shown(from) : te().teText(el);
}

/** Đoạn chữ khách bấm vào: phần tử gần nhất sửa được, rồi lên tới đoạn lớn nhất còn sửa được (cả câu chứ không một chữ in đậm). */
function pickBlock(target: Element | null): Element | null {
  const { teOk } = te();
  let el: Element | null = target;
  while (el && !teOk(el)) el = el.parentElement;
  if (!el) return null;
  while (el.parentElement && teOk(el.parentElement)) el = el.parentElement;
  return el;
}

/** Vị trí đoạn: thứ tự giữa các đoạn có cùng chữ gốc, giống cách thiệp đếm khi áp chỗ sửa. */
function keyOf(doc: Document, el: Element): { from: string; n: number } {
  const mine = low(originalOf(el));
  let n = 0;
  for (const x of te().teAll(doc)) {
    if (x === el) break;
    if (low(originalOf(x)) === mine) n++;
  }
  return { from: normText(tokenize(originalOf(el))), n };
}

const EDIT_CSS = `
html.__te-on [data-te-hover]{outline:2px dashed #6b1e2b!important;outline-offset:2px;cursor:text!important;background:rgba(255,253,248,.35)}
html.__te-on [data-te]{box-shadow:inset 0 -2px 0 rgba(107,30,43,.55)}
html.__te-on [data-te-pick]{outline:2px solid #6b1e2b!important;outline-offset:2px;background:rgba(255,253,248,.55)}
`;

export interface TextPanelProps {
  value: string;
  original: string;
  edited: boolean;
  onChange(v: string): void;
  onApply(): void;
  onReset(): void;
  onCancel(): void;
}

/**
 * Sửa chữ trên thiệp xem trước. Bật chế độ thì rê chuột thấy khung nét đứt quanh đoạn chữ; bấm vào thì mở ô sửa.
 * Nút và đường link trên thiệp vẫn bấm được như thường (để mở bìa, mở hộp quà…).
 */
export function useTextEditing(doc: Document | null, theme: string, edits: TextEdit[], onChange: (e: TextEdit[]) => void) {
  const [on, setOn] = useState(false);
  const [editing, setEditing] = useState<{ from: string; n: number; value: string } | null>(null);
  const mine = useMemo(() => edits.filter((e) => e.t === theme), [edits, theme]);
  const latest = useRef({ edits, onChange });
  latest.current = { edits, onChange };

  // Đổi mẫu thì đóng ô sửa đang mở
  useEffect(() => setEditing(null), [theme]);

  useEffect(() => {
    if (!doc?.documentElement || !on) return;
    const root = doc.documentElement;
    let st = doc.getElementById('__te-css');
    if (!st) {
      st = doc.createElement('style');
      st.id = '__te-css';
      st.textContent = EDIT_CSS;
      doc.head.appendChild(st);
    }
    root.classList.add('__te-on');
    let hover: Element | null = null;
    const mark = (el: Element | null) => {
      if (hover === el) return;
      hover?.removeAttribute('data-te-hover');
      hover = el;
      hover?.setAttribute('data-te-hover', '');
    };
    const over = (e: Event) => mark(pickBlock(e.target as Element));
    const click = (e: Event) => {
      const t = e.target as Element;
      if (t.closest?.('#__ed')) return; // nút đổi ảnh
      const el = pickBlock(t);
      if (!el) return; // không phải chữ: để nút, link, bìa chạy như thường
      e.preventDefault();
      e.stopPropagation();
      doc.querySelectorAll('[data-te-pick]').forEach((x) => x.removeAttribute('data-te-pick'));
      el.setAttribute('data-te-pick', '');
      const key = keyOf(doc, el);
      const had = latest.current.edits.find((x) => x.t === theme && x.from === key.from && x.n === key.n);
      setEditing({ ...key, value: had ? had.to : key.from });
    };
    doc.addEventListener('mouseover', over, true);
    doc.addEventListener('click', click, true);
    return () => {
      doc.removeEventListener('mouseover', over, true);
      doc.removeEventListener('click', click, true);
      mark(null);
      root.classList.remove('__te-on');
    };
  }, [doc, on, theme]);

  // Thiệp dựng lại sau khi áp chữ: tô lại đoạn đang sửa
  useEffect(() => {
    if (!doc || !editing) return;
    for (const el of te().teAll(doc)) {
      const k = keyOf(doc, el);
      if (k.from === editing.from && k.n === editing.n) {
        el.setAttribute('data-te-pick', '');
        break;
      }
    }
  }, [doc, editing]);

  const close = () => {
    doc?.querySelectorAll('[data-te-pick]').forEach((x) => x.removeAttribute('data-te-pick'));
    setEditing(null);
  };
  const put = (to: string | null) => {
    if (!editing) return;
    const rest = latest.current.edits.filter((x) => !(x.t === theme && x.from === editing.from && x.n === editing.n));
    const clean = to == null ? null : to.replace(/\r\n?/g, '\n').trim();
    // Viết lại y như chữ gốc thì coi như bỏ chỗ sửa
    latest.current.onChange(clean == null || normText(clean) === editing.from ? rest : [...rest, { t: theme, from: editing.from, n: editing.n, to: clean }]);
    close();
  };

  return {
    on,
    toggle: () => {
      if (on) close();
      setOn(!on);
    },
    count: mine.length,
    resetAll: () => {
      if (!window.confirm(`Đưa ${mine.length} đoạn chữ đã sửa trên mẫu này về chữ gốc?`)) return;
      latest.current.onChange(latest.current.edits.filter((x) => x.t !== theme));
      close();
    },
    editing: !!editing,
    panel: {
      value: editing?.value ?? '',
      original: editing?.from ?? '',
      edited: !!editing && mine.some((x) => x.from === editing.from && x.n === editing.n),
      onChange: (value: string) => setEditing((e) => (e ? { ...e, value } : e)),
      onApply: () => put(editing?.value ?? ''),
      onReset: () => put(null),
      onCancel: close,
    } satisfies TextPanelProps,
  };
}

/** Ô sửa một đoạn chữ, nằm trên khung điện thoại xem trước. */
export function TextPanel({ value, original, edited, onChange, onApply, onReset, onCancel }: TextPanelProps) {
  const id = useId();
  const box = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    box.current?.focus();
    box.current?.select();
  }, [original]);
  const hasGuest = original.includes(GUEST_TOKEN) || value.includes(GUEST_TOKEN);
  return (
    <div className={s.textPanel} role="dialog" aria-modal="false" aria-labelledby={`${id}-t`}>
      <div className={s.textHead}>
        <label id={`${id}-t`} htmlFor={`${id}-v`}>Viết lại đoạn chữ</label>
        <button type="button" className={s.textClose} onClick={onCancel} aria-label="Đóng ô sửa chữ">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        </button>
      </div>
      <textarea
        id={`${id}-v`}
        ref={box}
        value={value}
        rows={Math.min(12, Math.max(4, Math.ceil(value.length / 42) + value.split('\n').length))}
        maxLength={1000}
        aria-describedby={`${id}-h`}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') onCancel();
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) onApply();
        }}
      />
      <p id={`${id}-h`} className={s.small}>
        {hasGuest ? <>Giữ <b>{GUEST_TOKEN}</b> ở chỗ cần ghi tên khách: mỗi link mời sẽ tự thay bằng tên người nhận. </> : null}
        Xuống dòng bằng Enter. Chữ mới dùng kiểu chữ của mẫu.
      </p>
      <div className={s.textActs}>
        <button type="button" className={s.dark} onClick={onApply}>Áp dụng</button>
        {edited && <button type="button" className={s.text} onClick={onReset}>Về chữ gốc</button>}
        <button type="button" className={s.text} onClick={onCancel}>Huỷ</button>
      </div>
    </div>
  );
}
