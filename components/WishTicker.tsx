'use client';

import { MutableRefObject, useEffect, useRef } from 'react';
import { ChatWish } from '@/lib/firebaseService';

const EVERY_MS = 2600; // mỗi lời chúc hiện sau lời trước bao lâu
const SHOW = 5; // số bong bóng tối đa cùng lúc
const LOOP_FROM = 6; // ít hơn số này thì không phát lại vòng, để khỏi thấy một lời chúc lặp liên tục
const KEEP = 30; // vòng phát lại chỉ lấy 30 lời chúc mới nhất

interface WishTickerProps {
  /** Toàn bộ lời chúc, cũ → mới. */
  wishes: MutableRefObject<ChatWish[]>;
  /** Tin vừa tới, chen lên trước lượt phát lại. */
  fresh: MutableRefObject<ChatWish[]>;
  /** Thêm lớp để đặt dải ở chỗ khác (bản demo trong khung điện thoại ở trang chủ). */
  className?: string;
}

/**
 * Lời chúc hiện như bình luận livestream: từng bong bóng nổi lên ở góc trái, đẩy bong bóng cũ lên
 * và mờ dần ở mép trên. Bảng lưu bút là bản cho trình đọc màn hình nên dải này ẩn với nó.
 */
export default function WishTicker({ wishes, fresh, className }: WishTickerProps) {
  const boxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const track = document.createElement('div');
    track.className = 'wish-track';
    box.appendChild(track);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const bubble = (w: ChatWish) => {
      const el = document.createElement('p');
      el.className = 'wish-bubble';
      el.dataset.id = w.id;
      const b = document.createElement('b');
      b.textContent = w.name;
      el.append(b, `: ${w.message}`); // luôn là chữ thuần, không phải HTML
      return el;
    };

    let index = -1;
    let looped = false;
    const visible = new Set<string>();

    const next = (): ChatWish | undefined => {
      const now = fresh.current.shift();
      if (now) return now;
      const list = wishes.current;
      if (index < 0) index = Math.max(0, list.length - KEEP);
      if (index < list.length) return list[index++];
      looped = true;
      // Ít lời chúc: để yên những bong bóng đang có, chỉ hiện thêm khi có tin mới
      if (list.length < LOOP_FROM) return undefined;
      index = Math.max(0, list.length - KEEP);
      return list[index++];
    };

    const push = () => {
      if (document.hidden) return;
      const w = next();
      if (!w || (looped && visible.has(w.id))) return;
      const el = bubble(w);
      visible.add(w.id);
      track.appendChild(el);
      // Dải neo đáy: bong bóng mới chiếm chỗ dưới cùng, dời cả dải xuống rồi trượt lên lại cho mượt
      if (!reduce) {
        const h = el.offsetHeight + 6;
        track.style.transition = 'none';
        track.style.transform = `translateY(${h}px)`;
        void track.offsetHeight;
        track.style.transition = '';
        track.style.transform = '';
        el.classList.add('is-new');
      }
      const items = track.querySelectorAll<HTMLElement>('.wish-bubble:not(.is-gone)');
      for (let i = 0; i < items.length - SHOW; i++) {
        const old = items[i];
        old.classList.add('is-gone');
        setTimeout(() => {
          old.remove();
          if (old.dataset.id) visible.delete(old.dataset.id);
        }, reduce ? 0 : 600);
      }
    };

    push();
    const timer = setInterval(push, EVERY_MS);
    return () => {
      clearInterval(timer);
      track.remove();
    };
  }, [wishes, fresh]);

  return <div ref={boxRef} className={`wish-ticker${className ? ` ${className}` : ''}`} aria-hidden="true" />;
}
