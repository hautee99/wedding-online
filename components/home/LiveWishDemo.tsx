'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import WishTicker from '@/components/WishTicker';
import type { ChatWish } from '@/lib/firebaseService';
import s from './home.module.css';

/** Lời chúc ví dụ cho bản xem thử; thiệp thật chỉ hiện lời chúc khách gửi. */
const SAMPLE: [string, string][] = [
  ['Lan Anh', 'Chúc hai bạn trăm năm hạnh phúc, sớm có tin vui nhé! 💕'],
  ['Đức Huy', 'Mừng cưới hai bạn! Hôm đó nhất định có mặt 🎉'],
  ['Cô Hạnh', 'Chúc các con bách niên giai lão, gia đình luôn ấm êm.'],
  ['Hội bạn cấp 3', 'Cuối cùng cũng chịu cưới rồi! Hạnh phúc nhé 🥂'],
  ['Thảo Vy', 'Cô dâu xinh quá trời, chúc hai bạn mãi ngọt ngào như hôm nay ✨'],
  ['Anh Tuấn', 'Chúc mừng hạnh phúc! Đầu bạc răng long nhé hai em.'],
  ['Phòng Marketing', 'Happy wedding! Chúc hai bạn tổ ấm luôn đầy tiếng cười 💐'],
  ['Bác Hùng', 'Chúc hai cháu thuận vợ thuận chồng, tát biển Đông cũng cạn.'],
];

const sample = (): ChatWish[] =>
  SAMPLE.map(([name, message], i) => ({ id: `demo-${i}`, name, message, createdAt: 0, pending: false }));

/**
 * Bản demo live lời chúc trong khung điện thoại ở trang chủ: bong bóng lời chúc, ô gửi và nút bắn tim.
 * Chỉ hiện sau khi người xem mở bìa thiệp; lời chúc gõ thử chỉ nằm trên máy, không gửi đi đâu.
 */
export default function LiveWishDemo({ html, scale, width, height }: { html: string; scale: number; width: number; height: number }) {
  const [opened, setOpened] = useState(false);
  const [writing, setWriting] = useState(false);
  const [text, setText] = useState('');
  const [hearts, setHearts] = useState(0);
  const [bursts, setBursts] = useState<{ id: number; x: number; d: number; r: number }[]>([]);
  const wishes = useRef<ChatWish[]>(sample());
  const fresh = useRef<ChatWish[]>([]);
  const burstId = useRef(0);

  // Mỗi lần dựng lại thiệp (đổi mẫu, đổi tên) là bìa đóng lại: chờ người xem mở bìa lần nữa
  useEffect(() => {
    setOpened(false);
    setWriting(false);
    window.weddingHostBar = true;
    const onOpen = () => setOpened(true);
    window.addEventListener('wedding:opened', onOpen);
    window.addEventListener('wedding:play-audio', onOpen);
    return () => {
      window.removeEventListener('wedding:opened', onOpen);
      window.removeEventListener('wedding:play-audio', onOpen);
      delete window.weddingHostBar;
    };
  }, [html]);

  const shoot = () => {
    setHearts((n) => n + 1);
    const add = Array.from({ length: 6 }, () => ({
      id: ++burstId.current,
      x: Math.round(Math.random() * 60 - 30),
      d: Math.round(1100 + Math.random() * 700),
      r: Math.round(Math.random() * 50 - 25),
    }));
    setBursts((b) => [...b, ...add].slice(-30));
    setTimeout(() => setBursts((b) => b.filter((h) => !add.includes(h))), 1900);
  };

  const send = (e: FormEvent) => {
    e.preventDefault();
    const m = text.trim();
    if (!m) return;
    const w: ChatWish = { id: `me-${Date.now()}`, name: 'Bạn', message: m.slice(0, 200), createdAt: Date.now(), pending: false };
    fresh.current.push(w);
    wishes.current = [...wishes.current, w];
    setText('');
    setWriting(false);
    shoot();
  };

  if (!opened) return null;

  return (
    <div className={s.live} style={{ width, height, transform: `scale(${scale})` }}>
      <WishTicker wishes={wishes} fresh={fresh} className={s.liveTicker} />
      <div className={s.liveHearts} aria-hidden="true">
        {bursts.map((h) => (
          <span key={h.id} style={{ '--x': `${h.x}px`, '--r': `${h.r}deg`, animationDuration: `${h.d}ms` } as React.CSSProperties}>♥</span>
        ))}
      </div>
      {writing ? (
        <form className={s.liveBar} onSubmit={send}>
          <input
            autoFocus
            value={text}
            maxLength={200}
            placeholder="Viết lời chúc thử…"
            aria-label="Viết lời chúc thử"
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && setWriting(false)}
          />
          <button type="submit" className={s.liveSend}>Gửi</button>
        </form>
      ) : (
        <div className={s.liveBar}>
          <button type="button" className={s.liveWrite} onClick={() => setWriting(true)}>Gửi lời chúc…</button>
          <button type="button" className={s.liveHeart} onClick={shoot} aria-label="Bắn tim">
            <span aria-hidden="true">♥</span>{hearts > 0 ? hearts : 'Bắn tim'}
          </button>
        </div>
      )}
    </div>
  );
}
