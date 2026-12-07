'use client';

import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from 'react';
import { ChatWish, sendChatWish, subscribeToChat } from '@/lib/firebaseService';
import WishTicker from './WishTicker';

const NAME_MAX = 60;
const MESSAGE_MAX = 200;
const COOLDOWN_MS = 10_000;

function timeAgo(ms: number): string {
  const min = Math.floor((Date.now() - ms) / 60_000);
  if (min < 1) return 'vừa xong';
  if (min < 60) return `${min} phút trước`;
  if (min < 1440) return `${Math.floor(min / 60)} giờ trước`;
  return new Date(ms).toLocaleDateString('vi-VN');
}

function store(key: string, value?: string): string {
  try {
    if (value !== undefined) localStorage.setItem(key, value);
    return localStorage.getItem(key) || '';
  } catch {
    return '';
  }
}

interface WishChatProps {
  weddingId: string;
  guestName: string;
  groomName: string;
  brideName: string;
}

/**
 * Live lời chúc (kiểu ZenLove): bong bóng lời chúc nổi lên góc trái như bình luận livestream,
 * thanh dưới cùng có ô gửi lời chúc, nút bắn tim và sổ lưu bút để xem lại tất cả.
 */
export default function WishChat({ weddingId, guestName, groomName, brideName }: WishChatProps) {
  const [ready, setReady] = useState(false); // sau khi khách mở thiệp
  const [popup, setPopup] = useState(false);
  const [open, setOpen] = useState(false);
  const [writeFirst, setWriteFirst] = useState(false);
  const [hearts, setHearts] = useState(0);
  const [showTicker, setShowTicker] = useState(true);
  const [wishes, setWishes] = useState<ChatWish[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  const [unread, setUnread] = useState(0);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error: boolean } | null>(null);

  const lastSent = useRef(0);
  const openRef = useRef(false);
  const wishesRef = useRef<ChatWish[]>([]);
  const freshRef = useRef<ChatWish[]>([]);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const toggleRef = useRef<HTMLButtonElement | null>(null);
  const nameRef = useRef<HTMLInputElement | null>(null);
  const messageRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const onOpen = () => setReady(true);
    const onPopup = (e: Event) => setPopup((e as CustomEvent<boolean>).detail);
    // Khách gửi lời chúc qua form xác nhận trong thiệp
    const onSent = () => window.triggerHeartBurst?.(window.innerWidth / 2, window.innerHeight * 0.4, 18);
    window.addEventListener('wedding:play-audio', onOpen);
    window.addEventListener('wedding:opened', onOpen);
    window.addEventListener('wedding:popup', onPopup);
    window.addEventListener('wedding:wish-sent', onSent);
    setShowTicker(store('wish_chat_ticker') !== 'off');
    const personal = /^quý khách/i.test(guestName.trim()) ? '' : guestName.trim();
    setName((personal || store('wish_chat_name')).slice(0, NAME_MAX));
    return () => {
      window.removeEventListener('wedding:play-audio', onOpen);
      window.removeEventListener('wedding:opened', onOpen);
      window.removeEventListener('wedding:popup', onPopup);
      window.removeEventListener('wedding:wish-sent', onSent);
    };
  }, [guestName]);

  useEffect(() => {
    if (!ready) return;
    setStatus('loading');
    return subscribeToChat(
      weddingId,
      (list, added) => {
        wishesRef.current = list;
        setWishes(list);
        setStatus('ready');
        freshRef.current = [...freshRef.current, ...added].slice(-10);
        if (!openRef.current) setUnread((n) => n + added.filter((w) => !w.pending).length);
      },
      () => setStatus('error')
    );
  }, [ready, weddingId, attempt]);

  const tickerOn = ready && showTicker && !open && !popup;

  useEffect(() => {
    openRef.current = open;
    if (!open) return;
    setUnread(0);
    if (writeFirst) messageRef.current?.focus();
    else panelRef.current?.focus();
  }, [open, writeFirst]);

  const heartsRef = useRef<HTMLButtonElement | null>(null);
  const shootHearts = () => {
    const r = heartsRef.current?.getBoundingClientRect();
    window.triggerHeartBurst?.(r ? r.left + r.width / 2 : window.innerWidth - 60, r ? r.top : window.innerHeight - 80, 14);
    setHearts((n) => n + 1);
  };

  // Giữ cuộn ở tin mới nhất, trừ khi khách đang đọc tin cũ
  const nearBottom = useRef(true);
  useEffect(() => {
    const el = listRef.current;
    if (!open) nearBottom.current = true;
    else if (el && nearBottom.current) el.scrollTop = el.scrollHeight;
  }, [open, wishes]);

  const openPanel = (write: boolean) => {
    setWriteFirst(write);
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    requestAnimationFrame(() => toggleRef.current?.focus());
  };

  const onPanelKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') return close();
    if (e.key !== 'Tab' || !panelRef.current) return;
    const items = panelRef.current.querySelectorAll<HTMLElement>(
      'button:not(:disabled), input, textarea, [tabindex="0"]'
    );
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const toggleTicker = () => {
    const next = !showTicker;
    setShowTicker(next);
    store('wish_chat_ticker', next ? 'on' : 'off');
  };

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (sending) return;
    const n = name.trim();
    const m = message.trim().replace(/\n{3,}/g, '\n\n');
    if (!n) {
      setNotice({ text: 'Bạn quên ký tên rồi.', error: true });
      nameRef.current?.focus();
      return;
    }
    if (!m) {
      setNotice({ text: 'Bạn chưa viết gì cả.', error: true });
      messageRef.current?.focus();
      return;
    }
    const wait = Math.ceil((COOLDOWN_MS - (Date.now() - lastSent.current)) / 1000);
    if (lastSent.current && wait > 0) {
      setNotice({ text: `Đợi ${wait} giây rồi gửi tiếp nhé.`, error: true });
      return;
    }
    setSending(true);
    setNotice(null);
    nearBottom.current = true;
    store('wish_chat_name', n);
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      // Mất mạng thì addDoc chờ mãi: Firestore giữ tin và tự gửi khi có mạng lại
      const result = await Promise.race([
        sendChatWish(weddingId, n, m).then(() => 'sent' as const),
        new Promise<'slow'>((resolve) => {
          timer = setTimeout(() => resolve('slow'), 10_000);
        }),
      ]);
      lastSent.current = Date.now();
      setMessage('');
      setNotice(
        result === 'sent'
          ? { text: 'Đã gửi. Cảm ơn bạn nhé!', error: false }
          : { text: 'Mạng đang yếu. Đừng đóng trang, lát nữa sẽ tự gửi.', error: false }
      );
      if (result === 'sent') window.triggerHeartBurst?.(window.innerWidth / 2, window.innerHeight * 0.4, 18);
    } catch {
      setNotice({ text: 'Không gửi được, bạn thử lại nhé.', error: true });
    } finally {
      clearTimeout(timer);
      setSending(false);
    }
  };

  if (!ready || popup) return null;

  return (
    <>
      {tickerOn && <WishTicker wishes={wishesRef} fresh={freshRef} />}

      {!open && (
        <div className="wish-bar" role="toolbar" aria-label="Lời chúc">
          <button type="button" className="wish-bar-write" aria-haspopup="dialog" onClick={() => openPanel(true)}>
            <span>Gửi lời chúc…</span>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M8 9h8M8 13h4M10.5 19.5 8 21v-3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="m18 22 3.35-3.28a2.14 2.14 0 0 0 0-3.07 2.24 2.24 0 0 0-3.13 0l-.22.22-.22-.22a2.24 2.24 0 0 0-3.13 0 2.14 2.14 0 0 0 0 3.07L18 22Z" fill="currentColor" />
            </svg>
          </button>
          <button ref={heartsRef} type="button" className="wish-bar-hearts" onClick={shootHearts} aria-label="Bắn tim chúc mừng">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M12 21s-7.5-4.6-9.6-9.1C.9 8.6 2.9 4.5 6.7 4.5c2.1 0 3.6 1.1 4.3 2.6h2c.7-1.5 2.2-2.6 4.3-2.6 3.8 0 5.8 4.1 4.3 7.4C19.5 16.4 12 21 12 21Z" fill="currentColor" />
            </svg>
            <span>{hearts > 0 ? hearts : 'Bắn tim'}</span>
          </button>
          <button
            ref={toggleRef}
            type="button"
            className="wish-bar-book"
            aria-haspopup="dialog"
            aria-label={`Xem sổ lưu bút, ${wishes.length} lời chúc${unread ? `, ${unread} tin mới` : ''}`}
            onClick={() => openPanel(false)}
          >
            <i className="fa-regular fa-comment-dots" aria-hidden="true" />
            <span className="wish-bar-count">{wishes.length >= 100 ? '99+' : wishes.length}</span>
            {unread > 0 && <span className="wish-unread">{unread > 9 ? '9+' : unread}</span>}
          </button>
        </div>
      )}

      {open && (
        <div className="wish-backdrop" onClick={(e) => e.target === e.currentTarget && close()}>
          <div
            ref={panelRef}
            className="wish-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="wish-title"
            tabIndex={-1}
            onKeyDown={onPanelKey}
          >
            <header className="wish-head">
              <h2 id="wish-title">Lưu bút</h2>
              <button type="button" className="wish-close" aria-label="Đóng lưu bút" onClick={close}>
                <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
                  <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="1.4" fill="none" />
                </svg>
              </button>
            </header>

            <div
              ref={listRef}
              className="wish-list"
              role="log"
              aria-label="Những lời đã viết"
              tabIndex={0}
              onScroll={(e) => {
                const el = e.currentTarget;
                nearBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
              }}
            >
              {status === 'loading' && <p className="wish-state">Đang mở sổ…</p>}
              {status === 'error' && (
                <div className="wish-state">
                  <p>Chưa mở được sổ.</p>
                  <button type="button" className="wish-link" onClick={() => setAttempt((n) => n + 1)}>
                    Mở lại
                  </button>
                </div>
              )}
              {status === 'ready' && wishes.length === 0 && (
                <p className="wish-state">Trang đầu còn trống, mời bạn viết trước.</p>
              )}
              {wishes.map((w) => (
                <article key={w.id} className="wish-entry">
                  <p>{w.message}</p>
                  <footer>
                    <b>{w.name}</b>
                    <time dateTime={new Date(w.createdAt).toISOString()}>
                      {w.pending ? 'đang gửi' : timeAgo(w.createdAt)}
                    </time>
                  </footer>
                </article>
              ))}
            </div>

            <form className="wish-form" onSubmit={submit} noValidate>
              <label className="wish-write">
                <span>
                  Gửi {groomName} và {brideName},
                </span>
                <textarea
                  ref={messageRef}
                  value={message}
                  maxLength={MESSAGE_MAX}
                  rows={2}
                  enterKeyHint="send"
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => {
                    // isComposing: đang gõ dấu tiếng Việt thì Enter chỉ chốt chữ
                    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      submit();
                    }
                  }}
                />
              </label>
              <div className="wish-sign">
                <label>
                  <span>Ký tên</span>
                  <input
                    ref={nameRef}
                    value={name}
                    maxLength={NAME_MAX}
                    autoComplete="name"
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>
                <button type="submit" className="wish-send" disabled={sending} aria-busy={sending}>
                  {sending ? 'Đang gửi' : 'Gửi'}
                </button>
              </div>
              <div className="wish-foot">
                <p className={notice?.error ? 'is-error' : ''} role={notice?.error ? 'alert' : 'status'}>
                  {notice?.text ||
                    (message.length > MESSAGE_MAX - 30 ? `Còn viết được ${MESSAGE_MAX - message.length} chữ cái` : '')}
                </p>
                <button type="button" className="wish-link" onClick={toggleTicker}>
                  {showTicker ? 'Ẩn lời chúc ngoài thiệp' : 'Hiện lời chúc ngoài thiệp'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
