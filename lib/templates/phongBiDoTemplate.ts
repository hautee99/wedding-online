import type { WeddingConfig } from '../types';
import { buildView, countdownHtml, documentHtml, fadeShowHtml, giftsHtml, HEART_PATH, img, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Phong Bì Đỏ, dựng lại 1:1 theo mẫu CineLove "phong-bi-do" (đo ở khổ 375px, cao 4471px):
 * nền kem #fdf8f4, đỏ rượu #5e0516; phong bì đỏ cắm hai ảnh viền kem và vé "Celebrate with us on our special day",
 * dấu sáp chữ lồng, cẩm chướng hồng; tên và ngày; khối lịch đỏ có ảnh "My Love"; lời báo tin với tên viết tay;
 * hai ảnh tách bởi dải kem có chữ dọc và tim; hai họ; tên khách giãn chữ; một thẻ đỏ gồm lễ thành hôn và tiệc
 * mừng; slider ảnh chuyển mờ và ba ảnh viền kem; đếm ngược ô đỏ; hồi âm; hộp quà tim; lời cảm ơn và ảnh kết.
 * Font: HoaTay1 → Dancing Script, Edwardian Script → Pinyon Script, Chetta Vissto → Bodoni Moda,
 * BrikeyMoura → Cormorant Garamond, Soul Note Display → Cormorant Garamond giãn chữ. Hoa, phong bì, dấu: SVG.
 */
export const PHONG_BI_DO_ID = 'phong-bi-do';

const FONTS =
  'family=Dancing+Script:wght@400;500&family=Great+Vibes&family=Pinyon+Script&family=Bodoni+Moda:wght@500&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Mrs+Saint+Delafield';

const CSS = `
:root{--w:#5e0516;--w2:#922b3e;--cr:#eadcc8;--bg:#fdf8f4;--ink:#35302f;--ds:'Dancing Script',cursive;--pin:'Pinyon Script',cursive;--bm:'Bodoni Moda',serif;--cg:'Cormorant Garamond',serif;--sd:'Mrs Saint Delafield',cursive}
body{background:#efe6e0;font-family:var(--cg);color:#000}
.page{background:var(--bg);overflow:hidden}
.c{text-align:center}
.wgm{position:relative;z-index:3;font-family:var(--sd);font-size:44px;color:var(--w);padding:10px 0 0 14px;line-height:60px;transform:rotate(-8deg);transform-origin:left}
.env{position:relative;height:370px;margin-top:-40px}
.env svg{position:absolute}
.env span svg{position:static;display:block;width:100%;height:100%}
.pol{position:absolute;background:var(--cr);padding:5px}
.pol img{width:100%;height:100%;object-fit:cover;display:block}
.nm{font-family:'Great Vibes',cursive;font-size:34px;color:var(--w);line-height:38px;margin-top:4px}
.dd{font-family:var(--bm);font-size:19.5px;letter-spacing:2px;color:var(--ink);margin-top:14px}
.calb{display:grid;grid-template-columns:133px 1fr;gap:12px;margin:30px 0 0;padding:16px 12px 16px 13px;background:var(--w);border-radius:12px;color:#fff;font-family:var(--cg)}
.calb .card{background:#f3f1f1;padding:5px 5px 0;text-align:center}
.calb .card img{width:100%;height:168px;object-fit:cover;display:block}
.calb .card p{font-family:var(--ds);font-size:22px;color:var(--w);line-height:30px}
.calb .mt{text-align:right;font-weight:500;font-size:15px}
.calb .cal{gap:4px 0;margin-top:8px}
.calb .cal-h{font-weight:700;font-size:11.25px;opacity:1}
.calb .cal-d{height:28px;font-size:12px;font-weight:500}
.calb .cal-d.is-day i{font-size:30px;color:#e0303c}
.tb{font-size:12.8px;text-transform:uppercase;color:#333;margin-top:28px;font-weight:600}
.fn{font-family:var(--pin);font-size:36px;color:var(--w2);line-height:43px}
.and{font-family:var(--pin);font-size:42px;color:#999;line-height:50px}
.split{position:relative;height:290px;margin-top:40px}
.split .p{position:absolute;top:0;height:280px}
.split img,.fr img,.endp img{width:100%;height:100%;object-fit:cover;display:block}
.split .band{position:absolute;left:142px;width:90px;top:40px;height:240px;background:var(--cr)}
.split .vt{position:absolute;top:86px;color:var(--w);font-size:11.25px;writing-mode:vertical-rl;height:200px;text-align:center;font-weight:500}
.split .ht{position:absolute;top:184px;left:172px;width:31px;height:29px;color:#ef8ea0}
.fam{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:70px}
.fam .l{text-align:right}.fam .r{text-align:left}
.fam h3{font-weight:700;font-size:19.5px;text-transform:uppercase}
.fam p{font-weight:700;font-size:12px;text-transform:uppercase;line-height:18.9px;margin-top:8px;color:var(--ink)}
.fam small{display:block;font-style:italic;font-weight:700;font-size:12px;line-height:18.9px;color:#999;margin-top:4px}
.kinh{font-weight:700;font-size:15px;text-transform:uppercase;margin-top:28px}
.qk{font-weight:700;font-size:19.5px;letter-spacing:3px;text-transform:uppercase;color:var(--w);margin-top:20px}
.du{font-weight:700;font-size:19.5px;text-transform:uppercase;line-height:27px;margin-top:20px}
.gc{position:relative;margin:24px 7px 0;background:var(--w);color:#fff;border-radius:12px;padding:24px 8px 34px;text-align:center}
.gc h3{font-weight:700;font-size:19.5px;text-transform:uppercase;line-height:27px}
.gc .vh{font-size:12px;text-transform:uppercase;margin-top:6px}
.gc .t{font-size:19.5px;text-transform:uppercase;margin-top:6px}
.gc .d{font-weight:700;font-size:33px;color:var(--cr);line-height:44px}
.gc .l{font-size:14.25px;line-height:22.4px}
.gc .pl{font-weight:700;font-size:26px;text-transform:uppercase;line-height:34px;margin-top:8px}
.gc .a{font-size:14.25px;line-height:22.4px;margin-top:6px}
.gc .go{display:inline-block;margin-top:10px;padding:2px 20px;border:2px solid #fff;border-radius:999px;color:#fff;font-weight:700;font-size:13.5px;text-transform:uppercase;text-decoration:none}
.gc hr{border:0;border-top:1px solid #fff;width:256px;margin:34px auto}
.gc .pres{font-style:italic;font-size:14.25px;line-height:22.4px;margin-top:22px}
.fade{height:391px;margin:12px 11px 0}
.fr{display:grid;grid-template-columns:121px 118px 112px;justify-content:center;gap:6px;margin-top:6px}
.fr span{height:189px;background:var(--cr);padding:1px}
.cd{display:flex;justify-content:center;gap:20px;margin-top:24px}
.cd-cell{display:grid;width:46px;height:53px;align-content:center;background:var(--w);color:#fff;border-radius:4px;font-family:Arial,sans-serif;font-size:10.5px;line-height:16px}
.cd-cell b{font-weight:400}
.ask{font-weight:500;font-size:15.75px;line-height:22px;color:var(--w);padding:0 24px;margin-top:22px}
.rsvp-box{width:225px;margin:20px auto 0;background:#fff;border:1px solid #e0e0e0;border-radius:5px;box-shadow:0 2px 10px rgba(0,0,0,.1);padding:16px 16px 14px;font-family:Arial,sans-serif}
.rsvp{gap:8px;color:#333}
.rsvp h3{font-size:14.5px;font-weight:700}
.rsvp label,.rsvp fieldset{font-size:10.5px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:7px 9px;font-size:11px;border-color:#e0e0e0;border-radius:4px}
.rsvp button[type=submit]{background:var(--w);color:#fff;border-radius:4px;font-size:10.5px;font-weight:400;padding:6px}
.giftb{position:relative;display:block;width:200px;margin:80px auto 0;padding:58px 10px 12px;border:0;border-radius:14px;background:var(--w);color:var(--cr);font-family:var(--cg);font-size:20px;letter-spacing:.04em;cursor:pointer}
.giftb .hb{position:absolute;top:-36px;left:50%;width:150px;height:100px;margin-left:-75px}
.gift-list{padding:0 18px}
.gift-card{background:#fff;border-radius:10px;padding:12px;margin-top:12px;text-align:center;color:#333}
.gift-qr{width:140px;height:140px;margin:8px auto}
.thx{text-align:center;padding:0 18px}
.thx h2{font-weight:500;font-size:28px;margin-top:40px}
.thx p{font-size:15px;line-height:19px;margin-top:10px;color:#555}
.endp{height:420px;margin-top:10px;-webkit-mask-image:linear-gradient(transparent,#000 22%);mask-image:linear-gradient(transparent,#000 22%)}
`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;

/** Cành cẩm chướng hồng: cánh viền răng cưa, đài xanh, lá mảnh. */
const carnation = (x: number, y: number, r: number, rot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})">${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30})" d="M0 0C${-r * 0.5} ${-r * 0.4} ${-r * 0.6} ${-r} ${-r * 0.2} ${-r * 1.05}l${r * 0.1} ${r * 0.12} ${r * 0.1} ${-r * 0.14} ${r * 0.1} ${r * 0.14} ${r * 0.1} ${-r * 0.12}C${r * 0.6} ${-r} ${r * 0.5} ${-r * 0.4} 0 0Z" fill="${i % 2 ? '#f39aa6' : '#f6b2bc'}" stroke="#e07b8a" stroke-width=".5"/>`).join('')}<circle r="${r * 0.28}" fill="#ee8796"/></g>`;
const CARNATION = `<svg viewBox="0 0 140 177" aria-hidden="true"><g stroke="#6f9a62" stroke-width="2" fill="none"><path d="M80 176C70 140 60 100 40 60M80 176C86 140 96 110 110 90"/></g><g fill="#7fae72"><path d="M58 120c-14-4-22-14-22-22 12 2 20 10 22 22zM90 130c10-10 22-12 28-8-8 8-18 10-28 8z"/><path d="M38 66l4 12-8-2z"/><path d="M108 94l4 10-8-2z"/></g>${carnation(38, 52, 30, 10)}${carnation(108, 82, 20, -20)}<g fill="#f6b2bc"><circle cx="70" cy="30" r="5"/><circle cx="76" cy="24" r="4"/></g></svg>`;

const ENV_BACK = `<svg viewBox="0 0 268 261" style="top:20px;left:62px;width:268px;height:261px" aria-hidden="true"><path d="M0 66L134 0L268 66V261H0Z" fill="#6d1a24"/></svg>`;
const ENV_FRONT = `<svg viewBox="0 0 263 203" style="top:152px;left:57px;width:263px;height:203px;filter:drop-shadow(0 8px 10px rgba(0,0,0,.25))" aria-hidden="true"><defs><linearGradient id="pf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a2430"/><stop offset="1" stop-color="#5b1520"/></linearGradient></defs>
<path d="M0 0L131 100L263 0V203H0Z" fill="url(#pf)"/><path d="M0 203L114 92Q131 80 148 92L263 203Z" fill="#651a24"/><path d="M0 0L131 100L263 0" fill="none" stroke="#4a0f17"/></svg>`;
const TICKET = `<svg viewBox="0 0 230 120" style="top:110px;left:80px;width:230px;height:120px;transform:rotate(-14deg)" aria-hidden="true"><rect x="2" y="2" width="226" height="116" rx="4" fill="#fbf8f2" stroke="#d8d2c2"/><path d="M30 6v108" stroke="#d8d2c2" stroke-dasharray="3 3"/>
<text x="16" y="72" font-family="Bodoni Moda,serif" font-size="8" fill="#555" transform="rotate(-90 16 72)" letter-spacing="2">SAVE THE DATE</text>
<text x="128" y="36" text-anchor="middle" font-family="Dancing Script,cursive" font-size="14" fill="#5e0516">We're getting married!</text><text x="128" y="64" text-anchor="middle" font-family="Cormorant Garamond,serif" font-weight="700" font-size="17" letter-spacing="1" fill="#333">CELEBRATE WITH US</text><text x="128" y="84" text-anchor="middle" font-family="Cormorant Garamond,serif" font-size="9.5" letter-spacing="2" fill="#555">ON OUR SPECIAL DAY</text></svg>`;
const seal = (a: string, b: string) => `<svg viewBox="0 0 70 68" style="top:194px;left:122px;width:70px;height:68px;filter:drop-shadow(0 3px 3px rgba(0,0,0,.35))" aria-hidden="true"><defs><radialGradient id="ws" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#9b3a46"/><stop offset=".6" stop-color="#6a1a25"/><stop offset="1" stop-color="#3e0c13"/></radialGradient></defs>
<path d="M35 3C43 2.6 47.6 6.6 53.8 9.4C61 12.6 66 19 65.4 27.2C67.6 34.6 64.4 42 60 47.6C55.4 54.6 47.2 59.6 37.8 60C28.8 60.8 21 57.2 15.6 51.6C9.6 46.2 6 38.2 6.8 29.8C6.6 22 10.6 15 16.2 10.4C21.4 5.6 27.6 3.2 35 3Z" fill="url(#ws)"/><circle cx="36" cy="31.5" r="18" fill="none" stroke="#e9c5cb" stroke-opacity=".5"/>
<text x="31" y="35" text-anchor="middle" font-family="Pinyon Script,cursive" font-size="22" fill="#fff">${a}</text><text x="41" y="39" text-anchor="middle" font-family="Bodoni Moda,serif" font-size="18" fill="#fff">${b}</text></svg>`;
const POSY = `<svg viewBox="0 0 57 62" aria-hidden="true"><path d="M20 30l8 30 8-30z" fill="#f6e6ea" stroke="#e2c3cb"/>${[[18, 18], [30, 12], [40, 20], [26, 24]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#f4b6c2"/><circle cx="${x}" cy="${y}" r="3" fill="#fff" opacity=".6"/>`).join('')}<circle cx="12" cy="26" r="3" fill="#fff"/><circle cx="46" cy="28" r="3" fill="#fff"/></svg>`;
const HEARTBOX = `<svg class="hb" viewBox="0 0 150 100" aria-hidden="true"><defs><linearGradient id="hx1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a8c"/><stop offset="1" stop-color="#e83f5b"/></linearGradient><linearGradient id="hx2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9aa8"/><stop offset="1" stop-color="#f2536d"/></linearGradient></defs>
<path d="M14 54c0-16 18-24 34-11 16-13 34-5 34 11 0 18-34 38-34 38S14 72 14 54z" fill="url(#hx1)"/><path d="M68 30c0-16 18-26 34-12 16-14 34-6 34 12 0 20-34 40-34 40S68 50 68 30z" transform="rotate(12 102 40)" fill="url(#hx2)"/></svg>`;

interface LetterTheme { id: string; swap: [string, string][]; css: string }
const RED: LetterTheme = { id: PHONG_BI_DO_ID, swap: [], css: '' };

/**
 * Mẫu Hồng Phấn: cùng khung với Phong Bì Đỏ, theo mẫu CineLove "thiep-cuoi-60" — phong bì vải hồng, thẻ và lịch
 * nền hồng #ebb6c6 chữ trắng, tên đỏ rượu, nền xám ngà.
 */
export const HONG_PHAN_ID = 'hong-phan';
const PINK: LetterTheme = {
  id: HONG_PHAN_ID,
  swap: [['#6d1a24', '#f1b3c4'], ['#7a2430', '#f6c4d2'], ['#5b1520', '#eaa5ba'], ['#651a24', '#f3bccb'], ['#4a0f17', '#d98ea6'], ['#9b3a46', '#fbd8e2'], ['#6a1a25', '#f0b0c2'], ['#3e0c13', '#d88aa2']],
  css: ':root{--w:#ebb6c6;--w2:#8e2433;--cr:#fff;--bg:#f2f1ef}.wgm,.fn{color:#8e2433}.nm{color:#8e2433}.calb .card p{color:#8e2433}.qk{color:#8e2433}.ask{color:#8e2433}.cd-cell{background:#ebb6c6}.giftb{color:#fff}.split .vt{color:#fff}.split .band{background:#ebb6c6}',
};

export function renderPhongBiDoHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  return renderLetter(config, guestName, RED);
}
export function renderHongPhanHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  return renderLetter(config, guestName, PINK);
}

function renderLetter(config: WeddingConfig, guestName: string, theme: LetterTheme): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero]);
  const pA = v.photos.hero || q.next();
  const pB = q.next();
  const calP = q.next();
  const split = q.take(2);
  const fade = q.take(5);
  const fr = q.take(3);
  const endP = q.next();
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const dots = v.hasDate ? `${v.day}.${v.month}.${v.yearStr}` : '';
  const spaced = v.hasDate ? `${v.day} . ${v.month} . ${v.yearStr}` : '';
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const lunar = v.lunar.replace(/^\(|\)$/g, '');
  const par = (x: typeof g) => `${x.father ? `Bố ${x.father}<br/>` : ''}${x.mother ? `Mẹ ${x.mother}` : ''}`;

  let cal = '';
  if (v.hasDate) {
    const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
    const days = new Date(v.year, v.monthIndex + 1, 0).getDate();
    const cells = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((h) => `<span class="cal-h" aria-hidden="true">${h}</span>`);
    for (let i = 0; i < lead; i++) cells.push('<span class="cal-d is-empty" aria-hidden="true"></span>');
    for (let n = 1; n <= days; n++) cells.push(n === v.dayNum ? `<span class="cal-d is-day" aria-label="Ngày cưới ${n}"><i aria-hidden="true">${HEART}</i><b>${n}</b></span>` : `<span class="cal-d">${n}</span>`);
    cal = `<div class="calb" data-anim="fadeInUp">${calP ? `<div class="card">${img(calP, alt)}<p>My Love</p></div>` : '<div></div>'}<div><p class="mt">Tháng ${v.month}.${v.yearStr}</p><div class="cal" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}">${cells.join('')}</div></div></div>`;
  }

  const evt = (title: string, time: string, place: string) => `
    <h3>${title}</h3><p class="vh">Vào hồi</p><p class="t">${time.replace(':', ' : ')} , ${v.weekday}</p><p class="d">${spaced}</p>${lunar ? `<p class="l">${lunar}</p>` : ''}
    ${place ? `<p class="pl">${place}</p>` : ''}${v.address ? `<p class="a">${v.address}</p>` : ''}${v.mapUrl ? `<a class="go a-pulse" style="animation-duration:2s" href="${v.mapUrl}" target="_blank" rel="noopener">Xem chỉ đường</a>` : ''}`;

  const body = `
<div class="page">
  <section data-after-open>
    <p class="wgm" data-anim="fadeIn">We got married</p>
    <div class="env">
      ${ENV_BACK}
      ${pA ? `<span class="pol" style="top:24px;left:47px;width:166px;height:217px;transform:rotate(-7deg)" data-anim="fadeInUp">${img(pA, alt, '', true)}</span>` : ''}
      ${pB ? `<span class="pol" style="top:-8px;left:166px;width:166px;height:220px;transform:rotate(8deg)" data-anim="fadeInUp">${img(pB, alt, '', true)}</span>` : ''}
      ${TICKET}
      ${ENV_FRONT}
      ${seal(g.name.charAt(0), b.name.charAt(0))}
      <span style="position:absolute;top:44px;left:-10px;width:140px;height:177px" class="a-float" data-anim="fadeInLeft">${CARNATION}</span>
    </div>
    <h1 class="nm c" data-anim="fadeIn">${g.name} &amp; ${b.name}</h1>
    ${dots ? `<p class="dd c" data-anim="fadeIn">${dots}</p>` : ''}
  </section>
  ${cal}
  <p class="tb c" data-anim="fadeInUp">Trân trọng thông báo lễ thành hôn của</p>
  <p class="fn c" style="margin-top:20px" data-anim="fadeInLeft">${g.fullName}</p>
  <p class="and c" data-anim="zoomIn">and</p>
  <p class="fn c" data-anim="fadeInRight">${b.fullName}</p>
  ${split.length ? `<div class="split">
    <div class="band" data-anim="fadeIn"></div>
    ${split[0] ? `<span class="p" style="left:0;width:142px" data-anim="fadeInLeft">${img(split[0], alt)}</span>` : ''}
    ${split[1] ? `<span class="p" style="right:-4px;width:147px" data-anim="fadeInRight">${img(split[1], alt)}</span>` : ''}
    <p class="vt" style="left:153px" data-anim="fadeIn">Em là bình yên anh muốn giữ</p><p class="vt" style="left:213px" data-anim="fadeIn">Anh là hạnh phúc em muốn trao.</p>
    <span class="ht a-pulse">${HEART}</span>
  </div>` : ''}
  <div class="fam" data-anim="fadeInUp"><div class="l"><h3>Nhà trai</h3><p>${par(g)}</p></div><div class="r"><h3>Nhà gái</h3><p>${par(b)}</p></div></div>
  <p class="kinh c" data-anim="fadeInUp">Trân trọng kính mời</p>
  <p class="qk c" data-anim="fadeIn">${v.guest}</p>
  <p class="du c" data-anim="fadeInUp">Đến dự bữa tiệc thân mật<br/>chung vui cùng gia đình chúng tôi</p>
  ${v.hasDate ? `<article class="gc" data-anim="fadeInUp">
    ${ceremony ? evt('Lễ thành hôn', ceremony.time, 'Tại tư gia nhà trai') + '<hr/>' : ''}
    ${evt('Tiệc mừng lễ thành hôn', v.time, v.venue)}
    <p class="pres">Sự hiện diện của ${v.guest}<br/>Là niềm vinh hạnh cho gia đình chúng tôi</p>
    <span style="position:absolute;left:0;bottom:24px;width:57px;height:62px">${POSY}</span>
  </article>` : ''}
  ${fadeShowHtml(fade, alt)}
  ${fr.length ? `<div class="fr">${fr.map((x) => `<span data-anim="fadeInUp">${img(x, alt)}</span>`).join('')}</div>` : ''}
  ${countdownHtml(v)}
  <p class="ask c" data-anim="fadeIn">Vui lòng điền xác nhận để chúng mình đón tiếp và chuẩn bị được chu đáo hơn<br/>Trân trọng!</p>
  <div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div>
  ${v.gifts.length ? `<button type="button" class="giftb" data-anim="fadeInUp" data-gift-toggle aria-expanded="false" aria-controls="gift-list"><span class="a-wobble" style="position:absolute;top:-36px;left:25px;width:150px;height:100px">${HEARTBOX}</span>Hộp Mừng Cưới</button><div class="gift-list" id="gift-list">${giftsHtml(v)}</div>` : ''}
  <div class="thx" data-anim="fadeInUp"><h2>Lời Cảm Ơn</h2><p>Trân trọng cảm ơn ${v.guest} đã dành thời gian đến chung vui và chúc phúc cho chúng tôi.<br/>Sự hiện diện của ${v.guest} là niềm vinh hạnh và hạnh phúc lớn lao của gia đình chúng tôi.</p></div>
  ${endP ? `<div class="endp" data-anim="fadeIn">${img(endP, alt)}</div>` : '<div style="height:60px"></div>'}
</div>`;

  const html = theme.swap.reduce((acc, [a, z]) => acc.split(a).join(z), body);
  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS + theme.css, body: html, theme: theme.id, noCover: true });
}
