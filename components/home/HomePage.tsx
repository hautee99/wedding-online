'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { reducedMotion } from './motion';
import { ContactLinks, hasContact } from '@/components/ContactLinks';
import { FEATURED, HOME_TEMPLATES, type HomeTemplate } from '@/lib/homeTemplates';
import { useAuth } from '@/context/AuthContext';
import TemplatePreview from './TemplatePreview';
import FeaturedArc, { type Featured } from './FeaturedArc';
import InsideScroll from './InsideScroll';
import Traveller from './Traveller';
import HomeNav from './HomeNav';
import ZaloFloat from './ZaloFloat';
import s from './home.module.css';

export default function HomePage() {
  const { user } = useAuth();
  const admin = !!user?.isAdmin;
  const [kind, setKind] = useState('Tất cả');
  const [open, setOpen] = useState<HomeTemplate | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const kinds = ['Tất cả', ...new Set(HOME_TEMPLATES.map((t) => t.kind))];
  const single = HOME_TEMPLATES.length === 1 ? HOME_TEMPLATES[0] : null;
  const shown = HOME_TEMPLATES.filter((t) => kind === 'Tất cả' || t.kind === kind);
  const featured = useMemo<Featured[]>(
    () => FEATURED.flatMap((f) => {
      const t = HOME_TEMPLATES.find((x) => x.id === f.id);
      return t ? [{ t, color: f.color, img: f.img || t.cover, named: `/home/moi-${f.id}.jpg`, steps: f.steps, qr: !!f.qr }] : [];
    }),
    [],
  );
  const [pick, setPick] = useState(0);
  /** Tiến độ thiệp bay từ vòng cung xuống điện thoại: 0 ở vòng cung, 1 đã nằm trong điện thoại, -1 khi tắt hiệu ứng. */
  const travel = useRef({ p: 0 });
  const pickedId = featured[pick]?.t.id;
  // Mẫu đang xem ở vòng cung đứng đầu danh sách, để tấm thiệp từ điện thoại đáp xuống ngay ô đầu tiên
  const listed = kind === 'Tất cả' && pickedId
    ? [...shown.filter((t) => t.id === pickedId), ...shown.filter((t) => t.id !== pickedId)]
    : shown;

  useEffect(() => {
    if (!open) opener.current?.focus({ preventScroll: true });
  }, [open]);

  // Link /?template=<mẫu> (gửi kèm tin nhắn chọn mẫu qua Zalo) mở thẳng khung xem thử mẫu đó; ?mau= là tên cũ
  useEffect(() => {
    const id = (() => { const q = new URLSearchParams(window.location.search); return q.get('template') ?? q.get('mau'); })();
    const t = id && HOME_TEMPLATES.find((x) => x.id === id);
    if (t) setOpen(t);
  }, []);

  /** Lưới mẫu: thẻ bay vào khi cuộn tới, các thẻ cùng đợt hiện lần lượt cách nhau 80ms. */
  const wall = useRef<HTMLDivElement>(null);
  const listKey = listed.map((t) => t.id).join(',');
  useEffect(() => {
    const box = wall.current;
    if (!box || reducedMotion() || !('IntersectionObserver' in window)) return;
    box.dataset.reveal = '1';
    const io = new IntersectionObserver(
      (entries) => {
        let n = 0;
        entries
          .filter((e) => e.isIntersecting)
          // Xếp theo hàng rồi theo cột; làm tròn vì thẻ đang xoay nhẹ nên mép trên lệch vài px
          .sort((a, b) => Math.round(a.boundingClientRect.top / 60) - Math.round(b.boundingClientRect.top / 60) || a.boundingClientRect.left - b.boundingClientRect.left)
          .forEach((e) => {
            const el = e.target as HTMLElement;
            el.style.transitionDelay = `${Math.min(n++, 6) * 80}ms`;
            el.dataset.in = '1';
            io.unobserve(el);
          });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    box.querySelectorAll<HTMLElement>('[data-item]:not([data-in])').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [listKey]);

  /** Đổi loại thiệp: thẻ còn lại trượt về chỗ mới, thẻ bị lọc thu nhỏ mờ đi, thẻ mới phóng lên. */
  const pickKind = (k: string) => {
    const box = wall.current;
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
    if (k === kind || !box || !doc.startViewTransition || reducedMotion()) return setKind(k);
    // Chỉ đặt tên chuyển cảnh cho thẻ đang nằm trong màn hình để trình duyệt không phải chụp cả 64 thẻ
    const near = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return r.bottom > -200 && r.top < window.innerHeight + 200;
    };
    const named: HTMLElement[] = [];
    const tag = () =>
      box.querySelectorAll<HTMLElement>('[data-item]').forEach((el) => {
        if (!near(el)) return;
        el.style.viewTransitionName = `tpl-${el.dataset.item}`;
        named.push(el);
      });
    tag();
    const vt = doc.startViewTransition(() => {
      flushSync(() => setKind(k));
      // Thẻ mới vào hiện ngay, để phần chuyển cảnh lo việc xuất hiện
      box.querySelectorAll<HTMLElement>('[data-item]:not([data-in])').forEach((el) => {
        el.style.transition = 'none';
        el.dataset.in = '1';
      });
      tag();
    });
    vt.finished.finally(() =>
      named.forEach((el) => {
        el.style.viewTransitionName = '';
        el.style.transition = '';
      }),
    );
  };

  const view = (t: HomeTemplate) => (e: React.MouseEvent<HTMLElement>) => {
    opener.current = e.currentTarget;
    setOpen(t);
  };
  const viewFrom = useCallback((t: HomeTemplate, from: HTMLElement) => {
    opener.current = from;
    setOpen(t);
  }, []);

  /** Thẻ mẫu nghiêng nhẹ theo con trỏ chuột (không áp dụng cho cảm ứng). */
  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || reducedMotion()) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    const st = e.currentTarget.style;
    st.setProperty('--tx', `${-y * 10}deg`);
    st.setProperty('--ty', `${x * 10}deg`);
    // Vệt sáng chạy theo con trỏ, bóng đổ lệch ngược phía ánh sáng
    st.setProperty('--mx', `${(x + 0.5) * 100}%`);
    st.setProperty('--my', `${(y + 0.5) * 100}%`);
    st.setProperty('--sx', `${-x * 18}px`);
    st.setProperty('--sy', `${-y * 10}px`);
  };
  const untilt = (e: React.PointerEvent<HTMLElement>) => {
    ['--tx', '--ty', '--mx', '--my', '--sx', '--sy'].forEach((v) => e.currentTarget.style.removeProperty(v));
  };

  return (
    <div className={s.page}>
      <a className={s.skip} href="#templates">Tới mẫu thiệp</a>
      <HomeNav admin={admin} />

      <main>
        {featured.length > 1 && <FeaturedArc items={featured} onPick={setPick} onView={viewFrom} travel={travel} />}
        {featured[pick] && <InsideScroll f={featured[pick]} />}
        {featured[pick] && <Traveller f={featured[pick]} travel={travel} />}

        <section id="templates" className={s.show} aria-labelledby="templates-title">
          <div className={s.lead}>
            <div>
              <h2 id="templates-title">Tất cả {HOME_TEMPLATES.length} mẫu thiệp</h2>
              <p className={s.sub}>Bấm vào mẫu để xem thử với tên hai bạn.</p>
            </div>
            {single ? (
              <div className={s.leadSide}>
                <p><strong>{single.name}.</strong> {single.note}</p>
                <button type="button" className={s.dark} onClick={view(single)}>Xem thử với tên bạn</button>
              </div>
            ) : (
              <div className={s.kinds} role="group" aria-label="Lọc mẫu thiệp">
                {kinds.map((k) => (
                  <button key={k} type="button" aria-pressed={k === kind} onClick={() => pickKind(k)}>{k}</button>
                ))}
              </div>
            )}
          </div>

          {single ? (
            <div className={s.wall}>
              {[{ src: single.cover, alt: `Bìa thiệp ${single.name}` }, ...single.pages].map((p, i) => (
                <button key={p.src} type="button" className={s.shot} onClick={view(single)} aria-label={`Xem thử ${single.name}: ${p.alt}`}>
                  <img src={p.src} alt={p.alt} width={750} height={1624} fetchPriority={i === 0 ? 'high' : undefined} />
                </button>
              ))}
            </div>
          ) : (
            <div ref={wall} className={`${s.wall} ${s.stacks}`}>
              {listed.map((t, i) => (
                <div key={t.id} className={s.item} data-item={t.id}>
                  <button type="button" className={s.stack} onClick={view(t)} onPointerMove={tilt} onPointerLeave={untilt} aria-label={`Xem thử ${t.name}`}>
                    {t.pages.slice(0, 2).map((p, j) => (
                      <img key={p.src} className={s.under} data-j={j} src={p.src} alt={p.alt} width={750} height={1624} loading="lazy" />
                    ))}
                    <span className={s.gloss} aria-hidden="true" />
                    <img className={s.top} data-cover-of={t.id} src={t.cover} alt={`Mẫu thiệp cưới online ${t.name}, phong cách ${t.kind.toLowerCase()}`} width={750} height={1624} loading={i < 3 ? 'eager' : 'lazy'} />
                  </button>
                  <p className={s.meta}>
                    <span className={s.name}><b>{t.name}</b><span>{t.kind}</span></span>
                    <button type="button" className={s.text} onClick={view(t)} aria-label={`Xem thử ${t.name}`}>Xem thử</button>
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section id="how-it-works" className={`${s.how} ${s.block} ${s.steps}`} aria-labelledby="how-it-works-title">
          <div className={s.stepsHead}>
            <h2 id="how-it-works-title">Hướng dẫn</h2>
            <p>Bốn bước, mọi việc trao đổi qua Zalo. Hai bạn chỉ cần gửi thông tin, phần còn lại để chúng tôi lo.</p>
          </div>
          <ol>
            <li>
              <span className={s.num} aria-hidden="true">01</span><b>Chọn mẫu</b><span>Xem thử với tên hai bạn ngay trên trang này.</span>
              <a className={s.quote} href="/create">Xem báo giá</a>
            </li>
            <li><span className={s.num} aria-hidden="true">02</span><b>Gửi thông tin qua Zalo</b><span>Tên mẫu, ảnh cưới, giờ lễ, địa chỉ, tài khoản mừng cưới.</span></li>
            <li><span className={s.num} aria-hidden="true">03</span><b>Xem bản nháp</b><span>Chúng tôi làm thiệp và gửi link để hai bạn xem. Cần sửa gì cứ nhắn, sửa đến khi ưng.</span></li>
            <li><span className={s.num} aria-hidden="true">04</span><b>Nhận link cho từng khách</b><span>Gửi danh sách khách mời, chúng tôi gửi lại mỗi người một link có tên riêng.</span></li>
          </ol>
        </section>

        <section id="prepare" className={`${s.how} ${s.block}`} aria-labelledby="prepare-title">
          <div className={s.stepsHead}>
            <h2 id="prepare-title">Cần chuẩn bị gì</h2>
            <p>Gom sẵn những thứ dưới đây, gửi một lần qua Zalo là chúng tôi bắt tay làm thiệp.</p>
          </div>
          <ul className={`${s.check} ${s.cols}`}>
            <li>Tên đầy đủ hai bạn và tên bố mẹ hai bên</li>
            <li>Ngày giờ lễ, tên và địa chỉ nơi tổ chức</li>
            <li>5 đến 20 ảnh cưới. Gửi dạng file để ảnh không bị mờ</li>
            <li>Số tài khoản mừng cưới, nếu muốn có mã QR</li>
            <li>Danh sách tên khách mời, gửi sau cũng được</li>
          </ul>
        </section>

        <section id="contact" className={`${s.how} ${s.block}`} aria-labelledby="contact-title">
          <div className={s.stepsHead}>
            <h2 id="contact-title">Tư vấn và thiết kế<br />thiệp cưới riêng</h2>
            <p>Ngoài các mẫu có sẵn, chúng tôi tư vấn và thiết kế thiệp cưới riêng cho cô dâu chú rể theo yêu cầu. Hai bạn kể về tiệc cưới, chúng tôi gợi ý kiểu thiệp hợp nhất rồi vẽ một mẫu chỉ dành cho hai bạn.</p>
          </div>
          <div className={s.contact}>
            <ul className={`${s.check} ${s.cols}`}>
              <li>Tư vấn qua Zalo: chọn phong cách, màu sắc, bố cục hợp với tiệc cưới</li>
              <li>Màu sắc và hoa trang trí theo tông tiệc, thiệp giấy hoặc trang phục cưới</li>
              <li>Chữ lồng tên hai bạn, lời mời và câu chuyện tình yêu riêng</li>
              <li>Hiệu ứng mở thiệp và bố cục trang theo ý muốn</li>
              <li>Sửa từ một mẫu có sẵn, hoặc làm mới từ đầu. Sửa đến khi ưng</li>
            </ul>
            {hasContact && <div className={s.acts}><ContactLinks primary={s.dark} secondary={s.text} /></div>}
          </div>
        </section>

        <section id="faq" className={s.how} aria-labelledby="faq-title">
          <h2 id="faq-title">Hỏi đáp</h2>
          <div className={s.faq}>
            <details>
              <summary>Có thiết kế thiệp riêng theo yêu cầu không?</summary>
              <p>Có. Nhắn Zalo kể ý tưởng, ảnh tiệc hoặc mẫu bạn thích, chúng tôi tư vấn và vẽ một mẫu riêng cho hai bạn, xem bản nháp và sửa đến khi ưng.</p>
            </details>
            <details>
              <summary>Gửi thiệp cho khách rồi còn sửa được không?</summary>
              <p>Được. Đổi giờ, đổi ảnh hay sửa chữ, khách mở lại link cũ là thấy bản mới, không cần gửi lại.</p>
            </details>
            <details>
              <summary>Khách có phải cài ứng dụng hay đăng nhập không?</summary>
              <p>Không. Khách bấm link trong Zalo hay Messenger là thiệp mở ngay trên điện thoại.</p>
            </details>
            <details>
              <summary>Làm sao biết ai sẽ đến dự?</summary>
              <p>Khách xác nhận ngay trên thiệp. Chúng tôi gửi lại hai bạn danh sách ai đi, ai không, đi mấy người.</p>
            </details>
            <details>
              <summary>Thêm khách sau có được không?</summary>
              <p>Được. Nhắn thêm tên, chúng tôi gửi link mới cho từng người.</p>
            </details>
          </div>
        </section>
      </main>

      <footer className={s.foot}>
        <div className={s.footBrand}>
          <img src="/logo.svg" alt="" width={32} height={32} />
          <span>
            <b>Foreverlove</b>
            Thiệp cưới online · © {new Date().getFullYear()}
          </span>
        </div>
        <p className={s.made}>Made by <b>Xuân Hậu</b></p>
      </footer>

      <ZaloFloat />
      {open && <TemplatePreview template={open} list={shown.some((x) => x.id === open.id) ? shown : HOME_TEMPLATES} onPick={setOpen} onClose={() => setOpen(null)} />}
    </div>
  );
}
