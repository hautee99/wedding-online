'use client';

import { useEffect, useState } from 'react';
import { zaloHref } from '@/components/ContactLinks';
import s from './home.module.css';

/** Nút Zalo nổi ở góc phải dưới: bấm là mở khung chat Zalo. Trên điện thoại chỉ hiện khi đã cuộn qua vòng thiệp đầu trang. */
export default function ZaloFloat() {
  const [past, setPast] = useState(false);
  useEffect(() => {
    // Trang có thể cuộn trên thẻ html thay vì cửa sổ, nên đọc cả hai và nghe sự kiện cuộn ở pha bắt
    const on = () => setPast(Math.max(window.scrollY, document.documentElement.scrollTop) > window.innerHeight * 0.7);
    on();
    document.addEventListener('scroll', on, { passive: true, capture: true });
    return () => document.removeEventListener('scroll', on, { capture: true });
  }, []);
  if (!zaloHref) return null;
  return (
    <a className={`${s.zalo} ${past ? s.zaloPast : ''}`} href={zaloHref} target="_blank" rel="noreferrer" aria-label="Nhắn Zalo">
      <span className={s.zaloIcon} aria-hidden="true">
        <svg viewBox="0 0 48 48">
          <path d="M24 6C13 6 4 13.4 4 22.6c0 5.3 3 10 7.6 13l-1.4 6.2 6.6-3.4c2.3.7 4.7 1 7.2 1 11 0 20-7.4 20-16.6S35 6 24 6Z" fill="#fff" />
          <text x="24" y="27.5" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontSize="11.5" fontWeight="700" fill="#0068ff">Zalo</text>
        </svg>
      </span>
      <span className={s.zaloText}>
        <b>Nhắn Zalo</b>
        <span>Tư vấn làm thiệp</span>
      </span>
    </a>
  );
}
