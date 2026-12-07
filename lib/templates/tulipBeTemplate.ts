import type { WeddingConfig } from '../types';
import { buildView, countdownHtml, documentHtml, giftsHtml, HEART_PATH, img, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Tulip Be, dựng lại 1:1 theo mẫu ZenLove "thiep-cuoi-130-pre" (đo ở khổ 375px, cao 5045px):
 * nền ngà, màu be ô liu #928360; "The wedding of", tên in hoa mảnh với "&" mờ; ảnh viền trắng giữa nét tulip vẽ tay;
 * ngày; chữ lồng; "We walked through…"; ảnh tràn; lời mời; hai họ; tên; hai khối sự kiện ngày số lớn và nút chỉ đường
 * phập phồng; Love Story trên nền ảnh với hai ảnh viền trắng; lịch ô liu bo 22.5px; ALBUM of love; hồi âm; Thank you.
 * Font: Lora giữ đúng bản gốc; Alisheia → Cormorant Garamond, Beyond Perfection/Arcittya → Corinthia/Birthstone,
 * Alexandria Signature → Ms Madi, HoaTay1 → Great Vibes, Hastegi/Flavinda → Italiana/Pinyon Script.
 */
export const TULIP_BE_ID = 'tulip-be';

const FONTS = 'family=Lora:ital,wght@0,400;0,700;1,400&family=Cormorant+Garamond:ital,wght@0,400;1,400&family=Corinthia:wght@400;700&family=Birthstone&family=Ms+Madi&family=Great+Vibes&family=Italiana&family=Pinyon+Script';

const CSS = `
:root{--k:#928360;--k2:#866937;--bg:#fdf9f4;--lo:'Lora',serif;--cg:'Cormorant Garamond',serif;--co:'Corinthia',cursive;--bs:'Birthstone',cursive;--mm:'Ms Madi',cursive;--gv:'Great Vibes',cursive;--it:'Italiana',serif;--pin:'Pinyon Script',cursive}
body{background:#efe8dc;font-family:var(--lo);color:var(--k)}
.page{background:var(--bg);overflow:hidden}
.c{text-align:center}
.up{text-transform:uppercase}
.tw{font-family:var(--cg);font-style:italic;font-size:17.25px;padding-top:17px}
.nm{position:relative;height:120px;font-family:var(--cg);font-size:42px;text-transform:uppercase;line-height:63px}
.nm .a{position:absolute;top:30px;left:-13px;width:166px;text-align:center;font-family:var(--co);font-size:80px;color:rgba(146,131,96,.3);text-transform:none}
.hero{position:relative;height:420px;margin-top:6px}
.hero .ph{position:absolute;top:28px;left:62px;width:204px;height:300px;padding:6px;background:#fff;box-shadow:0 8px 20px -10px rgba(0,0,0,.4);z-index:2}
.hero .ph img,.wide img,.ls img,.alb img,.endp img{width:100%;height:100%;object-fit:cover;display:block}
.tul{position:absolute;pointer-events:none}
.dd{font-size:21px;margin-top:-30px;position:relative;z-index:3}
.mono{position:relative;height:110px;margin-top:10px}
.mono span{position:absolute;left:0;right:0;text-align:center}
.wtt{font-size:14.25px;line-height:17.1px;text-transform:uppercase}
.wide{display:block;height:226px;margin-top:30px}
.inv{font-size:15.75px;font-weight:700;line-height:23.6px;text-transform:uppercase;padding:0 14px;margin-top:40px}
.fam{position:relative;display:grid;grid-template-columns:1fr 1fr;margin-top:24px;font-size:12px;line-height:18px}
.fam::after{content:"";position:absolute;left:50%;top:0;width:1px;height:62px;background:var(--k)}
.fam b{display:block;font-weight:700;text-transform:uppercase;margin-bottom:6px}
.n2{font-family:var(--cg);font-size:42px;line-height:42px;text-transform:uppercase;margin-top:40px}
.ev{position:relative;margin-top:30px}
.ev h3{font-weight:700;font-size:17.25px;text-transform:uppercase}
.ev .t{font-size:15.75px;text-transform:uppercase;margin-top:6px}
.ev .row{display:grid;grid-template-columns:105px 1fr 105px;align-items:center;margin:8px 26px 0}
.ev .row span{font-size:17.25px;text-transform:uppercase;border-top:1px solid var(--k);border-bottom:1px solid var(--k);line-height:26px}
.ev .row b{font-family:var(--cg);font-weight:400;font-size:60px;line-height:66px}
.ev .l{font-style:italic;font-size:14.25px;margin-top:8px}
.ev .p{font-weight:700;font-size:15.75px;text-transform:uppercase;margin-top:10px}
.ev .a{font-size:14.25px;margin-top:4px;padding:0 10px}
.go{display:inline-block;margin-top:12px;width:170px;line-height:26px;border-radius:75px;background:var(--k);color:#fff;font-size:14.25px;text-transform:uppercase;text-decoration:none}
.ls{position:relative;height:620px;margin-top:60px;color:#fff;overflow:hidden}
.ls>img{position:absolute;inset:0;filter:brightness(.55) sepia(.3)}
.ls h2{position:relative;font-family:var(--bs);font-weight:400;font-size:52px;line-height:67px;padding-top:12px}
.ls .pol{position:absolute;background:#fff;padding:6px;box-shadow:0 8px 16px -8px rgba(0,0,0,.6)}
.ls .tx{position:absolute;font-size:11px;line-height:17px;text-align:justify}
.ls .who{position:absolute;text-align:center;width:175px;color:var(--k2)}
.ls .who span{display:block;font-family:var(--mm);font-size:16px}
.ls .who b{display:block;font-family:var(--cg);font-weight:400;font-size:24.75px;text-transform:uppercase}
.calw{position:relative;margin-top:40px}
.calw .mh{font-family:var(--mm);font-size:22px}
.calw .box{width:283px;margin:10px 0 0 81px;padding:14px 8px;background:var(--k);border-radius:22.5px;color:#fff}
.calw .cal{gap:0}
.calw .cal-h{display:none}
.calw .cal-d{height:32px;font-size:12px}
.calw .cal-d.is-day i{font-size:32px;color:#d23c3c}
.cd{display:flex;justify-content:center;gap:16px;margin-top:24px}
.cd-cell{display:grid;width:56px;height:56px;align-content:center;border:1px solid var(--k);border-radius:6px;font-size:12px;line-height:18px}
.cd-cell b{font-weight:400;font-size:18px}
.alb{position:relative;margin-top:40px}
.alb .g{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 10px}
.alb .g span{height:200px}
.alb .g .w{grid-column:1/-1;height:200px;position:relative}
.alb .g .w b{position:absolute;right:14px;bottom:8px;font-family:var(--cg);font-weight:400;font-size:55px;color:#fff;text-transform:uppercase}
.alb .ol{font-family:var(--gv);font-size:52px;text-align:center}
.ask{font-size:14.25px;line-height:21px;padding:0 20px;margin-top:40px}
.rsvp-box{width:300px;margin:24px auto 0;background:#fff;border:1px solid #efe8dc;border-radius:6px;padding:16px 14px 14px;font-family:var(--lo)}
.rsvp{gap:8px;color:#555}
.rsvp h3{font-size:16px;font-weight:700}
.rsvp label,.rsvp fieldset{font-size:12.5px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:6px 9px;font-size:12px;border-color:#e0d8c8;border-radius:4px}
.rsvp input[type=radio]{accent-color:#b5543c}
.rsvp button[type=submit]{background:var(--k);color:#fff;border-radius:4px;font-size:12.5px;font-weight:400;padding:6px}
.gift-list{padding:0 18px}
.gift-card{border:1px solid #e0d8c8;border-radius:10px;padding:12px;margin-top:12px;text-align:center}
.gift-qr{width:140px;height:140px;margin:8px auto}
.giftb{display:block;margin:24px auto 0;padding:4px 24px;border:0;border-radius:75px;background:var(--k);color:#fff;font-family:var(--lo);font-size:14px;cursor:pointer}
.endp{position:relative;height:300px;margin-top:40px;color:#fff}
.endp::after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,0) 30%,rgba(0,0,0,.6))}
.endp .tx{position:absolute;left:10px;right:10px;bottom:20px;z-index:1;text-align:center}
.endp .tx p:first-child{font-family:var(--bs);font-size:40px}
.endp .tx p+p{font-size:12px;line-height:18px}
`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
/** Cành tulip vẽ nét màu nâu vàng. */
const TULIP = (w: number, h: number, style: string) => `<svg class="tul" viewBox="0 0 90 220" style="width:${w}px;height:${h}px;${style}" aria-hidden="true"><g fill="none" stroke="#a48a5e" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><path d="M45 218C44 170 40 120 46 60"/><path d="M30 36c-2 14 6 26 16 26s18-12 16-26c-5 4-10 4-16-8-6 12-11 12-16 8z"/><path d="M38 40c2 8 6 12 8 12M54 40c-2 8-6 12-8 12"/><path d="M44 150c-14-10-28-30-30-56 14 10 26 30 30 56zM46 170c16-14 30-38 30-64-14 14-26 36-30 64z"/><path d="M18 110c6 4 14 12 20 22M72 120c-6 6-12 14-18 26"/><path d="M60 80c8-8 18-10 24-6-8 6-16 8-24 6z"/></g></svg>`;

export function renderTulipBeHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const hero = v.photos.hero || q.next();
  const wide = q.next();
  const lsBg = q.next();
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const alb = q.take(5);
  const endP = q.next();
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const par = (x: typeof g) => `${x.father ? `Ông: ${x.father}<br/>` : ''}${x.mother ? `Bà: ${x.mother}` : ''}`;

  let cal = '';
  if (v.hasDate) {
    const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
    const days = new Date(v.year, v.monthIndex + 1, 0).getDate();
    const cells: string[] = [];
    for (let i = 0; i < lead; i++) cells.push('<span class="cal-d is-empty" aria-hidden="true"></span>');
    for (let n = 1; n <= days; n++) cells.push(n === v.dayNum ? `<span class="cal-d is-day" aria-label="Ngày cưới ${n}"><i aria-hidden="true">${HEART}</i><b>${n}</b></span>` : `<span class="cal-d">${n}</span>`);
    cal = `<section class="calw">${TULIP(90, 220, 'top:-20px;left:0')}<p class="mh c" data-anim="fadeIn">Tháng ${Number(v.month)}</p><div class="box" data-anim="fadeInUp"><div class="cal" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}">${cells.join('')}</div></div></section>`;
  }
  const ev = (title: string, time: string, place: string) => (v.hasDate ? `<section class="ev c"><h3 data-anim="fadeInUp">${title}</h3><p class="t">Được tổ chức vào lúc ${time}, ${v.weekday}</p>
    <div class="row"><span data-anim="fadeInLeft">Tháng ${v.month}</span><b data-anim="zoomIn">${v.day}</b><span data-anim="fadeInRight">Năm ${v.yearStr}</span></div>${v.lunar ? `<p class="l">${v.lunar}</p>` : ''}
    ${place ? `<p class="p">${place}</p>` : ''}${v.address ? `<p class="a">${v.address}</p>` : ''}${v.mapUrl ? `<a class="go a-pulse" style="animation-duration:1s" href="${v.mapUrl}" target="_blank" rel="noopener">Xem chỉ đường</a>` : ''}</section>` : '');

  const body = `
<div class="page">
  <section data-after-open>
    <p class="tw c" data-anim="fadeIn">The wedding of</p>
    <h1 class="nm" style="font-weight:400"><span style="position:absolute;top:0;left:17px" data-anim="fadeInLeft">${g.name}</span><span class="a" aria-hidden="true">&amp;</span><span style="position:absolute;top:56px;left:100px" data-anim="fadeInRight">${b.name}</span></h1>
    <div class="hero">${TULIP(70, 180, 'top:0;left:14px')}${TULIP(90, 260, 'top:110px;right:0;transform:scaleX(-1)')}${hero ? `<span class="ph" data-anim="zoomIn">${img(hero, alt, '', true)}</span>` : ''}</div>
    ${v.hasDate ? `<p class="dd c" data-anim="fadeInUp">${v.day}.${v.month}.${v.yearStr}</p>` : ''}
    <div class="mono" aria-hidden="true"><span style="top:6px;font-family:var(--it);font-size:78px">${g.name.charAt(0)}</span><span style="top:34px;padding-left:40px;font-family:var(--pin);font-size:60px">${b.name.charAt(0)}</span></div>
    <p class="wtt c" data-anim="fadeInUp">We walked through<br/>countless moments together…<br/>and now our forever begins on</p>
  </section>
  ${wide ? `<span class="wide" data-anim="fadeIn">${img(wide, alt)}</span>` : ''}
  <p class="inv c" data-anim="fadeInUp">Trân trọng kính mời ${v.guest} đến chung vui cùng gia đình chúng tôi</p>
  <div class="fam c" data-anim="fadeInUp"><div><b>Nhà trai</b>${par(g)}</div><div><b>Nhà gái</b>${par(b)}</div></div>
  <p class="n2 c" data-anim="zoomIn">${g.name}<br/>&amp;<br/>${b.name}</p>
  ${ev('Bữa tiệc chung vui', v.time, v.venue)}
  <div style="position:relative;height:0">${TULIP(70, 160, 'top:-60px;left:0')}</div>
  ${ceremony ? ev('Lễ thành hôn', ceremony.time, 'Tại tư gia nhà trai') : ''}
  ${lsBg ? `<section class="ls">${img(lsBg, '')}<h2 class="c" data-anim="fadeIn">Love Story</h2>
    ${groomP ? `<span class="pol" style="top:90px;left:9px;width:150px;height:200px" data-anim="fadeInLeft">${img(groomP, `Chú rể ${g.name}`)}</span>` : ''}
    <p class="tx" style="top:96px;left:180px;width:180px" data-anim="fadeInRight">${v.quote || 'Tình yêu của anh và em là một hành trình kỳ diệu, vượt qua bao thử thách để cùng nhau bước đến ngày trọng đại – đám cưới của chúng mình.'}</p>
    <p class="who" style="top:296px;left:-6px"><span style="color:#fff">Chú rể</span><b style="color:#fff">${g.name}</b></p>
    <p class="tx" style="top:360px;left:19px;width:161px" data-anim="fadeInLeft">Đám cưới này là lời cam kết chân thành, là khởi đầu cho một chương mới – nơi chúng ta cùng vun đắp tổ ấm, cùng sẻ chia những niềm vui, nỗi buồn và luôn bên nhau trong mọi chặng đường.</p>
    ${brideP ? `<span class="pol" style="top:330px;left:192px;width:160px;height:210px" data-anim="fadeInRight">${img(brideP, `Cô dâu ${b.name}`)}</span>` : ''}
    <p class="who" style="top:550px;left:186px"><span style="color:#fff">Cô dâu</span><b style="color:#fff">${b.name}</b></p></section>` : ''}
  ${cal}
  ${countdownHtml(v)}
  ${alb.length ? `<section class="alb"><div class="g">${alb.map((x, i) => `<span class="${i === 0 ? 'w' : ''}" data-anim="fadeInUp">${img(x, alt)}${i === 0 ? '<b>Album</b>' : ''}</span>`).join('')}</div><p class="ol" data-anim="fadeIn">of love</p></section>` : ''}
  <p class="ask c" data-anim="fadeInUp">Hãy xác nhận sự có mặt của ${v.guest} để gia đình chúng tôi chuẩn bị đón tiếp một cách chu đáo nhất.<br/>Trân trọng!</p>
  <div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div>
  ${v.gifts.length ? `<button type="button" class="giftb a-pulse" data-gift-toggle aria-expanded="false" aria-controls="gift-list">Gửi quà mừng cưới</button><div class="gift-list" id="gift-list">${giftsHtml(v)}</div>` : ''}
  ${endP ? `<div class="endp" data-anim="fadeIn">${img(endP, alt)}<div class="tx"><p>Thank you</p><p>Cảm ơn ${v.guest} đã dành tình cảm cho gia đình chúng tôi! Sự hiện diện của ${v.guest} chính là món quà ý nghĩa nhất.</p></div></div>` : ''}
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: TULIP_BE_ID, noCover: true });
}
