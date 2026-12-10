import type { WeddingConfig } from '../types';
import { buildView, countdownHtml, documentHtml, giftsHtml, HEART_PATH, img, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Chữ Ký Hồng, dựng lại 1:1 theo mẫu CineLove "thiep-cuoi-52" (đo ở khổ 375px, cao 5197px):
 * nền giấy ngà vân chéo, nâu #5a3e36 và hồng đất #b07a7a; ảnh bìa tối dần có ngày và lời tâm sự; nút thắt hoa hồng;
 * chữ ký tay của hai người; hai họ với ảnh khung nâu và chibi; vạch chấm; Thiệp Mời với ba ảnh; giờ và ngày số lớn;
 * lịch trình biểu tượng; địa chỉ; ảnh có chữ "Wedding", lịch và đếm ngược "Chỉ còn...."; hồi âm; phong bì quà;
 * ALBUM ẢNH CƯỚI; ảnh kết "TRÂN TRỌNG & BIẾT ƠN !".
 * Font: Quicksand giữ đúng bản gốc; Mallong → Cormorant Garamond, Signora → Sofia Sans Extra Condensed,
 * Summerfun/RetroSignature → Mrs Saint Delafield, chữ ký → Monsieur La Doulaise thay bằng Mrs Saint Delafield.
 */
export const CHU_KY_HONG_ID = 'chu-ky-hong';

const FONTS = 'family=Quicksand:wght@500;700&family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500&family=Sofia+Sans+Extra+Condensed:wght@500;700&family=Mrs+Saint+Delafield&family=Great+Vibes&family=Ms+Madi&family=Tinos:wght@700';

const CSS = `
:root{--br:#5a3e36;--ro:#b07a7a;--ink:#4a4a4a;--q:'Quicksand',sans-serif;--cg:'Cormorant Garamond',serif;--sf:'Sofia Sans Extra Condensed',sans-serif;--sd:'Mrs Saint Delafield',cursive}
body{background:#ece8e2;font-family:var(--cg);color:var(--ink)}
.page{background:#faf8f4 repeating-linear-gradient(135deg,rgba(90,62,54,.025) 0 2px,transparent 2px 9px);overflow:hidden}
.c{text-align:center}
.cover{position:relative;height:530px;color:#fdfdfd}
.cover>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.cover::after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,0) 55%,rgba(20,10,8,.85))}
.cover .d{position:absolute;top:448px;left:0;right:0;z-index:1;font-family:'Tinos',serif;font-weight:700;font-size:21px}
.cover .qt{position:absolute;top:484px;left:37px;right:37px;z-index:1;font-family:var(--q);font-style:italic;font-size:11px;line-height:19px;text-align:center}
.knot{display:block;width:44px;height:44px;margin:-22px auto 0;position:relative;z-index:2}
.sig{display:grid;grid-template-columns:1fr 1fr;margin-top:10px;text-align:center}
.sig b{display:block;font-family:'Ms Madi',cursive;font-weight:400;font-size:52px;line-height:60px;color:#222;rotate:-8deg}
.sig span{font-weight:700;font-size:19.5px;color:var(--ro)}
.lead{font-family:var(--q);font-weight:700;font-size:12px;line-height:18.5px;color:#999;margin-top:14px;padding:0 21px}
.fm{position:relative;height:300px;margin-top:30px}
.fm .ph{position:absolute;width:140px;height:220px;border:4px solid var(--br);overflow:hidden}
.fm img,.trio img,.calp img,.alb img,.endp img{width:100%;height:100%;object-fit:cover;display:block}
.fm .tx{position:absolute;width:190px;text-align:center;font-family:var(--sf);font-weight:700;font-size:15.75px;line-height:25px;color:var(--ink)}
.fm .tx h3{font-size:19.5px;font-weight:700;border-bottom:1px dotted #555;display:inline-block;padding:0 10px 4px;margin-bottom:8px}
.fm .tx i{display:block;font-family:var(--cg);font-weight:500;font-size:13.5px;color:#000}
.fm .who{position:absolute;font-weight:700;font-size:19.5px;color:var(--br)}
.dots{width:220px;margin:30px auto 0;border-top:3px dotted var(--br)}
.tm{font-family:'Great Vibes',cursive;font-size:52px;color:var(--br);line-height:73px;margin-top:20px}
.tm+p{font-weight:700;font-size:19.5px;margin-top:-6px}
.trio{position:relative;height:170px;margin-top:24px}
.trio span{position:absolute;width:82px;height:127px;box-shadow:0 4px 10px -4px rgba(0,0,0,.4)}
.kinh{font-weight:700;font-size:19.5px;text-transform:uppercase;margin-top:40px}
.qk{font-family:var(--sf);font-weight:700;font-size:19.5px;letter-spacing:3px;text-transform:uppercase;color:#7a5a4a;margin-top:14px}
.du{font-weight:700;font-size:19.5px;line-height:33px;margin-top:14px;padding:0 20px}
.row{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;margin-top:20px;font-weight:700;font-size:19.5px}
.row b{font-weight:700;font-size:56px;color:var(--br);border-left:2px solid var(--br);border-right:2px solid var(--br);padding:0 16px;line-height:60px}
.lun{font-size:13.5px;margin-top:6px}
.tl{display:grid;grid-template-columns:1fr 1fr;margin-top:30px}
.tl div{display:grid;grid-template-columns:48px 1fr;align-items:center;font-weight:700;font-size:15px;line-height:22px}
.tl svg{width:44px;height:40px}
.tl b{display:block;letter-spacing:4px}
.ad h4{display:inline-block;font-weight:700;font-size:16.5px;border-bottom:1px solid #000;margin-top:30px}
.ad .p{font-weight:700;font-size:23.25px;text-transform:uppercase;color:var(--br);margin-top:10px}
.ad .a{font-size:13.5px}
.ad a{display:inline-block;margin-top:8px;font-family:Arial,sans-serif;font-weight:700;font-size:19.5px;color:var(--br);text-decoration:none}
.calp{position:relative;height:440px;margin-top:40px;color:#fff}
.calp::after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,0) 20%,rgba(10,6,4,.75))}
.calp .w{position:absolute;top:150px;right:16px;z-index:1;font-family:var(--sd);font-size:52px}
.calp .cal{position:absolute;left:110px;right:8px;top:210px;z-index:1;gap:0}
.calp .cal-h{display:none}
.calp .cal-d{height:30px;font-size:11px}
.calp .cal-d.is-day i{font-size:30px;color:#d0293a}
.calp .cc{position:absolute;left:4px;bottom:24px;z-index:1;font-family:'Ms Madi',cursive;font-size:40px}
.calp .cd{position:absolute;right:6px;bottom:14px;z-index:1;display:flex;gap:10px}
.calp .cd-cell{display:grid;width:38px;height:53px;align-content:center;background:#fdfdfd;color:var(--br);border-radius:4px;font-family:Arial,sans-serif;font-size:10.5px;line-height:15px}
.calp .cd-cell b{font-weight:400}
.ask{font-weight:500;font-size:13.5px;line-height:20px;padding:0 24px;margin-top:14px}
.rsvp-box{width:225px;margin:24px auto 0;background:#fff;border:1px solid #e0e0e0;border-radius:5px;box-shadow:0 2px 10px rgba(0,0,0,.1);padding:16px 16px 14px;font-family:Arial,sans-serif}
.rsvp{gap:8px;color:var(--ink)}
.rsvp h3{font-size:14.5px;font-weight:700}
.rsvp label,.rsvp fieldset{font-size:10.5px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:7px 9px;font-size:11px;border-color:#e0e0e0;border-radius:4px}
.rsvp button[type=submit]{background:var(--br);color:#fff;border-radius:4px;font-size:10.5px;font-weight:400;padding:6px}
.giftb{display:block;margin:50px auto 0;border:0;background:none;padding:0;cursor:pointer;font-family:var(--cg);font-size:19px;color:var(--ink)}
.giftb svg{display:block;width:70px;height:70px;margin:0 auto 6px}
.gift-list{padding:0 18px}
.gift-card{background:#fff;border-radius:10px;padding:12px;margin-top:12px;text-align:center}
.gift-qr{width:140px;height:140px;margin:8px auto}
.albh{display:flex;align-items:center;gap:16px;padding:40px 7px 0;font-family:'Tinos',serif;font-size:19.5px;color:var(--br)}
.albh::after{content:"";width:100px;height:1px;background:#333}
.alb{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:14px 7px 0}
.alb span{height:230px}
.alb .w{grid-column:1/-1;height:170px}.alb .t{grid-column:span 2}.alb .h{grid-column:span 3;height:236px}
.endp{position:relative;height:500px;margin:12px 7px 40px}
.endp::after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,0) 55%,rgba(10,6,4,.8))}
.endp p{position:absolute;bottom:60px;left:0;right:0;z-index:1;color:#fff;font-family:'Tinos',serif;font-size:19px;line-height:30px;text-align:center}
`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const KNOT = `<svg class="knot" viewBox="0 0 44 44" fill="none" stroke="#e57a9a" stroke-width="1.6" aria-hidden="true"><circle cx="22" cy="22" r="5" fill="#f6c3d1"/><path d="M22 17C16 4 4 10 12 18c4 4 10 4 10 4M22 17c6-13 18-7 10 1-4 4-10 4-10 4M22 27c-6 13-18 7-10-1 4-4 10-4 10-4M22 27c6 13 18 7 10-1-4-4-10-4-10-4"/></svg>`;
const ARCH_I = `<svg viewBox="0 0 44 40" fill="none" stroke="#333" stroke-width="1" aria-hidden="true"><path d="M6 38V18a16 16 0 0 1 32 0v20"/><path d="M11 38V20a11 11 0 0 1 22 0v18"/><circle cx="9" cy="12" r="2.4"/><circle cx="15" cy="6" r="2.4"/><circle cx="29" cy="6" r="2.4"/><circle cx="35" cy="12" r="2.4"/><path d="M2 38h40"/></svg>`;
const DINE_I = `<svg viewBox="0 0 44 40" fill="none" stroke="#333" stroke-width="1" aria-hidden="true"><circle cx="22" cy="20" r="13"/><circle cx="22" cy="20" r="9"/><path d="M4 6v8a2 2 0 0 0 2 2v20M6 6v7M8 6v8a2 2 0 0 1-2 2"/><path d="M40 6c-3 3-3 10-3 13h3v17"/></svg>`;
const chibi = (bride: boolean) => `<svg viewBox="0 0 36 50" width="36" height="50" aria-hidden="true">${bride ? '<circle cx="18" cy="9" r="7" fill="#3a2a22"/><circle cx="18" cy="11.5" r="6" fill="#fbe0cf"/><path d="M6 49l5-26c2-5 12-5 14 0l5 26z" fill="#fff" stroke="#ccc"/><circle cx="13" cy="30" r="4" fill="#e04b5a"/>' : '<circle cx="18" cy="9" r="7" fill="#2b2622"/><circle cx="18" cy="11.5" r="6" fill="#fbe0cf"/><path d="M10 19h16v20H10z" fill="#222"/><path d="M11 39h5v10h-5zM20 39h5v10h-5z" fill="#222"/>'}</svg>`;
const ENV = `<svg viewBox="0 0 70 70" aria-hidden="true"><path d="M8 34L35 14l27 20v28H8z" fill="#f6ebe3" stroke="#d6c3b5"/><path d="M8 34l27 20 27-20" fill="none" stroke="#d6c3b5"/><path transform="translate(26 16) scale(.8)" d="${HEART_PATH}" fill="#e88aa0"/><path transform="translate(38 4) scale(.5)" d="${HEART_PATH}" fill="#e88aa0"/></svg>`;

export function renderChuKyHongHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const cover = v.photos.hero || q.next();
  const brideP = v.photos.bride || q.next();
  const groomP = v.photos.groom || q.next();
  const trio = q.take(3);
  const calP = q.next();
  const alb = q.take(7);
  const endP = q.next();
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const hh = (t: string) => t.replace(':', 'h');
  const par = (x: typeof g) => `${x.father ? `Ông : ${x.father}<br/>` : ''}${x.mother ? `Bà : ${x.mother}` : ''}`;

  let cal = '';
  if (v.hasDate) {
    const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
    const days = new Date(v.year, v.monthIndex + 1, 0).getDate();
    const cells: string[] = [];
    for (let i = 0; i < lead; i++) cells.push('<span class="cal-d is-empty" aria-hidden="true"></span>');
    for (let n = 1; n <= days; n++) cells.push(n === v.dayNum ? `<span class="cal-d is-day" aria-label="Ngày cưới ${n}"><i aria-hidden="true">${HEART}</i><b>${n}</b></span>` : `<span class="cal-d">${n}</span>`);
    cal = `<div class="cal" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}">${cells.join('')}</div>`;
  }

  const body = `
<div class="page">
  <section class="cover" data-after-open>
    ${cover ? img(cover, alt, '', true) : ''}
    ${v.hasDate ? `<p class="d" data-anim="fadeInUp">${v.day}.${v.month}.${v.yearStr}</p>` : ''}
    <p class="qt" data-anim="fadeInUp">"Chúng ta đã cùng nhau đi qua nhiều thăng trầm để nhận ra rằng được ở bên nhau là điều quý giá nhất. Hôm nay, trước sự chứng kiến của mọi người, từ khoảnh khắc này chúng ta nhẹ nhàng gọi nhau bằng hai tiếng Vợ - Chồng"</p>
  </section>
  ${KNOT}
  <h1 class="sig" style="font-weight:500" data-anim="fadeInUp"><span style="display:block"><b>${b.name}</b><span>${b.fullName}</span></span><span style="display:block"><b>${g.name}</b><span>${g.fullName}</span></span></h1>
  <p class="lead c" data-anim="fadeInUp">Một hành trình mới của chúng mình bắt đầu từ hôm nay</p>
  <section class="fm">
    ${brideP ? `<span class="ph" style="top:0;left:10px" data-anim="fadeInLeft">${img(brideP, `Cô dâu ${b.name}`)}</span>` : ''}
    <div class="tx" style="top:0;left:165px" data-anim="fadeInRight"><h3>Nhà Gái</h3><br/>${par(b)}</div>
    <span style="position:absolute;top:150px;left:230px">${chibi(true)}</span>
    <p class="who" style="top:210px;left:165px;width:200px;text-align:center">Út nữ : ${b.fullName}</p>
  </section>
  <section class="fm">
    ${groomP ? `<span class="ph" style="top:0;left:150px;width:150px" data-anim="fadeInRight">${img(groomP, `Chú rể ${g.name}`)}</span>` : ''}
    <div class="tx" style="top:0;left:-30px" data-anim="fadeInLeft"><h3>Nhà Trai</h3><br/>${par(g)}</div>
    <span style="position:absolute;top:150px;left:50px">${chibi(false)}</span>
    <p class="who" style="top:210px;left:0;width:150px;text-align:center">${g.fullName}</p>
  </section>
  <div class="dots"></div>
  <p class="tm c" data-anim="fadeIn">Thiệp Mời</p><p class="c">Tham dự lễ cưới ${g.name} &amp; ${b.name}</p>
  ${trio.length ? `<div class="trio">${trio.map((x, i) => `<span style="${['top:20px;left:14px;width:82px;height:127px', 'top:0;left:108px;width:98px;height:130px', 'top:20px;left:218px;width:82px;height:127px'][i]}" data-anim="fadeInUp">${img(x, alt)}</span>`).join('')}</div>` : ''}
  <p class="kinh c" data-anim="fadeInUp">Trân trọng kính mời</p>
  <p class="qk c" data-anim="fadeIn">${v.guest}</p>
  <p class="du c" data-anim="fadeInUp">Đến dự Bữa Tiệc thân mật cùng Gia Đình chúng Tôi vào lúc</p>
  ${v.hasDate ? `<p class="c" style="font-weight:700;font-size:19.5px;margin-top:20px">${v.weekday}</p>
  <div class="row c" data-anim="zoomIn"><span style="letter-spacing:4px">${hh(v.time)}</span><b>${v.day}</b><span>Năm ${v.yearStr}</span></div>
  <p class="c" style="font-weight:700;font-size:19.5px">Tháng ${Number(v.month)}</p>${v.lunar ? `<p class="lun c">${v.lunar}</p>` : ''}` : ''}
  ${v.schedule.length ? `<div class="tl">${v.schedule.slice(0, 2).map((s, i) => `<div data-anim="fadeInUp">${i ? DINE_I : ARCH_I}<p><b>${hh(s.time)}</b>${s.title}</p></div>`).join('')}</div>` : ''}
  ${v.venue || v.address ? `<div class="ad c" data-anim="fadeInUp"><h4>Địa chỉ dự tiệc</h4>${v.venue ? `<p class="p">${v.venue}</p>` : ''}${v.address ? `<p class="a">${v.address}</p>` : ''}${v.mapUrl ? `<a class="a-pulse" href="${v.mapUrl}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}</div>` : ''}
  ${calP ? `<section class="calp" data-anim="fadeIn">${img(calP, alt)}<p class="w">Wedding</p>${cal}<p class="cc">Chỉ còn....</p>${countdownHtml(v)}</section>` : countdownHtml(v)}
  <p class="ask c" data-anim="fadeInUp">Chúng mình rất mong sự hiện diện của ${v.guest} để cùng nhau chung vui, sẻ chia niềm hạnh phúc và lưu lại những khoảnh khắc đáng nhớ trong ngày cưới. Đừng quên để lại xác nhận tham dự để chúng mình chuẩn bị chu đáo hơn!</p>
  <div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div>
  ${v.gifts.length ? `<button type="button" class="giftb" data-gift-toggle aria-expanded="false" aria-controls="gift-list"><span class="a-wobble" style="display:block">${ENV}</span>hộp mừng cưới</button><div class="gift-list" id="gift-list">${giftsHtml(v)}</div>` : ''}
  ${alb.length ? `<p class="albh" data-anim="fadeInLeft">ALBUM ẢNH CƯỚI</p><div class="alb">${alb.map((x, i) => `<span class="${['w', 't', 't', 't', 'h', 'h', 'w'][i]}" data-anim="fadeInUp">${img(x, alt)}</span>`).join('')}</div>` : ''}
  ${endP ? `<div class="endp" data-anim="fadeIn">${img(endP, alt)}<p>TRÂN TRỌNG<br/>&amp;<br/>BIẾT ƠN !</p></div>` : '<div style="height:40px"></div>'}
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: CHU_KY_HONG_ID, noCover: true });
}
