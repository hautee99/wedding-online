import type { WeddingConfig } from '../types';
import { buildView, countdownHtml, documentHtml, giftsHtml, HEART_PATH, img, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Đen Trắng, dựng lại 1:1 theo mẫu CineLove "mau-den-trang" (đo ở khổ 375px, cao 5659px):
 * trắng đen thời trang; bìa "LOVE / TRUE VISION" trên ảnh mờ dần; invitation với dấu thoi đen; lời mời; Dear Guest;
 * tên viết tay lớn; ảnh có chữ LOVE; Date &amp; Time; hai sự kiện kèm nút MAPS bo tròn xám; ảnh mờ chuyển động với
 * khung ảnh "Save Our Date"; dresscode bốn chấm màu; ảnh lớn có chữ LOVE mờ; OUR STORY; lịch trên ảnh mờ kèm
 * đếm ngược ô xám; Attendance confirmation; hồi âm; SEND WEDDING GIFT; lời cảm ơn trên ảnh mờ.
 * Font: Montserrat giữ đúng bản gốc; Edwardian Script → Pinyon Script, Moving/Hastegi/chữ LOVE → Italiana,
 * ShowcaseSans → Montserrat đậm in hoa.
 */
export const DEN_TRANG_ID = 'den-trang';

const FONTS = 'family=Montserrat:ital,wght@0,400;0,500;0,700;1,700&family=Pinyon+Script&family=Italiana';

const CSS = `
:root{--k:#474545;--mo:'Montserrat',sans-serif;--pin:'Pinyon Script',cursive;--it:'Italiana',serif}
body{background:#ececec;font-family:var(--mo);font-weight:500;color:#000}
.page{background:#fff;overflow:hidden}
.c{text-align:center}
.dia{display:block;width:10px;height:10px;margin:20px auto 0;background:#000;rotate:45deg}
.cover{position:relative;height:620px}
.cover>img{position:absolute;top:60px;left:0;width:100%;height:560px;object-fit:cover;-webkit-mask-image:linear-gradient(#000 70%,transparent);mask-image:linear-gradient(#000 70%,transparent)}
.lv{position:relative;z-index:1;font-family:var(--it);font-size:46px;letter-spacing:.14em;padding-top:12px;line-height:52px}
.lv small{display:block;font-family:var(--it);font-size:10px;letter-spacing:.2em;line-height:14px}
.inv{font-family:var(--it);font-size:44px;margin-top:6px}
.txt{font-size:10.5px;line-height:17.4px;padding:0 23px;margin-top:14px}
.h{font-weight:700;font-size:17.3px;margin-top:40px}
.dg{font-family:var(--pin);font-size:26px;margin-top:12px}
.sub{font-size:14.3px;margin-top:20px;text-transform:uppercase}
.nm{font-family:var(--pin);font-size:48px;line-height:58px}
.and{font-family:var(--pin);font-size:37px;color:var(--k)}
.lovep{position:relative;display:block;width:300px;height:390px;margin:40px auto 0}
.lovep img,.blur img,.big img,.calp img,.endp img{width:100%;height:100%;object-fit:cover;display:block}
.lovep p{position:absolute;bottom:20px;left:0;right:0;color:#fff;font-family:var(--it);font-size:30px;letter-spacing:.14em;text-align:center}
.lovep p small{display:block;font-size:7px;letter-spacing:.2em}
.dt{font-family:var(--it);font-size:36px;margin-top:40px}
.ev h3{font-weight:700;font-size:19.5px;text-transform:uppercase;margin-top:24px}
.ev .w{font-weight:700;font-size:15px;margin-top:12px}
.ev .p{font-weight:700;font-size:19.5px;margin-top:12px;padding:0 6px}
.ev .a{font-size:10.5px;margin-top:8px;padding:0 6px}
.maps{display:block;width:275px;margin:16px auto 0;line-height:33px;border-radius:20px;background:var(--k);color:#fff;font-weight:700;font-size:15.8px;text-transform:uppercase;text-decoration:none;text-align:center}
.blur{position:relative;height:420px;margin-top:40px}
.blur>img{filter:blur(6px) grayscale(.3);transform:scale(1.08)}
.blur .card{position:absolute;top:70px;left:123px;width:160px;height:300px;background:#fff;padding:10px 8px 40px;box-shadow:0 10px 20px -10px rgba(0,0,0,.4)}
.blur .card p{position:absolute;bottom:8px;left:0;right:0;text-align:center;font-family:var(--it);font-size:19.5px;font-weight:700}
.blur .sv{position:absolute;top:230px;left:20px;font-family:var(--it);font-size:29px;line-height:38px;color:#333}
.blur svg{position:absolute;top:40px;left:-10px;width:160px;height:120px}
.dc{font-family:var(--it);font-size:34px;margin-top:20px}
.dots{display:grid;grid-template-columns:repeat(4,1fr);margin:20px 10px 0;text-align:center;font-size:11.3px;font-weight:400}
.dots i{display:block;width:46px;height:46px;border-radius:50%;margin:0 auto 14px}
.big{position:relative;display:block;height:460px;margin:40px 0 0}
.big p{position:absolute;top:10px;left:0;right:0;text-align:center;font-family:var(--it);font-size:60px;letter-spacing:.14em;color:rgba(255,255,255,.55)}
.st{font-weight:700;font-size:22.5px;text-transform:uppercase;margin-top:40px}
.calp{position:relative;height:340px;margin:30px 12px 0}
.calp>img{filter:brightness(.7)}
.calp .cal{position:absolute;left:8px;top:10px;width:230px;gap:0;color:#fff}
.calp .cal-h{display:none}
.calp .cal-d{height:44px;font-size:11px}
.calp .cal-d.is-day i{font-size:32px;color:#e0303c}
.calp .cd{position:absolute;right:6px;top:10px;display:grid;gap:12px}
.calp .cd-cell{display:flex;gap:4px;justify-content:center;align-items:center;width:71px;height:38px;background:var(--k);color:#fff;border-radius:4px;font-family:Arial,sans-serif;font-size:13.5px}
.calp .cd-cell b{font-weight:400}
.att{font-family:var(--it);font-size:26px;margin-top:20px}
.rsvp-box{width:270px;margin:24px auto 0;background:#fff;border:1px solid #e0e0e0;border-radius:5px;box-shadow:0 2px 10px rgba(0,0,0,.1);padding:16px 18px 14px;font-family:Arial,sans-serif}
.rsvp{gap:8px;color:#333}
.rsvp h3{font-size:14.5px;font-weight:700}
.rsvp label,.rsvp fieldset{font-size:10.5px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:7px 9px;font-size:11px;border-color:#e0e0e0;border-radius:4px}
.rsvp button[type=submit]{background:var(--k);color:#fff;border-radius:4px;font-size:10.5px;font-weight:400;padding:7px}
.giftb{display:block;width:60px;height:60px;margin:14px auto 0;border:0;background:none;padding:0;cursor:pointer}
.gift-list{padding:0 18px}
.gift-card{border:1px solid #eee;border-radius:10px;padding:12px;margin-top:12px;text-align:center}
.gift-qr{width:140px;height:140px;margin:8px auto}
.endp{position:relative;height:300px;margin-top:30px}
.endp>img{filter:blur(4px) grayscale(.3);transform:scale(1.06);opacity:.75}
.endp p{position:absolute;left:20px;right:20px;top:100px;text-align:center;font-size:8.5px;line-height:15px;text-transform:uppercase}
.endp b{position:absolute;left:0;right:0;top:150px;text-align:center;font-family:var(--pin);font-weight:400;font-size:24px}
`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const SWIRL = `<svg viewBox="0 0 160 120" aria-hidden="true"><path d="M2 100C40 90 60 60 80 40c20-20 48-18 46 6-2 22-36 22-40 0-6-30 40-40 72-30" fill="none" stroke="#222" stroke-width="1"/></svg>`;
const ENV = `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M6 24L30 8l24 16v26H6z" fill="#f3dfe2" stroke="#d9b7bd" transform="rotate(-12 30 30)"/><path transform="translate(22 22) scale(.7)" d="${HEART_PATH}" fill="#d0293a"/></svg>`;

export function renderDenTrangHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero]);
  const cover = v.photos.hero || q.next();
  const lovep = q.next();
  const blur = q.next();
  const card = q.next();
  const big = q.next();
  const calP = q.next();
  const endP = q.next();
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;

  let cal = '';
  if (v.hasDate) {
    const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
    const days = new Date(v.year, v.monthIndex + 1, 0).getDate();
    const cells: string[] = [];
    for (let i = 0; i < lead; i++) cells.push('<span class="cal-d is-empty" aria-hidden="true"></span>');
    for (let n = 1; n <= days; n++) cells.push(n === v.dayNum ? `<span class="cal-d is-day" aria-label="Ngày cưới ${n}"><i aria-hidden="true">${HEART}</i><b>${n}</b></span>` : `<span class="cal-d">${n}</span>`);
    cal = `<div class="cal" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}">${cells.join('')}</div>`;
  }
  const dateLine = (t: string) => (v.hasDate ? `${v.weekday}, ${v.day}.${v.month}.${v.yearStr} | ${t}` : '');
  const ev = (title: string, t: string, place: string) => `<section class="ev c" data-anim="fadeInUp"><span class="dia"></span><h3>${title}</h3>${v.hasDate ? `<p class="w">${dateLine(t)}</p>` : ''}${place ? `<p class="p">${place}</p>` : ''}${v.address ? `<p class="a">${v.address}</p>` : ''}${v.mapUrl ? `<a class="maps a-pulse" href="${v.mapUrl}" target="_blank" rel="noopener">Maps</a>` : ''}</section>`;

  const body = `
<div class="page">
  <section class="cover" data-after-open>
    <p class="lv c" data-anim="fadeInDown">LOVE<small>TRUE VISION</small></p>
    ${cover ? img(cover, alt, '', true) : ''}
  </section>
  <p class="inv c" data-anim="fadeIn">invitation</p>
  <span class="dia"></span>
  <p class="txt c" data-anim="fadeInUp"><b>For You</b><br/>you are the people without whom this day would not be complete. That is why we want to celebrate our wedding with you, with the people who mean the most to us. Come with us and let us share unforgettable days together that we will carry in our hearts forever.<br/>We can hardly wait to share these special moments with you!<br/>With all our love,<br/><b><i>${g.name} &amp; ${b.name}</i></b></p>
  <p class="h c" data-anim="fadeInUp">INVITE TO JOIN US</p>
  <p class="dg c" data-anim="zoomIn">${v.guest}</p>
  <p class="sub c">To the celebration of our wedding</p>
  <span class="dia" style="margin-top:40px"></span>
  <h1 style="font-weight:400;margin-top:30px"><span class="nm c" style="display:block" data-anim="fadeInLeft">${g.fullName}</span><span class="and c" style="display:block">and</span><span class="nm c" style="display:block" data-anim="fadeInRight">${b.fullName}</span></h1>
  ${lovep ? `<span class="lovep" data-anim="zoomIn">${img(lovep, alt)}<p>LOVE<small>TRUE VISION</small></p></span>` : ''}
  <p class="dt c" data-anim="fadeIn">Date &amp; Time</p>
  ${ceremony ? ev('Lễ thành hôn', ceremony.time, '') : ''}
  ${blur ? `<section class="blur">${img(blur, '')}${SWIRL}<p class="sv" data-anim="fadeInLeft">Save<br/>&nbsp;Our<br/>&nbsp;&nbsp;Date</p>${card ? `<span class="card" data-anim="fadeInRight">${img(card, alt)}<p>${g.name} &amp; ${b.name}</p></span>` : ''}</section>` : ''}
  ${ev('Wedding Day', v.time, v.venue)}
  <span class="dia" style="margin-top:40px"></span>
  <p class="dc c" data-anim="fadeIn">dresscode</p><p class="c" style="font-size:11px;letter-spacing:.1em">ELEGANT - DECORATION</p>
  <div class="dots">${[['#f8dde2', 'Light Pink'], ['#efb7c3', 'Blush Pink'], ['#f8c9a5', 'Light Orange'], ['#474545', 'Peach Orange']].map(([c, n]) => `<span data-anim="zoomIn"><i style="background:${c}"></i>${n}</span>`).join('')}</div>
  ${big ? `<span class="big" data-anim="fadeIn">${img(big, alt)}<p aria-hidden="true">LOVE</p></span>` : ''}
  <span class="dia" style="margin-top:40px"></span>
  <p class="st c" data-anim="fadeIn">Our Story</p>
  <p class="txt c" data-anim="fadeInUp">${v.quote || 'We’ve shared countless beautiful memories and walked through every chapter hand in hand. Now, with our hearts full of love, we’re ready to begin a new journey together. A journey filled with love, laughter, and endless moments by each other’s side. We’re so grateful to have you here to celebrate this special moment with us. ❤️'}</p>
  ${calP ? `<div class="calp" data-anim="fadeIn">${img(calP, alt)}${cal}${countdownHtml(v)}</div>` : countdownHtml(v)}
  <span class="dia" style="margin-top:40px"></span>
  <p class="att c" data-anim="fadeIn">Attendance confirmation</p>
  <p class="c" style="font-size:10.5px;line-height:17px;margin-top:8px">Guests should be able to RSVP directly through the website</p>
  <div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div>
  ${v.gifts.length ? `<span class="dia" style="margin-top:40px"></span><p class="h c" style="margin-top:20px">HỘP MỪNG CƯỚI</p><p class="c" style="font-size:11px">Sự hiện diện của bạn là món quà quý giá nhất đối với chúng tôi</p><button type="button" class="giftb a-wobble" data-gift-toggle aria-expanded="false" aria-controls="gift-list" aria-label="Xem thông tin mừng cưới">${ENV}</button><div class="gift-list" id="gift-list">${giftsHtml(v, undefined, false)}</div>` : ''}
  ${endP ? `<div class="endp" data-anim="fadeIn">${img(endP, '')}<p>We sincerely hope to have you there on this important day to witness and share this happiness with us.</p><b>Thank you very much.</b></div>` : ''}
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: DEN_TRANG_ID, noCover: true });
}
