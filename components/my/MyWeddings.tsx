'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ContactLinks } from '@/components/ContactLinks';
import { useAuth } from '@/context/AuthContext';
import type { MyWeddingItem } from '@/lib/myWeddingService';
import Gate from './Gate';
import { api, errorText } from './api';
import s from './my.module.css';

const day = (v: string) => v.split('-').reverse().join('/');

export default function MyWeddings() {
  return <Gate><List /></Gate>;
}

function List() {
  const { user } = useAuth();
  const [items, setItems] = useState<MyWeddingItem[] | null>(null);
  const [loadError, setLoadError] = useState('');

  const load = useCallback(() => {
    setLoadError('');
    api<MyWeddingItem[]>('/api/my/weddings').then(setItems, (e) => setLoadError(errorText(e)));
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
      {loadError && (
        <p role="alert" className={s.alert}>{loadError} <button type="button" className={s.text} onClick={load}>Thử lại</button></p>
      )}
      <section aria-labelledby="lam-thiep">
        {items?.length ? <h2 id="lam-thiep">Cần sửa hoặc làm thêm thiệp?</h2> : <h1 id="lam-thiep">Thiệp do chúng tôi làm giúp bạn</h1>}
        <p>Bạn chọn mẫu ở trang chủ, rồi nhắn cho chúng tôi tên hai bạn, ngày cưới, địa điểm và ảnh cưới. Chúng tôi làm thiệp và gửi lại link cho từng khách.</p>
        <div className={s.acts}><ContactLinks primary={s.dark} secondary={s.text} /></div>
        <p className={s.small}><Link href="/#templates">Xem các mẫu thiệp</Link></p>
      </section>
    </main>
  );
}
