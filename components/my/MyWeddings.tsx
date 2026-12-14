'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ContactLinks } from '@/components/ContactLinks';
import { useAuth } from '@/context/AuthContext';
import type { MyWeddingItem } from '@/lib/myWeddingService';
import { money } from '@/lib/quickOrder';
import Gate from './Gate';
import { api, errorText } from './api';
import s from './my.module.css';

const day = (v: string) => v.split('-').reverse().join('/');

interface Req { id: string; groom: string; bride: string; date: string; template: string; total: number; status: string; statusName: string; weddingSlug: string }

export default function MyWeddings() {
  return <Gate><List /></Gate>;
}

function List() {
  const { user } = useAuth();
  const [items, setItems] = useState<MyWeddingItem[] | null>(null);
  const [loadError, setLoadError] = useState('');
  const [reqs, setReqs] = useState<Req[]>([]);

  const load = useCallback(() => {
    setLoadError('');
    api<MyWeddingItem[]>('/api/my/weddings').then(setItems, (e) => setLoadError(errorText(e)));
    api<Req[]>('/api/tao-thiep').then(setReqs, () => setReqs([]));
  }, []);
  useEffect(load, [load]);

  return (
    <main className={s.narrow}>
      {items && items.length > 0 && (
        <section aria-labelledby="cua-minh">
          <h1 id="cua-minh">Thiệp của mình</h1>
          <ul className={s.list}>
            {items.map((w) => (
              <li key={w.slug}>
                <a href={`/w/${w.slug}`} target="_blank" rel="noreferrer"><b>{w.groom} và {w.bride}</b><span>{day(w.date)}</span></a>
                {user?.isAdmin ? <Link href={`/admin/sua/${w.slug}`}>Sửa</Link> : <a href={`/w/${w.slug}`} target="_blank" rel="noreferrer">Mở thiệp</a>}
              </li>
            ))}
          </ul>
        </section>
      )}
      {reqs.length > 0 && (
        <section aria-labelledby="yeu-cau">
          <h2 id="yeu-cau">Yêu cầu đã gửi</h2>
          <ul className={s.list}>
            {reqs.map((r) => (
              <li key={r.id}>
                <span style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0 20px', minHeight: 64, flex: 1 }}>
                  <b>{r.groom} và {r.bride}</b><span>{day(r.date)} · {r.template} · {money(r.total)}</span>
                </span>
                <span>{r.statusName}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {loadError && (
        <p role="alert" className={s.alert}>{loadError} <button type="button" className={s.text} onClick={load}>Thử lại</button></p>
      )}
      <section aria-labelledby="lam-thiep">
        {items?.length ? <h2 id="lam-thiep">Cần sửa hoặc làm thêm thiệp?</h2> : <h1 id="lam-thiep">Thiệp do chúng tôi làm giúp bạn</h1>}
        <p>Chọn mẫu, điền thông tin và tải ảnh cưới lên ở mục Tạo thiệp nhanh, hoặc nhắn cho chúng tôi. Chúng tôi làm thiệp và gửi lại link cho từng khách.</p>
        <div className={s.acts}>
          <Link href="/tao-thiep" className={s.dark} style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>Tạo thiệp nhanh</Link>
          <ContactLinks primary={s.text} secondary={s.text} />
        </div>
        <p className={s.small}><Link href="/#templates">Xem các mẫu thiệp</Link></p>
      </section>
    </main>
  );
}
