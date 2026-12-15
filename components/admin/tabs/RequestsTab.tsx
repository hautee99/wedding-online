'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, errorText } from '@/components/my/api';
import { EVENT_NAMES, STATUSES, eventWhen, money, statusName, vnDate, type OrderEvent } from '@/lib/quickOrder';
import type { CardRequest } from '@/lib/quickOrderService';
import s from './RequestsTab.module.css';

type Item = CardRequest & { templateName: string; toneName: string };
type Filter = 'open' | 'all' | 'done';

const place = (e: Partial<OrderEvent>) => [e.venue, e.address].filter(Boolean).join(', ');
const when = (iso: string) => (iso ? new Date(iso).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : '');
const thumb = (src: string) => src.replace('/image/upload/', '/image/upload/c_fill,g_auto,w_160,h_214,q_auto,f_auto/');

/**
 * Yêu cầu "Tạo thiệp nhanh" do cặp đôi gửi: xem thông tin, báo giá, ảnh; đổi trạng thái;
 * tạo thiệp nháp từ yêu cầu (đúng mẫu, tên, ngày, ảnh, gắn vào tài khoản cặp đôi) rồi mở màn sửa thiệp.
 */
export function RequestsTab({ onCount, notify }: { onCount?: (n: number) => void; notify?: (msg: string, kind?: 'success' | 'error') => void }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<Filter>('open');
  const [busy, setBusy] = useState('');
  const [focus, setFocus] = useState('');

  const load = useCallback(() => {
    setError('');
    api<Item[]>('/api/admin/requests').then((list) => {
      setItems(list);
      onCount?.(list.filter((r) => r.status === 'new').length);
    }, (e) => setError(errorText(e)));
  }, [onCount]);
  useEffect(load, [load]);

  // Link trong email: /admin?request=<id> (?yeu-cau= là tên cũ) mở thẳng thẻ yêu cầu đó
  useEffect(() => {
    const id = (() => { const q = new URLSearchParams(window.location.search); return q.get('request') ?? q.get('yeu-cau'); })();
    if (id) { setFocus(id); setFilter('all'); }
  }, []);
  useEffect(() => {
    if (!focus || !items) return;
    document.getElementById(`yc-${focus}`)?.scrollIntoView({ block: 'center' });
  }, [focus, items]);

  async function setStatus(id: string, status: string) {
    setBusy(id);
    try {
      await api(`/api/admin/requests/${id}`, 'PATCH', { status });
      setItems((l) => l?.map((r) => (r.id === id ? { ...r, status: status as Item['status'] } : r)) ?? l);
      notify?.(`Đã chuyển sang "${statusName(status)}".`);
    } catch (e) {
      notify?.(errorText(e), 'error');
    } finally {
      setBusy('');
    }
  }

  async function makeWedding(r: Item) {
    setBusy(r.id);
    try {
      const { slug } = await api<{ slug: string }>(`/api/admin/requests/${r.id}/wedding`, 'POST');
      notify?.(`Đã tạo thiệp /${slug}. Đang mở màn sửa thiệp…`);
      window.location.assign(`/admin/edit/${slug}`);
    } catch (e) {
      notify?.(errorText(e), 'error');
      setBusy('');
    }
  }

  const shown = (items || []).filter((r) => (filter === 'all' ? true : filter === 'open' ? ['new', 'doing', 'sent'].includes(r.status) : ['done', 'cancel'].includes(r.status)));

  return (
    <div>
      <div className="section-heading" style={{ textAlign: 'left', marginBottom: '20px' }}>
        <span className="section-tag"><i className="fa-solid fa-inbox" /> Tạo thiệp nhanh</span>
        <h2 className="section-title" style={{ fontSize: '1.5rem' }}>Yêu cầu làm thiệp</h2>
        <p className="section-subtitle" style={{ margin: 0 }}>Cặp đôi gửi mẫu, gói, thông tin và ảnh từ trang chủ. Tạo thiệp nháp từ yêu cầu rồi sửa tiếp như thiệp thường.</p>
      </div>

      <div className={s.bar} role="group" aria-label="Lọc yêu cầu">
        {([['open', 'Đang xử lý'], ['done', 'Đã xong / huỷ'], ['all', 'Tất cả']] as const).map(([k, label]) => (
          <button key={k} type="button" className={s.chip} aria-pressed={filter === k} onClick={() => setFilter(k)}>{label}</button>
        ))}
        <button type="button" className={`${s.act} ${s.ghost}`} onClick={load}><i className="fa-solid fa-rotate" aria-hidden="true" /> Tải lại</button>
      </div>

      {error && <p className={s.err} role="alert">{error}</p>}
      {!items && !error && <p role="status">Đang tải yêu cầu…</p>}
      {items && shown.length === 0 && <p className={s.empty}>Chưa có yêu cầu nào ở mục này.</p>}

      <div className={s.list}>
        {shown.map((r) => (
          <article key={r.id} id={`yc-${r.id}`} className={s.card} data-focus={focus === r.id} aria-labelledby={`yc-t-${r.id}`}>
            <header className={s.head}>
              <div>
                <h3 id={`yc-t-${r.id}`}>{r.groom.name} &amp; {r.bride.name} <span className={`${s.badge} ${s[`b-${r.status}`]}`}>{statusName(r.status)}</span></h3>
                <p>Gửi lúc {when(r.createdAt)} · {r.account} ({r.email}){r.mailed === false && !r.telegram ? ' · chưa gửi được thông báo' : ''}</p>
              </div>
              <span className={s.total}>{money(r.quote.total)}</span>
            </header>
            <div className={s.body}>
              <dl className={s.info}>
                <dt>Mẫu</dt><dd>{r.templateName}{r.toneName ? ` · ${r.toneName}` : ''}</dd>
                {r.groomEvent ? (['groom', 'bride'] as const).map((who) => {
                  const p = r[who];
                  const ev = r[`${who}Event`];
                  return (
                    <div key={who} className={s.pairRow}>
                      <dt>{who === 'groom' ? 'Nhà trai' : 'Nhà gái'}</dt>
                      <dd>Bố {p.father || '…'} · Mẹ {p.mother || '…'}{p.home ? <><br />{p.home}</> : null}</dd>
                      <dt>{EVENT_NAMES[who]}</dt>
                      <dd>{ev.date ? <>{eventWhen(ev)}{place(ev) ? <><br />{place(ev)}</> : null}</> : 'Không tổ chức / chưa có'}</dd>
                    </div>
                  );
                }) : (
                  <>
                    <dt>Ngày giờ</dt><dd>{vnDate(r.date)}{r.time ? ` lúc ${r.time}` : ''}</dd>
                    <dt>Nơi tổ chức</dt><dd>{place(r) || 'Chưa có'}</dd>
                    <dt>Nhà trai</dt><dd>Bố {r.groom.father || '…'} · Mẹ {r.groom.mother || '…'}</dd>
                    <dt>Nhà gái</dt><dd>Bố {r.bride.father || '…'} · Mẹ {r.bride.mother || '…'}</dd>
                  </>
                )}
                <dt>Liên hệ</dt><dd><a href={`tel:${r.phone.replace(/[^0-9+]/g, '')}`}>{r.phone}</a></dd>
                {r.note && (<><dt>Ghi chú</dt><dd>{r.note}</dd></>)}
              </dl>
              <div>
                <table className={s.quote}>
                  <tbody>
                    {r.quote.lines.map((l) => <tr key={l.name}><td>{l.name}</td><td>{money(l.price)}</td></tr>)}
                    <tr><td><b>Tổng</b></td><td><b>{money(r.quote.total)}</b></td></tr>
                  </tbody>
                </table>
                <div className={s.thumbs}>
                  {r.photos.map((p, i) => (
                    <a key={p} href={p} target="_blank" rel="noreferrer" aria-label={`Mở ảnh ${i + 1} cỡ gốc`}><img src={thumb(p)} alt="" loading="lazy" /></a>
                  ))}
                </div>
              </div>
            </div>
            <footer className={s.foot}>
              <select className={s.status} value={r.status} disabled={busy === r.id} onChange={(e) => setStatus(r.id, e.target.value)} aria-label={`Trạng thái yêu cầu của ${r.groom.name} và ${r.bride.name}`}>
                  {STATUSES.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </select>
              {r.weddingSlug ? (
                <>
                  <a className={s.act} href={`/admin/edit/${r.weddingSlug}`}><i className="fa-solid fa-pen" aria-hidden="true" /> Sửa thiệp /{r.weddingSlug}</a>
                  <a className={`${s.act} ${s.ghost}`} href={`/w/${r.weddingSlug}`} target="_blank" rel="noreferrer">Xem thiệp</a>
                </>
              ) : (
                <button type="button" className={s.act} disabled={busy === r.id} onClick={() => makeWedding(r)}>
                  <i className="fa-solid fa-wand-magic-sparkles" aria-hidden="true" /> {busy === r.id ? 'Đang tạo…' : 'Tạo thiệp từ yêu cầu'}
                </button>
              )}
            </footer>
          </article>
        ))}
      </div>
    </div>
  );
}
