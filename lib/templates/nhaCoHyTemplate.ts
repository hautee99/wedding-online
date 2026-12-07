import type { WeddingConfig } from '../types';
import { buildView, coverGateHtml, calendarHtml, countdownHtml, documentHtml, galleryHtml, giftsHtml, img, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Nhà Có Hỷ (dựng lại theo bố cục "Thiệp Cưới 10 Pre" của ZenLove): ảnh cưới lớn với khung
 * "Thư mời tiệc cưới" bên phải, chữ dọc "Nhà Có Hỷ", thông tin hai họ, thẻ tiệc đỏ rượu, dòng
 * "Tháng | ngày | năm", dải đỏ có chữ tháng viết tay và lịch đánh dấu tim, đếm ngược, ảnh kèm chữ
 * "Love" / "You". Quicksand giữ đúng font gốc; Scarlet Bradley, HoaTay1, Aquarelle, Belinda Avenue,
 * Sunshine thay bằng Prata, Dancing Script, Imperial Script, Patrick Hand. Hiệu ứng slideInLeft/Right/Up 1.5s.
 */
export const NHA_CO_HY_ID = 'nha-co-hy';

const FONTS =
  'family=Quicksand:wght@400;500;600&family=Prata&family=Dancing+Script:wght@500;700&family=Imperial+Script&family=Patrick+Hand';

const CSS = `
:root{--red:#7b1c22;--red-d:#5b1217;--ink:#2a2222;--muted:#6d6464;--cream:#fbf7f3;
  --q:'Quicksand',sans-serif;--caps:'Prata',serif;--hand:'Dancing Script',cursive;--script:'Imperial Script',cursive;--note:'Patrick Hand',cursive}
body{background:#ece4e0;color:var(--ink);font-family:var(--q);font-size:13.5px;line-height:1.6}
.page{background:#fff}
.sec{padding:36px 20px;text-align:center;position:relative}

.hero{position:relative}
.hero > img{width:100%;aspect-ratio:3/4.2;object-fit:cover}
.hero-box{position:absolute;right:0;top:44%;width:48%;padding:14px 10px;background:rgba(123,28,34,.92);color:#fff;text-align:center;font-family:var(--caps);font-size:13px;letter-spacing:.04em;line-height:1.5}
.hero-box b{display:block;font-weight:400;font-size:15px;letter-spacing:.06em}
.hero-box hr{border:0;border-top:1px solid rgba(255,255,255,.4);margin:8px 10px}
.vword{position:absolute;left:10px;top:20px;font-family:var(--hand);font-size:24px;line-height:1.05;color:var(--red);writing-mode:vertical-rl;text-orientation:upright;letter-spacing:-.1em}

.fam{display:grid;grid-template-columns:1fr;gap:10px;text-align:left;padding:0 0 0 46px;margin-top:-10px}
.fam h3{font-family:var(--q);font-weight:600;font-size:15px}
.fam p{font-size:12.5px}
.lead{font-size:13px;color:var(--muted);margin-top:18px}
.names{font-family:var(--hand);font-size:30px;color:var(--red);line-height:1.2}
.names i{font-family:var(--script);font-style:normal;font-size:24px;padding:0 8px;color:var(--ink)}
.invite-photo{margin:18px 0 6px}
.invite-photo img{width:100%;aspect-ratio:4/3;object-fit:cover}
.cap{font-weight:600;font-size:13px}

.card{background:var(--red);color:#fff;padding:22px 16px;margin-top:14px;text-align:center}
.card h3{font-family:var(--caps);font-weight:400;font-size:19px;letter-spacing:.04em}
.card .sm{font-size:12px;letter-spacing:.06em;text-transform:uppercase}
.card .big{font-family:var(--caps);font-size:28px;letter-spacing:.06em;color:#ffd9a8;margin:4px 0}
.card .lunar{font-size:12px}
.card .place{font-family:var(--caps);font-size:19px;letter-spacing:.03em;margin-top:6px}
.card .btn{display:inline-block;margin-top:10px;background:#fff;color:var(--red);padding:6px 16px;font-weight:600;font-size:12px;text-decoration:none}

.lth h2{font-family:var(--caps);font-weight:400;font-size:30px;letter-spacing:.04em;color:var(--red)}
.lth .sm{font-size:13px}
.drow{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;margin:10px 0 4px;font-family:var(--caps);font-size:22px}
.drow b{font-weight:400;font-size:44px;color:var(--red);padding:0 14px;border-left:2px solid var(--ink);border-right:2px solid var(--ink);line-height:1}
.lth .place{font-weight:700;letter-spacing:.04em;margin-top:8px;text-transform:uppercase}

.band{background:var(--red);height:46px;position:relative;margin-top:12px}
.band span{position:absolute;right:16px;top:-4px;font-family:var(--script);font-size:38px;color:#fff;line-height:1}
.calwrap{padding:16px 16px 8px}
.cal-d.is-day i{color:#d2414f}

.cd{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:16px 20px 0}
.cd-cell{background:var(--red);color:#fff;border-radius:6px;padding:8px 0;display:grid;line-height:1.3}
.cd-cell b{font-weight:600;font-size:17px}
.cd-cell span{font-size:11px}

.tall img{width:100%;aspect-ratio:376/564;object-fit:cover}
.inv-h{font-family:var(--caps);font-size:20px;letter-spacing:.3em;color:var(--red)}
.inv p:last-child{max-width:32ch;margin:8px auto 0;color:var(--muted)}
.lv{position:relative;margin-top:26px}
.lv img{width:100%;aspect-ratio:4/3;object-fit:cover}
.lv .w{position:absolute;font-family:var(--hand);font-weight:700;color:var(--red);font-size:30px}
.lv .w.l{left:12px;bottom:-18px}.lv .w.r{right:12px;bottom:-18px}
.quote{font-family:var(--note);font-size:17px;color:var(--ink);max-width:32ch;margin:30px auto 0}

.rsvp{border:1px solid #eee;border-radius:10px;padding:20px}
.rsvp button[type=submit]{background:var(--red);color:#fff}
.rsvp input[type=radio]{accent-color:var(--red)}
.gift-h{font-family:var(--script);font-size:30px;color:var(--red)}
.gift-card{border:1px solid #eadddd;border-radius:10px;padding:16px;margin-top:12px}
.gift-qr{width:120px;height:120px;margin:8px auto}
.thanks{font-family:var(--hand);font-size:42px;color:var(--red);padding:24px 0 80px}
`;

export function renderNhaCoHyHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.walk]);
  const heroPhoto = v.photos.hero || q.next();
  const invitePhoto = v.photos.walk || q.next();
  const tall1 = q.next();
  const love = q.next();
  const you = q.next();
  const tall2 = q.next();
  const after = q.next();
  const gal = q.take(7);
  const g = v.groom;
  const b = v.bride;
  const fam = (title: string, p: typeof g) =>
    p.father || p.mother ? `<div data-anim="slideInLeft"><h3>${title}</h3>${p.father ? `<p>Ông: ${p.father}</p>` : ''}${p.mother ? `<p>Bà: ${p.mother}</p>` : ''}</div>` : '';
  const family = fam('Nhà Trai', g) + fam('Nhà Gái', b);
  const card = (title: string, dir: string) =>
    `<div class="card" data-anim="${dir}">
      <h3>${title}</h3>
      ${v.hasDate ? `<p class="sm">${v.weekday} - ${v.time}</p><p class="big">${v.day} . ${v.month} . ${v.yearStr}</p>${v.lunar ? `<p class="lunar">${v.lunar}</p>` : ''}` : ''}
      ${v.venue ? `<p class="place">${v.venue.toUpperCase()}</p>` : ''}
      ${v.address ? `<p class="sm" style="text-transform:none">${v.address}</p>` : ''}
      ${v.mapUrl ? `<a class="btn" href="${v.mapUrl}" target="_blank" rel="noopener">Xem chỉ đường</a>` : ''}
    </div>`;

  const body = `
<div class="page">
  <header class="hero">
    ${img(heroPhoto, `Ảnh cưới ${g.name} và ${b.name}`, '', true)}
    ${v.hasDate ? `<div class="hero-box" data-anim="slideInRight"><b>THƯ MỜI TIỆC CƯỚI</b>${v.weekday.toUpperCase()} - ${v.time}<br/>${v.day}.${v.month}.${v.yearStr}<hr/><b>LỄ THÀNH HÔN</b>${v.weekday} - ${v.time}<br/>${v.day}.${v.month}.${v.yearStr}</div>` : ''}
  </header>
  <main>
    <section class="sec" style="padding-top:18px">
      <span class="vword" aria-hidden="true">Nhà Có Hỷ</span>
      ${family ? `<div class="fam">${family}</div>` : ''}
      <p class="lead" data-anim="slideInUp">Trân trọng báo tin lễ thành hôn của</p>
      <p class="names" data-anim="slideInUp">${g.fullName}<i>&amp;</i>${b.fullName}</p>
      <p style="margin-top:8px">Kính mời <b>${v.guest}</b></p>
      ${invitePhoto ? `<div class="invite-photo" data-anim="slideInLeft">${img(invitePhoto, `Ảnh cưới ${g.name} và ${b.name}`)}</div><p class="cap">Thư mời tham dự</p>` : ''}
      ${v.hasDate || v.venue ? card('TIỆC CƯỚI NHÀ TRAI', 'slideInLeft') + card('TIỆC CƯỚI NHÀ GÁI', 'slideInRight') : ''}
    </section>

    ${v.hasDate ? `<section class="sec lth" style="padding-top:0">
      <h2 data-anim="slideInUp">LỄ THÀNH HÔN</h2>
      <p class="sm">Vào ${v.weekday} - ${v.time}</p>
      <div class="drow" data-anim="slideInUp"><span>Tháng ${v.month}</span><b>${v.day}</b><span>${v.yearStr}</span></div>
      ${v.lunar ? `<p class="sm">${v.lunar}</p>` : ''}
      ${v.venue ? `<p class="place">TẠI ${v.venue}</p>` : ''}
    </section>
    <div class="band" aria-hidden="true"><span>Tháng ${v.month}</span></div>
    <div class="calwrap" data-anim="slideInUp">${calendarHtml(v)}</div>
    ${countdownHtml(v)}` : ''}

    ${tall1 ? `<div class="tall" data-anim="slideInUp">${img(tall1, `Ảnh cưới ${g.name} và ${b.name}`)}</div>` : ''}
    <section class="sec inv"><p class="inv-h" data-anim="slideInUp">INVITATION</p><p class="names" data-anim="slideInUp">${g.name} - ${b.name}</p><p data-anim="slideInUp">Chúng mình sắp bắt đầu một hành trình mới cùng nhau. Niềm vui này sẽ trọn vẹn hơn khi có bạn bên cạnh.</p></section>
    ${love ? `<div class="lv" data-anim="slideInRight">${img(love, `Ảnh cưới ${g.name} và ${b.name}`)}<span class="w l" aria-hidden="true">Love</span></div>` : ''}
    ${you ? `<div class="lv" data-anim="slideInLeft">${img(you, `Ảnh cưới ${g.name} và ${b.name}`)}<span class="w r" aria-hidden="true">You</span></div>` : ''}
    <p class="quote" data-anim="slideInUp">${v.quote || 'Loại bỏ tất cả những lời yêu thương hoa mỹ, có lẽ tình yêu thực sự là sự đồng hành lâu dài.'}</p>

    ${tall2 ? `<div class="tall" style="margin-top:26px" data-anim="slideInUp">${img(tall2, `Ảnh cưới ${g.name} và ${b.name}`)}</div>` : ''}
    <section class="sec">${rsvpHtml(v)}</section>
    ${after ? `<div class="lv" style="margin:0 12px" data-anim="slideInUp">${img(after, `Ảnh cưới ${g.name} và ${b.name}`)}</div>` : ''}
    ${gal.length >= 3 ? `<section class="sec" style="padding:20px 12px 0;color:var(--red)">${galleryHtml(gal, `Ảnh cưới ${g.name} và ${b.name}`)}</section>` : ''}
    ${v.gifts.length ? `<section class="sec" style="padding-top:0"><p class="gift-h" data-anim="slideInUp">Gửi quà mừng tới cô dâu - chú rể</p>${giftsHtml(v)}</section>` : ''}
    <p class="sec thanks" data-anim="slideInUp">Thank you</p>
  </main>
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: NHA_CO_HY_ID, cover: coverGateHtml(v, { color: '#7b1c22', script: "'Imperial Script',cursive", size: 34 }) });
}
