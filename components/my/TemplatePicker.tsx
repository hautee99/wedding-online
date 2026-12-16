'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { TEMPLATE_OPTIONS } from '@/lib/templates/ids';
import { HOME_TEMPLATES } from '@/lib/homeTemplates';
import s from './my.module.css';

const INFO = new Map(HOME_TEMPLATES.map((t) => [t.id, t]));
/** Bỏ dấu để gõ "hong" vẫn ra "Hồng". */
const fold = (v: string) => v.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();
const ITEMS = TEMPLATE_OPTIONS.map((t) => {
  const h = INFO.get(t.id);
  return { id: t.id, name: t.name, kind: h?.kind || '', cover: h?.cover || '', words: fold(`${t.name} ${h?.kind || ''} ${t.id}`).split(/[^a-z0-9]+/).filter(Boolean) };
});

/** Ô chọn mẫu thiệp: nút hiện mẫu đang dùng, mở ra ô tìm kiếm và danh sách kèm ảnh bìa. */
export function TemplatePicker({ value, onChange, label }: { value: string; onChange: (id: string) => void; label: string }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const current = ITEMS.find((t) => t.id === value);
  const shown = useMemo(() => {
    const words = fold(q).split(/[^a-z0-9]+/).filter(Boolean);
    return words.length ? ITEMS.filter((t) => words.every((w) => t.words.some((k) => k.startsWith(w)))) : ITEMS;
  }, [q]);

  function show() {
    setQ('');
    setActive(Math.max(0, ITEMS.findIndex((t) => t.id === value)));
    setOpen(true);
  }
  function close(focus = true) {
    setOpen(false);
    if (focus) trigger.current?.focus();
  }
  function pick(t: (typeof ITEMS)[number]) {
    onChange(t.id);
    close();
  }

  useEffect(() => {
    if (!open) return;
    search.current?.focus();
    const out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) close(false); };
    document.addEventListener('pointerdown', out);
    return () => document.removeEventListener('pointerdown', out);
  }, [open]);
  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active, open, shown]);

  function onKey(e: React.KeyboardEvent) {
    const last = shown.length - 1;
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => (i >= last ? 0 : i + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => (i <= 0 ? last : i - 1)); }
    else if (e.key === 'Home' && e.ctrlKey) { e.preventDefault(); setActive(0); }
    else if (e.key === 'End' && e.ctrlKey) { e.preventDefault(); setActive(last); }
    else if (e.key === 'Enter') { e.preventDefault(); if (shown[active]) pick(shown[active]); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'Tab') close(false);
  }

  return (
    <div className={s.tpl} ref={box}>
      <span className={s.tplLabel} id={`${id}-l`}>{label}</span>
      <button
        ref={trigger}
        type="button"
        className={s.tplTrigger}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={`${id}-l ${id}-v`}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); show(); } }}
      >
        {current?.cover ? <img src={current.cover} alt="" width={36} height={48} /> : <span className={s.tplNoImg} aria-hidden="true" />}
        <span id={`${id}-v`} className={s.tplName}>{current?.name || value}</span>
        {current?.kind && <span className={s.tplKind}>{current.kind}</span>}
        <svg className={s.tplCaret} viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      {open && (
        <div className={s.tplPop}>
          <input
            ref={search}
            type="search"
            role="combobox"
            aria-label="Tìm mẫu thiệp"
            aria-expanded="true"
            aria-controls={`${id}-list`}
            aria-autocomplete="list"
            aria-activedescendant={shown[active] ? `${id}-${shown[active].id}` : undefined}
            placeholder="Tìm mẫu: hồng, truyền thống…"
            autoComplete="off"
            value={q}
            onChange={(e) => { setQ(e.target.value); setActive(0); }}
            onKeyDown={onKey}
          />
          <p className={s.tplCount} role="status">{shown.length ? `${shown.length} mẫu` : 'Không có mẫu nào khớp. Thử gõ ngắn hơn hoặc bỏ dấu.'}</p>
          <ul ref={list} id={`${id}-list`} role="listbox" aria-label="Mẫu thiệp" className={s.tplList}>
            {shown.map((t, i) => (
              <li
                key={t.id}
                id={`${id}-${t.id}`}
                data-i={i}
                role="option"
                aria-selected={t.id === value}
                data-active={i === active || undefined}
                onPointerMove={() => setActive(i)}
                onClick={() => pick(t)}
              >
                {t.cover ? <img src={t.cover} alt="" width={36} height={48} loading="lazy" /> : <span className={s.tplNoImg} aria-hidden="true" />}
                <span className={s.tplName}>{t.name}</span>
                {t.kind && <span className={s.tplKind}>{t.kind}</span>}
                {t.id === value && <svg className={s.tplTick} viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
