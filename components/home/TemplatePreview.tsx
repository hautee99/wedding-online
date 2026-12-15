'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { zaloHref } from '@/components/ContactLinks';
import { SITE_URL } from '@/lib/site';
import type { HomeTemplate } from '@/lib/homeTemplates';
import { useAuth } from '@/context/AuthContext';
import { TEMPLATE_TONES, templateIdOf, toneOf } from '@/lib/templates/ids';
import { fetchPreviewHtml } from '@/lib/renderClient';
import LiveWishDemo from './LiveWishDemo';
import { useOpenMusic } from '@/components/useOpenMusic';
import { reducedMotion } from './motion';
import s from './home.module.css';

const KEY = 'home_preview';
const FRAME_W = 375;

/** Icon cử chỉ từ Material Symbols Rounded (Apache-2.0): touch_app (chạm) và swipe_up (vuốt lên). */
const HAND_TAP = 'M445-80q-29 0-56-12t-45-35L143-383q-7-9-7-20t8-19l4-4q14-15 34.5-18.5T221-438l99 53v-365q0-12.75 8.68-21.38 8.67-8.62 21.5-8.62 12.82 0 21.32 8.62 8.5 8.63 8.5 21.38v415q0 17-14.5 25.5t-29.5.5l-100-53 156 198q10 12 23.76 18 13.76 6 29.24 6h205q38 0 64-26t26-64v-170q0-25.5-17.25-42.75T680-460H490q-12.75 0-21.37-8.68-8.63-8.67-8.63-21.5 0-12.82 8.63-21.32 8.62-8.5 21.37-8.5h190q50 0 85 35t35 85v170q0 63-43.5 106.5T650-80H445Zm43-250Zm-16.7-320q-13.3 0-21.8-8.63-8.5-8.62-8.5-21.37 0-1.5 4-15 7-12 11-26t4-29.48Q460-796 427.88-828q-32.12-32-78-32T272-827.92q-32 32.09-32 77.92 0 15 4 29t11 26q2 3 3 6.5t1 8.5q0 12.75-8.58 21.37-8.58 8.63-21.84 8.63-8.58 0-15.58-4t-11.17-11.84Q191-685 185.5-706.25q-5.5-21.25-5.5-44.2 0-70.55 49.5-120.05T350-920q71 0 120.5 49.5T520-750.31q0 22.99-5.7 44.28-5.71 21.29-16.3 40.03-4 8-11.04 12-7.05 4-15.66 4Z';
const HAND_SWIPE = 'M190-839q-8 32-14 65t-6 67q0 63 18.5 123T242-472q5 8 5.5 16.5T241-440q-6 6-15 4.5t-14-9.5q-40-58-61-124.5T130-707q0-32 4-64t12-64l-60 59q-6 6-14 6t-14-6q-6-6-6-14t6-14l91-91q9-9 21-9t21 9l91 91q6 6 6 14t-6 14q-6 6-14 6t-14-6l-64-63Zm456 713q-20 8-42 7t-42-11L318-243q-10-5-14.5-14.5T302-278v-2q5-19 19-31t34-14l99-8-117-320q-5-12 .5-22.5T355-691q12-5 23 .5t16 17.5l131 357q5 14-3 26.5T499-275l-89 8 178 83q9 4 19 4t19-3l159-58q39-14 56.5-51.5T845-369l-62-169q-5-12 .5-23t17.5-16q12-5 23 .5t16 17.5l61 169q23 63-4.5 122.5T806-185l-160 59ZM545.5-602.5Q556-597 561-585l48 132q5 11-.5 22T591-415q-11 5-22-1t-16-17l-48-132q-5-12 .5-22.5T523-603q12-5 22.5.5Zm132-6Q688-603 693-591l35 94q5 12-1 23t-18 16q-12 4-22.5-1T671-476l-34-94q-5-12 .5-23t17.5-16q12-5 22.5.5ZM677-344Z';
/** Đường bay của ảnh bìa: lấy đà rồi đáp thật êm, kiểu camera lướt của các trang sản phẩm 3D. */
const FLY_EASE = 'cubic-bezier(.6,0,.2,1)';

/** Ảnh bìa của thẻ mẫu trong danh sách, nếu đang có trên trang. */
const cardOf = (id: string) => document.querySelector<HTMLImageElement>(`img[data-cover-of="${CSS.escape(id)}"]`);

/** Ảnh bìa bay giữa hai khung (thẻ mẫu ↔ màn hình điện thoại), nằm trong dialog để ở trên cùng. */
function flyer(host: HTMLElement, src: string, r: DOMRect, radius: string) {
  const el = document.createElement('img');
  el.src = src;
  el.alt = '';
  el.className = s.pvFly;
  Object.assign(el.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, borderRadius: radius });
  host.appendChild(el);
  return el;
}
const rect = (r: DOMRect) => ({ left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });

/** Xem thử một mẫu trong khung điện thoại; list và onPick cho phép lướt sang mẫu khác mà không phải đóng. */
export default function TemplatePreview({ template, list, onPick, onClose }: {
  template: HomeTemplate;
  list: HomeTemplate[];
  onPick(t: HomeTemplate): void;
  onClose(): void;
}) {
  const { user } = useAuth();
  const dialog = useRef<HTMLDialogElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const [groom, setGroom] = useState('Minh');
  const [bride, setBride] = useState('An');
  const [date, setDate] = useState('2027-02-14');
  const [html, setHtml] = useState('');
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  /** Tông màu đang xem (id trong TEMPLATE_TONES); '' là tông mặc định của mẫu. */
  const [tone, setTone] = useState('');
  const [box, setBox] = useState({ w: 0, h: 0 });
  /** Phóng to: màn hình máy phủ kín màn hình điện thoại thật, như khách mở link. */
  const [full, setFull] = useState(false);
  const zoomBtn = useRef<HTMLButtonElement>(null);
  const unzoomBtn = useRef<HTMLButtonElement>(null);
  const zoom = (on: boolean) => {
    setFull(on);
    requestAnimationFrame(() => (on ? unzoomBtn : zoomBtn).current?.focus());
  };
  const first = useRef(true);
  const ready = useRef(false);
  ready.current = status === 'ready';
  const leaving = useRef(false);
  const music = useOpenMusic();
  const [copied, setCopied] = useState('');
  // Bàn tay gợi ý: trước khi mở thì "chạm", mở rồi thì "lướt lên", lướt rồi thì ẩn
  const [hint, setHint] = useState<'tap' | 'swipe' | null>('tap');
  const hintRef = useRef(hint);
  hintRef.current = hint;
  useEffect(() => {
    const opened = () => { if (hintRef.current === 'tap') setHint('swipe'); };
    window.addEventListener('wedding:opened', opened);
    return () => window.removeEventListener('wedding:opened', opened);
  }, []);
  /** Mỗi lần thiệp tải lại (đổi mẫu, đổi tên) thì gắn lại theo dõi chạm và cuộn bên trong máy. */
  const watchFrame = (frame: HTMLIFrameElement) => {
    setHint('tap');
    const doc = frame.contentDocument;
    if (!doc) return;
    // Mẫu không phát sự kiện mở thiệp: chạm xong một lúc thì chuyển sang gợi ý lướt
    doc.addEventListener('pointerdown', () => {
      if (hintRef.current === 'tap') setTimeout(() => { if (hintRef.current === 'tap') setHint('swipe'); }, 1200);
    }, { capture: true });
    const scrolled = () => { if (hintRef.current === 'swipe') setHint(null); };
    doc.addEventListener('scroll', scrolled, { capture: true, passive: true });
    doc.addEventListener('wheel', scrolled, { capture: true, passive: true });
    doc.addEventListener('touchmove', scrolled, { capture: true, passive: true });
  };
  useEffect(() => setCopied(''), [template.id]);

  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (typeof v.groom === 'string') setGroom(v.groom);
      if (typeof v.bride === 'string') setBride(v.bride);
      if (typeof v.date === 'string') setDate(v.date);
    } catch {
      /* chặn lưu trữ thì dùng tên mẫu */
    }
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = overflow;
    };
  }, []);

  // Mở: ảnh bìa trên thẻ mẫu bay ra thành màn hình điện thoại, khung máy và chữ lùi nhẹ về chỗ
  useLayoutEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const card = cardOf(template.id);
    const from = card?.getBoundingClientRect();
    const canFly = !!card && !!from && from.width > 0 && from.bottom > 0 && from.top < innerHeight && !reducedMotion() && !!d.animate;
    if (canFly) d.classList.add(s.flying, s.covered);
    d.showModal();
    if (!canFly || !card || !from || !screen.current) return;
    // Đo màn hình ở cỡ thật: lúc này khung máy đang ở khung hình đầu (phóng to) của hiệu ứng lùi ra
    const phone = screen.current.parentElement;
    if (phone) phone.style.animation = 'none';
    const to = screen.current.getBoundingClientRect();
    if (phone) phone.style.animation = '';
    const fly = flyer(d, template.cover, from, getComputedStyle(card).borderRadius);
    card.style.visibility = 'hidden';
    const radius = getComputedStyle(screen.current).borderRadius;
    const a = fly.animate(
      [{ ...rect(from), borderRadius: getComputedStyle(card).borderRadius, boxShadow: '0 12px 24px -16px rgb(42 36 32 / .4)' },
       { ...rect(to), borderRadius: radius, boxShadow: '0 40px 80px -20px rgb(40 20 40 / .45)' }],
      { duration: 760, easing: FLY_EASE, fill: 'forwards' },
    );
    let dead = false;
    a.finished.then(async () => {
      card.style.visibility = '';
      d.classList.remove(s.covered);
      // Đợi thiệp trong máy dựng xong rồi mới nhả ảnh bìa, khỏi thấy màn "Đang dựng thiệp"
      for (let t = 0; t < 15 && !ready.current && !dead; t++) await new Promise((r) => setTimeout(r, 100));
      fly.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'ease', fill: 'forwards' }).finished.then(() => fly.remove());
    }).catch(() => fly.remove());
    return () => {
      dead = true;
      a.cancel();
      fly.remove();
      d.classList.remove(s.flying, s.covered);
      card.style.visibility = '';
    };
    // Chỉ chạy lúc mở; đổi mẫu bằng mũi tên thì không bay lại
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Đóng: thiệp bay ngược về đúng thẻ mẫu trong danh sách (cả khi đã lướt sang mẫu khác). */
  const leave = () => {
    const d = dialog.current;
    if (!d || leaving.current) return;
    const card = cardOf(template.id);
    if (!card || !screen.current || reducedMotion() || !d.animate) return d.close();
    leaving.current = true;
    card.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior });
    const to = card.getBoundingClientRect();
    const from = screen.current.getBoundingClientRect();
    const fly = flyer(d, template.cover, from, getComputedStyle(screen.current).borderRadius);
    card.style.visibility = 'hidden';
    d.classList.add(s.leaving);
    fly.animate(
      [{ ...rect(from), borderRadius: getComputedStyle(screen.current).borderRadius }, { ...rect(to), borderRadius: getComputedStyle(card).borderRadius }],
      { duration: 640, easing: FLY_EASE, fill: 'forwards' },
    ).finished.finally(() => {
      card.style.visibility = '';
      d.close();
    });
  };

  // Dừng gõ một nhịp mới dựng lại thiệp
  useEffect(() => {
    let dead = false;
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      first.current = false;
      try {
        // Thiệp dựng trên máy chủ: trình duyệt không tải code mẫu, chỉ nhận HTML của thiệp đang xem
        const next = await fetchPreviewHtml({ groom, bride, date, template: template.id, tone }, ctrl.signal);
        if (!dead) {
          setStatus('loading');
          setHtml(next);
        }
      } catch {
        if (!dead) setStatus('error');
      }
      try {
        localStorage.setItem(KEY, JSON.stringify({ groom, bride, date }));
      } catch {
        /* không lưu được cũng không sao */
      }
    }, first.current ? 60 : 650);
    return () => {
      dead = true;
      ctrl.abort();
      clearTimeout(timer);
    };
  }, [groom, bride, date, tone, attempt, template.id]);

  useEffect(() => {
    const el = screen.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = !box.w ? 1 : box.w / FRAME_W;
  const admin = !!user?.isAdmin;
  const tones = TEMPLATE_TONES[templateIdOf(template.id)];
  const at = Math.max(0, list.findIndex((t) => t.id === template.id));
  const go = (d: number) => {
    if (list.length < 2) return;
    setStatus('loading');
    onPick(list[(at + d + list.length) % list.length]);
  };
  const goRef = useRef(go);
  goRef.current = go;

  // Phím mũi tên trái/phải để lướt mẫu, trừ khi đang gõ trong ô nhập
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, [role=radiogroup]')) return;
      if (e.key === 'ArrowRight') goRef.current(1);
      if (e.key === 'ArrowLeft') goRef.current(-1);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);


  /** Zalo không nhận tin nhắn soạn sẵn qua link: chép thông tin thiệp để khách dán vào khung chat. */
  async function copyChoice() {
    const day = date ? date.split('-').reverse().join('/') : 'chưa chọn';
    const text = [
      `Chào bạn, mình muốn làm thiệp cưới theo mẫu ${template.name} (${template.kind}, mẫu ${at + 1}/${list.length}).`,
      `Chú rể: ${groom.trim() || 'chưa điền'}. Cô dâu: ${bride.trim() || 'chưa điền'}.`,
      `Ngày cưới: ${day}.`,
      `Xem mẫu: ${SITE_URL}/?template=${encodeURIComponent(template.id)}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied('Đã chép thông tin thiệp. Trong Zalo, bạn dán vào khung chat rồi gửi nhé.');
    } catch {
      setCopied(`Bạn gửi giúp chúng tôi qua Zalo: mẫu ${template.name}, ${groom.trim()} & ${bride.trim()}, ngày ${day}.`);
    }
  }

  return (
    <dialog
      ref={dialog}
      className={`${s.preview}${full ? ` ${s.full}` : ''}`}
      aria-labelledby="try-it"
      onCancel={(e) => {
        e.preventDefault();
        if (full) zoom(false);
        else leave();
      }}
      onClose={onClose}
    >
      <button type="button" className={s.back} onClick={leave}>Đóng</button>
      {music.opened && (
        <button type="button" className={s.pvMusic} onClick={music.toggle} aria-pressed={music.playing} aria-label={music.playing ? 'Tắt nhạc nền' : 'Bật nhạc nền'}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l11-2v12" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="17.5" cy="16" r="2.5" />{!music.playing && <path d="M3 3l18 18" />}</svg>
          {music.playing ? 'Tắt nhạc' : 'Bật nhạc'}
        </button>
      )}

      {/* Nền mờ lấy từ bìa mẫu để màn xem thử mang màu của chính thiệp */}
      <div key={template.cover} className={s.pvBg} style={{ backgroundImage: `url(${template.cover})` }} aria-hidden="true" />

      <div className={s.form}>
        <p className={s.kicker}>{template.kind} · Mẫu {at + 1}/{list.length}</p>
        <h2 id="try-it">{template.name}</h2>
        <p className={s.lede}>{template.note}</p>
        <div className={s.fields}>
          <p className={s.fieldsHead}>Gõ tên hai bạn, thiệp đổi ngay</p>
          <label>Tên chú rể<input value={groom} maxLength={24} autoComplete="off" onChange={(e) => setGroom(e.target.value)} /></label>
          <label>Tên cô dâu<input value={bride} maxLength={24} autoComplete="off" onChange={(e) => setBride(e.target.value)} /></label>
          <label>Ngày cưới<input type="date" value={date} min="2020-01-01" max="2099-12-31" onChange={(e) => setDate(e.target.value)} /></label>
          {tones && (
            <div className={s.tones} role="radiogroup" aria-label="Màu thiệp">
              <p className={s.tonesHead}>Màu thiệp</p>
              {tones.map((t) => (
                <label key={t.id} className={s.tone}>
                  <input type="radio" name="pv-tone" value={t.id} checked={toneOf(template.id, tone) === t.id} onChange={() => setTone(t.id)} />
                  <span className={s.toneDot} style={{ background: `linear-gradient(135deg, ${t.swatch[0]} 50%, ${t.swatch[1]} 50%)` }} aria-hidden="true" />
                  {t.name}
                </label>
              ))}
            </div>
          )}
        </div>
        <div className={s.acts}>
          <Link
            href={`/create?${new URLSearchParams({ template: templateIdOf(template.id), tone: toneOf(template.id, tone), groom: groom.trim(), bride: bride.trim(), date })}`}
            className={s.quick}
          >
            Tạo thiệp nhanh
          </Link>
          {zaloHref && (
            <a href={zaloHref} target="_blank" rel="noreferrer" className={s.zaloPick} onClick={() => copyChoice()}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#0068ff" /><text x="12" y="14.6" textAnchor="middle" fontSize="7.6" fontWeight="700" fill="#fff" fontFamily="Arial, sans-serif">Zalo</text></svg>
              Tư vấn qua Zalo
            </a>
          )}
          {admin && (
            <Link
              href={`/admin?${new URLSearchParams({ create: '1', theme: templateIdOf(template.id), groom: groom.trim(), bride: bride.trim(), date })}`}
              className={s.text}
            >
              Tạo thiệp này
            </Link>
          )}
        </div>
        {copied && <p className={s.copied} role="status">{copied}</p>}
        {!admin && (
          <div className={s.contact}>
            <p>Ưng mẫu này? Bấm <b>Tạo thiệp nhanh</b> để gửi ảnh và thông tin, xem báo giá ngay. Hoặc nhắn qua Zalo để được tư vấn, hỗ trợ nhanh chóng.</p>
          </div>
        )}
        <p className={s.small}>Tên bạn gõ chỉ nằm trên máy này. Ảnh và địa điểm trong bản xem thử là ví dụ.</p>
      </div>

      <div className={s.stage}>
      <p className={s.pvCap}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5" /><path d="M10.5 18.5h3" /></svg>
        <span><b>Thiệp xem thử trên điện thoại</b> Đúng như khách mở link: bấm “Mở thiệp”, rồi cuộn trong máy để xem hết.</span>
      </p>
      <div className={s.phone}>
        <span className={s.pvIsland} aria-hidden="true" />
        <div ref={screen} className={s.screen} aria-busy={status === 'loading'}>
          {full && (
            <button ref={unzoomBtn} type="button" className={s.unzoom} onClick={() => zoom(false)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /></svg>
              Thu nhỏ
            </button>
          )}
          {html && (
            <iframe
              title={`Thiệp ${template.name} xem thử`}
              srcDoc={html}
              allow="autoplay"
              onLoad={(e) => { setStatus('ready'); watchFrame(e.currentTarget); }}
              style={{ width: FRAME_W, height: box.h / scale, transform: `scale(${scale})` }}
            />
          )}
          {html && status === 'ready' && box.h > 0 && (
            <LiveWishDemo html={html} scale={scale} width={FRAME_W} height={box.h / scale} />
          )}
          {status === 'ready' && hint && (
            <div className={s.hint} data-kind={hint} aria-hidden="true">
              <span className={s.hand}>
                {hint === 'tap' && <i className={s.ripple} />}
                {/* Icon Material Symbols (Apache-2.0): touch_app / swipe_up, kiểu Rounded */}
                <svg viewBox="0 -960 960 960"><path d={hint === 'tap' ? HAND_TAP : HAND_SWIPE} /></svg>
              </span>
              <span className={s.hintText}>{hint === 'tap' ? 'Chạm để mở thiệp' : 'Lướt lên để xem tiếp'}</span>
            </div>
          )}
          {status === 'loading' && <p className={s.wait}><span className={s.spin} aria-hidden="true" />Đang dựng thiệp</p>}
          {status === 'error' && (
            <p className={s.wait}>
              Chưa tải được thiệp.
              <button type="button" className={s.text} onClick={() => { setStatus('loading'); setAttempt((n) => n + 1); }}>Thử lại</button>
            </p>
          )}
        </div>
      </div>
      <div className={s.pvNav}>
        <button type="button" className={s.round} onClick={() => go(-1)} aria-label="Mẫu trước">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
        </button>
        <span>Xem mẫu khác</span>
        <button ref={zoomBtn} type="button" className={s.zoomBtn} onClick={() => zoom(true)} aria-label="Phóng to thiệp toàn màn hình">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
          Phóng to
        </button>
        <button type="button" className={s.round} onClick={() => go(1)} aria-label="Mẫu sau">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </button>
      </div>
      </div>
    </dialog>
  );
}
