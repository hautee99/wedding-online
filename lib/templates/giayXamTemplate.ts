import type { WeddingConfig } from '../types';
import { buildView, giftBoxHtml, countdownHtml, documentHtml, HEART_PATH, img, mapHtml, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Giấy Xám, dựng lại 1:1 theo mẫu ZenLove "thiep-cuoi-85-pre" (đo ở khổ 375px, cao 5584px):
 * nền giấy xám nhạt vân sợi, chữ viết tay đỏ #9a0303; "Save the date" logo giữa hai tên; ảnh phim; lời nhắn tiếng Anh;
 * Invitation; Groom / Bride với ảnh tròn; About us; đếm ngược chữ đỏ dọc; cụm ảnh so le; lịch thanh đỏ có chữ năm mờ;
 * Welcome; Wedding Time, Wedding Address với biểu tượng nét; bản đồ; Thank You; hồi âm; nét vẽ cô dâu chú rể.
 * Font: Lora giữ đúng bản gốc; chữ ký tay đỏ → Mrs Saint Delafield (chỉ chữ tiếng Anh), "Save the date" → Italiana.
 */
export const GIAY_XAM_ID = 'giay-xam';

const FONTS = 'family=Lora:wght@400;500&family=Mrs+Saint+Delafield&family=Italiana';

const CSS = `
:root{--r:#9a0303;--rd:#740202;--lo:'Lora',serif;--sd:'Mrs Saint Delafield',cursive;--it:'Italiana',serif}
body{background:#d9d9d6;font-family:var(--lo);color:#000}
.page{background:#ecebe8 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.6' numOctaves='4' seed='5'/%3E%3CfeColorMatrix values='0 0 0 0 .3 0 0 0 0 .3 0 0 0 0 .3 0 0 0 .12 0'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)'/%3E%3C/svg%3E");overflow:hidden}
.c{text-align:center}
.sc{font-family:var(--sd);color:var(--r);font-weight:400}
.top{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:24px 3px 0}
.top span{font-size:16px;letter-spacing:1.5px}
.logo{font-family:var(--it);font-size:52px;line-height:42px;text-align:center}
.logo i{display:block;font-family:var(--sd);font-style:normal;font-size:16px;line-height:12px}
.ph{display:block;margin:20px auto 0}
.ph img,.cir img,.col img,.calp img{width:100%;height:100%;object-fit:cover;display:block}
.txt{font-size:12px;line-height:20.4px;padding:0 10px;margin-top:30px}
.big{font-size:54px;line-height:70px;margin-top:30px}
.gb{position:relative;height:250px;margin-top:30px}
.gb .t{position:absolute;font-size:40px}
.gb .n{position:absolute;font-size:16px;letter-spacing:1.5px;width:119px;text-align:center}
.gb .q{position:absolute;font-size:12px;line-height:24px;text-align:right}
.cir{position:absolute;width:80px;height:80px;border-radius:50%;overflow:hidden}
.col{position:relative;height:540px;margin-top:20px}
.col>span{position:absolute;box-shadow:0 6px 14px -8px rgba(0,0,0,.4)}
.col .cd{position:absolute;right:6px;top:40px;display:grid;gap:4px;z-index:1}
.col .cd-cell{display:flex;gap:4px;justify-content:flex-end;align-items:center;width:100px;height:55px;color:var(--r);font-size:16.5px}
.col .cd-cell b{font-weight:400}
.col .q{position:absolute;font-size:12px;line-height:20px;text-align:right}
.calw{position:relative;margin:40px 27px 0;background:#fff;padding-bottom:12px;overflow:hidden}
.calw .hd{background:var(--rd);color:#fff;font-size:29px;line-height:43px;padding-left:24px}
.calw .big2{position:absolute;left:0;right:0;top:100px;text-align:center;font-size:100px;color:rgba(116,2,2,.2)}
.calw .cal{position:relative;z-index:1;gap:0}
.calw .cal-h{opacity:1;font-size:12.75px;line-height:34px}
.calw .cal-d{height:27px;font-size:12px}
.calw .cal-d.is-day i{font-size:34px;color:#d91c2b}
.inf{display:flex;align-items:center;gap:10px;padding:0 39px;margin-top:30px}
.inf svg{width:30px;height:30px}
.inf .sc{font-size:30px}
.inf+p{font-size:15.25px;letter-spacing:.75px;padding:0 39px;margin-top:6px}
.mapw{width:210px;height:150px;margin:16px 0 0 40px;overflow:hidden}
.mapw .map,.mapw iframe{width:100%;height:100%;border:0;display:block}
.rsvp-box{width:212px;margin:24px auto 0;background:#fff;padding:18px 12px 14px;box-shadow:0 4px 12px rgba(0,0,0,.2);font-family:var(--lo)}
.rsvp{gap:8px;color:#333}
.rsvp h3{font-size:15px;font-weight:500}
.rsvp label,.rsvp fieldset{font-size:11px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:5px 8px;font-size:11px;border-color:#ccc;border-radius:2px}
.rsvp input[type=radio]{accent-color:var(--r)}
.rsvp button[type=submit]{background:var(--r);color:#fff;border-radius:2px;font-size:11px;font-weight:400;padding:5px}
.couple{display:block;width:60px;height:80px;margin:40px auto 40px}
`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const RINGS = `<svg viewBox="0 0 30 30" style="position:absolute;width:30px;height:30px" aria-hidden="true"><circle cx="11" cy="18" r="7" fill="none" stroke="#9a0303"/><circle cx="19" cy="16" r="7" fill="none" stroke="#9a0303"/></svg>`;
const ARCH = `<svg viewBox="0 0 30 30" fill="none" stroke="#333" stroke-width=".9" aria-hidden="true"><path d="M5 29V13a10 10 0 0 1 20 0v16"/><circle cx="7" cy="9" r="2"/><circle cx="13" cy="4" r="2"/><circle cx="19" cy="4" r="2"/><circle cx="24" cy="9" r="2"/><path d="M2 29h26"/></svg>`;
const CAKE = `<svg viewBox="0 0 30 30" fill="none" stroke="#333" stroke-width=".9" aria-hidden="true"><path d="M6 28h18v-8H6zM8 20v-6h14v6M11 14V9h8v5"/><path d="M15 9V5"/><path d="M4 28h22"/></svg>`;
const COUPLE = `<svg class="couple" viewBox="0 0 60 80" fill="none" stroke="#222" stroke-width="1" aria-hidden="true"><circle cx="24" cy="12" r="5"/><path d="M19 20h10v26H19zM20 46l-2 30M28 46l2 30"/><circle cx="38" cy="14" r="5"/><path d="M33 22c4-2 8-2 10 2l10 54H24z"/><path d="M38 6c6-6 16 2 12 10"/></svg>`;

export function renderGiayXamHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const hero = v.photos.hero || q.next();
  const p2 = q.next();
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const c1 = q.next();
  const c2 = q.next();
  const wel = q.next();
  const p3 = q.next();
  const p4 = q.next();
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;

  let cal = '';
  if (v.hasDate) {
    const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
    const days = new Date(v.year, v.monthIndex + 1, 0).getDate();
    const cells = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map((h) => `<span class="cal-h" aria-hidden="true">${h}</span>`);
    for (let i = 0; i < lead; i++) cells.push('<span class="cal-d is-empty" aria-hidden="true"></span>');
    for (let n = 1; n <= days; n++) cells.push(n === v.dayNum ? `<span class="cal-d is-day" aria-label="Ngày cưới ${n}"><i aria-hidden="true">${HEART}</i><b>${n}</b></span>` : `<span class="cal-d">${n}</span>`);
    cal = `<div class="calw" data-anim="fadeInUp"><p class="hd">${Number(v.month)}.${v.yearStr}</p><span class="big2" aria-hidden="true">${v.yearStr}</span><div class="cal" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}">${cells.join('')}</div></div>`;
  }

  const body = `
<div class="page">
  <section data-after-open>
    <h1 class="top" style="font-weight:400"><span style="text-align:right" data-anim="fadeInLeft">${g.name}</span><span class="logo" aria-label="Save the date" data-anim="zoomIn">Save<i>the</i>date</span><span data-anim="fadeInRight">${b.name}</span></h1>
    ${hero ? `<span class="ph" style="width:241px;height:361px" data-anim="fadeIn">${img(hero, alt, '', true)}</span>` : ''}
  </section>
  <p class="txt c" data-anim="fadeInUp">When this invitation reaches you,<br/>it means our wedding day is drawing near<br/>--the countdown has begun, and we are overjoyed to<br/>welcome you into this chapter of our lives.</p>
  <p class="sc big c" data-anim="fadeIn">Invitation</p>
  ${p2 ? `<span class="ph" style="width:238px;height:159px" data-anim="fadeInUp">${img(p2, alt)}</span>` : ''}
  <section class="gb">
    <p class="sc t" style="top:0;left:22px" data-anim="fadeInLeft">Groom</p>
    <p class="n" style="top:50px;left:22px">${g.fullName}</p>
    <p class="q" style="top:10px;right:20px;width:163px" data-anim="fadeInRight">The best thing to hold onto in life is each other</p>
    ${groomP ? `<span class="cir" style="top:80px;left:42px" data-anim="zoomIn">${img(groomP, `Chú rể ${g.name}`)}</span>` : ''}
    <span style="position:absolute;top:84px;left:230px">${RINGS}</span>
    <p class="sc t" style="top:140px;right:30px" data-anim="fadeInRight">Bride</p>
    <p class="n" style="top:190px;right:22px">${b.fullName}</p>
  </section>
  <section class="gb" style="height:240px;margin-top:0">
    ${brideP ? `<span class="cir" style="top:0;left:22px" data-anim="zoomIn">${img(brideP, `Cô dâu ${b.name}`)}</span>` : ''}
    <p class="q" style="top:-30px;right:20px;width:205px" data-anim="fadeInRight">Perhaps we have never fully told you our story. Or perhaps, time and distance have kept us apart for a while. But through sunrises and sunsets, as the seasons quietly turn, we have loved each other simply deeply, and wholeheartedly.</p>
  </section>
  <p class="sc big c" data-anim="fadeIn">About us</p>
  <p class="txt c" data-anim="fadeInUp">${v.quote || 'The best love is the kind that awakens the soul and makes us reach for more, that plants a fire in our hearts and brings peace to our minds.'}</p>
  <section class="col">
    ${countdownHtml(v)}
    ${c1 ? `<span style="top:40px;left:26px;width:184px;height:276px" data-anim="fadeInLeft">${img(c1, alt)}</span>` : ''}
    ${c2 ? `<span style="top:265px;left:128px;width:153px;height:230px" data-anim="fadeInRight">${img(c2, alt)}</span>` : ''}
    <p class="q" style="top:330px;left:0;width:122px" data-anim="fadeInLeft">You are my moon, my stars, and my entire universe<br/><br/>I will love you with all my heart, now and forever</p>
  </section>
  ${cal}
  <p class="txt c" style="padding-left:70px" data-anim="fadeInUp">When twilight syncs with heartbeats starlight dissolves into the softness of your gaze.</p>
  ${wel ? `<span class="ph" style="width:241px;height:361px;margin-top:40px" data-anim="fadeIn">${img(wel, alt)}</span>` : ''}
  <p class="sc c" style="font-size:44px;text-align:right;padding-right:10px;margin-top:-30px;position:relative" data-anim="fadeInRight">Welcome</p>
  <p class="txt c" style="padding-left:60px" data-anim="fadeInUp">Grow old along with me, the best is yet to be</p>
  ${v.hasDate ? `<div class="inf" data-anim="fadeInLeft">${ARCH}<p class="sc">Wedding Time</p></div><p>${v.time} | ${v.day}.${v.month}.${v.yearStr}</p>` : ''}
  ${v.venue || v.address ? `<div class="inf" data-anim="fadeInLeft">${CAKE}<p class="sc">Wedding Address</p></div><p>${[v.venue, v.address].filter(Boolean).join(', ')}</p>` : ''}
  ${v.mapEmbed ? `<div class="mapw">${mapHtml(v)}</div>` : ''}
  ${p3 ? `<span class="ph" style="width:248px;height:164px;margin-top:40px" data-anim="fadeIn">${img(p3, alt)}</span>` : ''}
  <p class="txt c" style="margin-top:14px">We're meant to be together</p>
  ${p4 ? `<span class="ph" style="width:247px;height:370px;margin-top:30px" data-anim="fadeIn">${img(p4, alt)}</span>` : ''}
  <p class="sc c" style="font-size:40px;margin-top:10px" data-anim="fadeIn">Thank You</p>
  <div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div>
  ${giftBoxHtml(v)}
  ${COUPLE}
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: GIAY_XAM_ID, noCover: true });
}
