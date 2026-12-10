import type { WeddingConfig } from '../types';
import { buildView, giftBoxHtml, documentHtml, HEART_PATH, img, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Hồng Nâng Ly, dựng lại 1:1 theo mẫu CineLove "thiep-cuoi-139" (đo ở khổ 375px, cao 5027px):
 * nền trắng, đỏ đô #780405; ảnh bìa với dải đỏ trong mờ ghi "Wedding", tên in hoa và ngày; câu thơ; ba ảnh có
 * số ngày / tháng / năm lớn; lịch thanh đỏ có chữ năm mờ; cành hồng nằm; lời mời; tên viết tay; hai họ; hai thẻ
 * đỏ bo 23px (lễ thành hôn, tiệc) có ngày số lớn và nút chỉ đường phập phồng; ảnh "All of me loves all of you";
 * polaroid chú rể, cô dâu với chùm hồng giữa; câu chuyện; khối đỏ "Our memories" với lưới ảnh; hồi âm; lời cảm ơn.
 * Font: Lora giữ đúng bản gốc; Arcittya Begatri → Birthstone, Alisheia → Cormorant Garamond, UVN/HoaTay1 → Pinyon
 * Script / Great Vibes. Hoa hồng: ghép từ tranh Redouté (phạm vi công cộng) trong public/assets/hong-phong.
 */
export const HONG_NANG_LY_ID = 'hong-nang-ly';

const FONTS =
  'family=Lora:ital,wght@0,400;0,700;1,400&family=Birthstone&family=Cormorant+Garamond:wght@400;500&family=Pinyon+Script&family=Great+Vibes';

const A = '/assets/hong-phong';
const CSS = `
:root{--r:#780405;--lo:'Lora',serif;--bs:'Birthstone',cursive;--cg:'Cormorant Garamond',serif;--pin:'Pinyon Script',cursive;--gv:'Great Vibes',cursive}
body{background:#efe6e6;font-family:var(--lo);color:var(--r)}
.page{background:#fff;overflow:hidden}
.c{text-align:center}
.up{text-transform:uppercase}
.fl{position:absolute;pointer-events:none;background:center/contain no-repeat}
.bq{background-image:url(${A}/bouquet.webp)}
.sp{background-image:url(${A}/sprig.webp)}
.cover{position:relative;height:584px}
.cover>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.band{position:absolute;top:397px;left:0;right:0;height:131px;background:rgba(120,4,5,.42);color:#fff;text-align:center}
.band .w{font-family:var(--bs);font-size:54px;line-height:64.8px;color:rgba(255,255,255,.5);margin-top:7px}
.band h1{font-family:var(--cg);font-weight:400;font-size:33px;line-height:39.6px;text-transform:uppercase;margin-top:-16px}
.band p{font-family:var(--cg);font-size:19.5px;line-height:29px}
.qt{font-family:var(--pin);font-size:21px;line-height:29px;margin-top:12px}
.vl{display:block;width:2px;height:46px;background:#1b2a44;margin:26px auto 0}
.tri{position:relative;height:200px;margin-top:20px}
.tri span{position:absolute;width:113px;height:166px;box-shadow:0 6px 12px -6px rgba(0,0,0,.4)}
.tri img,.wide img,.pol img,.mem img,.endp img{width:100%;height:100%;object-fit:cover;display:block}
.tri b{position:absolute;left:24px;bottom:-6px;font-family:var(--cg);font-weight:500;font-size:46px;color:var(--r);line-height:46px}
.calc{position:relative;margin:24px 25px 0}
.calc .hd{background:var(--r);color:#fff;font-size:29px;line-height:36px;padding-left:4px}
.calc .big{position:absolute;left:0;right:0;top:116px;text-align:center;font-size:100px;color:rgba(120,4,5,.18);line-height:100px;z-index:0}
.calc .cal{position:relative;z-index:1;gap:0;padding-top:8px;color:#222}
.calc .cal-h{font-size:12px;opacity:1;line-height:28px}
.calc .cal-d{height:25px;font-size:11.5px}
.calc .cal-d.is-day i{font-size:34px;color:#d22b35}
.lying{display:block;width:65px;height:170px;margin:-20px auto -40px;rotate:-90deg}
.inv{font-weight:700;font-size:15.75px;text-transform:uppercase;line-height:23.6px;margin-top:20px}
.nm{font-family:var(--gv);font-size:45px;line-height:45px}
.fam{display:grid;grid-template-columns:1fr 1fr;margin-top:24px;font-size:12px;line-height:18px;text-align:center}
.fam b{display:block;font-weight:700;text-transform:uppercase;margin-bottom:6px}
.hang{display:block;width:70px;height:109px;margin:6px auto 0}
.card{margin:16px 9px 0;background:var(--r);color:#fff;border-radius:23px;padding:14px 0 24px;text-align:center}
.card h3{font-weight:700;font-size:17.25px;text-transform:uppercase;line-height:26px}
.card .t{font-size:15.75px;text-transform:uppercase;line-height:23.6px;margin-top:4px}
.card .row{display:grid;grid-template-columns:105px 1fr 105px;align-items:center;margin:14px 17px 0}
.card .row span{font-size:17.25px;text-transform:uppercase;line-height:26px;border-top:1px solid #fff;border-bottom:1px solid #fff}
.card .row b{font-family:var(--cg);font-weight:400;font-size:58px;line-height:60px}
.card .l{font-style:italic;font-size:14.25px;margin-top:12px}
.card .p{font-weight:700;font-size:15.75px;text-transform:uppercase;margin-top:10px}
.card .a{font-size:14.25px;margin-top:6px;padding:0 10px}
.card .go{display:inline-block;margin-top:10px;width:172px;line-height:26px;border-radius:999px;background:#fff;color:#6b1706;font-size:14.25px;text-transform:uppercase;text-decoration:none}
.wide{position:relative;display:block;height:250px;margin-top:60px}
.wide p{position:absolute;left:0;right:0;bottom:22px;font-family:var(--gv);font-size:42px;color:#fff;text-align:center;text-shadow:0 2px 10px rgba(0,0,0,.35)}
.duo{position:relative;height:420px;margin-top:40px}
.pol{position:absolute;background:#fff;padding:7px 7px 20px;box-shadow:0 8px 18px -8px rgba(0,0,0,.45)}
.duo .t{position:absolute;width:140px}
.duo .t span{display:block;font-family:var(--gv);font-size:31.5px;line-height:47px}
.duo .t b{display:block;font-weight:400;font-size:19.5px;line-height:29px}
.st{font-size:12px;line-height:18px;padding:0 13px;margin-top:10px}
.mem{background:var(--r);color:#fff;padding:15px 9px 20px;margin-top:40px}
.mem h2{font-family:var(--pin);font-weight:400;font-size:40px;line-height:42px}
.mem .d{font-size:12px;line-height:18px;text-align:justify;margin-top:14px}
.mem .g{display:grid;grid-template-columns:1fr 1fr;gap:9px 8px;margin-top:20px}
.mem .g span{height:253px}
.mem .g span.w{grid-column:1/-1;height:228px}
.ask{font-size:14.25px;line-height:21.4px;margin-top:30px}
.rsvp-box{width:300px;margin:30px auto 0;padding:16px 18px 14px;font-family:Arial,sans-serif}
.rsvp-box .rk{font-size:7.9px;letter-spacing:.9px;color:#333}
.rsvp{gap:8px;color:#333}
.rsvp h3{font-size:13.65px;font-weight:600;color:#111c2d}
.rsvp label,.rsvp fieldset{font-size:10.5px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:7px 9px;font-size:11px;border-color:#e0e0e0;border-radius:6px}
.rsvp button[type=submit]{background:var(--r);color:#fff;border-radius:999px;font-size:10.5px;font-weight:400;padding:7px}
.endp{position:relative;height:274px;margin-top:40px}
.endp::after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,0) 20%,rgba(0,0,0,.45))}
.endp .tx{position:absolute;left:11px;right:11px;top:112px;z-index:1;color:#fff;text-align:center}
.endp h2{font-family:var(--pin);font-weight:400;font-size:42px;line-height:50px}
.endp p{font-size:12px;line-height:18px}
`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const SEAL = `<svg viewBox="0 0 61 79" aria-hidden="true"><defs><radialGradient id="wd" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#d9b48a"/><stop offset="1" stop-color="#8a5a32"/></radialGradient></defs><ellipse cx="30" cy="40" rx="27" ry="30" fill="url(#wd)" stroke="#6b4426" stroke-width="1"/><ellipse cx="30" cy="40" rx="19" ry="22" fill="none" stroke="#6b4426" stroke-opacity=".5"/><path transform="translate(20 30) scale(.85)" d="${HEART_PATH}" fill="#5a3418"/></svg>`;

export function renderHongNangLyHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const cover = v.photos.hero || q.next();
  const tri = q.take(3);
  const wide = q.next();
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const mem = q.take(6);
  const endP = q.next();
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const par = (x: typeof g) => `${x.father ? `Ông. ${x.father}<br/>` : ''}${x.mother ? `Bà. ${x.mother}` : ''}`;
  const nums = v.hasDate ? [v.day, v.month, v.yearStr.slice(2)] : ['', '', ''];

  let cal = '';
  if (v.hasDate) {
    const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
    const days = new Date(v.year, v.monthIndex + 1, 0).getDate();
    const cells = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((h) => `<span class="cal-h" aria-hidden="true">${h}</span>`);
    for (let i = 0; i < lead; i++) cells.push('<span class="cal-d is-empty" aria-hidden="true"></span>');
    for (let n = 1; n <= days; n++) cells.push(n === v.dayNum ? `<span class="cal-d is-day" aria-label="Ngày cưới ${n}"><i aria-hidden="true">${HEART}</i><b>${n}</b></span>` : `<span class="cal-d">${n}</span>`);
    cal = `<div class="calc" data-anim="fadeInUp"><p class="hd">${v.month}.${v.yearStr}</p><span class="big" aria-hidden="true">${v.yearStr}</span><div class="cal" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}">${cells.join('')}</div></div>`;
  }

  const card = (title: string, time: string) =>
    v.hasDate
      ? `<article class="card" data-anim="fadeInUp"><h3>${title}</h3><p class="t">Được tổ chức vào lúc ${time}, ${v.weekday}</p>
      <div class="row"><span>Tháng ${v.month}</span><b data-anim="zoomIn">${v.day}</b><span>Năm ${v.yearStr}</span></div>
      ${v.lunar ? `<p class="l">${v.lunar}</p>` : ''}${v.venue ? `<p class="p">Tại ${v.venue}</p>` : ''}${v.address ? `<p class="a">${v.address}</p>` : ''}
      ${v.mapUrl ? `<a class="go a-pulse" style="animation-duration:1s;animation-delay:.5s" href="${v.mapUrl}" target="_blank" rel="noopener">Xem chỉ đường</a>` : ''}</article>`
      : '';

  const body = `
<div class="page">
  <section class="cover" data-after-open>
    ${cover ? img(cover, alt, '', true) : ''}
    <div class="band" data-anim="fadeIn"><p class="w">Wedding</p><h1>${g.name} &amp; ${b.name}</h1>${v.hasDate ? `<p>${v.day}.${v.month}.${v.yearStr}</p>` : ''}</div>
  </section>
  <p class="qt c" data-anim="fadeInUp">“Hôn nhân là chuyện cả đời,<br/>Yêu người vừa ý, cưới người mình thương...</p>
  <span class="vl" aria-hidden="true"></span>
  ${tri.length ? `<div class="tri">${tri.map((x, i) => `<span style="${['top:20px;left:9px', 'top:0;left:132px', 'top:20px;left:253px'][i]}" data-anim="${['fadeInLeft', 'fadeInDown', 'fadeInRight'][i]}">${img(x, alt)}<b>${nums[i]}</b></span>`).join('')}</div>` : ''}
  ${cal}
  <span class="fl sp lying" style="position:relative" aria-hidden="true"></span>
  <p class="inv c" data-anim="fadeInUp">Trân trọng kính mời ${v.guest} đến<br/>chung vui cùng gia đình chúng tôi</p>
  <p class="nm c" style="margin-top:20px" data-anim="fadeInUp">${g.name}</p><p class="nm c" data-anim="zoomIn">&amp;</p><p class="nm c" data-anim="fadeInUp">${b.name}</p>
  <div class="fam" data-anim="fadeInUp"><div><b>Nhà trai</b>${par(g)}</div><div><b>Nhà gái</b>${par(b)}</div></div>
  <span class="fl sp hang" style="position:relative" aria-hidden="true"></span>
  ${ceremony ? card('Lễ thành hôn', ceremony.time) : ''}
  ${card('Bữa tiệc chung vui', v.time)}
  ${wide ? `<span class="wide" data-anim="fadeIn">${img(wide, alt)}<p>All of me loves all of you</p></span>` : ''}
  ${groomP || brideP ? `<section class="duo">
    ${groomP ? `<span class="pol" style="top:0;left:30px;width:162px;height:223px;rotate:-6deg" data-anim="fadeInLeft">${img(groomP, `Chú rể ${g.name}`)}</span>` : ''}
    <p class="t" style="top:5px;left:235px" data-anim="fadeInRight"><span>Chú rể</span><b>${g.name}</b></p>
    <span class="fl bq" style="top:110px;left:120px;width:150px;height:170px" aria-hidden="true"></span>
    <span style="position:absolute;top:135px;left:160px;width:61px;height:79px" class="a-float">${SEAL}</span>
    ${brideP ? `<span class="pol" style="top:168px;left:177px;width:175px;height:202px;rotate:8deg" data-anim="fadeInRight">${img(brideP, `Cô dâu ${b.name}`)}</span>` : ''}
    <p class="t" style="top:255px;left:28px" data-anim="fadeInLeft"><span>Cô dâu</span><b class="up">${b.name}</b></p>
  </section>` : ''}
  <p class="st c" data-anim="fadeInUp">${v.quote || 'Tình yêu của tôi là một hành trình kỳ diệu, vượt qua bao thử thách để cùng nhau bước đến ngày trọng đại – đám cưới của chúng mình.'}</p>
  <p class="st c" style="margin-top:14px" data-anim="fadeInUp">Đám cưới này là lời cam kết chân thành, là sự bắt đầu của một chương mới – nơi chúng ta cùng vun đắp tổ ấm, cùng sẻ chia mọi vui buồn và cùng nắm tay nhau đi đến cuối con đường mang tên hạnh phúc.</p>
  ${mem.length ? `<section class="mem"><h2 data-anim="fadeInLeft">Our memories</h2><p class="d">This album captures the most beautiful moments of our special day—filled with love, joy, and unforgettable memories. From our heartfelt vows to the first dance, every photo tells a story of our journey together. Surrounded by family and friends, we celebrated a love that will last a lifetime.</p>
    <div class="g">${mem.map((x, i) => `<span class="${i % 3 === 0 ? 'w' : ''}" data-anim="${i % 3 === 0 ? 'fadeInUp' : i % 3 === 1 ? 'fadeInLeft' : 'fadeInRight'}">${img(x, alt)}</span>`).join('')}</div></section>` : ''}
  <p class="ask c" data-anim="fadeInUp">Hãy xác nhận sự có mặt của ${v.guest} để gia đình<br/>chúng tôi chuẩn bị đón tiếp một cách chu đáo nhất.<br/>Trân trọng!</p>
  <div class="rsvp-box" data-anim="fadeInUp"><p class="rk c">R.S.V.P.</p>${rsvpHtml(v)}</div>
  ${giftBoxHtml(v)}
  ${endP ? `<div class="endp" data-anim="fadeIn">${img(endP, alt)}<div class="tx"><h2>Lời cảm ơn!</h2><p>Cảm ơn ${v.guest} đã dành tình cảm cho gia đình chúng tôi! Sự hiện diện của ${v.guest} chính là món quà ý nghĩa nhất, gia đình chúng tôi vô cùng trân quý khi được cùng ${v.guest} chia sẻ niềm hạnh phúc trong ngày trọng đại này.</p></div></div>` : ''}
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: HONG_NANG_LY_ID, noCover: true });
}
