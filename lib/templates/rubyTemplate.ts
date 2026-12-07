import type { WeddingConfig } from '../types';
import { buildView, countdownHtml, documentHtml, giftsHtml, HEART_PATH, img, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Ruby Thanh Lịch, dựng lại 1:1 theo mẫu ZenLove "ruby-elegance" (đo ở khổ 375px, cao 4313px):
 * nền trắng, đỏ ruby #8b2635 / #7d1f2a; ảnh bìa; tên viết tay và ngày; dải đỏ có ba ảnh xếp (ảnh giữa cao hơn) cùng
 * lời mời chữ trắng và chữ ký; lời mời in đậm; Nhà trai / Nhà gái có vạch giữa; hai thẻ đỏ bo 15px (tiệc, lễ) với
 * "tháng | ngày lớn | năm" kẻ ngang và nút Xem chỉ đường nhịp đập; ảnh có dải đỏ mờ chứa câu thơ và đếm ngược;
 * lịch đỏ "Tháng 12" có ngày âm nhỏ dưới mỗi ngày, tim đỏ ngày cưới; Love Story với ảnh chú rể / cô dâu so le và
 * đoạn văn canh đều; ảnh dọc lớn; hồi âm; nút Gửi quà mừng cưới; Thank you trên ảnh.
 * Font: Lora giữ đúng bản gốc; Luxurious Script giữ đúng; Ergisa / Alisheia → Cormorant Garamond,
 * High Spirited → Ms Madi, Edwardian → Pinyon Script.
 */
export const RUBY_ID = 'ruby';

const FONTS = 'family=Lora:ital,wght@0,400;0,700;1,400&family=Luxurious+Script&family=Cormorant+Garamond:wght@300;400;500&family=Ms+Madi&family=Pinyon+Script';

const CSS = `
:root{--r:#8b2635;--r2:#7d1f2a;--lo:'Lora',serif;--lx:'Luxurious Script',cursive;--cg:'Cormorant Garamond',serif}
body{background:#efe4e2;font-family:var(--lo);color:var(--r2)}
.page{background:#fff;overflow:hidden}
.c{text-align:center}
.cv{display:block;height:332px}
.cv img,.band span img,.cdp>img,.ls img,.big img,.endp>img{width:100%;height:100%;object-fit:cover;display:block}
.nm{font-family:var(--lx);font-weight:400;font-size:39.75px;line-height:60px;color:var(--r);margin-top:11px}
.dt{font-family:var(--cg);font-weight:500;font-size:21px;line-height:29px;color:var(--r);letter-spacing:.06em}
.band{position:relative;margin-top:12px;padding:0 17px 40px;background:var(--r);color:#fff}
.band .ph{position:relative;height:236px;margin:0 -17px}
.band .ph span{position:absolute;top:35px;width:113px;height:175px}
.band .ph .m{top:18px;left:126px;width:122px;height:209px}
.band p{font-family:var(--cg);font-weight:500;font-size:13.5px;line-height:18px;margin-top:18px}
.band .sg{font-family:'Ms Madi',cursive;font-size:26px;line-height:37px;margin-top:6px}
.inv{font-weight:700;font-size:15.75px;line-height:23.6px;color:var(--r);padding:0 20px;margin-top:24px;text-transform:uppercase}
.fam{position:relative;display:grid;grid-template-columns:1fr 1fr;margin-top:30px;font-size:12px;line-height:18px}
.fam::after{content:"";position:absolute;left:50%;top:-10px;width:1px;height:76px;background:var(--r)}
.fam b{display:block;font-weight:700;text-transform:uppercase;color:#9b3b35}
.card{margin:40px 13px 0;padding:18px 0 20px;border-radius:15px;color:#fff;text-align:center}
.card+.card{margin-top:35px}
.card h3{font-weight:700;font-size:17.25px;line-height:26px;text-transform:uppercase}
.card .t{font-size:15.75px;line-height:23.6px;text-transform:uppercase;margin-top:5px}
.card .row{display:grid;grid-template-columns:105px 1fr 105px;align-items:center;margin:8px 12px 0}
.card .row span{font-size:17.25px;line-height:24px;text-transform:uppercase;border-top:1px solid #fff;border-bottom:1px solid #fff}
.card .row b{font-family:var(--cg);font-weight:300;font-size:70px;line-height:70px}
.card .l{font-style:italic;font-size:14.25px;line-height:21px;margin-top:6px}
.card .p{font-weight:700;font-size:15.75px;line-height:23.6px;text-transform:uppercase;margin-top:12px}
.card .a{font-size:14.25px;line-height:21px;margin-top:8px;padding:0 14px}
.card .go{display:inline-block;width:173px;margin-top:14px;line-height:26px;border-radius:75px;background:#fff;color:var(--r2);font-size:14.25px;text-transform:uppercase;text-decoration:none}
.cdp{position:relative;height:305px;margin-top:64px;color:#fff}
.cdp .bx{position:absolute;left:0;right:0;bottom:0;height:122px;padding-top:9px}
.cdp .bx::before{content:"";position:absolute;inset:0;background:var(--r2);opacity:.5}
.cdp .q{position:relative;font-family:var(--cg);font-weight:500;font-size:15px;line-height:21.4px;text-align:center}
.cd{position:relative;display:flex;justify-content:center;margin-top:4px}
.cd-cell{display:grid;width:70px;height:64px;align-content:center;font-size:12.75px;line-height:19px}
.cd-cell b{font-family:var(--cg);font-weight:500;font-size:18px}
.calb{background:var(--r2);color:#fff;padding:2px 11px 22px}
.calb h2{font-family:var(--lx);font-weight:400;font-style:italic;font-size:39px;line-height:56px;text-align:center}
.calb .cal{gap:0}
.calb .cal-h{opacity:1;font-size:10.7px;line-height:19px;letter-spacing:.43px;margin-bottom:8px}
.calb .cal-d{height:39.5px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;font-size:14.25px;line-height:15px;padding-top:4px}
.calb .cal-d small{font-size:8.55px;line-height:9px;opacity:.65;margin-top:2px}
.calb .cal-d.is-day i{font-size:40px;color:#e3242b;top:-4px}
.calb .cal-d.is-day b{font-weight:400;font-size:14.25px}
.calb .cal-d.is-day small{position:relative;opacity:.9}
.lt{font-family:var(--lx);font-size:45px;line-height:67px;margin-top:10px}
.ls{position:relative;height:510px;margin-top:6px}
.ls span{position:absolute;width:175px;height:192px}
.ls p{position:absolute;width:161px;font-size:11.25px;line-height:16.9px;text-align:justify}
.ls h4{position:absolute;width:175px;text-align:center;font-weight:400}
.ls h4 em{display:block;font-family:var(--lx);font-size:24.75px;line-height:25px;font-style:normal}
.ls h4 b{display:block;font-family:var(--cg);font-weight:500;font-size:24.75px;line-height:28px;text-transform:uppercase}
.big{display:block;width:347px;height:501px;margin:30px auto 0}
.ask{font-size:14.25px;line-height:21.4px;padding:0 10px;margin-top:52px}
.rsvp-box{width:344px;max-width:calc(100% - 30px);margin:12px auto 0;background:#fff;border:1px solid #e0e0e0;border-radius:3.75px;box-shadow:0 0 10px rgba(0,0,0,.5);padding:18px 13px 16px}
.rsvp{gap:7px;color:#333}
.rsvp h3{font-size:16px;font-weight:700}
.rsvp label,.rsvp fieldset{font-size:12px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:5px 9px;font-size:12px;border-color:#e0e0e0;border-radius:4px}
.rsvp input[type=radio]{accent-color:#c0303c}
.rsvp button[type=submit]{background:var(--r2);color:#fff;border-radius:4px;font-size:12px;font-weight:400;padding:5px}
.giftb{display:block;width:344px;max-width:calc(100% - 30px);margin:26px auto 0;line-height:34px;border:0;border-radius:75px;background:var(--r2);color:#fff;font-family:var(--lo);font-size:12px;cursor:pointer}
.gift-list{padding:0 18px}
.gift-card{background:#fff;border-radius:10px;padding:12px;margin-top:12px;text-align:center;color:#333;box-shadow:0 2px 10px rgba(0,0,0,.1)}
.gift-qr{width:140px;height:140px;margin:8px auto}
.endp{position:relative;height:274px;margin-top:25px;color:#fff}
.endp::after{content:"";position:absolute;left:0;right:0;bottom:0;height:154px;background:linear-gradient(rgba(0,0,0,0),rgba(40,10,14,.65))}
.endp .tx{position:absolute;left:11px;right:11px;bottom:8px;z-index:1;text-align:center}
.endp h2{font-family:'Pinyon Script',cursive;font-weight:400;font-size:35px;line-height:53px}
.endp p{font-size:12px;line-height:18px;margin-top:14px}
`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;

/** Ngày âm của từng ngày dương, mùng 1 ghi kèm tháng; không tính được thì bỏ trống. */
function lunarDays(year: number, month: number, days: number): string[] {
  try {
    const fmt = new Intl.DateTimeFormat('en-u-ca-chinese', { day: 'numeric', month: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' });
    return Array.from({ length: days }, (_, i) => {
      const parts = fmt.formatToParts(new Date(Date.UTC(year, month, i + 1, 5)));
      const d = parts.find((p) => p.type === 'day')?.value || '';
      const m = (parts.find((p) => p.type === 'month')?.value || '').replace(/\D/g, '');
      return d === '1' && m ? `1/${m}` : d;
    });
  } catch {
    return [];
  }
}

export function renderRubyHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const cover = v.photos.hero || q.next();
  const band = q.take(3);
  const cdp = q.next();
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const big = q.next();
  const endP = q.next();
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const par = (x: typeof g) => `${x.father ? `Ông: ${x.father}<br/>` : ''}${x.mother ? `Bà: ${x.mother}` : ''}`;
  const card = (title: string, t: string, place: string, bg: string) =>
    v.hasDate
      ? `<article class="card" style="background:${bg}" data-anim="fadeInUp"><h3>${title}</h3><p class="t">Được tổ chức vào lúc ${t}, ${v.weekday}</p><div class="row"><span>Tháng ${Number(v.month)}</span><b data-anim="zoomIn">${Number(v.day)}</b><span>Năm ${v.yearStr}</span></div>${v.lunar ? `<p class="l">${v.lunar.replace(/^\(t/, '(T')}</p>` : ''}${place ? `<p class="p">${place}</p>` : ''}${v.address ? `<p class="a">${v.address}</p>` : ''}${v.mapUrl ? `<a class="go a-pulse" href="${v.mapUrl}" target="_blank" rel="noopener">Xem chỉ đường</a>` : ''}</article>`
      : '';

  let cal = '';
  if (v.hasDate) {
    const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
    const n = new Date(v.year, v.monthIndex + 1, 0).getDate();
    const lun = lunarDays(v.year, v.monthIndex, n);
    const cells = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((h) => `<span class="cal-h" aria-hidden="true">${h}</span>`);
    for (let i = 0; i < lead; i++) cells.push('<span class="cal-d is-empty" aria-hidden="true"></span>');
    for (let d = 1; d <= n; d++) {
      const s = lun[d - 1] ? `<small aria-hidden="true">${lun[d - 1]}</small>` : '';
      cells.push(d === v.dayNum ? `<span class="cal-d is-day" aria-label="Ngày cưới ${d}"><i aria-hidden="true">${HEART}</i><b>${d}</b>${s}</span>` : `<span class="cal-d">${d}${s}</span>`);
    }
    cal = `<section class="calb" data-anim="fadeIn"><h2>Tháng ${Number(v.month)}</h2><div class="cal" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}">${cells.join('')}</div></section>`;
  }

  const body = `
<div class="page">
  ${cover ? `<span class="cv" data-after-open>${img(cover, alt, '', true)}</span>` : ''}
  <h1 class="nm c" data-anim="fadeInUp">${g.name} &amp; ${b.name}</h1>
  ${v.hasDate ? `<p class="dt c" data-anim="fadeInUp">${Number(v.day)}.${Number(v.month)}.${v.yearStr}</p>` : ''}
  <section class="band">
    ${band.length ? `<div class="ph">${band[0] ? `<span style="left:4px" data-anim="fadeInLeft">${img(band[0], alt)}</span>` : ''}${band[1] ? `<span class="m" data-anim="fadeInUp">${img(band[1], alt)}</span>` : ''}${band[2] ? `<span style="left:257px" data-anim="fadeInRight">${img(band[2], alt)}</span>` : ''}</div>` : '<div style="height:24px"></div>'}
    <p data-anim="fadeInUp">Chúng tôi trân trọng kính mời ${v.guest} đến tham dự lễ cưới – một dấu mốc đặc biệt, mở ra hành trình mới của yêu thương và hạnh phúc.</p>
    <p data-anim="fadeInUp">Sự hiện diện của ${v.guest} là niềm vinh hạnh và hạnh phúc lớn lao đối với chúng tôi, góp phần làm cho ngày vui thêm trọn vẹn và ý nghĩa.</p>
    <p data-anim="fadeInUp">Rất mong ${v.guest} thu xếp thời gian đến chung vui, cùng chúng tôi lưu giữ những khoảnh khắc đáng nhớ và gửi những lời chúc phúc tốt đẹp nhất cho hành trình hạnh phúc phía trước.</p>
    <p data-anim="fadeInUp">Trân trọng kính mời!</p>
    <p class="sg" data-anim="fadeInLeft">${g.name.split(' ').pop()} &amp; ${b.name.split(' ').pop()}</p>
  </section>
  <p class="inv c" data-anim="fadeInUp">Trân trọng kính mời ${v.guest} đến chung vui cùng gia đình chúng tôi</p>
  <div class="fam c" data-anim="fadeInUp"><div><b>Nhà trai</b>${par(g)}</div><div><b>Nhà gái</b>${par(b)}</div></div>
  ${card('Bữa tiệc chung vui', v.time, v.venue, 'var(--r)')}
  ${ceremony ? card('Lễ thành hôn', ceremony.time, 'Tại tư gia nhà trai', 'var(--r2)') : ''}
  ${cdp ? `<section class="cdp" data-anim="fadeIn">${img(cdp, alt)}<div class="bx"><p class="q">"Từ hôm nay, ta cùng đếm những ngày mong đợi,<br/>Để mai này, tay nắm tay đi trọn một đời."</p>${countdownHtml(v)}</div></section>` : countdownHtml(v)}
  ${cal}
  <h2 class="lt c" data-anim="fadeIn">Love Story</h2>
  <section class="ls">
    ${groomP ? `<span style="top:12px;left:8px" data-anim="fadeInLeft">${img(groomP, `Chú rể ${g.name}`)}</span>` : ''}
    <p style="top:50px;left:196px" data-anim="fadeInRight">Tình yêu của anh và em là một hành trình kỳ diệu, vượt qua bao thử thách để cùng nhau bước đến ngày trọng đại – đám cưới của chúng mình. Đó không chỉ là khoảnh khắc thiêng liêng đánh dấu sự gắn bó trọn đời, mà còn là minh chứng cho tình cảm bền chặt.</p>
    <h4 style="top:218px;left:8px" data-anim="fadeInUp"><em>Chú rể</em><b>${g.name}</b></h4>
    <p style="top:280px;left:22px" data-anim="fadeInLeft">Đám cưới này là lời cam kết chân thành, là khởi đầu cho một chương mới – nơi chúng ta cùng vun đắp tổ ấm, cùng sẻ chia những niềm vui, nỗi buồn và luôn bên nhau trong mọi chặng đường. Từ hôm nay, anh và em sẽ cùng nắm tay nhau, viết tiếp câu chuyện tình yêu và đi đến cuối con đường hạnh phúc.</p>
    ${brideP ? `<span style="top:203px;left:192px" data-anim="fadeInRight">${img(brideP, `Cô dâu ${b.name}`)}</span>` : ''}
    <h4 style="top:415px;left:192px" data-anim="fadeInUp"><em>Cô dâu</em><b>${b.name}</b></h4>
  </section>
  ${big ? `<span class="big" data-anim="fadeInUp">${img(big, alt)}</span>` : ''}
  <p class="ask c" data-anim="fadeInUp">Hãy xác nhận sự có mặt của ${v.guest} để gia đình<br/>chúng tôi chuẩn bị đón tiếp một cách chu đáo nhất.<br/>Trân trọng!</p>
  <div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div>
  ${v.gifts.length ? `<button type="button" class="giftb" data-gift-toggle aria-expanded="false" aria-controls="gift-list">GỬI QUÀ MỪNG CƯỚI</button><div class="gift-list" id="gift-list">${giftsHtml(v)}</div>` : ''}
  ${endP ? `<div class="endp" data-anim="fadeIn">${img(endP, alt)}<div class="tx"><h2>Thank you</h2><p>Cảm ơn ${v.guest} đã dành tình cảm cho gia đình chúng tôi! Sự hiện diện của ${v.guest} chính là món quà ý nghĩa nhất, gia đình chúng tôi vô cùng trân quý khi được cùng ${v.guest} chia sẻ niềm hạnh phúc trong ngày trọng đại này.</p></div></div>` : '<div style="height:40px"></div>'}
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: RUBY_ID, noCover: true });
}
