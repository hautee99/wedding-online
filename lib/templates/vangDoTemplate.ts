import type { WeddingConfig } from '../types';
import { buildView, coverGateHtml, calendarHtml, countdownHtml, documentHtml, giftsHtml, img, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Vang Đỏ (dựng lại theo bố cục "Thiệp Cưới 221 Pre" của ZenLove): phong bì đỏ rượu ôm ảnh cưới,
 * bảng tên hình bầu dục, đếm ngược "We will become husband and wife in", thẻ cô dâu chú rể,
 * ảnh "Just Married", hai thẻ lễ đỏ rượu, lịch có dấu sáp và chữ tháng viết tay, album ảnh.
 * Lora và Brygada 1918 giữ đúng font gốc; BucThu, Arcittya Begatri, High Spirited thay bằng
 * Ephesis, Birthstone, Comforter Brush. Hiệu ứng fadeInUp/Left/Right và nhịp đập 1.5s.
 */
export const VANG_DO_ID = 'vang-do';

const FONTS =
  'family=Lora:ital,wght@0,400;0,500;0,600;1,400&family=Brygada+1918:wght@400;600&family=Ephesis&family=Birthstone&family=Comforter+Brush';

const CSS = `
:root{--wine:#6d1424;--wine-d:#4f0d18;--cream:#f5efe6;--ink:#2c2222;--muted:#6a5e5e;
  --lora:'Lora',serif;--bry:'Brygada 1918',serif;--script:'Ephesis',cursive;--role:'Birthstone',cursive;--brush:'Comforter Brush',cursive}
body{background:#e9e1d8;color:var(--ink);font-family:var(--lora);font-size:14.5px;line-height:1.65}
.page{background:#fff}
.sec{padding:40px 22px;text-align:center;position:relative}
.caps{text-transform:uppercase;letter-spacing:.05em}

.top{position:relative;padding:18px 0 10px;background:linear-gradient(#f7f1ea,#fff)}
.top-photo{width:72%;margin:0 auto;transform:rotate(-3deg);border:6px solid #fff;box-shadow:0 18px 30px -18px rgba(0,0,0,.6);position:relative;z-index:1}
.top-photo img{width:100%;aspect-ratio:4/5;object-fit:cover}
.pocket{position:relative;margin:-38% 6% 0;aspect-ratio:1.45;z-index:2}
.pocket::before{content:"";position:absolute;inset:0;background:linear-gradient(165deg,#7d1a2c,#5a0f1c);clip-path:polygon(0 0,50% 42%,100% 0,100% 100%,0 100%);box-shadow:0 24px 30px -20px rgba(0,0,0,.6)}
.pocket::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(45deg,rgba(255,255,255,.04) 0 2px,transparent 2px 7px);clip-path:polygon(0 0,50% 42%,100% 0,100% 100%,0 100%)}
.wax{position:absolute;left:50%;top:30%;width:54px;height:54px;margin-left:-27px;border-radius:50%;z-index:1;background:radial-gradient(circle at 35% 30%,#f0d29a,#c79a52 55%,#8a6227);box-shadow:0 4px 10px rgba(0,0,0,.4)}
.oval{position:absolute;right:-2%;bottom:-16%;width:46%;aspect-ratio:1/1.15;border-radius:50%;background:#f6efe2;z-index:3;display:grid;place-items:center;text-align:center;box-shadow:0 10px 20px -10px rgba(0,0,0,.5),inset 0 0 0 5px #f6efe2,inset 0 0 0 6px #c9a46a}
.oval p{font-family:var(--script);font-size:24px;line-height:1.1;color:var(--wine-d)}
.bud{position:absolute;width:34px;height:110px;z-index:3}
.bud.l{left:2%;bottom:-6%}.bud.r{right:44%;bottom:-22%;transform:rotate(18deg)}

.become{font-family:var(--lora);font-weight:500;font-size:18px;letter-spacing:.06em;line-height:1.35;margin-top:46px}
.cd{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:14px}
.cd-cell{background:var(--wine);color:#fff;border-radius:6px;padding:10px 0;display:grid;line-height:1.3}
.cd-cell b{font-size:18px;font-weight:500}
.cd-cell span{font-size:12px}
@media (prefers-reduced-motion:no-preference){.cd-cell{animation:zPulse 2.4s ease-in-out infinite}.cd-cell:nth-child(2){animation-delay:.2s}.cd-cell:nth-child(3){animation-delay:.4s}.cd-cell:nth-child(4){animation-delay:.6s}}

.duo{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:22px;align-items:end}
.duo figure{margin:0}
.duo img{width:100%;aspect-ratio:3/4;object-fit:cover}
.duo figcaption{margin-top:6px}
.duo .role{font-family:var(--role);font-size:24px;color:var(--wine);line-height:1}
.duo .nm{font-size:12px;letter-spacing:.08em;text-transform:uppercase}
.story{font-size:14.5px;line-height:1.75;color:#3f3434;margin-top:22px}

.married{position:relative}
.married img{width:100%;aspect-ratio:4/5;object-fit:cover}
.married p{position:absolute;left:0;right:0;bottom:16%;text-align:center;color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.45);line-height:.9}
.married .just{font-family:var(--brush);font-size:68px;display:block}
.married .mar{font-family:var(--bry);font-size:42px;letter-spacing:.06em}
.invite{font-family:var(--lora);font-weight:500;font-size:16px;letter-spacing:.04em;text-transform:uppercase;line-height:1.5;margin:28px 0 8px}

.card{background:var(--wine);color:#f5e8e1;border-radius:14px;padding:22px 18px;margin-top:16px}
.card h3{font-family:var(--lora);font-weight:600;font-size:16px;letter-spacing:.06em}
.card .sm{font-size:12px;letter-spacing:.04em;text-transform:uppercase;opacity:.9}
.card .big{font-family:var(--lora);font-size:30px;font-weight:600;margin:6px 0 2px;letter-spacing:.04em}
.card .lunar{font-size:12px;opacity:.85}
.card .place{font-weight:600;font-size:16px;margin-top:8px;text-transform:uppercase}
.card .btn{display:inline-block;margin-top:10px;padding:5px 18px;border-radius:999px;border:1px solid rgba(245,232,225,.7);color:inherit;text-decoration:none;font-size:12px;text-transform:uppercase;letter-spacing:.06em}
.fam{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px;font-size:13px}
.fam h4{font-family:var(--lora);font-size:14px;font-weight:600;color:var(--wine)}

.calbox{position:relative;background:var(--wine);color:#f5e8e1;border-radius:16px;padding:46px 16px 18px;margin-top:40px}
.calbox .wax{top:-27px}
.calbox h3{font-family:var(--lora);font-weight:500;font-size:14px;letter-spacing:.06em;text-transform:uppercase}
.calbox .month{font-family:var(--script);font-size:40px;line-height:1.1;margin:4px 0 6px}
.calbox .cal-h{opacity:.75}
.calbox .cal-d.is-day i{color:#e15c6c}
.album-h{font-family:var(--script);font-size:56px;color:var(--wine);margin:26px 0 10px;line-height:1}
.album{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.album img{width:100%;aspect-ratio:175/262;object-fit:cover}
.bignames{font-family:var(--script);font-size:44px;color:var(--wine);line-height:1.05;margin:8px 0 18px}
.bignames i{display:block;font-style:normal}
.wide img{width:100%;aspect-ratio:375/250;object-fit:cover}
.ourlove{font-family:var(--bry);font-weight:400;font-size:40px;color:var(--wine);letter-spacing:.04em}
.trio{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:14px}
.trio img{width:100%;aspect-ratio:105/152;object-fit:cover}

.note{color:var(--muted);max-width:34ch;margin:0 auto 18px}
.rsvp{background:#fff;border:1px solid #eadcdc;border-radius:12px;padding:20px;box-shadow:0 12px 30px -20px rgba(0,0,0,.5)}
.rsvp button[type=submit]{background:var(--wine);color:#fff}
.rsvp input[type=radio]{accent-color:var(--wine)}
.gift-card{background:#faf4f1;border-radius:12px;padding:16px;margin-top:12px}
.gift-owner{font-weight:600}
.gift-qr{width:120px;height:120px;margin:8px auto}
.thanks{font-family:var(--script);font-size:46px;color:var(--wine);padding:24px 0 80px}
`;

const BUD = `<svg viewBox="0 0 34 110" aria-hidden="true"><path d="M17 108V40" stroke="#4d5b3a" stroke-width="2"/><path d="M17 70c-10-4-14-12-12-18 8 2 12 8 12 18zM17 84c10-4 14-12 12-18-8 2-12 8-12 18z" fill="#5f6e48"/><path d="M17 4c10 8 12 22 0 38C5 26 7 12 17 4z" fill="#f2ede6" stroke="#d8cfc2"/><path d="M17 12c5 6 5 14 0 22" stroke="#d8cfc2" fill="none"/></svg>`;

export function renderVangDoHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.walk, v.photos.bride, v.photos.groom]);
  const topPhoto = v.photos.hero || q.next();
  const married = v.photos.walk || q.next();
  const wide = q.next();
  const trio = q.take(3);
  const albumPhotos = q.take(6);
  const endPhoto = q.next();
  const g = v.groom;
  const b = v.bride;
  const fam = (title: string, p: typeof g) =>
    p.father || p.mother ? `<div><h4>${title}</h4>${p.father ? `<p>Ông ${p.father}</p>` : ''}${p.mother ? `<p>Bà ${p.mother}</p>` : ''}</div>` : '';
  const family = fam('Nhà trai', g) + fam('Nhà gái', b);

  const card = (title: string, place: string) =>
    `<div class="card" data-anim="fadeInUp">
      <h3>${title}</h3>
      ${v.hasDate ? `<p class="sm">Được tổ chức vào lúc ${v.time} - ${v.weekday}</p><p class="big">${v.day}.${v.month}.${v.yearStr}</p>${v.lunar ? `<p class="lunar">${v.lunar}</p>` : ''}` : ''}
      ${place ? `<p class="place">${place}</p>` : ''}
      ${v.address ? `<p class="sm" style="text-transform:none">${v.address}</p>` : ''}
      ${v.mapUrl ? `<a class="btn" href="${v.mapUrl}" target="_blank" rel="noopener">Xem chỉ đường</a>` : ''}
    </div>`;

  const body = `
<div class="page">
  <header class="top">
    <div class="top-photo" data-anim="fadeInUp">${img(topPhoto, `Ảnh cưới ${g.name} và ${b.name}`, '', true)}</div>
    <div class="pocket" data-anim="fadeInUp">
      <span class="wax loop-pulse" aria-hidden="true"></span>
      <span class="bud l" aria-hidden="true">${BUD}</span><span class="bud r" aria-hidden="true">${BUD}</span>
      <div class="oval"><p>${g.name}<br/>&amp;<br/>${b.name}</p></div>
    </div>
  </header>
  <main>
    <section class="sec">
      ${v.iso ? `<p class="become caps" data-anim="fadeInUp">We will become<br/>husband and wife in</p>${countdownHtml(v)}` : ''}
      <p style="margin-top:14px">Trân trọng kính mời <b>${v.guest}</b></p>
      ${v.photos.bride || v.photos.groom ? `<div class="duo">
        ${v.photos.bride ? `<figure data-anim="fadeInLeft">${img(v.photos.bride, `Cô dâu ${b.name}`)}<figcaption><p class="role">${b.role}</p><p class="nm">${b.fullName}</p></figcaption></figure>` : ''}
        ${v.photos.groom ? `<figure data-anim="fadeInRight">${img(v.photos.groom, `Chú rể ${g.name}`)}<figcaption><p class="role">${g.role}</p><p class="nm">${g.fullName}</p></figcaption></figure>` : ''}
      </div>` : ''}
      ${v.quote ? `<p class="story" data-anim="fadeInUp">${v.quote}</p>` : ''}
    </section>

    ${married ? `<div class="married" data-anim="fadeIn">${img(married, `Ảnh cưới ${g.name} và ${b.name}`)}<p aria-label="Just married"><span class="just">Just</span><span class="mar">MARRIED</span></p></div>` : ''}

    <section class="sec">
      <p class="invite" data-anim="fadeInUp">Trân trọng kính mời quý khách đến<br/>chung vui cùng gia đình chúng tôi</p>
      <p class="bignames" data-anim="zoomIn">${g.name}<i>&amp;</i>${b.name}</p>
      ${family ? `<div class="fam" data-anim="fadeInUp">${family}</div>` : ''}
      ${v.hasDate || v.venue ? card('Tiệc cưới nhà trai', v.venue) + card('Lễ thành hôn', v.venue) : ''}
    </section>
    ${wide ? `<div class="wide" data-anim="fadeIn">${img(wide, `Ảnh cưới ${g.name} và ${b.name}`)}</div>` : ''}
    <section class="sec">
      ${trio.length === 3 ? `<h2 class="ourlove" data-anim="fadeInUp">OUR LOVE</h2><div class="trio">${trio.map((s, i) => `<span data-anim="fadeInUp" style="animation-delay:${i * 0.2}s">${img(s, `Ảnh cưới ${i + 1}`)}</span>`).join('')}</div>` : ''}
      <p class="story" data-anim="fadeInUp">Mỗi câu chuyện tình yêu đều có một hành trình riêng. Sau những ngày tháng cùng nhau trưởng thành, chúng tôi quyết định về chung một nhà và viết tiếp câu chuyện ấy bằng tình yêu, sự tin tưởng và hạnh phúc.</p>
      ${v.hasDate ? `<div class="calbox" data-anim="fadeInUp"><span class="wax" aria-hidden="true"></span><h3>Đám cưới của chúng mình<br/>diễn ra vào</h3><p class="month">${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][v.monthIndex]}</p>${calendarHtml(v)}</div>` : ''}
      ${albumPhotos.length >= 2 ? `<p class="album-h" data-anim="zoomIn">Album of love</p><div class="album">${albumPhotos.map((s, i) => `<span data-anim="${i % 2 ? 'fadeInRight' : 'fadeInLeft'}">${img(s, `Ảnh cưới ${i + 1}`)}</span>`).join('')}</div>` : ''}
    </section>

    <section class="sec" style="padding-top:0">
      <p class="note" data-anim="fadeInUp">Hãy xác nhận sự có mặt của Quý Khách để gia đình chúng tôi chuẩn bị đón tiếp một cách chu đáo nhất. Trân trọng!</p>
      ${rsvpHtml(v)}
    </section>
    ${v.gifts.length ? `<section class="sec" style="padding-top:0"><p class="album-h" style="font-size:40px" data-anim="fadeInUp">Hộp mừng cưới</p>${giftsHtml(v)}</section>` : ''}
    ${endPhoto ? `<div class="wide" data-anim="fadeIn">${img(endPhoto, `Ảnh cưới ${g.name} và ${b.name}`)}</div>` : ''}
    <p class="sec thanks" data-anim="zoomIn">Thank you</p>
  </main>
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: VANG_DO_ID, cover: coverGateHtml(v, { color: '#6d1424', script: "'Ephesis',cursive", size: 34 }) });
}
