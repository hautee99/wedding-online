import type { WeddingConfig } from '../types';
import { buildView, documentHtml, giftsHtml, HEART_PATH, img, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Rêu Polaroid, dựng lại 1:1 theo mẫu CineLove "thiep-cuoi-148" (đo ở khổ 375px, cao 3931px):
 * nền xám ngà, chữ xanh rêu #465c3d; phong bì rêu cắm hai ảnh polaroid và vé "Celebrate with us", dấu sáp
 * chữ lồng, bó cúc trắng và hồng trắng; khối lịch rêu có ảnh; hai họ; chữ "&" lớn; ảnh đôi tách bởi dải rêu có
 * chữ dọc và tim đập; hai thẻ rêu tiệc cưới / lễ thành hôn; lưới ảnh khung rêu; hồi âm trong vòm trắng; hộp
 * gửi quà; lời cảm ơn.
 * Font: Lora giữ đúng bản gốc; Chillatos/Arcittya → Birthstone, HoaTay1/Aquarelle → Dancing Script,
 * BrikeyMoura → Cormorant Garamond, Beezle → Lora giãn chữ. Hoa cúc, hoa hồng, phong bì, dấu sáp: SVG.
 */
export const REU_POLAROID_ID = 'reu-polaroid';

const FONTS =
  'family=Lora:ital,wght@0,400;0,500;1,400&family=Great+Vibes&family=Birthstone&family=Dancing+Script:wght@400;500&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500';

const CSS = `
:root{--g:#465c3d;--ink:#333;--bg:#f1f0ec;--lo:'Lora',serif;--bs:'Birthstone',cursive;--ds:'Dancing Script',cursive;--cg:'Cormorant Garamond',serif}
body{background:#e4e3de;font-family:var(--lo);color:var(--ink)}
.page{background:var(--bg);overflow:hidden}
.c{text-align:center}
.up{text-transform:uppercase}
.wgm{padding-top:10px;font-family:var(--bs);font-size:40px;letter-spacing:3px;color:var(--g);text-align:left;padding-left:60px;line-height:50px}
.env{position:relative;height:362px}
.env svg{position:absolute}
.pol{position:absolute;background:var(--g);padding:2px}
.pol img{width:100%;height:100%;object-fit:cover;display:block}
.nm{font-family:'Great Vibes',cursive;font-size:36px;color:var(--g);line-height:43px;margin-top:6px}
.dd{font-size:21.75px;letter-spacing:4px;line-height:28px;margin-top:14px}
.calb{display:grid;grid-template-columns:150px 1fr;gap:14px;margin:28px 0 0;padding:16px 12px 16px 15px;background:var(--g);border-radius:12px;color:#fff;font-family:var(--cg)}
.calb .card{background:#fff;padding:4px 4px 0;text-align:center}
.calb .card img{width:100%;height:185px;object-fit:cover;display:block}
.calb .card p{font-family:var(--lo);font-size:11.25px;letter-spacing:2px;color:var(--ink);line-height:26px}
.calb .mt{text-align:right;font-weight:700;font-size:16px}
.calb .cal{gap:4px 0;margin-top:8px}
.calb .cal-h{font-weight:700;font-size:11.25px;opacity:1}
.calb .cal-d{height:30px;font-size:13px;font-weight:600}
.calb .cal-d.is-day i{font-size:30px;color:#b3242c}
.fam{display:grid;grid-template-columns:1fr 1fr;margin-top:26px;font-family:var(--cg)}
.fam h3{font-weight:700;font-size:22px;color:var(--g);text-transform:uppercase}
.fam p{font-size:12px;text-transform:uppercase;line-height:19px;margin-top:6px}
.vq{font-size:14.25px;text-transform:uppercase;margin-top:20px}
.amp{position:relative;height:150px}
.amp .a{position:absolute;inset:0;font-family:var(--bs);font-size:118px;line-height:150px;text-align:center;color:var(--ink)}
.amp .n{position:absolute;font-family:var(--bs);font-size:40px;color:var(--g)}
.split{position:relative;height:300px;margin-top:24px}
.split .p{position:absolute;top:0;height:297px;-webkit-mask-image:linear-gradient(transparent,#000 22%);mask-image:linear-gradient(transparent,#000 22%)}
.split img{width:100%;height:100%;object-fit:cover}
.split .band{position:absolute;left:134px;width:99px;top:96px;height:201px;background:var(--g)}
.split .vt{position:absolute;top:96px;color:#fff;font-family:var(--cg);font-size:11.25px;writing-mode:vertical-rl;height:200px;text-align:center}
.split .ht{position:absolute;top:196px;left:172px;width:31px;height:29px;color:#e3262e}
.kinh{font-size:14.25px;text-transform:uppercase;margin-top:22px}
.qk{font-family:'Great Vibes',cursive;font-size:32px;color:var(--g);line-height:47px}
.du{font-size:15.75px;text-transform:uppercase;line-height:25.7px;margin-top:14px}
.gc{position:relative;margin:16px 8px 0;background:var(--g);color:#fff;border-radius:10px;padding:22px 10px 26px;text-align:center;font-family:var(--cg)}
.gc h3{font-weight:700;font-size:21px;text-transform:uppercase;line-height:27px}
.gc .vl{font-size:12px;text-transform:uppercase;text-decoration:underline;margin-top:6px}
.gc .t{font-size:21px;text-transform:uppercase;margin-top:12px}
.gc .d{font-size:36px;line-height:44px}
.gc .l{font-size:15px;margin-top:2px}
.gc .vn{font-size:15px;text-transform:uppercase;margin-top:12px}
.gc .cl{font-family:var(--bs);font-size:38px;line-height:44px;padding:4px 0}
.gc .big{font-size:36px;text-transform:uppercase;line-height:44px;margin-top:10px}
.gc .ad{font-size:15px;line-height:22px;margin-top:8px}
.gc .go{display:inline-block;margin-top:18px;padding:5px 24px;border-radius:999px;background:#fff;color:var(--ink);font-size:13.5px;font-weight:700;text-transform:uppercase;text-decoration:none}
.gc hr{border:0;border-top:1px solid #fff;width:216px;margin:26px auto 0}
.gc .pres{font-style:italic;font-size:15px;line-height:22.4px;margin-top:14px}
.fr{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:16px 9px 0}
.fr span,.wide{background:var(--g);padding:3px}
.fr img,.wide img,.endp img{width:100%;height:100%;object-fit:cover;display:block}
.fr span{height:164px}
.fr.t span{height:188px}
.wide{display:block;height:175px;margin:10px 9px 0;padding:0}
.endp{height:298px;margin-top:20px;-webkit-mask-image:linear-gradient(transparent,#000 15%,#000 82%,transparent);mask-image:linear-gradient(transparent,#000 15%,#000 82%,transparent)}
.ask{font-size:15.75px;line-height:22px;padding:0 24px;margin-top:-40px;position:relative}
.archc{position:relative;width:272px;margin:30px auto 0;background:#fff;border-radius:136px 136px 0 0;padding:50px 18px 20px;box-shadow:0 10px 30px -20px rgba(0,0,0,.4)}
.archc .rk{font-family:Arial,sans-serif;font-size:7.9px;letter-spacing:.9px}
.rsvp{gap:8px;color:#333;font-family:Arial,sans-serif}
.rsvp h3{font-size:13.65px;font-weight:600;color:#111c2d}
.rsvp label,.rsvp fieldset{font-size:10.5px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:7px 9px;font-size:11px;border-color:#e0e0e0;border-radius:6px}
.rsvp button[type=submit]{background:var(--g);color:#fff;border-radius:999px;font-size:10.5px;font-weight:400;padding:7px}
.giftb{position:relative;display:block;width:236px;margin:100px auto 0;padding:74px 10px 14px;border:0;border-radius:10px;background:var(--g);color:#fff;font-family:Arial,sans-serif;font-size:20px;cursor:pointer}
.giftb svg{position:absolute;top:-40px;left:50%;width:100px;height:100px;margin-left:-50px}
.gift-list{padding:0 18px}
.gift-card{background:#fff;border-radius:10px;padding:12px;margin-top:12px;text-align:center}
.gift-qr{width:140px;height:140px;margin:8px auto}
.thx{font-family:var(--cg);text-align:center;padding:0 18px 40px}
.thx h2{font-weight:500;font-size:30px;margin-top:16px}
.thx p{font-size:17px;line-height:20px;margin-top:10px}
`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;

/** Một bông cúc trắng nhuỵ vàng. */
const daisy = (x: number, y: number, r: number, rot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})">${Array.from({ length: 14 }, (_, i) => `<ellipse rx="${(r * 0.28).toFixed(1)}" ry="${r.toFixed(1)}" transform="rotate(${(i * 360) / 14}) translate(0 ${(-r * 0.95).toFixed(1)})" fill="#fff" stroke="#d9d6cc" stroke-width=".5"/>`).join('')}<circle r="${(r * 0.42).toFixed(1)}" fill="#f2c12e"/><circle r="${(r * 0.42).toFixed(1)}" fill="none" stroke="#d99a16" stroke-width=".6"/></g>`;

/** Bó cúc trắng với bông baby. */
const DAISIES = `<svg viewBox="0 0 143 200" aria-hidden="true"><g stroke="#6f8f4e" stroke-width="1.4" fill="none"><path d="M100 196C80 150 60 110 30 60M100 196C90 140 84 100 70 40M100 196C100 150 108 110 120 70M100 196C70 160 40 140 12 120"/></g>
<g fill="#7d9d5a">${[[44, 96, -30], [72, 120, 20], [110, 120, 40], [30, 136, -50]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="12" transform="rotate(${r} ${x} ${y})"/>`).join('')}</g>
${daisy(30, 58, 13, 10)}${daisy(70, 38, 11, -10)}${daisy(122, 70, 10, 20)}${daisy(14, 118, 10)}${daisy(54, 86, 9, 30)}
<g fill="#fff" stroke="#e4e1d8" stroke-width=".4">${Array.from({ length: 22 }, (_, i) => `<circle cx="${80 + ((i * 17) % 50)}" cy="${90 + ((i * 23) % 60)}" r="${2 + (i % 3)}"/>`).join('')}</g></svg>`;

/** Hồng trắng nhỏ. */
const rose = (x: number, y: number, r: number) =>
  `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#f7f3ea" stroke="#ddd5c4"/><path d="M${-r * 0.6} 0a${r * 0.6} ${r * 0.6} 0 1 1 ${r * 1.2} 0M${-r * 0.3} -1a${r * 0.3} ${r * 0.3} 0 1 1 ${r * 0.6} 0" fill="none" stroke="#d4c9b2" stroke-width="1"/></g>`;
const ROSES = `<svg viewBox="0 0 88 96" aria-hidden="true"><g fill="#7d9d5a"><ellipse cx="20" cy="60" rx="6" ry="14" transform="rotate(-40 20 60)"/><ellipse cx="66" cy="62" rx="6" ry="14" transform="rotate(40 66 62)"/></g><path d="M44 94V60" stroke="#6f8f4e" stroke-width="2"/>${rose(30, 40, 15)}${rose(58, 36, 14)}${rose(44, 20, 12)}${rose(44, 54, 13)}</svg>`;

/** Phong bì xanh rêu: mặt sau với nắp mở, mặt trước có nắp chữ V. */
const ENV_BACK = `<svg viewBox="0 0 268 261" style="top:10px;left:70px;width:268px;height:261px" aria-hidden="true"><defs><pattern id="lin" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 4L4 0" stroke="#000" stroke-opacity=".06"/></pattern></defs>
<path d="M0 66L134 0L268 66V261H0Z" fill="#4c6542"/><path d="M0 66L134 0L268 66V261H0Z" fill="url(#lin)"/></svg>`;
const ENV_FRONT = `<svg viewBox="0 0 270 194" style="top:150px;left:57px;width:270px;height:194px;filter:drop-shadow(0 8px 10px rgba(0,0,0,.25))" aria-hidden="true">
<path d="M0 0L135 96L270 0V194H0Z" fill="#4d6743"/><path d="M0 194L118 88Q135 78 152 88L270 194Z" fill="#435b3a"/><path d="M0 0L135 96L270 0" fill="none" stroke="#3a5032" stroke-width="1"/><path d="M0 0L135 96L270 0V194H0Z" fill="url(#lin)"/></svg>`;
const TICKET = `<svg viewBox="0 0 220 110" style="top:118px;left:90px;width:220px;height:110px;transform:rotate(-14deg)" aria-hidden="true"><rect x="2" y="2" width="216" height="106" rx="4" fill="#fbf9f3" stroke="#d8d2c2"/><circle cx="2" cy="55" r="9" fill="#4d6743"/><circle cx="218" cy="55" r="9" fill="#4d6743"/>
<text x="110" y="34" text-anchor="middle" font-family="Dancing Script,cursive" font-size="15" fill="#333">We're getting married!</text><text x="110" y="62" text-anchor="middle" font-family="Cormorant Garamond,serif" font-weight="700" font-size="17" letter-spacing="1" fill="#333">CELEBRATE WITH US</text><text x="110" y="84" text-anchor="middle" font-family="Cormorant Garamond,serif" font-size="10" letter-spacing="2" fill="#555">SAVE THE DAY</text></svg>`;
const seal = (a: string, b: string) => `<svg viewBox="0 0 63 57" style="top:211px;left:161px;width:63px;height:57px;filter:drop-shadow(0 3px 3px rgba(0,0,0,.35))" aria-hidden="true"><defs><radialGradient id="sg" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#7f9a74"/><stop offset=".6" stop-color="#4f6b46"/><stop offset="1" stop-color="#2f4229"/></radialGradient></defs>
<path d="M31.5 2C39 1.6 43 5 48.6 7.6C55 10.4 59.4 16 59 23.4C61 30 58 36.6 54 41.6C49.8 48 42.4 52.4 34 52.8C26 53.6 19 50.4 14.2 45.4C8.8 40.6 5.6 33.4 6.4 26C6.2 19 9.8 12.8 14.8 8.6C19.4 4.4 25 2.2 31.5 2Z" fill="url(#sg)"/><circle cx="32" cy="27.5" r="16" fill="none" stroke="#dfe8d6" stroke-opacity=".6"/>
<text x="27" y="27" text-anchor="middle" font-family="Birthstone,cursive" font-size="17" fill="#fff">${a}</text><text x="37" y="38" text-anchor="middle" font-family="Birthstone,cursive" font-size="14" fill="#fff">${b}</text></svg>`;

const GIFTBOX = `<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="40" rx="40" ry="14" fill="#f7cfa5"/><path d="M10 40v36c0 8 18 14 40 14s40-6 40-14V40" fill="#f3b98a"/><path d="M10 40c0 8 18 14 40 14s40-6 40-14" fill="none" stroke="#e59e6c"/><path d="M50 54v36" stroke="#e87e7e" stroke-width="5"/><path d="M50 26c-12-16-30-14-26-4 3 8 18 6 26 4zM50 26c12-16 30-14 26-4-3 8-18 6-26 4z" fill="#ee8f8f"/><circle cx="50" cy="26" r="5" fill="#e87e7e"/></svg>`;

export function renderReuPolaroidHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero]);
  const pA = v.photos.hero || q.next();
  const pB = q.next();
  const calP = q.next();
  const split = q.take(2);
  const fr1 = q.take(3);
  const wide = q.next();
  const fr2 = q.take(3);
  const endP = q.next();
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const dots = v.hasDate ? `${v.day}.${v.month}.${v.yearStr}` : '';
  const spaced = v.hasDate ? `${v.day} . ${v.month} . ${v.yearStr}` : '';
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const lunar = v.lunar.replace(/^\(|\)$/g, '');
  const par = (x: typeof g) => `${x.father ? `Ông ${x.father}<br/>` : ''}${x.mother ? `Bà ${x.mother}` : ''}`;

  let cal = '';
  if (v.hasDate) {
    const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
    const days = new Date(v.year, v.monthIndex + 1, 0).getDate();
    const cells = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((h) => `<span class="cal-h" aria-hidden="true">${h}</span>`);
    for (let i = 0; i < lead; i++) cells.push('<span class="cal-d is-empty" aria-hidden="true"></span>');
    for (let n = 1; n <= days; n++) cells.push(n === v.dayNum ? `<span class="cal-d is-day" aria-label="Ngày cưới ${n}"><i aria-hidden="true">${HEART}</i><b>${n}</b></span>` : `<span class="cal-d">${n}</span>`);
    cal = `<div class="calb" data-anim="fadeInUp">${calP ? `<div class="card">${img(calP, alt)}<p>${dots}</p></div>` : '<div></div>'}<div><p class="mt">Tháng ${Number(v.month)}.${v.yearStr}</p><div class="cal" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}">${cells.join('')}</div></div></div>`;
  }

  const card = (title: string, time: string, extra: string) => `<article class="gc" data-anim="fadeInUp">
    <h3>${title}</h3><p class="vl">Vào lúc</p>
    <p class="t">${time} , ${v.weekday}</p><p class="d">${spaced}</p>${lunar ? `<p class="l">${lunar}</p>` : ''}${extra}</article>`;

  const body = `
<div class="page">
  <section data-after-open>
    <p class="wgm" data-anim="fadeInDown">We got married</p>
    <div class="env">
      ${ENV_BACK}
      ${pA ? `<span class="pol" style="top:20px;left:54px;width:170px;height:223px;transform:rotate(-6deg)" data-anim="fadeInUp">${img(pA, alt, '', true)}</span>` : ''}
      ${pB ? `<span class="pol" style="top:29px;left:169px;width:176px;height:225px;transform:rotate(9deg)" data-anim="fadeInUp">${img(pB, alt, '', true)}</span>` : ''}
      ${TICKET}
      ${ENV_FRONT}
      ${seal(b.name.charAt(0), g.name.charAt(0))}
      <span style="position:absolute;top:19px;left:-14px;width:143px;height:200px" class="a-float" data-anim="fadeInLeft">${DAISIES}</span>
      <span style="position:absolute;top:257px;left:315px;width:88px;height:96px" data-anim="fadeInRight">${ROSES}</span>
    </div>
    <h1 class="nm c" data-anim="fadeInUp">${b.name} &amp; ${g.name}</h1>
    ${dots ? `<p class="dd c" data-anim="fadeInUp">${dots}</p>` : ''}
  </section>
  ${cal}
  <div class="fam c" data-anim="fadeInUp"><div><h3>Nhà gái</h3><p>${par(b)}</p></div><div><h3>Nhà trai</h3><p>${par(g)}</p></div></div>
  <p class="vq c" data-anim="fadeInUp">Trân trọng báo tin lễ vu quy của</p>
  <div class="amp" data-anim="zoomIn"><span class="a" aria-hidden="true">&amp;</span><span class="n" style="top:12px;left:24px">${b.name}</span><span class="n" style="top:96px;right:30px">${g.name}</span></div>
  ${split.length ? `<div class="split">
    ${split[0] ? `<span class="p" style="left:0;width:134px" data-anim="fadeInLeft">${img(split[0], alt)}</span>` : ''}
    ${split[1] ? `<span class="p" style="right:0;width:142px" data-anim="fadeInRight">${img(split[1], alt)}</span>` : ''}
    <div class="band" data-anim="fadeIn"></div>
    <p class="vt" style="left:143px">Em là bình yên anh muốn giữ</p><p class="vt" style="left:216px">Anh là hạnh phúc em muốn trao.</p>
    <span class="ht a-pulse">${HEART}</span>
  </div>` : ''}
  <p class="kinh c" data-anim="fadeInUp">Trân trọng kính mời</p>
  <p class="qk c" data-anim="zoomIn">${v.guest}</p>
  <p class="du c" data-anim="fadeInUp">Dự buổi tiệc mừng<br/>chung vui cùng gia đình chúng tôi</p>
  ${v.hasDate ? card('Dự buổi tiệc chung vui', v.time, `${v.venue ? `<p class="vn">Địa điểm tổ chức</p><p class="cl">${v.venue}</p>` : ''}${v.address ? `<p class="ad">${v.address}</p>` : ''}${v.mapUrl ? `<a class="go" href="${v.mapUrl}" target="_blank" rel="noopener">Xem chỉ đường</a>` : ''}<hr/>`) : ''}
  ${v.hasDate && ceremony ? card('Tham dự lễ thành hôn', ceremony.time, `<p class="big">Tư gia nhà trai</p>${v.address ? `<p class="ad" style="font-size:19px;line-height:30px">${v.address}</p>` : ''}<p class="pres">Sự hiện diện của ${v.guest}<br/>Là niềm vinh hạnh cho gia đình chúng tôi</p><span style="position:absolute;left:-4px;bottom:-30px;width:70px;height:99px">${DAISIES}</span>`) : ''}
  ${fr1.length ? `<div class="fr" style="margin-top:22px">${fr1.map((x) => `<span data-anim="fadeInUp">${img(x, alt)}</span>`).join('')}</div>` : ''}
  ${wide ? `<span class="wide" data-anim="zoomIn">${img(wide, alt)}</span>` : ''}
  ${fr2.length ? `<div class="fr t">${fr2.map((x) => `<span data-anim="fadeInUp">${img(x, alt)}</span>`).join('')}</div>` : ''}
  ${endP ? `<div class="endp" data-anim="fadeIn">${img(endP, alt)}</div>` : ''}
  <p class="ask c" data-anim="fadeInUp">Vui lòng điền xác nhận để chúng mình đón tiếp và chuẩn bị được chu đáo hơn<br/>Trân trọng!</p>
  <div class="archc" data-anim="fadeInUp"><p class="rk c">R.S.V.P.</p>${rsvpHtml(v)}</div>
  ${v.gifts.length ? `<button type="button" class="giftb" data-anim="fadeInUp" data-gift-toggle aria-expanded="false" aria-controls="gift-list"><span class="a-wobble" style="position:absolute;top:-40px;left:50%;width:100px;height:100px;margin-left:-50px">${GIFTBOX}</span>Hộp Mừng Cưới</button><div class="gift-list" id="gift-list">${giftsHtml(v)}</div>` : ''}
  <div class="thx" data-anim="fadeInUp"><h2>Lời Cảm Ơn</h2><p>Trân trọng cảm ơn ${v.guest} đã dành thời gian đến chung vui và chúc phúc cho chúng tôi. Sự hiện diện của ${v.guest} là niềm vinh hạnh và hạnh phúc lớn lao của gia đình chúng tôi.</p></div>
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: REU_POLAROID_ID, noCover: true });
}
