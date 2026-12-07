import type { WeddingConfig } from '../types';
import { buildView, countdownHtml, documentHtml, giftsHtml, img, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Phúc Hỷ, dựng lại 1:1 theo mẫu ZenLove "phuc-hy" (đo ở khổ 375px, cao 3567px):
 * nền kem #f6ece0, đỏ rượu #8a1f2c; ảnh bìa tối dần ở đáy có tên viết tay và ngày; "Ngày đôi tim chung nhịp..." kèm
 * đếm ngược ô đỏ; ảnh so le chú rể / cô dâu (hai ảnh, chữ đặt chéo); lời mời; hai họ có vạch giữa; hai thẻ đỏ bo 18px (tiệc, lễ) với ngày lớn
 * kẻ ngang và nút chỉ đường trắng; dải đỏ "Kiên &amp; Hân" với lưới ảnh; hồi âm; nút gửi quà; Thank you trên ảnh.
 * Font: Lora giữ đúng bản gốc; chữ viết tay → Pinyon Script, chữ in → Cormorant Garamond.
 */
export const PHUC_HY_ID = 'phuc-hy';

const FONTS = 'family=Lora:ital,wght@0,400;0,600;1,400&family=Pinyon+Script&family=Cormorant+Garamond:wght@500;600';

const CSS = `
:root{--r:#8a1f2c;--bg:#f6ece0;--lo:'Lora',serif;--pin:'Pinyon Script',cursive;--cg:'Cormorant Garamond',serif}
body{background:#ead9c7;font-family:var(--lo);color:var(--r)}
.page{background:var(--bg);overflow:hidden}
.c{text-align:center}
.cover{position:relative;height:640px;color:#fff}
.cover>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.cover::after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,0) 55%,rgba(30,20,20,.8))}
.cover h1{position:absolute;left:0;right:0;bottom:62px;z-index:1;font-family:var(--pin);font-weight:400;font-size:40px;text-align:center}
.cover p{position:absolute;left:0;right:0;bottom:28px;z-index:1;font-family:var(--cg);font-size:24px;text-align:center}
.nd{font-family:var(--pin);font-size:34px;margin-top:40px}
.cd{display:flex;justify-content:center;gap:12px;margin-top:14px}
.cd-cell{display:grid;width:72px;height:72px;align-content:center;background:var(--r);color:#fff;border-radius:6px;font-size:14px;line-height:20px}
.cd-cell b{font-weight:400}
.duo{position:relative;height:330px;margin-top:56px}
.duo .p{position:absolute;width:168px;height:250px;box-shadow:0 8px 16px -10px rgba(0,0,0,.4)}
.duo img,.mem img,.endp img{width:100%;height:100%;object-fit:cover;display:block}
.duo .t{position:absolute;width:168px;text-align:center}
.duo .t span{display:block;font-family:var(--pin);font-size:30px}
.duo .t b{display:block;font-weight:400;font-size:18px;text-transform:uppercase}
.inv{font-weight:600;font-size:17px;line-height:26px;text-transform:uppercase;padding:0 16px;margin-top:10px}
.fam{position:relative;display:grid;grid-template-columns:1fr 1fr;margin-top:20px;font-size:12.5px;line-height:19px}
.fam::after{content:"";position:absolute;left:50%;top:0;width:1px;height:76px;background:var(--r)}
.fam b{display:block;font-weight:600;text-transform:uppercase}
.card{margin:24px 12px 0;padding:20px 8px 22px;background:var(--r);color:#fff;border-radius:18px;text-align:center}
.card h3{font-weight:600;font-size:18px;text-transform:uppercase}
.card .t{font-size:15px;text-transform:uppercase;margin-top:6px}
.card .d{width:220px;margin:12px auto 0;border-top:1px solid #fff;border-bottom:1px solid #fff;font-family:var(--cg);font-weight:500;font-size:50px;line-height:62px}
.card .l{font-style:italic;font-size:14px;margin-top:10px}
.card .p{font-weight:600;font-size:15px;text-transform:uppercase;margin-top:10px}
.card .a{font-size:13.5px;margin-top:6px}
.card .go{display:inline-block;margin-top:12px;width:170px;line-height:26px;border-radius:999px;background:#fff;color:var(--r);font-size:14px;text-transform:uppercase;text-decoration:none}
.mem{margin-top:40px;padding:22px 10px 12px;background:var(--r);color:#fff}
.mem h2{font-family:var(--pin);font-weight:400;font-size:44px;text-align:center}
.mem .g{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:16px}
.mem .g span{height:236px}
.ask{font-size:14px;line-height:21px;padding:0 20px;margin-top:20px}
.rsvp-box{width:320px;max-width:calc(100% - 24px);margin:16px auto 0;background:#fff;border-radius:6px;box-shadow:0 2px 10px rgba(0,0,0,.12);padding:16px 12px 14px}
.rsvp{gap:8px;color:#333}
.rsvp h3{font-size:15px;font-weight:600}
.rsvp label,.rsvp fieldset{font-size:11.5px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:6px 9px;font-size:11.5px;border-color:#e0d4c8;border-radius:4px}
.rsvp input[type=radio]{accent-color:#c0303c}
.rsvp button[type=submit]{background:var(--r);color:#fff;border-radius:4px;font-size:11.5px;font-weight:400;padding:6px}
.giftb{display:block;width:330px;max-width:calc(100% - 24px);margin:20px auto 0;line-height:36px;border:0;border-radius:999px;background:var(--r);color:#fff;font-family:var(--lo);font-size:14px;text-transform:uppercase;cursor:pointer}
.gift-list{padding:0 18px}
.gift-card{background:#fff;border-radius:10px;padding:12px;margin-top:12px;text-align:center;color:#333}
.gift-qr{width:140px;height:140px;margin:8px auto}
.endp{position:relative;height:340px;margin-top:24px;color:#fff}
.endp::after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.1),rgba(0,0,0,.55))}
.endp .tx{position:absolute;left:12px;right:12px;bottom:24px;z-index:1;text-align:center}
.endp h2{font-family:var(--pin);font-weight:400;font-size:44px}
.endp p{font-size:13px;line-height:19px}
`;

export function renderPhucHyHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const cover = v.photos.hero || q.next();
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
    const mem = q.take(6);
  const endP = q.next();
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const dmy = v.hasDate ? `${Number(v.day)}.${Number(v.month)}.${v.yearStr}` : '';
  const par = (x: typeof g) => `${x.father ? `Ông: ${x.father}<br/>` : ''}${x.mother ? `Bà: ${x.mother}` : ''}`;
  const card = (title: string, t: string, place: string) => (v.hasDate ? `<article class="card" data-anim="fadeInUp"><h3>${title}</h3><p class="t">Được tổ chức vào lúc ${t}, ${v.weekday}</p><p class="d" data-anim="zoomIn">${dmy}</p>${v.lunar ? `<p class="l">${v.lunar}</p>` : ''}${place ? `<p class="p">${place}</p>` : ''}${v.address ? `<p class="a">${v.address}</p>` : ''}${v.mapUrl ? `<a class="go a-pulse" href="${v.mapUrl}" target="_blank" rel="noopener">Xem chỉ đường</a>` : ''}</article>` : '');

  const body = `
<div class="page">
  <section class="cover" data-after-open>${cover ? img(cover, alt, '', true) : ''}<h1 data-anim="fadeInUp">${g.name} &amp; ${b.name}</h1>${dmy ? `<p data-anim="fadeInUp">${dmy}</p>` : ''}</section>
  <p class="nd c" data-anim="fadeIn">Ngày đôi tim chung nhịp...</p>
  ${countdownHtml(v)}
  <section class="duo">
    ${groomP ? `<span class="p" style="top:0;left:12px" data-anim="fadeInLeft">${img(groomP, `Chú rể ${g.name}`)}</span>` : ''}
    <p class="t" style="top:262px;left:12px" data-anim="fadeInUp"><span>Chú rể</span><b>${g.name}</b></p>
    <p class="t" style="top:0;right:12px" data-anim="fadeInDown"><span>Cô dâu</span><b>${b.name}</b></p>
    ${brideP ? `<span class="p" style="top:66px;right:12px" data-anim="fadeInRight">${img(brideP, `Cô dâu ${b.name}`)}</span>` : ''}
  </section>
  <p class="inv c" data-anim="fadeInUp">Trân trọng kính mời ${v.guest}<br/>tới tham dự và chia sẻ niềm vui</p>
  <div class="fam c" data-anim="fadeInUp"><div><b>Nhà trai</b>${par(g)}</div><div><b>Nhà gái</b>${par(b)}</div></div>
  ${card('Bữa tiệc chung vui', v.time, v.venue)}
  ${ceremony ? card('Lễ thành hôn', ceremony.time, 'Tại tư gia nhà trai') : ''}
  ${mem.length ? `<section class="mem"><h2 data-anim="fadeIn">${g.name} &amp; ${b.name}</h2><div class="g">${mem.map((x, i) => `<span data-anim="${i % 2 ? 'fadeInRight' : 'fadeInLeft'}">${img(x, alt)}</span>`).join('')}</div></section>` : ''}
  <p class="ask c" data-anim="fadeInUp">Hãy xác nhận sự có mặt của ${v.guest} để gia đình chúng tôi chuẩn bị đón tiếp một cách chu đáo nhất.<br/>Trân trọng!</p>
  <div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div>
  ${v.gifts.length ? `<button type="button" class="giftb" data-gift-toggle aria-expanded="false" aria-controls="gift-list">Gửi quà mừng cưới</button><div class="gift-list" id="gift-list">${giftsHtml(v)}</div>` : ''}
  ${endP ? `<div class="endp" data-anim="fadeIn">${img(endP, alt)}<div class="tx"><h2>Thank you</h2><p>Cảm ơn ${v.guest} đã dành tình cảm cho gia đình chúng tôi! Sự hiện diện của ${v.guest} chính là món quà ý nghĩa nhất.</p></div></div>` : '<div style="height:40px"></div>'}
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: PHUC_HY_ID, noCover: true });
}
