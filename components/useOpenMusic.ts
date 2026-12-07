'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AUDIO_PLAYLIST } from '@/lib/music';

/**
 * Nhạc nền cho khung xem thử (trang chủ): khách mở bìa thì phát, mọi mẫu đều có nhạc.
 * Nhận cả 'wedding:play-audio' của mẫu có nhạc riêng (Song Hỷ) và chặn nó để không phát hai bài chồng nhau.
 */
export function useOpenMusic(src = AUDIO_PLAYLIST[0].src) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [opened, setOpened] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const start = (e: Event) => {
      if (e.type === 'wedding:play-audio') e.preventDefault();
      let a = audio.current;
      if (!a) {
        a = audio.current = new Audio(src);
        a.loop = true;
        a.onplay = () => setPlaying(true);
        a.onpause = () => setPlaying(false);
      }
      setOpened(true);
      if (a.paused) a.play().catch(() => {});
    };
    const toggle = () => {
      const a = audio.current;
      if (!a) return;
      if (a.paused) a.play().catch(() => {});
      else a.pause();
    };
    window.addEventListener('wedding:opened', start);
    window.addEventListener('wedding:play-audio', start);
    window.addEventListener('wedding:toggle-audio', toggle);
    return () => {
      window.removeEventListener('wedding:opened', start);
      window.removeEventListener('wedding:play-audio', start);
      window.removeEventListener('wedding:toggle-audio', toggle);
      audio.current?.pause();
      audio.current = null;
      setOpened(false);
    };
  }, [src]);

  const toggle = useCallback(() => window.dispatchEvent(new CustomEvent('wedding:toggle-audio')), []);
  return { opened, playing, toggle };
}
