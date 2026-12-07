import type { WeddingConfig } from '../types';
import { ICONS, buildView, calendarHtml, countdownHtml, documentHtml, giftsHtml, iconFor, img, mapHtml, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Xanh Ô Liu (dựng lại theo bố cục "Thiệp Cưới 20 Pre" của ZenLove): nền giấy kem, phong bì xanh
 * "Save our date" mở ra lá thư có tim, thông tin "Tháng | ngày | năm", ghim chỉ đường, ảnh với chữ
 * "All of me loves All of you", ảnh polaroid nghiêng, "Our story", lịch, lịch trình bằng biểu tượng
 * nét mảnh, dải xanh ô liu có ảnh, đếm ngược. Montserrat, Playfair Display, Quicksand, Monsieur La
 * Doulaise giữ đúng font gốc; Signora, HoaTay1, Summerfun, SoulNoteDisplay, Faugllin Balseyn, Carlytte,
 * Scarlet Bradley thay bằng Moon Dance, Dancing Script, Corinthia, Great Vibes, Prata.
 */
export const XANH_O_LIU_ID = 'xanh-o-liu';

const FONTS =
  'family=Montserrat:wght@400;500&family=Playfair+Display:wght@400;500&family=Quicksand:wght@400;500;600&family=Monsieur+La+Doulaise&family=Moon+Dance&family=Dancing+Script:wght@500&family=Corinthia:wght@400;700&family=Great+Vibes&family=Prata';

const CSS = `
:root{--olive:#4f5a3e;--olive-l:#6b7a52;--env:#5f7d55;--env-d:#4c6745;--paper:#f3f0e8;--ink:#2d2d27;--muted:#6d6a5e;--rose:#e58c8c;
  --mont:'Montserrat',sans-serif;--play:'Playfair Display',serif;--q:'Quicksand',sans-serif;--doul:'Monsieur La Doulaise',cursive;--moon:'Moon Dance',cursive;--hand:'Dancing Script',cursive;--cor:'Corinthia',cursive;--gv:'Great Vibes',cursive;--caps:'Prata',serif}
body{background:#e3dfd3;color:var(--ink);font-family:var(--q);font-size:15px;line-height:1.65}
.page{background:var(--paper);background-image:radial-gradient(rgba(80,70,50,.05) 1px,transparent 1.3px);background-size:5px 5px}
.sec{padding:40px 22px;text-align:center;position:relative}

.cover{min-height:100svh;display:flex;flex-direction:column;align-items:center;padding-top:26px;text-align:center}
.cover h1{font-family:var(--gv);font-weight:400;font-size:46px;color:var(--ink);line-height:1.1}
.env{position:relative;width:min(84%,320px);aspect-ratio:1.5;margin-top:34px}
.env-back{position:absolute;inset:0;background:var(--env-d);border-radius:3px}
.letter{position:absolute;left:7%;right:7%;top:6%;bottom:8%;background:#fff;border-radius:2px;z-index:1;transition:transform 1.1s cubic-bezier(.3,.7,.2,1) .45s;padding:16px 14px;display:grid;gap:8px;align-content:start}
.letter i{display:block;height:7px;background:#e7e4dc;border-radius:2px}
.letter i:nth-child(2){width:80%}.letter i:nth-child(3){width:60%}
.letter b{position:absolute;font-style:normal;color:var(--rose);font-size:20px}
.env-front{position:absolute;inset:0;z-index:2;clip-path:polygon(0 0,50% 56%,100% 0,100% 100%,0 100%);background:linear-gradient(to top right,#587752 49.8%,transparent 50%) left bottom/50.5% 100% no-repeat,linear-gradient(to top left,#527049 49.8%,transparent 50%) right bottom/50.5% 100% no-repeat,var(--env)}
.env-flap{position:absolute;left:0;right:0;top:0;height:58%;z-index:3;transform-origin:top;transition:transform .7s ease,z-index 0s .35s}
.env-flap::before{content:"";position:absolute;inset:0;background:#4a6643;clip-path:polygon(0 0,100% 0,50% 100%)}
.seal{position:absolute;left:50%;top:58%;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;z-index:4;background:radial-gradient(circle at 35% 30%,#c98b6b,#9b5a3c 60%,#6e3a24);transition:opacity .4s}
.is-open .env-flap{transform:rotateX(180deg);z-index:0}
.is-open .seal{opacity:0}
.is-open .letter{transform:translateY(-46%)}
.tap{margin-top:34px;border:0;background:none;font-family:var(--moon);font-size:24px;color:var(--ink);position:relative}
.tap::after{content:"";position:absolute;left:-50px;right:-50px;bottom:-18px;height:14px;border-radius:50%;background:radial-gradient(closest-side,rgba(60,60,40,.3),transparent)}
.is-open .tap{visibility:hidden}
.cover .guest{margin-top:34px;font-family:var(--mont);font-size:13px;letter-spacing:.2em;text-transform:uppercase}
.cover .guest b{display:block;font-family:var(--cor);font-weight:700;font-size:34px;letter-spacing:0;text-transform:none;color:var(--olive)}
.cover-photo{width:100%;margin-top:auto}
.cover-photo img{width:100%;aspect-ratio:16/10;object-fit:cover}

.houses{display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:13px;margin-bottom:12px}
.houses h3{font-family:var(--q);font-weight:600;font-size:19px}
.couple{font-family:var(--cor);font-weight:700;font-size:40px;line-height:1.05;color:var(--olive)}
.couple i{display:block;font-style:normal;font-size:44px}
.guest2{font-family:var(--cor);font-weight:700;font-size:34px;color:var(--ink);margin:10px 0 16px}
.story-photo img{width:100%;aspect-ratio:376/531;object-fit:cover}
.month{font-family:var(--hand);font-size:28px;color:var(--olive)}
.albumh{font-family:var(--play);font-weight:400;font-size:44px;letter-spacing:.04em}
.albumh i{font-family:var(--doul);font-style:normal;font-size:46px;margin:0 6px}
.masonry{columns:2;column-gap:10px;margin-top:16px}
.masonry span{display:block;margin-bottom:10px;break-inside:avoid;background:#fff;padding:5px;box-shadow:0 8px 16px -12px rgba(0,0,0,.5)}
.masonry span:nth-child(3n+1) img{aspect-ratio:3/4}
.masonry span:nth-child(3n+2) img{aspect-ratio:1}
.masonry span:nth-child(3n) img{aspect-ratio:4/5}
.masonry img{width:100%;object-fit:cover}
.end-photo img{width:100%;aspect-ratio:376/249;object-fit:cover}
.kick{font-family:var(--play);font-size:19px;letter-spacing:.02em;text-transform:uppercase}
.time{font-family:var(--mont);font-size:18px;letter-spacing:.06em;margin-top:6px}
.drow{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;font-family:var(--mont);font-size:20px;letter-spacing:.06em;margin:6px 0}
.drow b{font-family:var(--play);font-weight:400;font-size:52px;padding:0 14px;border-left:1px solid var(--ink);border-right:1px solid var(--ink);line-height:1}
.lunar{font-size:13.5px;color:var(--muted)}
.venue{font-family:var(--caps);font-size:26px;color:var(--olive);margin-top:4px;text-transform:uppercase}
.go{display:inline-flex;align-items:center;gap:6px;margin-top:12px;color:var(--olive);text-decoration:none;font-family:var(--caps);font-size:22px}
.go svg{width:24px;height:24px}
.map{margin-top:14px;border-radius:12px;overflow:hidden}
.map iframe{display:block;width:100%;height:210px;border:0}

.allof{position:relative}
.allof img{width:100%;aspect-ratio:4/3;object-fit:cover}
.allof span{position:absolute;font-family:var(--gv);font-size:30px;color:#fff;text-shadow:0 1px 10px rgba(0,0,0,.4)}
.allof .a{left:16px;top:14px}.allof .b{right:16px;top:44px}

.pol{position:relative;padding:30px 20px 10px;display:grid;grid-template-columns:1fr 1.2fr;gap:12px;align-items:center}
.pol .who{font-family:var(--cor);font-weight:700;font-size:30px;line-height:1.1;color:var(--ink)}
.pol .who small{display:block;font-family:var(--hand);font-size:20px;color:var(--olive)}
.pol figure{margin:0;background:#fff;padding:8px 8px 28px;box-shadow:0 14px 24px -16px rgba(0,0,0,.6);transform:rotate(4deg)}
.pol.rev figure{transform:rotate(-4deg);order:-1}
.pol figure img{width:100%;aspect-ratio:3/4;object-fit:cover}
.story h2{font-family:var(--doul);font-weight:400;font-size:58px;line-height:1}
.story p{margin-top:12px;font-size:14.25px;color:#45433b}
.cal{margin-top:16px}
.cal-d.is-day i{color:var(--rose)}

.tl-h{font-family:var(--doul);font-size:48px;line-height:1}
.icons{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px;margin-top:20px;list-style:none}
.icons li{display:grid;justify-items:center;gap:4px}
.icons .ic{width:54px;height:54px;color:var(--ink)}
.icons time{font-family:var(--mont);font-size:15px}
.icons span{font-size:14px}

.band{background:var(--olive);color:#f1efe6;display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:14px;padding:22px 14px}
.band img{width:100%;aspect-ratio:4/3;object-fit:cover;border:4px solid #f1efe6}
.band p{font-family:var(--play);font-size:16px;line-height:1.5}
.count{background:var(--olive);color:#f1efe6;padding:0 14px 26px;text-align:center}
.count h2{font-family:var(--hand);font-weight:500;font-size:38px}
.cd{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:8px}
.cd-cell{background:#f1efe6;color:var(--olive);border-radius:6px;padding:8px 0;display:grid;line-height:1.3}
.cd-cell b{font-family:var(--mont);font-size:18px}
.cd-cell span{font-size:12px}

.rsvp{background:#fff;border-radius:10px;padding:20px;box-shadow:0 12px 30px -22px rgba(0,0,0,.5)}
.rsvp button[type=submit]{background:var(--olive);color:#fff}
.rsvp input[type=radio]{accent-color:var(--olive)}
.gift-h{font-family:var(--hand);font-size:38px;color:var(--olive)}
.gift-card{background:#fff;border-radius:10px;padding:16px;margin-top:12px}
.gift-qr{width:120px;height:120px;margin:8px auto}
.thanks{font-family:var(--hand);font-size:44px;color:var(--olive);padding:24px 0 80px}
`;

export function renderXanhOLiuHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.walk, v.photos.bride, v.photos.groom]);
  const coverPhoto = v.photos.hero || q.next();
  const allOf = v.photos.walk || q.next();
  const storyPhoto = q.next();
  const bandPhoto = q.next();
  const album = q.take(9);
  const endPhoto = q.next();
  const g = v.groom;
  const b = v.bride;
  const tlIcons = ['camera', 'glasses', 'rings'];

  const pol = (p: typeof g, photo: string, rev: boolean) =>
    photo ? `<div class="pol${rev ? ' rev' : ''}"><p class="who" data-anim="${rev ? 'slideInRight' : 'slideInLeft'}"><small>${p.role}</small>${p.name}</p><figure data-anim="${rev ? 'slideInLeft' : 'slideInRight'}">${img(photo, `Ảnh ${p.role.toLowerCase()} ${p.name}`)}</figure></div>` : '';

  const body = `
<div class="page">
  <header class="cover" data-cover>
    <h1>Save our date</h1>
    <div class="env">
      <div class="env-back"></div>
      <div class="letter"><i></i><i></i><i></i><b style="left:18%;top:48%">♥</b><b style="left:48%;top:38%">♥</b><b style="right:16%;top:52%">♥</b></div>
      <div class="env-front"></div>
      <div class="env-flap" aria-hidden="true"></div>
      <span class="seal" aria-hidden="true"></span>
    </div>
    <button type="button" class="tap" data-open>Chạm để mở thiệp</button>
    <p class="guest">Trân trọng kính mời<b>${v.guest}</b></p>
    ${coverPhoto ? `<div class="cover-photo">${img(coverPhoto, `Ảnh cưới ${g.name} và ${b.name}`, '', true)}</div>` : ''}
  </header>

  <main>
    <section class="sec" data-after-open>
      ${g.father || g.mother || b.father || b.mother ? `<div class="houses" data-anim="slideInUp"><div><h3>Nhà Trai</h3>${g.father ? `<p>${g.father}</p>` : ''}${g.mother ? `<p>${g.mother}</p>` : ''}</div><div><h3>Nhà Gái</h3>${b.father ? `<p>${b.father}</p>` : ''}${b.mother ? `<p>${b.mother}</p>` : ''}</div></div>` : ''}
      <p class="couple" data-anim="zoomIn">${g.name}<i>&amp;</i>${b.name}</p>
      <p class="guest2" data-anim="slideInUp">${v.guest}</p>
      <p class="kick" data-anim="slideInUp">Tham dự tiệc chung vui<br/>cùng gia đình chúng tôi</p>
      ${v.hasDate ? `<p class="time" data-anim="slideInUp">${v.time} , ${v.weekday.toUpperCase()}</p>
      <div class="drow" data-anim="slideInUp"><span>THÁNG ${v.month}</span><b>${v.day}</b><span>NĂM ${v.yearStr}</span></div>
      ${v.lunar ? `<p class="lunar">${v.lunar}</p>` : ''}` : ''}
      ${v.venue ? `<p style="margin-top:16px" data-anim="slideInUp">Hôn lễ được tổ chức tại</p><p class="venue" data-anim="slideInUp">${v.venue}</p>${v.address ? `<p>${v.address}</p>` : ''}` : ''}
      ${v.mapUrl ? `<a class="go" href="${v.mapUrl}" target="_blank" rel="noopener">${ICONS.pin}CHỈ ĐƯỜNG</a>` : ''}
      ${mapHtml(v)}
    </section>

    ${allOf ? `<div class="allof" data-anim="slideInUp">${img(allOf, `Ảnh cưới ${g.name} và ${b.name}`)}<span class="a" aria-hidden="true">All of me loves</span><span class="b" aria-hidden="true">All of you</span></div>` : ''}

    ${pol(g, v.photos.groom, false)}${pol(b, v.photos.bride, true)}

    <section class="sec story">
      <h2 data-anim="slideInUp">Our story</h2>
      <p data-anim="slideInUp">${v.quote || 'Mọi thứ bắt đầu từ một lời chào giản đơn, nhưng đã thay đổi cả cuộc đời chúng tôi. Qua những khoảnh khắc cười đùa, những buổi tối ấm áp bên nhau, chúng tôi đã cùng nhau lớn lên, học hỏi và yêu thương.'}</p>
    </section>
    ${storyPhoto ? `<div class="story-photo" data-anim="zoomOut">${img(storyPhoto, `Ảnh cưới ${g.name} và ${b.name}`)}</div>` : ''}
    ${v.hasDate ? `<section class="sec" style="padding-bottom:0"><p class="month" data-anim="slideInUp">Tháng ${v.month}</p>${calendarHtml(v)}</section>` : ''}

    ${v.schedule.length ? `<section class="sec" style="padding-top:0">
      <h2 class="tl-h" data-anim="slideInUp">Timeline</h2>
      <ol class="icons">${v.schedule.slice(0, 4).map((r, i) => `<li data-anim="slideInUp"><span class="ic" aria-hidden="true">${ICONS[tlIcons[i]] || iconFor(i)}</span><time>${r.time}</time><span>${r.title}</span></li>`).join('')}</ol>
    </section>` : ''}

    ${bandPhoto ? `<div class="band"><div data-anim="slideInLeft">${img(bandPhoto, `Ảnh cưới ${g.name} và ${b.name}`)}</div><p data-anim="slideInRight">Being with you turns ordinary moments into timeless memories.</p></div>` : ''}
    ${v.iso ? `<section class="count"><h2>Countdown</h2>${countdownHtml(v)}</section>` : ''}

    ${album.length >= 3 ? `<section class="sec"><h2 class="albumh" data-anim="slideInUp">ALBUM <i>of</i> LOVE</h2><div class="masonry">${album.map((s, i) => `<span data-anim="slideInUp">${img(s, `Ảnh cưới ${i + 1}`)}</span>`).join('')}</div></section>` : ''}
    <section class="sec">${rsvpHtml(v)}</section>
    ${v.gifts.length ? `<section class="sec" style="padding-top:0"><p class="gift-h" data-anim="slideInUp">Gửi mừng cưới</p>${giftsHtml(v)}</section>` : ''}
    ${endPhoto ? `<div class="end-photo" data-anim="fadeIn">${img(endPhoto, `Ảnh cưới ${g.name} và ${b.name}`)}</div>` : ''}
    <p class="sec thanks" data-anim="slideInUp">Thank you!</p>
  </main>
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: XANH_O_LIU_ID });
}
