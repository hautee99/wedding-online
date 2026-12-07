import type { WeddingConfig } from '../types';
import { buildView, countdownHtml, documentHtml, giftsHtml, HEART_PATH, img, mapHtml, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Nơ Đỏ, dựng lại 1:1 theo mẫu CineLove "thiep-cuoi-56" (đo ở khổ 375px, cao 4375px):
 * nền trắng, đỏ #790b0b; ảnh bìa studio xám với vòm trắng nổi lên, nơ đỏ lắc lư, chữ WEDDING có tim vẽ tay;
 * tên viết tay; thư mời tiệc cưới kẻ ngang; hai họ; hai ảnh; GROOM / BRIDE; L.O.V.E; ảnh lớn; "We got married";
 * LỄ THÀNH HÔN và ngày số lớn phập phồng; WELCOME TO OUR WEDDING cong trên ảnh vòm có lịch đè; câu thơ; ADDRESS
 * với bản đồ nhỏ viền đỏ; đếm ngược ô đỏ; hai ảnh chồng trên nền xám; hồi âm; quà mừng lắc lư; THANKS.
 * Font: Playfair Display, Quicksand giữ đúng bản gốc; The Hamstter/Katty Diona/HoaTay1 → Great Vibes,
 * Carlytte → Corinthia, Soul Note Display → Cormorant Garamond, chữ tiêu đề dạng ảnh → Italiana.
 * Nơ, tim vẽ tay, phong bì quà: SVG.
 */
export const NO_DO_ID = 'no-do';

const FONTS =
  'family=Playfair+Display:wght@400;500;700&family=Quicksand:wght@500&family=Great+Vibes&family=Corinthia:wght@700&family=Cormorant+Garamond:wght@500;700&family=Italiana&family=Mrs+Saint+Delafield';

const CSS = `
:root{--r:#790b0b;--pf:'Playfair Display',serif;--q:'Quicksand',sans-serif;--gv:'Great Vibes',cursive;--co:'Corinthia',cursive;--cg:'Cormorant Garamond',serif;--it:'Italiana',serif;--sd:'Mrs Saint Delafield',cursive}
body{background:#ecebe9;font-family:var(--pf);color:#000}
.page{background:#fff;overflow:hidden}
.c{text-align:center}
.up{text-transform:uppercase}
.cover{position:relative;height:640px}
.cover>img{position:absolute;top:0;left:0;width:100%;height:563px;object-fit:cover}
.cover .std{position:absolute;top:4px;left:12px;color:#fff;font-family:var(--sd);font-size:26px;line-height:34px}
.cover .dd{position:absolute;top:30px;left:20px;color:#fff;font-family:var(--co);font-weight:700;font-size:19.5px}
.hump{position:absolute;top:496px;left:62px;width:250px;height:250px;border-radius:50%;background:#fff}
.bow{position:absolute;top:478px;left:163px;width:56px;height:56px;z-index:2;transform-origin:50% 30%}
.wed{position:absolute;top:546px;left:0;right:0;z-index:2;text-align:center;font-family:var(--it);font-size:34px;letter-spacing:.06em;color:var(--r)}
.wed svg{position:absolute;top:-6px;left:50%;width:28px;height:40px;margin-left:-6px}
.nm{position:relative;z-index:2;font-family:var(--gv);font-size:32px;color:var(--r);line-height:37px;margin-top:-28px}
.inv{width:234px;margin:16px auto 0;border-bottom:1px solid #000;font-size:19.5px;text-transform:uppercase;line-height:26px;padding-bottom:4px}
.tm{font-size:15px;text-transform:uppercase;margin-top:8px}
.d8{width:176px;margin:0 auto;border-bottom:1px solid #000;font-size:21px;line-height:38px}
.fam{display:grid;grid-template-columns:1fr 1fr;margin-top:30px;text-align:center}
.fam h3{font-weight:700;font-size:13.5px;text-transform:uppercase}
.fam p{font-weight:700;font-size:11.25px;text-transform:uppercase;line-height:17.5px;margin-top:14px}
.two{display:grid;grid-template-columns:156px 155px;justify-content:center;gap:26px;margin-top:24px}
.two span{height:234px}
.two img,.lv img,.archp img,.adp img,.over img,.endp img{width:100%;height:100%;object-fit:cover;display:block}
.gb{display:grid;grid-template-columns:1fr 1fr;margin-top:14px;font-family:var(--it);font-size:30px;color:var(--r);padding:0 10px}
.gb span:last-child{text-align:right}
.gbn{display:flex;justify-content:center;align-items:center;gap:8px;font-family:var(--gv);font-size:30px;margin-top:-6px}
.gbn svg{width:28px;height:28px}
.love{font-size:18.75px;letter-spacing:4px;color:var(--r);text-transform:uppercase;margin-top:40px}
.lv{display:block;width:237px;height:356px;margin:8px auto 0}
.wgm{font-family:var(--sd);font-size:32px;color:var(--r);margin-top:20px}
.lth{font-size:22.5px;text-transform:uppercase;color:var(--r);margin-top:6px}
.wd{font-family:var(--cg);font-weight:700;font-size:24px;text-transform:uppercase;color:var(--r);margin-top:14px}
.drow{display:grid;grid-template-columns:1fr 92px 1fr;align-items:center;margin:0 19px;color:var(--r)}
.drow span{font-size:22.5px;text-transform:uppercase;line-height:43px;border-top:1px solid #000;border-bottom:1px solid #000}
.drow b{font-weight:700;font-size:44px;line-height:55px}
.hr{font-family:var(--cg);font-size:24px;color:var(--r);margin-top:2px}
.lun{font-family:var(--q);font-size:12px;margin-top:10px}
.archw{position:relative;margin-top:30px;height:520px}
.archw svg.arc{position:absolute;top:0;left:50%;width:300px;height:110px;margin-left:-150px}
.archp{position:absolute;top:58px;left:42px;width:298px;height:446px;border-radius:149px 149px 0 0;overflow:hidden}
.archp .cal{position:absolute;left:8px;right:8px;bottom:8px;gap:0;color:var(--r)}
.archp .cal-h{display:none}
.archp .cal-d{height:37px;font-size:12px;font-weight:500}
.archp .cal-d.is-day i{font-size:34px;color:#d32b35}
.archp .cal-d.is-day b{color:#fff}
.qt{font-family:var(--co);font-weight:700;font-size:26px;line-height:30px;margin-top:14px}
.ad{display:grid;grid-template-columns:188px 1fr;gap:8px;margin:20px 0 0 7px}
.adp{height:283px}
.ad .r{text-align:center}
.ad h3{position:relative;font-family:var(--it);font-weight:400;font-size:36px;color:var(--r);line-height:40px}
.ad .v{font-weight:700;font-size:15px;text-transform:uppercase;margin-top:14px}
.ad .a{font-family:var(--q);font-size:12px;margin-top:8px}
.ad .mapw{width:139px;height:86px;margin:14px auto 0;border:2px solid var(--r);overflow:hidden}
.ad .mapw .map,.ad .mapw iframe{width:100%;height:100%;border:0;display:block}
.cd{display:flex;justify-content:flex-end;gap:20px;margin:-60px 6px 0 0;position:relative}
.cd-cell{display:grid;width:46px;height:56px;align-content:center;background:var(--r);color:#fff;border-radius:4px;font-family:Arial,sans-serif;font-size:10.5px;line-height:16px}
.cd-cell b{font-weight:400}
.grey{position:relative;height:540px;margin-top:40px;background:#e4e4e2}
.over{position:absolute;box-shadow:0 10px 24px -10px rgba(0,0,0,.45)}
.rsvp-box{width:225px;margin:30px auto 0;background:#fff;border:1px solid #e0e0e0;border-radius:5px;box-shadow:0 2px 10px rgba(0,0,0,.1);padding:16px 16px 14px;font-family:Arial,sans-serif}
.rsvp{gap:8px;color:#333}
.rsvp h3{font-size:14.5px;font-weight:700}
.rsvp label,.rsvp fieldset{font-size:10.5px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:7px 9px;font-size:11px;border-color:#e0e0e0;border-radius:4px}
.rsvp button[type=submit]{background:var(--r);color:#fff;border-radius:4px;font-size:10.5px;font-weight:400;padding:6px}
.giftb{display:block;width:119px;height:127px;margin:20px auto 0;border:0;background:none;padding:0;cursor:pointer}
.gt{font-family:var(--cg);font-weight:700;font-size:16px;line-height:17px}
.gift-list{padding:0 18px}
.gift-card{border:1px solid #eee;border-radius:10px;padding:12px;margin-top:12px;text-align:center}
.gift-qr{width:140px;height:140px;margin:8px auto}
.endp{position:relative;height:562px;margin-top:40px}
.endp p{position:absolute;left:0;right:0;bottom:46px;text-align:center;font-family:var(--it);font-size:40px;color:var(--r);letter-spacing:.06em}
`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const BOW = `<svg viewBox="0 0 56 56" aria-hidden="true"><g fill="none" stroke="#9b0f12" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M28 18C20 6 6 6 8 16c2 8 14 6 20 2z"/><path d="M28 18C36 6 50 6 48 16c-2 8-14 6-20 2z"/><circle cx="28" cy="18" r="3.5" fill="#9b0f12"/><path d="M26 21c-4 10-10 20-14 30M30 21c4 10 10 20 14 30"/></g></svg>`;
const SCRIB = `<svg viewBox="0 0 28 40" aria-hidden="true"><path d="M4 30C2 18 12 10 16 4M14 36c-6-6-8-20 2-24 10-4 10 12 0 22" fill="none" stroke="#790b0b" stroke-width="1.4" stroke-linecap="round"/></svg>`;
const ARC = `<svg class="arc" viewBox="0 0 300 110" aria-hidden="true"><defs><path id="wtow" d="M22 104C40 20 260 20 278 104"/></defs><text font-family="Playfair Display,serif" font-size="17" letter-spacing="3" fill="#222"><textPath href="#wtow" startOffset="50%" text-anchor="middle">WELCOME TO OUR WEDDING</textPath></text></svg>`;
const GIFT = `<svg viewBox="0 0 119 127" aria-hidden="true"><path d="M56 6c-2 6 2 10 6 8" fill="none" stroke="#f05a2a" stroke-width="3" stroke-linecap="round"/><rect x="44" y="20" width="58" height="50" rx="6" fill="#bfe8c9" transform="rotate(-10 73 45)"/><path d="M48 30l25 18 25-26" fill="none" stroke="#7fb58d" stroke-width="2" transform="rotate(-10 73 45)"/><rect x="40" y="46" width="56" height="44" rx="6" fill="#f6b8a6"/><path d="M50 66c6-6 12 4 18-2 4-4 10 2 14-2" fill="none" stroke="#7a3b2e" stroke-width="2"/><path transform="translate(60 40) scale(.6)" d="${HEART_PATH}" fill="#e5484d"/><path d="M20 70c-6-6-2-16 6-14 4-8 14-4 12 4 8 2 6 12-2 12z" fill="#e6e1e8" stroke="#9a96a0"/><path d="M28 78c4 10 6 20 6 34" stroke="#6aa86e" stroke-width="3"/><path d="M30 96c8-6 16-4 18 0-6 4-12 4-18 0z" fill="#6aa86e"/></svg>`;

export function renderNoDoHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const cover = v.photos.hero || q.next();
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const lv = q.next();
  const archP = q.next();
  const adP = q.next();
  const ov = q.take(2);
  const endP = q.next();
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const par = (x: typeof g) => `${x.father ? `Ông ${x.father}<br/>` : ''}${x.mother ? `Bà ${x.mother}` : ''}`;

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
    <p class="std" data-anim="fadeIn">Save the date</p>
    ${v.hasDate ? `<p class="dd" data-anim="fadeIn">${v.day}.${v.month}.${v.yearStr}</p>` : ''}
    <span class="hump" aria-hidden="true"></span>
    <span class="bow a-wiggle" aria-hidden="true">${BOW}</span>
    <h1 class="wed" data-anim="fadeInUp">WEDDING${SCRIB}</h1>
  </section>
  <p class="nm c" data-anim="fadeInUp">${g.name}&nbsp;&nbsp;&nbsp;-&nbsp;&nbsp;&nbsp;${b.name}</p>
  ${v.hasDate ? `<p class="inv c" data-anim="fadeInUp">Thư mời tiệc cưới</p><p class="tm c" data-anim="fadeInUp">${v.weekday} - ${v.time}</p><p class="d8 c" data-anim="fadeInUp">${v.day}.${v.month}.${v.yearStr}</p>` : ''}
  <div class="fam" data-anim="fadeInUp"><div><h3>Nhà trai</h3><p>${par(g)}</p></div><div><h3>Nhà gái</h3><p>${par(b)}</p></div></div>
  ${groomP || brideP ? `<div class="two">${groomP ? `<span data-anim="fadeInLeft">${img(groomP, `Chú rể ${g.name}`)}</span>` : '<span></span>'}${brideP ? `<span data-anim="fadeInRight">${img(brideP, `Cô dâu ${b.name}`)}</span>` : '<span></span>'}</div>` : ''}
  <p class="gb" aria-hidden="true"><span data-anim="fadeInLeft">GROOM</span><span data-anim="fadeInRight">BRIDE</span></p>
  <p class="gbn"><span>${g.name}</span><span class="a-wiggle" style="display:inline-block">${BOW}</span><span>${b.name}</span></p>
  <p class="love c" data-anim="fadeIn">L.O.V.E</p>
  ${lv ? `<span class="lv" data-anim="zoomIn">${img(lv, alt)}</span>` : ''}
  <p class="wgm c" data-anim="fadeIn">We got married</p>
  ${v.hasDate ? `<p class="lth c a-pulse" style="animation-duration:2s">Lễ thành hôn</p>
  <p class="wd c">${v.weekday}</p>
  <div class="drow c"><span data-anim="fadeInLeft">Tháng ${v.month}</span><b class="a-pulse" style="animation-duration:2s">${v.day}</b><span data-anim="fadeInRight">Năm ${v.yearStr}</span></div>
  <p class="hr c">${v.time}</p>
  ${v.lunar ? `<p class="lun c">Nhằm ${v.lunar.replace(/^\(|\)$/g, '').replace(/^tức /i, '')}</p>` : ''}` : ''}
  ${archP ? `<section class="archw">${ARC}<div class="archp" data-anim="fadeInUp">${img(archP, alt)}${cal}</div></section>` : ''}
  <p class="qt c" data-anim="fadeInUp">Hữu duyên nên nghĩa vợ chồng,<br/>Trăm năm giữ trọn tấm lòng cùng nhau</p>
  ${v.venue || v.address || v.mapEmbed ? `<section class="ad">${adP ? `<span class="adp" data-anim="fadeInLeft">${img(adP, alt)}</span>` : '<span></span>'}
    <div class="r" data-anim="fadeInRight"><h3>ADDRESS</h3>${v.venue ? `<p class="v">${v.venue}</p>` : ''}${v.address ? `<p class="a">${v.address}</p>` : ''}${v.mapEmbed ? `<div class="mapw">${mapHtml(v)}</div>` : ''}</div></section>` : ''}
  ${countdownHtml(v)}
  ${ov.length ? `<section class="grey">${ov[0] ? `<span class="over" style="top:44px;left:66px;width:310px;height:206px" data-anim="fadeInRight">${img(ov[0], alt)}</span>` : ''}${ov[1] ? `<span class="over" style="top:275px;left:-11px;width:318px;height:212px" data-anim="fadeInLeft">${img(ov[1], alt)}</span>` : ''}</section>` : ''}
  <div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div>
  ${v.gifts.length ? `<button type="button" class="giftb a-wobble" style="animation-duration:2s" data-gift-toggle aria-expanded="false" aria-controls="gift-list" aria-label="Gửi quà tới cô dâu chú rể">${GIFT}</button><p class="gt c">Gửi quà tới<br/>cô dâu chú rể</p><div class="gift-list" id="gift-list">${giftsHtml(v)}</div>` : ''}
  ${endP ? `<div class="endp" data-anim="fadeIn">${img(endP, alt)}<p>THANKS</p></div>` : ''}
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: NO_DO_ID, noCover: true });
}
