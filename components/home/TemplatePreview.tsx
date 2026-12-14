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
  const first = useRef(true);
  const ready = useRef(false);
  ready.current = status === 'ready';
  const leaving = useRef(false);
  const music = useOpenMusic();
  const [copied, setCopied] = useState('');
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
      `Xem mẫu: ${SITE_URL}/?mau=${encodeURIComponent(template.id)}`,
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
      className={s.preview}
      aria-labelledby="try-it"
      onCancel={(e) => {
        e.preventDefault();
        leave();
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
            href={`/tao-thiep?${new URLSearchParams({ mau: templateIdOf(template.id), tone: toneOf(template.id, tone), groom: groom.trim(), bride: bride.trim(), date })}`}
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
              href={`/admin?${new URLSearchParams({ tao: '1', theme: templateIdOf(template.id), groom: groom.trim(), bride: bride.trim(), date })}`}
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
          {html && (
            <iframe
              title={`Thiệp ${template.name} xem thử`}
              srcDoc={html}
              allow="autoplay"
              onLoad={() => setStatus('ready')}
              style={{ width: FRAME_W, height: box.h / scale, transform: `scale(${scale})` }}
            />
          )}
          {html && status === 'ready' && box.h > 0 && (
            <LiveWishDemo html={html} scale={scale} width={FRAME_W} height={box.h / scale} />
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
        <button type="button" className={s.round} onClick={() => go(1)} aria-label="Mẫu sau">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </button>
      </div>
      </div>
    </dialog>
  );
}
