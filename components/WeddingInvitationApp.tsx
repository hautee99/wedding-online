'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { WeddingConfig } from '@/lib/types';
import { templateIdOf, DEFAULT_TEMPLATE_ID } from '@/lib/templates/ids';
import { fetchInvitationHtml } from '@/lib/renderClient';
import FloatingHearts from './FloatingHearts';
import TopToolbar from './TopToolbar';
import AudioPlayer from './AudioPlayer';
import WishChat from './WishChat';
import { submitRsvp } from '@/lib/firebaseService';
import { AUDIO_PLAYLIST, MUSIC_NONE } from '@/lib/music';
import { RsvpEntry } from '@/lib/types';
import { parseClip } from '@/lib/musicClip';

import { doc, onSnapshot } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/lib/firebase';

declare global {
  interface Window {
    /** Thiệp trong iframe gọi hàm này khi khách gửi form xác nhận tham dự. */
    weddingSendRsvp?: (data: unknown) => Promise<void>;
    /** Có thanh lời chúc ở đáy màn hình: thiệp chừa chỗ để không bị che chữ cuối trang. */
    weddingHostBar?: boolean;
  }
}

const clip = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** Dữ liệu từ iframe là dữ liệu ngoài: chỉ giữ đúng các trường firestore.rules cho phép. */
function toRsvp(data: unknown): Omit<RsvpEntry, 'id' | 'createdAt'> {
  const d = (data && typeof data === 'object' ? data : {}) as Record<string, unknown>;
  const name = clip(d.name, 100);
  if (!name) throw new Error('Bạn nhập họ tên giúp chúng mình nhé.');
  const attending = d.attending === 'no' ? 'no' : 'yes';
  const count = Math.round(Number(d.guestsCount));
  return {
    name,
    side: d.side === 'Nhà Gái' ? 'Nhà Gái' : 'Nhà Trai',
    attending,
    guestsCount: attending === 'no' ? 0 : Math.min(50, Math.max(1, Number.isFinite(count) ? count : 1)),
    message: clip(d.message, 1000),
  };
}

/** Mẫu mặc định khi thiệp chưa chọn mẫu. */
export const WEDDING_TEMPLATE_ID = DEFAULT_TEMPLATE_ID;

interface WeddingInvitationAppProps {
  initialConfig: WeddingConfig;
  /** HTML thiệp dựng sẵn trên máy chủ từ initialConfig; thiếu thì xin máy chủ dựng khi mở trang. */
  initialHtml?: string;
  guestName: string;
  /** Giữ lại để tương thích đường dẫn cũ (?theme=...), không còn tác dụng. */
  themeParam?: string;
  weddingId?: string;
}

export default function WeddingInvitationApp({
  initialConfig,
  initialHtml,
  guestName,
  weddingId = 'default',
}: WeddingInvitationAppProps) {
  const [config, setConfig] = useState<WeddingConfig>(initialConfig);
  const [invitationHtml, setInvitationHtml] = useState(initialHtml || '');
  const htmlRef = useRef(invitationHtml);

  useEffect(() => {
    setConfig(initialConfig);

    // Lắng nghe thay đổi thông tin thiệp của cặp đôi này từ Firestore
    if (isFirebaseConfigured && db && weddingId) {
      const unsub = onSnapshot(doc(db, 'weddings', weddingId), (docSnap) => {
        if (docSnap.exists()) {
          const remote = docSnap.data() as Partial<WeddingConfig>;
          setConfig((prev) => ({
            ...prev,
            ...remote,
            images: { ...prev.images, ...(remote.images || {}) },
            albumPhotos:
              remote.albumPhotos && remote.albumPhotos.length > 0 ? remote.albumPhotos : prev.albumPhotos,
          }));
        }
      });
      return () => unsub();
    }
  }, [initialConfig, weddingId]);

  useEffect(() => {
    window.weddingHostBar = true;
    window.weddingSendRsvp = async (data) => {
      const wish = toRsvp(data);
      try {
        await submitRsvp(weddingId, wish);
      } catch (error) {
        console.error('❌ Không lưu được xác nhận tham dự:', error);
        throw new Error('Gửi chưa được, bạn thử lại nhé.');
      }
      if (wish.message) window.dispatchEvent(new CustomEvent('wedding:wish-sent'));
    };
    return () => {
      delete window.weddingSendRsvp;
      delete window.weddingHostBar;
    };
  }, [weddingId]);

  // Nhạc nền riêng của thiệp: '' = nhạc mặc định, 'none' = tắt hẳn, còn lại là link bài đã chọn
  const music = config.music || '';
  const musicOff = music === MUSIC_NONE;
  const playlist = useMemo(() => {
    if (!music || musicOff) return undefined;
    const preset = AUDIO_PLAYLIST.find((t) => t.src === parseClip(music).src);
    return [{ title: config.musicTitle || preset?.title || 'Nhạc nền', src: music }];
  }, [music, musicOff, config.musicTitle]);

  // Tắt nhạc: chặn luôn mẫu có nhạc riêng (Song Hỷ) tự bật nhạc khi mở thiệp
  useEffect(() => {
    if (!musicOff) return;
    const block = (e: Event) => e.preventDefault();
    window.addEventListener('wedding:play-audio', block);
    return () => window.removeEventListener('wedding:play-audio', block);
  }, [musicOff]);

  const templateId = templateIdOf(config.theme);
  useEffect(() => {
    document.body.setAttribute('data-theme', templateId);
  }, [templateId]);

  // Thiệp dựng trên máy chủ (code mẫu không xuống trình duyệt). Khi cặp đôi sửa thiệp, Firestore báo thay đổi
  // thì xin máy chủ dựng lại; HTML không đổi thì giữ nguyên khung để khách đang xem không bị nạp lại thiệp.
  const configJson = useMemo(() => JSON.stringify(config), [config]);
  const initialJson = useMemo(() => JSON.stringify(initialConfig), [initialConfig]);
  useEffect(() => {
    if (initialHtml && configJson === initialJson) return;
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetchInvitationHtml(JSON.parse(configJson), guestName, ctrl.signal)
        .then((html) => {
          if (html !== htmlRef.current) {
            htmlRef.current = html;
            setInvitationHtml(html);
          }
        })
        .catch((err) => {
          if (!ctrl.signal.aborted) console.error('❌ Không tải được thiệp:', err);
        });
    }, 250);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [configJson, initialJson, initialHtml, guestName]);

  return (
    <div data-theme={templateId} style={{ minHeight: '100vh', position: 'relative' }}>
      <FloatingHearts />
      <TopToolbar music={!musicOff} />

      <div style={{ position: 'relative', width: '100%', minHeight: '100vh' }}>
        {invitationHtml ? (
          <iframe
            title="Thiệp cưới"
            srcDoc={invitationHtml}
            style={{ width: '100%', height: '100vh', border: 'none', display: 'block' }}
          />
        ) : (
          <div role="status" style={{ display: 'grid', placeItems: 'center', height: '100vh', fontSize: 16 }}>
            Đang mở thiệp…
          </div>
        )}
      </div>

      {!config.hideWishChat && (
        <WishChat
          weddingId={weddingId}
          guestName={guestName}
          groomName={config.groom?.name || 'chú rể'}
          brideName={config.bride?.name || 'cô dâu'}
        />
      )}
      {!musicOff && (playlist ? <AudioPlayer key={music} playlist={playlist} autoplayOnOpen /> : <AudioPlayer autoplayOnOpen />)}
    </div>
  );
}
