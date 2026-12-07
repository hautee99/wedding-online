import type { WeddingConfig } from '../types';
import { buildView, coverGateHtml, calendarHtml, countdownHtml, documentHtml, giftsHtml, img, mapHtml, photoQueue, rsvpHtml, scheduleHtml } from './shared';

/**
 * Mẫu Bạc Hà (dựng lại theo bố cục "Mint Whisper Tiny" của ZenLove): nền xanh bạc hà nhạt, tên in hoa
 * Playfair Display có cành lá góc, ảnh cưới lớn, "Trân trọng kính mời" + tên khách viết tay, đoạn
 * chuyện tình, ảnh ghép xếp chéo có tim lắc lư, nơi tổ chức hai họ có "Chỉ đường", lịch trình,
 * "The Date" với tháng năm và ngày lớn. Playfair Display, Open Sans giữ đúng font gốc; Beezle và
 * Belinda Avenue thay bằng Pacifico và Imperial Script. Hiệu ứng slideInUp, wiggle, shake, float 1.5s.
 */
export const BAC_HA_ID = 'bac-ha';

const FONTS =
  'family=Playfair+Display:ital,wght@0,400;0,500;1,400&family=Open+Sans:wght@400;600&family=Pacifico&family=Imperial+Script';

const CSS = `
:root{--mint:#e6efe9;--mint-d:#b9cfc2;--sage:#5d7a69;--ink:#2e3430;--muted:#6a716c;--red:#c8363d;
  --play:'Playfair Display',serif;--sans:'Open Sans',sans-serif;--pac:'Pacifico',cursive;--imp:'Imperial Script',cursive}
body{background:#dfe8e2;color:var(--ink);font-family:var(--sans);font-size:14.5px;line-height:1.65}
.page{background:linear-gradient(180deg,#f3f7f4,#fbfcfb 30%,#f3f7f4)}
.sec{padding:38px 22px;text-align:center;position:relative}

.top{position:relative;padding:34px 20px 0;text-align:center}
.names{font-family:var(--play);font-weight:500;font-size:34px;letter-spacing:.08em;line-height:1.15;color:var(--ink)}
.names i{display:block;font-style:normal;font-size:26px;color:var(--sage)}
.leaf{position:absolute;width:110px;pointer-events:none}
.leaf.l{left:-12px;top:-4px}.leaf.r{right:-12px;top:120px;transform:scaleX(-1)}
.hero{margin-top:18px;position:relative}
.hero img{width:100%;aspect-ratio:4/5;object-fit:cover;-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 10%,#000 80%,transparent);mask-image:linear-gradient(180deg,transparent 0,#000 10%,#000 80%,transparent)}
.invite{font-family:var(--play);font-size:26px;margin-top:-30px;position:relative}
.guest{font-family:var(--imp);font-size:36px;color:var(--sage);line-height:1.2}
.line{width:70%;height:1px;margin:6px auto 0;background:repeating-linear-gradient(90deg,var(--ink) 0 4px,transparent 4px 8px)}

.story p{font-size:14px;line-height:1.8;color:#3e4440;margin-top:10px}
.collage{position:relative;height:330px;margin:26px 0 10px}
.collage figure{position:absolute;margin:0;width:56%;background:#fff;padding:6px;box-shadow:0 14px 26px -18px rgba(0,0,0,.6)}
.collage figure img{width:100%;aspect-ratio:3/4;object-fit:cover}
.collage .a{left:4%;top:0;transform:rotate(-5deg)}
.collage .b{right:4%;top:60px;transform:rotate(6deg)}
.collage .heart{position:absolute;left:44%;top:170px;width:52px;height:52px;color:var(--red);z-index:2}
.doodle{position:absolute;left:10px;top:-14px;font-size:22px;color:var(--red)}

.place h3{font-family:var(--sans);font-weight:400;font-size:15px;color:var(--muted)}
.place p.v{font-family:var(--play);font-size:20px;line-height:1.4}
.place a{display:inline-block;margin-top:6px;color:var(--ink);font-family:var(--play);font-style:italic;text-decoration:underline;text-underline-offset:4px}
.map{margin-top:16px;border-radius:12px;overflow:hidden}
.map iframe{display:block;width:100%;height:210px;border:0}
.fam{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:24px;font-size:12px}
.fam h4{font-family:var(--play);font-weight:500;font-size:15px;letter-spacing:.08em}

.mid img{width:100%;aspect-ratio:4/3;object-fit:cover}
.tl-h{font-family:var(--pac);font-size:34px;color:var(--sage)}
.tl{list-style:none;margin:14px auto 0;max-width:280px}
.tl li{display:grid;grid-template-columns:70px 1fr;gap:10px;padding:10px 0;border-bottom:1px solid var(--mint-d);text-align:left}
.tl time{font-family:var(--play);font-size:19px}
.tl span{font-family:var(--play);font-size:17px}

.date{display:grid;grid-template-columns:1fr auto;align-items:end;gap:10px;text-align:left;margin-top:10px}
.date .m{font-family:var(--pac);font-size:19px;color:var(--sage);line-height:1.4}
.date .t{font-family:var(--pac);font-size:44px;line-height:1.1}
.date .d{font-family:var(--imp);font-size:72px;color:var(--red);line-height:.9}
.lunar{color:var(--muted);font-size:13px;margin-top:6px}
.cal{margin-top:16px}
.cal-d.is-day i{color:var(--red)}
.cd{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:18px}
.cd-cell{background:#fff;border:1px solid var(--mint-d);border-radius:10px;padding:8px 0;display:grid;line-height:1.3}
.cd-cell b{font-family:var(--play);font-size:20px;font-weight:500}
.cd-cell span{font-size:11px;color:var(--muted)}

.rsvp{background:#fff;border-radius:12px;padding:20px;box-shadow:0 12px 30px -22px rgba(0,0,0,.5)}
.rsvp button[type=submit]{background:var(--sage);color:#fff}
.rsvp input[type=radio]{accent-color:var(--sage)}
.gift-card{background:#fff;border:1px solid var(--mint-d);border-radius:12px;padding:16px;margin-top:12px}
.gift-qr{width:120px;height:120px;margin:8px auto}
.thanks{font-family:var(--pac);font-size:36px;color:var(--sage);padding:20px 0 80px}
@media (prefers-reduced-motion:no-preference){.wiggle{animation:zWiggle 2.4s ease-in-out infinite}.shake{animation:zShake 3s ease-in-out infinite}}
@keyframes zWiggle{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}}
@keyframes zShake{0%,90%,100%{transform:translateX(0)}92%,96%{transform:translateX(-3px)}94%,98%{transform:translateX(3px)}}
`;

const LEAF = `<svg viewBox="0 0 110 140" aria-hidden="true" fill="none"><path d="M8 4c30 30 52 70 60 130" stroke="#7d9a86" stroke-width="1.6"/>${[
  [24, 22, -30],
  [40, 46, -20],
  [52, 72, -10],
  [60, 98, 0],
  [30, 40, 40],
  [46, 66, 40],
]
  .map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="5" transform="rotate(${r} ${x} ${y})" fill="#a9c2b1" opacity=".9"/>`)
  .join('')}<circle cx="70" cy="18" r="5" fill="#fff" stroke="#d9c8c8"/><circle cx="84" cy="34" r="4" fill="#fff" stroke="#d9c8c8"/><circle cx="78" cy="24" r="2" fill="#e6c46a"/></svg>`;

const HEART = '<svg viewBox="0 0 48 48" fill="currentColor"><path d="M24 41S6 30 6 17a9 9 0 0 1 18-3 9 9 0 0 1 18 3c0 13-18 24-18 24z"/></svg>';

export function renderBacHaHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.walk]);
  const heroPhoto = v.photos.hero || q.next();
  const c1 = v.photos.walk || q.next();
  const c2 = q.next();
  const wide1 = q.next();
  const wide2 = q.next();
  const wide3 = q.next();
  const g = v.groom;
  const b = v.bride;
  const fam = (title: string, p: typeof g) =>
    p.father || p.mother ? `<div data-anim="slideInUp"><h4>${title}</h4>${p.father ? `<p>Ông: ${p.father}</p>` : ''}${p.mother ? `<p>Bà: ${p.mother}</p>` : ''}</div>` : '';
  const family = fam('NHÀ TRAI', g) + fam('NHÀ GÁI', b);

  const body = `
<div class="page">
  <header class="top">
    <span class="leaf l">${LEAF}</span><span class="leaf r">${LEAF}</span>
    <h1 class="names" data-anim="slideInUp">${g.name.toUpperCase()}<i>&amp;</i>${b.name.toUpperCase()}</h1>
    <div class="hero" data-anim="fadeIn">${img(heroPhoto, `Ảnh cưới ${g.name} và ${b.name}`, '', true)}</div>
    <p class="invite" data-anim="slideInUp">Trân trọng kính mời</p>
    <p class="guest" data-anim="slideInUp">${v.guest}</p>
    <div class="line" aria-hidden="true"></div>
  </header>
  <main>
    <section class="sec story">
      <p data-anim="slideInUp">${v.quote || 'Tình yêu của chúng tôi không đến từ những điều quá lớn lao, mà từ sự thấu hiểu, quan tâm và cảm giác bình yên khi ở cạnh nhau. Đám cưới không chỉ là ngày đánh dấu sự gắn kết, mà còn là cánh cửa mở ra chương tiếp theo.'}</p>
      ${c1 && c2 ? `<div class="collage"><span class="doodle wiggle" aria-hidden="true">♡ ♡</span><figure class="a" data-anim="slideInUp">${img(c1, `Ảnh cưới ${g.name} và ${b.name}`)}</figure><figure class="b" data-anim="slideInUp">${img(c2, `Ảnh cưới ${g.name} và ${b.name}`)}</figure><span class="heart loop-heart" aria-hidden="true">${HEART}</span></div>` : ''}
    </section>
    ${wide1 ? `<div class="mid" data-anim="fadeIn">${img(wide1, `Ảnh cưới ${g.name} và ${b.name}`)}</div>` : ''}

    ${v.venue ? `<section class="sec place">
      <h3 data-anim="slideInUp">Tổ chức tại</h3>
      <p class="v" data-anim="slideInUp">${v.venue}${v.address ? `<br/>${v.address}` : ''}</p>
      ${v.mapUrl ? `<a class="shake" href="${v.mapUrl}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}
      ${family ? `<div class="fam">${family}</div>` : ''}
      ${mapHtml(v)}
    </section>` : family ? `<section class="sec"><div class="fam">${family}</div></section>` : ''}

    ${wide2 ? `<div class="mid" data-anim="fadeIn">${img(wide2, `Ảnh cưới ${g.name} và ${b.name}`)}</div>` : ''}

    ${v.schedule.length ? `<section class="sec"><h2 class="tl-h loop-float" data-anim="slideInUp">Timeline</h2>${scheduleHtml(v)}</section>` : ''}

    ${v.hasDate ? `<section class="sec" style="padding-top:0">
      <div class="date" data-anim="slideInUp"><div><p class="m">Năm ${v.yearStr}<br/>Tháng ${v.month}</p><p class="t">Save The Date</p></div><p class="d">${v.day}</p></div>
      ${v.lunar ? `<p class="lunar">${v.lunar}</p>` : ''}
      ${calendarHtml(v)}
      ${countdownHtml(v)}
    </section>` : ''}

    <section class="sec">${rsvpHtml(v)}</section>
    ${v.gifts.length ? `<section class="sec" style="padding-top:0"><h2 class="tl-h" data-anim="slideInUp">Hộp mừng cưới</h2>${giftsHtml(v)}</section>` : ''}
    ${wide3 ? `<div class="mid" data-anim="fadeIn">${img(wide3, `Ảnh cưới ${g.name} và ${b.name}`)}</div>` : ''}
    <p class="sec thanks" data-anim="slideInUp">Thank you</p>
  </main>
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: BAC_HA_ID, cover: coverGateHtml(v, { color: '#5d7a69', script: "'Imperial Script',cursive", size: 34 }) });
}
