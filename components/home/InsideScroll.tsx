'use client';

import { useEffect, useRef, useState } from 'react';
import type { Featured } from './FeaturedArc';
import { clamp, reducedMotion } from './motion';
import s from './home.module.css';

/** Màu dải trên cùng của ảnh, dùng tô vùng thanh trạng thái để màn hình liền mạch như trình duyệt thật. */
function topColor(img: HTMLImageElement) {
  try {
    const c = document.createElement('canvas');
    c.width = c.height = 1;
    const x = c.getContext('2d');
    if (!x) return '';
    x.drawImage(img, 0, 0, img.naturalWidth, Math.max(1, img.naturalHeight * 0.015), 0, 0, 1, 1);
    const [r, g, b] = x.getImageData(0, 0, 1, 1).data;
    return `rgb(${r} ${g} ${b})`;
  } catch {
    return '';
  }
}

const ICONS = [
  // Người nhận
  <svg key="0" viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.6" /><path d="M4.5 20c.8-3.9 3.9-6 7.5-6s6.7 2.1 7.5 6" /></svg>,
  // Ảnh
  <svg key="1" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="14" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5" /></svg>,
  // Địa điểm
  <svg key="2" viewBox="0 0 24 24"><path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></svg>,
  // Xác nhận
  <svg key="3" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" /><path d="m8.2 12.2 2.6 2.6 5-5.2" /></svg>,
  // Lời chúc live
  <svg key="4" viewBox="0 0 24 24"><path d="M20 11.5a7.5 7.5 0 0 1-11 6.6L4.5 19.5l1.4-4A7.5 7.5 0 1 1 20 11.5z" /><path d="M12 14.2s-2.8-1.7-2.8-3.5a1.5 1.5 0 0 1 2.8-.8 1.5 1.5 0 0 1 2.8.8c0 1.8-2.8 3.5-2.8 3.5z" /></svg>,
];

/** Lời chúc ví dụ chạy trên màn hình điện thoại ở bước "Lời chúc hiện live". */
const LIVE = [
  ['Lan Anh', 'Chúc hai bạn trăm năm hạnh phúc 💕'],
  ['Đức Huy', 'Mừng cưới! Hôm đó nhất định có mặt 🎉'],
  ['Cô Hạnh', 'Chúc các con bách niên giai lão'],
  ['Hội bạn cấp 3', 'Cuối cùng cũng chịu cưới rồi 🥂'],
];

/** Phần cuộn dành cho 5 bước; phần còn lại của đoạn ghim là "cơn mưa hoa": thiệp xoay chậm, cánh hoa toả ra. */
export const STEP_END = 0.72;

type Step = { title: string; cap: string; img: string; live?: boolean };

/** Phần "Khách mở thiệp sẽ thấy": điện thoại đứng yên giữa màn hình, mỗi đoạn cuộn lật sang một màn hình mới. */
export default function InsideScroll({ f }: { f: Featured }) {
  // Các màn hình đều chụp từ chính mẫu đang chọn ở vòng thiệp phía trên
  const steps: Step[] = [
    { title: 'Tên riêng\ntừng khách', cap: 'Mỗi khách một link. Mở ra là thấy lời mời ghi đúng tên mình.', img: f.named },
    { title: 'Ảnh cưới\ncủa hai bạn', cap: 'Ảnh cưới của hai bạn nằm ngay trong thiệp, chạm vào là xem lớn.', img: f.steps[0] },
    { title: 'Giờ lễ và\nđường đi', cap: 'Lịch trong ngày, địa chỉ, bấm một cái là mở bản đồ.', img: f.steps[1] },
    f.qr
      ? { title: 'Mừng cưới\nqua mã QR', cap: 'Khách ở xa quét mã là gửi được quà mừng, không cần hỏi số tài khoản.', img: f.steps[2] }
      : { title: 'Khách báo\nđi hay không', cap: 'Khách xác nhận ngay trên thiệp, hai bạn biết trước ai sẽ đến.', img: f.steps[2] },
    // Dùng lại ảnh cưới làm nền, lời chúc chạy đè lên như livestream (#live chỉ để khoá ảnh khác bước 2)
    { title: 'Lời chúc\nhiện live', cap: 'Lời chúc của khách chạy ngay trên thiệp như livestream, ai mở thiệp cũng thấy, có cả nút bắn tim.', img: `${f.steps[0]}#live`, live: true },
  ];
  const n = steps.length;
  const sec = useRef<HTMLElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const finger = useRef<HTMLSpanElement>(null);
  const [step, setStep] = useState(0);
  const [shown, setShown] = useState(0);
  const [tops, setTops] = useState<Record<string, string>>({});
  const top = tops[steps[shown].img];
  // Chữ thanh trạng thái trắng khi đầu ảnh tối, giống iPhone thật
  const rgb = top?.match(/\d+/g)?.map(Number);
  const dark = !!rgb && 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2] < 140;

  // Ảnh đã tải xong trước khi React gắn onLoad thì lấy màu ngay
  useEffect(() => {
    screen.current?.querySelectorAll<HTMLImageElement>('img[data-k]').forEach((img) => {
      if (!img.complete || !img.naturalWidth) return;
      const c = topColor(img);
      const src = img.getAttribute('src') || '';
      if (c) setTops((t) => (t[src] ? t : { ...t, [src]: c }));
    });
  }, [f.named, f.steps]);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const el = sec.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height - window.innerHeight) / STEP_END);
      setStep(Math.min(n - 1, Math.floor(p * n)));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => {
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
      cancelAnimationFrame(raf);
    };
  }, [n]);

  // Đổi màn hình như ngón tay vuốt: màn cũ trôi đi, màn mới trôi vào, có chấm chạm của ngón tay
  useEffect(() => {
    if (step === shown) return;
    const scr = screen.current;
    const imgs = scr?.querySelectorAll<HTMLImageElement>('img[data-k]');
    const from = imgs?.[shown];
    const to = imgs?.[step];
    if (!scr || !from || !to || reducedMotion() || !to.animate) return setShown(step);
    const dir = step > shown ? 1 : -1;
    const opt = { duration: 620, easing: 'cubic-bezier(.22,.8,.24,1)', fill: 'forwards' as const };
    to.style.visibility = 'visible';
    const anims = [
      from.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-100 * dir}%)` }], opt),
      to.animate([{ transform: `translateY(${100 * dir}%)` }, { transform: 'translateY(0)' }], opt),
    ];
    const fy = (v: number) => `translate(-50%, ${v * dir}cqh)`;
    const fg = finger.current?.animate(
      [
        { opacity: 0, transform: `${fy(18)} scale(.7)` },
        { opacity: 0.9, transform: `${fy(18)} scale(1)`, offset: 0.12 },
        { opacity: 0.9, transform: `${fy(-22)} scale(1)`, offset: 0.62 },
        { opacity: 0, transform: `${fy(-26)} scale(.85)` },
      ],
      { duration: 760, easing: 'cubic-bezier(.3,.6,.3,1)' },
    );
    let done = false;
    anims[1].onfinish = () => {
      done = true;
      setShown(step);
      requestAnimationFrame(() => {
        anims.forEach((a) => a.cancel());
        to.style.visibility = '';
      });
    };
    return () => {
      if (done) return;
      anims.forEach((a) => a.cancel());
      fg?.cancel();
      to.style.visibility = '';
    };
  }, [step, shown]);

  const goStep = (i: number) => {
    const el = sec.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + span * STEP_END * ((i + 0.5) / n), behavior: reducedMotion() ? 'auto' : 'smooth' });
  };

  const cur = steps[step];
  return (
    <section id="ben-trong" ref={sec} className={s.scrolly} style={{ '--flav': f.color } as React.CSSProperties} aria-labelledby="ben-trong-tieu-de">
      <div className={s.pin}>
        {/* Nền cơn mưa hoa: tối dần, quầng sáng màu mẫu và tia sáng xoay chậm sau tấm thiệp */}
        <div className={s.inStorm} aria-hidden="true">
          <span className={s.stormRays} />
          <span className={s.stormGlow} />
        </div>
        <div className={s.inHead}>
          <h2 id="ben-trong-tieu-de" className={s.eyebrow}>Khách mở thiệp sẽ thấy</h2>
          <p key={`t${step}`} className={`${s.inTitle} ${s.rise}`} aria-hidden="true">{cur.title}</p>
        </div>

        <div className={s.inStage} aria-hidden="true">
          <span key={`n${step}`} className={`${s.inNum} ${s.rise}`}>0{step + 1}</span>
          <div className={s.inPhone} data-phone>
            <span className={`${s.side} ${s.sAction}`} />
            <span className={`${s.side} ${s.sVolUp}`} />
            <span className={`${s.side} ${s.sVolDown}`} />
            <span className={`${s.side} ${s.sPower}`} />
            <span className={`${s.side} ${s.sCam}`} />
            <div className={s.bezel}>
              <div ref={screen} className={`${s.inScreen} ${dark ? s.onDark : ''}`} style={{ background: top }} data-screen>
                {steps.map((x, i) => (
                  <img
                    key={x.img}
                    data-k={i}
                    src={x.img}
                    alt=""
                    width={750}
                    height={1624}
                    loading="lazy"
                    className={i === shown ? s.on : undefined}
                    onLoad={(e) => {
                      const c = topColor(e.currentTarget);
                      if (c) setTops((t) => ({ ...t, [x.img]: c }));
                    }}
                  />
                ))}
                {steps[shown].live && (
                  <div className={s.inLive}>
                    <div className={s.inLiveList}>
                      {LIVE.map(([who, msg], i) => (
                        <p key={who} style={{ '--i': i } as React.CSSProperties}><b>{who}</b>: {msg}</p>
                      ))}
                    </div>
                    <div className={s.inLiveHearts}>{[0, 1, 2, 3, 4].map((i) => <span key={i} style={{ '--i': i } as React.CSSProperties}>♥</span>)}</div>
                    <div className={s.inLiveBar}><span>Gửi lời chúc…</span><b>♥ Bắn tim</b></div>
                  </div>
                )}
                <div className={s.status}>
                  <span>9:41</span>
                  <svg viewBox="0 0 64 14"><rect x="0" y="9" width="3.4" height="4" rx="1" /><rect x="5" y="6.5" width="3.4" height="6.5" rx="1" /><rect x="10" y="4" width="3.4" height="9" rx="1" /><rect x="15" y="1.5" width="3.4" height="11.5" rx="1" /><path d="M31 4.2a9.6 9.6 0 0 1 6.6 2.6l1.3-1.4A11.6 11.6 0 0 0 31 2.2a11.6 11.6 0 0 0-7.9 3.2l1.3 1.4A9.6 9.6 0 0 1 31 4.2zm0 3.6a5.8 5.8 0 0 1 4 1.6l1.3-1.4A7.8 7.8 0 0 0 31 5.8a7.8 7.8 0 0 0-5.3 2.2L27 9.4a5.8 5.8 0 0 1 4-1.6zm0 3.4a2.2 2.2 0 0 1 1.5.6L31 13.4l-1.5-1.6a2.2 2.2 0 0 1 1.5-.6z" /><rect x="43.5" y="2" width="17" height="10" rx="3" fill="none" stroke="currentColor" strokeOpacity=".45" /><rect x="45.2" y="3.7" width="13.6" height="6.6" rx="1.6" /><path d="M62 5.6v3a1.6 1.6 0 0 0 0-3z" opacity=".45" /></svg>
                </div>
                <span className={s.island} />
                <span className={s.homeBar} />
                <span ref={finger} className={s.finger} />
              </div>
            </div>
          </div>
          <p className={s.inFrom}>Mẫu {f.t.name}</p>
        </div>

        <div className={s.inSide}>
          <div className={s.inIcons} role="group" aria-label="Các bước">
            {steps.map((x, i) => (
              <button key={i} type="button" aria-label={`Bước ${i + 1}: ${x.title.replace('\n', ' ')}`} aria-current={i === step ? 'step' : undefined} onClick={() => goStep(i)}>
                {ICONS[i]}
              </button>
            ))}
          </div>
          <p key={`c${step}`} className={`${s.inCap} ${s.rise}`} aria-hidden="true">{cur.cap}</p>
        </div>

        <ol className={s.srOnly}>
          {steps.map((x, i) => (
            <li key={i}>{x.title.replace('\n', ' ')}: {x.cap}</li>
          ))}
        </ol>
      </div>
    </section>
  );
}
