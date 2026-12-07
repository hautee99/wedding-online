import type { WeddingConfig } from '../types';
import { buildView, countdownHtml, documentHtml, giftsHtml, HEART_PATH, img, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Lan Trắng, dựng lại 1:1 theo bố cục mẫu "Orchid Keepsake" của ZenLove (đo ở khổ 375px):
 * nền trắng, chữ xanh ô liu #52613b; phong bì kem cắm hai ảnh polaroid, con dấu sáp xanh, chùm lan hồ điệp
 * hai bên; ảnh tràn khổ; lời mời và hai họ trượt vào từ hai phía; tên lớn; hai khối tiệc và lễ thành hôn có
 * ngày số lớn phóng to, nút "Xem chỉ đường" phập phồng; ảnh "All of me loves all of you"; hai polaroid
 * chú rể, cô dâu xoay vào; Our story; lịch tháng nền màu nước có ngày âm; Timeline biểu tượng; Dresscode;
 * khối tranh hoa súng; đếm ngược; slider trượt-thu-phóng; hồi âm; nút mừng cưới; ảnh cảm ơn.
 *
 * Hoa lan: tranh Curtis's Botanical Magazine (1860) thuộc phạm vi công cộng, tách nền trong public/assets/orchid.
 * Tranh hoa súng: Claude Monet, Water Lilies (1906), phạm vi công cộng. Phong bì, con dấu, biểu tượng vẽ SVG.
 * Không dùng ảnh của ZenLove.
 * Font: Lora, Monsieur La Doulaise giữ đúng bản gốc; Beyond Perfection → Corinthia, Alisheia → Cormorant Garamond.
 */
export const LAN_TRANG_ID = 'lan-trang';

const FONTS =
  'family=Lora:ital,wght@0,400;0,600;0,700;1,400&family=Corinthia:wght@400;700&family=Cormorant+Garamond:wght@400;500&family=Monsieur+La+Doulaise';

const A = '/assets/orchid';

const CSS = `
:root{--ol:#52613b;--ol-d:#52613e;--paper:#fff;--lora:'Lora',serif;--sc:'Corinthia',cursive;--disp:'Cormorant Garamond',serif;--mld:'Monsieur La Doulaise',cursive}
body{background:#e9ece4;color:var(--ol);font-family:var(--lora);font-size:14.25px;line-height:1.5}
.page{background:#fff}
.c{text-align:center}
.up{text-transform:uppercase}
.sc{font-family:var(--sc);font-weight:400;line-height:1.2;color:var(--ol)}
.sc.h{font-size:44px}
.disp{font-family:var(--disp);font-weight:500;text-transform:uppercase;line-height:1.05}
.d5.in{animation-delay:.5s!important}
.d1.in{animation-delay:1s!important}
.flower{position:absolute;pointer-events:none;background:center/contain no-repeat}
.tall{background-image:url(${A}/orchid-tall.webp)}
.cluster{background-image:url(${A}/orchid-cluster.webp)}
.spray{background-image:url(${A}/orchid-spray.webp)}

/* Khối 1: phong bì */
.top{position:relative;height:578px;overflow:hidden}
.top .sc.h{position:absolute;top:36px;left:0;right:0}
.env{position:absolute;top:0;left:50%;width:375px;margin-left:-187.5px;height:578px}
.env-back{position:absolute;top:166px;left:46px;width:284px;height:310px}
.env-front{position:absolute;top:298px;left:45px;width:288px;height:177px;filter:drop-shadow(0 6px 10px rgba(80,70,50,.18))}
.env svg{display:block;width:100%;height:100%}
.pol{position:absolute;background:#fff;padding:6px 6px 14px;box-shadow:0 6px 14px -6px rgba(0,0,0,.35)}
.pol img{width:100%;height:100%;object-fit:cover;display:block}
.p1{top:155px;left:41px;width:197px;height:237px}
.p1 .r{transform:rotate(-6deg)}
.p2{top:146px;left:163px;width:184px;height:227px}
.p2 .r{transform:rotate(4deg)}
.pol-wrap{position:absolute}
.pol-wrap .r{width:100%;height:100%}
.seal{position:absolute;top:352px;left:160px;width:54px;height:64px;filter:drop-shadow(0 3px 3px rgba(30,40,20,.35))}
.env-date{position:absolute;top:435px;left:0;right:0;font-family:var(--disp);font-size:24.75px;letter-spacing:.02em}

/* Ảnh tràn khổ */
.wide{position:relative;width:100%;overflow:hidden}
.wide img{width:100%;height:100%;object-fit:cover;display:block}
.wide .cap{position:absolute;left:0;right:0;bottom:14px;color:#fff;font-family:var(--sc);font-size:32px;text-shadow:0 1px 8px rgba(0,0,0,.35)}

.invite{font-weight:700;font-size:15.75px;line-height:23.6px;padding:0 18px}
.fams{display:grid;grid-template-columns:1fr 1fr;margin-top:6px;font-size:12px;line-height:18px}
.fams b{display:block;font-weight:700;text-transform:uppercase;margin-bottom:4px}
.names{font-size:47px;margin-top:40px}
.names i{display:block;font-style:normal;font-size:36px;margin:2px 0}
.evt{margin-top:22px}
.evt .t1{font-weight:700;font-size:17.25px;text-transform:uppercase;line-height:26px}
.evt .t2{font-size:15.75px;text-transform:uppercase;line-height:24px;margin-top:4px}
.drow{display:grid;grid-template-columns:105px 1fr 105px;align-items:center;margin:6px 26px 0}
.drow span{font-size:17.25px;text-transform:uppercase;line-height:26px;border-top:1px solid var(--ol);border-bottom:1px solid var(--ol);padding:0 0}
.drow b{font-family:var(--disp);font-weight:400;font-size:70px;line-height:70px}
.lunar{font-style:italic;margin-top:12px}
.place{font-weight:700;font-size:15.75px;text-transform:uppercase;margin-top:10px}
.addr{margin-top:8px;padding:0 10px}
.go{display:inline-block;margin-top:13px;min-width:179px;padding:0 18px;line-height:27px;border-radius:75px;background:var(--ol);color:#fff;font-size:14.25px;text-transform:uppercase;text-decoration:none;opacity:.8;animation:animation-pulse 1.5s ease-in-out infinite}
@keyframes animation-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}

/* Hai polaroid chú rể, cô dâu */
.couple{position:relative;height:735px}
.cp{position:absolute;background:#fff;padding:11px 11px 20px;box-shadow:0 8px 16px -8px rgba(0,0,0,.4)}
.cp img{width:100%;height:100%;object-fit:cover;display:block}
.cp1{top:24px;left:22px;width:182px;height:201px;rotate:-5deg}
.cp2{top:196px;left:159px;width:193px;height:210px;rotate:6deg}
.who{position:absolute;width:175px}
.who .sc{font-size:38px;line-height:42px}
.who p+p{font-size:17.25px;text-transform:uppercase;line-height:26px}
.cseal{position:absolute;top:166px;left:166px;width:61px;height:76px;z-index:2;filter:drop-shadow(0 3px 3px rgba(30,40,20,.35))}

.story{padding:0 17px;font-size:12px;line-height:21.5px;margin-top:10px}
.story p+p{margin-top:0}

/* Lịch nền màu nước */
.calsec{position:relative;height:310px;margin-top:30px;background:url(${A}/watercolor.webp) center/cover;color:#fff}
.calsec .sc{color:#fff;font-size:44px;padding-top:8px}
.cal7{display:grid;grid-template-columns:repeat(7,1fr);margin:0 11px;text-align:center}
.cal7 .wd{font-size:11.25px;letter-spacing:.45px;line-height:20px;margin-bottom:6px}
.cal7 .dd{position:relative;height:35px;display:grid;align-content:start;justify-items:center}
.cal7 .dd b{font-weight:400;font-size:15px;line-height:22px;position:relative;z-index:1}
.cal7 .dd small{font-size:9px;line-height:9px;opacity:.65;position:relative;z-index:1}
.cal7 .dd.day small{opacity:.9}
.cal7 .dd.day svg{position:absolute;top:-4px;left:50%;width:30px;height:30px;margin-left:-15px;color:#c8202a}

/* Timeline */
.tl{position:relative;display:grid;grid-template-columns:repeat(var(--n),1fr);margin:16px 3px 0;text-align:center}
.tl::before{content:"";position:absolute;left:0;right:0;top:44px;height:1px;background:var(--ol)}
.tl .ic{height:34px;display:grid;place-items:center}
.tl .ic svg{width:30px;height:30px}
.tl .hd{display:block;width:9px;height:9px;margin:5px auto 6px;color:var(--ol)}
.tl b{display:block;font-weight:600;font-size:19px;line-height:20px}
.tl span{display:block;font-size:13px;letter-spacing:.3px;text-transform:uppercase;margin-top:4px}

.dress{position:relative;height:53px;margin-top:14px}
.dress i{position:absolute;top:0;width:53px;height:53px;border-radius:50%;box-shadow:0 6px 10px -6px rgba(0,0,0,.35)}

.art{position:relative;display:grid;grid-template-columns:1fr 1fr;height:205px;margin-top:44px}
.art .pic{background:url(${A}/lilies.webp) center/cover}
.art .txt{background:var(--ol-d);color:#fff;display:grid;place-items:center;text-align:center;font-family:var(--sc);font-size:17px;line-height:21px;padding:0 10px}

.cd{display:grid;grid-template-columns:repeat(4,51px);justify-content:space-between;width:281px;margin:10px auto 0;text-align:center}
.cd-cell{display:grid;grid-template-rows:64px auto}
.cd-cell b{font-weight:400;font-size:18.75px;display:grid;place-items:center}
.cd-cell span{font-size:14.25px;text-transform:capitalize}

.show{position:relative;width:336px;max-width:calc(100% - 39px);aspect-ratio:336/516;margin:30px auto 0;border-radius:18px;overflow:hidden}
.show img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0}
.show img.on{opacity:1}
.show img.out{opacity:1;animation:aniZoomOut 1.9s cubic-bezier(.8,0,.2,1) both}
.show img.in{opacity:1;z-index:1;transform-origin:0 50%;animation:aniZoomIn 1.9s cubic-bezier(.8,0,.2,1) both}
@keyframes aniZoomIn{0%{transform:translate3d(100%,0,0) scale(1.5)}100%{transform:none}}
@keyframes aniZoomOut{0%{transform:none}100%{transform:translate3d(-100%,0,0)}}

.rsvp-wrap{width:339px;max-width:calc(100% - 36px);margin:22px auto 0;background:#fff;border:1px solid #e3e6dc;border-radius:18.75px;padding:13px 13px 16px;box-shadow:0 6px 20px -12px rgba(40,50,30,.35)}
.rsvp{gap:9px;color:#333}
.rsvp h3{font-family:var(--lora);font-weight:700;font-size:19px}
.rsvp label,.rsvp fieldset{font-size:15px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{border-radius:4px;font-size:14px;padding:4px 10px;border-color:#d9d9d9}
.rsvp input[type=radio]{accent-color:#d92d3a}
.rsvp button[type=submit]{background:var(--ol);color:#fff;border-radius:4px;font-family:var(--lora);font-weight:400;font-size:15px;padding:4px}
.giftbtn{display:block;width:344px;max-width:calc(100% - 30px);margin:30px auto 0;line-height:34px;border:0;border-radius:75px;background:var(--ol);color:#fff;font-family:var(--lora);font-size:12px;text-transform:uppercase;cursor:pointer}
.gift-list{display:none;padding:0 18px}
.gift-list.open{display:block}
.gift-card{border:1px solid #dfe3d6;border-radius:14px;padding:14px;margin-top:12px;text-align:center}
.gift-owner{font-weight:700}
.gift-qr{width:140px;height:140px;margin:8px auto}
.end{position:relative;height:274px;overflow:hidden;margin-top:30px}
.end img{width:100%;height:100%;object-fit:cover}
.end::after{content:"";position:absolute;left:0;right:0;bottom:0;height:214px;background:linear-gradient(rgba(255,255,255,0),rgba(0,0,0,.8))}
.end-text{position:absolute;left:11px;right:11px;bottom:22px;z-index:1;color:#fff;text-align:center}
.end-text .sc{color:#fff;font-size:32px}
.end-text p+p{font-size:12px;line-height:18px;margin-top:4px}
.end.plain{height:auto;background:var(--ol)}
.end.plain::after{display:none}
.end.plain .end-text{position:static;padding:28px 12px}

/* Hiệu ứng vào cảnh có trong bản gốc mà bộ chung chưa có */
[data-anim="rollIn"].in{animation-name:zRollIn}
[data-anim="rotateInDownLeft"].in{animation-name:zRotDL}
[data-anim="rotateInDownRight"].in{animation-name:zRotDR}
[data-anim="pulse"].in{animation-name:zPulseOnce}
@keyframes zRollIn{0%{opacity:0;transform:translate3d(-100%,0,0) rotate(-120deg)}100%{opacity:1;transform:none}}
@keyframes zRotDL{0%{opacity:0;transform-origin:left bottom;transform:rotate(-45deg)}100%{opacity:1;transform-origin:left bottom;transform:none}}
@keyframes zRotDR{0%{opacity:0;transform-origin:right bottom;transform:rotate(45deg)}100%{opacity:1;transform-origin:right bottom;transform:none}}
@keyframes zPulseOnce{0%{transform:scale(1)}50%{transform:scale(1.05)}100%{transform:scale(1)}}
`;

/** Mặt sau phong bì kem, nắp mở hướng lên. */
const ENV_BACK = `<svg viewBox="0 0 284 310" aria-hidden="true" focusable="false"><defs>
<linearGradient id="kb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9e4d8"/><stop offset="1" stop-color="#dcd5c6"/></linearGradient>
<linearGradient id="kf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3efe6"/><stop offset="1" stop-color="#e6e0d3"/></linearGradient></defs>
<path d="M4 132L142 20L280 132Z" fill="url(#kf)" stroke="#d2cab8" stroke-width="1"/>
<rect x="4" y="132" width="276" height="176" fill="url(#kb)"/></svg>`;

/** Mặt trước phong bì: hai cánh bên và cánh dưới, các đường gấp mảnh. */
const ENV_FRONT = `<svg viewBox="0 0 288 177" aria-hidden="true" focusable="false"><defs>
<linearGradient id="kl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f1ede4"/><stop offset="1" stop-color="#e8e2d6"/></linearGradient>
<linearGradient id="kd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eeeae1"/><stop offset="1" stop-color="#f6f3ec"/></linearGradient></defs>
<path d="M6 2L144 98L282 2L282 175L6 175Z" fill="url(#kl)"/>
<path d="M6 175L120 84Q144 70 168 84L282 175Z" fill="url(#kd)"/>
<path d="M6 175L120 84Q144 70 168 84L282 175" fill="none" stroke="#d6cfbf" stroke-width="1"/>
<path d="M6 2L144 98L282 2" fill="none" stroke="#ddd6c7" stroke-width="1"/></svg>`;

/** Con dấu sáp xanh rêu in cành lan. */
const SEAL = `<svg viewBox="0 0 54 64" aria-hidden="true" focusable="false"><defs>
<radialGradient id="gs" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#8a9a6c"/><stop offset=".55" stop-color="#55663f"/><stop offset="1" stop-color="#34411f"/></radialGradient></defs>
<path d="M27 6C33 5.4 36.4 8.6 41 10.6C46.6 13 50.2 19 49.6 25.4C51.2 31.8 48.6 37.6 45 42.4C41.4 48.4 34.8 52.4 27.6 52.6C20.6 53.2 14.4 50.2 10.2 45.6C5.4 41 2.6 34.4 3.4 27.6C3.2 21.2 6.4 15.6 11 11.6C15.2 7.8 20.6 6.2 27 6Z" fill="url(#gs)"/>
<circle cx="27" cy="29" r="15.5" fill="none" stroke="#2e3a1b" stroke-opacity=".45" stroke-width="1.2"/>
<g fill="none" stroke="#c7d1ad" stroke-opacity=".75" stroke-width="1" stroke-linecap="round"><path d="M27 41C26 34 27 26 30 18"/><path d="M29 24C33 22 35 19 35 16C32 17 30 20 29 24Z"/><path d="M28 31C24 30 21 27 21 24C24 24 27 27 28 31Z"/><circle cx="31" cy="17" r="2.2"/></g>
<path d="M12 18C15 13 20 10.4 25 10" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.4" stroke-linecap="round"/></svg>`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;

/** Biểu tượng Timeline: máy ảnh, bàn tiệc, quả cầu nhảy, nhà thờ. */
const TL_ICONS = [
  '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><rect x="4" y="10" width="24" height="16" rx="2.5"/><path d="M11 10l2-3.5h6L21 10"/><circle cx="16" cy="18" r="5"/><circle cx="16" cy="18" r="2.2"/><path d="M24 13.5h1.5"/></svg>',
  '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><circle cx="16" cy="17" r="8"/><circle cx="16" cy="17" r="5"/><path d="M4 6v7a2 2 0 0 0 2 2v11M6 6v6M8 6v7a2 2 0 0 1-2 2"/><path d="M27 6c-2 2-2.5 6-2.5 9H27v11"/></svg>',
  '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M16 2v5"/><circle cx="16" cy="18" r="10"/><path d="M6.6 14.5h18.8M6 18h20M6.6 21.5h18.8M9 25h14M9 11h14"/><path d="M16 8c-3 3-3 17 0 20M16 8c3 3 3 17 0 20M11 9.5c-2 4-2 13 0 17M21 9.5c2 4 2 13 0 17"/></svg>',
  '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M16 2v6M13.5 4.5h5"/><path d="M9 16l7-8 7 8"/><path d="M10 15v13h12V15"/><path d="M4 28h24M5 28V20h5M27 28V20h-5"/><path d="M14 28v-5a2 2 0 0 1 4 0v5"/><circle cx="16" cy="17.5" r="2"/></svg>',
];

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** Ngày âm lịch ngắn cho ô lịch: "1/10" vào ngày mùng một, còn lại chỉ số ngày. */
function lunarShort(d: Date): string {
  try {
    const parts = new Intl.DateTimeFormat('vi-u-ca-chinese', { day: 'numeric', month: 'numeric' }).formatToParts(d);
    const day = Number(parts.find((p) => p.type === 'day')?.value);
    const month = parts.find((p) => p.type === 'month')?.value.replace(/\D/g, '');
    if (!day) return '';
    return day === 1 && month ? `1/${month}` : String(day);
  } catch {
    return '';
  }
}



export function renderLanTrangHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const envA = v.photos.hero || q.next();
  const envB = q.next();
  const wide1 = q.next();
  const wide2 = q.next();
  const groomPhoto = v.photos.groom || q.next();
  const bridePhoto = v.photos.bride || q.next();
  const slides = q.take(6);
  const endPhoto = q.next();
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const parents = (p: typeof g) => [p.father && `Ông. ${p.father}`, p.mother && `Bà. ${p.mother}`].filter(Boolean).join('<br/>');
  const hasFamily = !!(g.father || g.mother || b.father || b.mother);

  const event = (title: string, time: string, delayCls = 'd5') =>
    v.hasDate
      ? `<div class="evt c">
      <p class="t1 ${delayCls}" data-anim="fadeInUp">${title}</p>
      <p class="t2 ${delayCls}" data-anim="fadeInUp">Được tổ chức vào lúc ${time}, ${v.weekday}</p>
      <div class="drow"><span class="${delayCls}" data-anim="fadeInLeft">Tháng ${Number(v.month)}</span><b class="${delayCls}" data-anim="zoomIn">${Number(v.day)}</b><span class="${delayCls}" data-anim="fadeInRight">Năm ${v.yearStr}</span></div>
      ${v.lunar ? `<p class="lunar ${delayCls}" data-anim="fadeInUp">${v.lunar}</p>` : ''}
      ${v.venue ? `<p class="place ${delayCls}" data-anim="fadeInUp">${v.venue}</p>` : ''}
      ${v.address ? `<p class="addr ${delayCls}" data-anim="fadeInUp">${v.address}</p>` : ''}
      ${v.mapUrl ? `<div class="${delayCls}" data-anim="pulse"><a class="go" href="${v.mapUrl}" target="_blank" rel="noopener">Xem chỉ đường</a></div>` : ''}
    </div>`
      : '';

  // Lịch tháng ngày cưới, tuần bắt đầu thứ Hai, kèm ngày âm.
  let calendar = '';
  if (v.hasDate) {
    const first = new Date(v.year, v.monthIndex, 1);
    const lead = (first.getDay() + 6) % 7;
    const days = new Date(v.year, v.monthIndex + 1, 0).getDate();
    const cells: string[] = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => `<span class="wd" aria-hidden="true">${d}</span>`);
    for (let i = 0; i < lead; i++) cells.push('<span class="dd" aria-hidden="true"></span>');
    for (let n = 1; n <= days; n++) {
      const isDay = n === v.dayNum;
      cells.push(
        `<span class="dd${isDay ? ' day' : ''}"${isDay ? ` aria-label="Ngày cưới ${n}"` : ''}>${isDay ? HEART : ''}<b>${n}</b><small>${lunarShort(new Date(v.year, v.monthIndex, n, 12))}</small></span>`
      );
    }
    calendar = `<section class="calsec" data-anim="fadeIn"><p class="sc c" data-anim="zoomIn">${MONTHS[v.monthIndex]}</p>
      <div class="cal7" role="group" aria-label="Lịch tháng ${v.monthIndex + 1} năm ${v.year}">${cells.join('')}</div></section>`;
  }

  const schedule = v.schedule.slice(0, 4);
  const timeline = schedule.length
    ? `<p class="sc h c" style="margin-top:34px" data-anim="zoomIn">Timeline</p>
    <div class="tl" style="--n:${schedule.length}" data-anim="fadeIn">${schedule
      .map((s, i) => `<div><span class="ic">${TL_ICONS[i % TL_ICONS.length]}</span><span class="hd">${HEART}</span><b>${s.time}</b><span>${s.title}</span></div>`)
      .join('')}</div>`
    : '';

  const body = `
<div class="page">
  <section class="top" data-after-open>
    <p class="sc h c" data-anim="fadeInUp">Save our date</p>
    <div class="env">
      <div class="env-back d5" data-anim="fadeIn">${ENV_BACK}</div>
      ${envA ? `<div class="pol-wrap p1" data-anim="fadeInUp"><div class="r pol" style="width:100%;height:100%">${img(envA, alt, '', true)}</div></div>` : ''}
      ${envB ? `<div class="pol-wrap p2" data-anim="fadeInUp"><div class="r pol" style="width:100%;height:100%">${img(envB, alt, '', true)}</div></div>` : ''}
      <div class="env-front d5" data-anim="fadeIn">${ENV_FRONT}</div>
      <span class="seal d5" data-anim="fadeIn">${SEAL}</span>
      <p class="env-date c" data-anim="fadeInUp">${v.hasDate ? `${v.day}.${v.month}.${v.yearStr}` : ''}</p>
      <span class="flower tall" style="top:209px;left:268px;width:112px;height:245px;scale:-1 1" data-anim="fadeInUp" aria-hidden="true"></span>
      <span class="flower cluster" style="top:388px;left:6px;width:108px;height:190px" data-anim="fadeInUp" aria-hidden="true"></span>
      <span class="flower spray" style="top:212px;left:4px;width:106px;height:80px;rotate:-30deg" data-anim="fadeInUp" aria-hidden="true"></span>
      <span class="flower spray" style="top:505px;left:236px;width:50px;height:40px;rotate:20deg" data-anim="fadeInUp" aria-hidden="true"></span>
    </div>
  </section>

  ${wide1 ? `<div class="wide d5" style="height:226px" data-anim="fadeIn">${img(wide1, alt)}</div>` : ''}

  <section class="c" style="position:relative;padding-top:42px">
    <p class="invite up d5" data-anim="fadeInUp">Trân trọng kính mời ${v.guest} đến<br/>chung vui cùng gia đình chúng tôi</p>
    ${hasFamily ? `<div class="fams" style="margin-top:12px"><div class="d5" data-anim="fadeInLeft"><b>Nhà trai</b>${parents(g)}</div><div class="d5" data-anim="fadeInRight"><b>Nhà gái</b>${parents(b)}</div></div>` : ''}
    <span class="flower spray d5" style="position:absolute;top:${hasFamily ? 168 : 120}px;right:-2px;width:149px;height:86px" data-anim="fadeIn" aria-hidden="true"></span>
    <h1 class="disp names d5" data-anim="zoomIn">${g.name}<i>&amp;</i>${b.name}</h1>
    ${event('Bữa tiệc chung vui', v.time)}
    <span class="flower spray d5" style="position:relative;display:block;margin:30px 0 0 -6px;width:113px;height:61px;scale:-1 1" data-anim="fadeIn" aria-hidden="true"></span>
    ${v.schedule.length > 1 ? event('Lễ thành hôn', v.schedule[0].time) : ''}
    <span class="flower spray d5" style="position:relative;display:block;margin:24px 0 0 auto;width:149px;height:86px" data-anim="fadeIn" aria-hidden="true"></span>
  </section>

  ${wide2 ? `<div class="wide d5" style="height:248px;margin-top:20px" data-anim="fadeIn">${img(wide2, alt)}<p class="cap c d5" data-anim="fadeInUp">All of me loves all of you</p></div>` : ''}

  ${groomPhoto || bridePhoto ? `<section class="couple">
    <span class="flower tall d5" style="top:-16px;left:-30px;width:92px;height:207px" data-anim="fadeIn" aria-hidden="true"></span>
    ${groomPhoto ? `<div class="cp cp1 d5" data-anim="rotateInDownRight">${img(groomPhoto, `Chú rể ${g.name}`)}</div>` : ''}
    <div class="who c" style="top:13px;left:200px"><p class="sc d5" data-anim="fadeInUp">Chú rể</p><p class="d5" data-anim="fadeInUp">${g.name}</p></div>
    <span class="cseal d5" data-anim="fadeIn">${SEAL}</span>
    ${bridePhoto ? `<div class="cp cp2 d5" data-anim="rotateInDownLeft">${img(bridePhoto, `Cô dâu ${b.name}`)}</div>` : ''}
    <div class="who c" style="top:246px;left:0"><p class="sc d5" data-anim="fadeInUp">Cô dâu</p><p class="d5" data-anim="fadeInUp">${b.name}</p></div>
    <span class="flower cluster d5" style="top:300px;left:278px;width:97px;height:150px" data-anim="fadeIn" aria-hidden="true"></span>
    <div style="position:absolute;top:437px;left:0;right:0">
      <p class="sc h c d5" data-anim="zoomIn">Our story</p>
      <div class="story c d5" data-anim="fadeInUp"><p>${v.quote || 'Tình yêu của anh và em là một hành trình đẹp đẽ, nơi cả hai đã cùng nhau đi qua những tháng ngày yêu thương, sẻ chia và vượt qua mọi thử thách để có thể nắm tay nhau bước đến ngày hôm nay.'}</p></div>
    </div>
  </section>` : ''}

  ${calendar}
  ${timeline}

  <p class="sc h c d5" style="margin-top:34px" data-anim="zoomIn">Dresscode</p>
  <div class="dress" role="img" aria-label="Màu trang phục gợi ý: kem, be"><i class="d5" style="left:148px;background:#e6dbc8;z-index:1" data-anim="fadeInLeft"></i><i class="d5" style="left:188px;background:#ccb9a4" data-anim="fadeInLeft"></i></div>

  <section class="art">
    <div class="pic d5" data-anim="fadeIn" role="img" aria-label="Tranh hoa súng"></div>
    <div class="txt d5" data-anim="fadeIn"><p data-anim="fadeInUp">Every moment with you<br/>feels painted in gentle light.</p></div>
    <span class="flower cluster d5" style="top:140px;left:131px;width:92px;height:134px" data-anim="rollIn" aria-hidden="true"></span>
  </section>

  ${v.iso ? `<p class="sc c d5" style="font-size:34px;margin-top:70px" data-anim="zoomIn">Countdown</p>${countdownHtml(v)}` : ''}

  ${slides.length >= 2 ? `<div class="show" data-show data-anim="fadeIn" role="region" aria-label="${alt}">${slides.map((s, i) => `<img src="${s}" alt="${alt} ${i + 1}" loading="lazy" decoding="async" />`).join('')}</div>` : ''}

  <p class="c d5" style="margin-top:28px;padding:0 10px" data-anim="fadeInUp">Hãy xác nhận sự có mặt của ${v.guest} để gia đình chúng tôi chuẩn bị đón tiếp một cách chu đáo nhất.<br/>Trân trọng!</p>
  <div class="rsvp-wrap" data-anim="fadeIn">${rsvpHtml(v)}</div>

  ${v.gifts.length ? `<button type="button" class="giftbtn d5" data-anim="fadeIn" data-gift-toggle aria-expanded="false" aria-controls="gift-list">Gửi quà mừng cưới</button>
  <div class="gift-list" id="gift-list">${giftsHtml(v)}</div>` : ''}
  <div style="position:relative;height:90px">
    <span class="flower spray d5" style="top:20px;left:0;width:161px;height:87px;scale:-1 1" data-anim="fadeIn" aria-hidden="true"></span>
    <span class="flower spray d5" style="top:18px;left:279px;width:57px;height:57px" data-anim="fadeIn" aria-hidden="true"></span>
  </div>

  <footer class="end${endPhoto ? '' : ' plain'} d5" data-anim="fadeIn">
    ${endPhoto ? img(endPhoto, alt) : ''}
    <div class="end-text"><p class="sc d5" data-anim="fadeInUp">Thank you</p><p class="d5" data-anim="fadeInUp">Cảm ơn ${v.guest} đã dành tình cảm cho gia đình chúng tôi! Sự hiện diện của ${v.guest} chính là món quà ý nghĩa nhất, gia đình chúng tôi vô cùng trân quý khi được cùng ${v.guest} chia sẻ niềm hạnh phúc trong ngày trọng đại này.</p></div>
  </footer>
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: LAN_TRANG_ID, noCover: true });
}
