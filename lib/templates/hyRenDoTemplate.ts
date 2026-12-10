import type { WeddingConfig } from '../types';
import { buildView, giftBoxHtml, countdownHtml, documentHtml, HEART_PATH, hySeal, img, mapHtml, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Hỷ Ren Đỏ, dựng lại 1:1 theo mẫu ZenLove "thiep-cuoi-68-pre" (đo ở khổ 375px, cao 4364px):
 * nền trắng hai mép viền ren chấm vàng kem; "Nhà có hỷ" nâu #6b4225; tên viết tay đỏ #930000; dấu 囍 vuông; giờ và
 * ngày; ảnh khung đỏ có ba đèn lồng; dấu 囍 tròn; Nhà Trai / Nhà Gái; "Trân trọng thông báo lễ thành hôn của" với tên
 * xếp dọc; ảnh ngang; kính mời khách; ba ảnh (ảnh giữa khung đỏ); bữa cơm thân mật với "Tháng | ngày | Năm"; bản đồ;
 * lịch thanh đỏ chữ năm mờ; ảnh có bốn ô đếm ngược đỏ; nét 囍 uốn lượn; hồi âm; album sáu ảnh; Cảm ơn.
 * Font: DL Thu Phap → Dancing Script, UTM Times → Tinos, Scarlet Bradley → Prata, UTM Avo → Quicksand,
 * UTM Wedding K&T → Great Vibes. Đèn lồng, dấu 囍 và viền ren tự vẽ bằng SVG/CSS.
 */
export const HY_REN_DO_ID = 'hy-ren-do';

const FONTS = 'family=Dancing+Script:wght@600;700&family=Tinos:ital,wght@0,400;0,700;1,400&family=Prata&family=Quicksand:wght@500;700&family=Great+Vibes&family=Noto+Serif+SC:wght@700';

const LACE = `radial-gradient(circle at 6px 6px,#ead9b0 2.2px,transparent 2.8px) 0 0/12px 12px,radial-gradient(circle at 6px 12px,#f3e7cc 3.4px,transparent 4px) 0 0/12px 12px`;

const CSS = `
:root{--r:#930000;--br:#6b4225;--dl:'Dancing Script',cursive;--tm:'Tinos',serif;--pr:'Prata',serif;--qs:'Quicksand',sans-serif}
body{background:#f1e8da;font-family:var(--tm);color:#000}
.page{position:relative;background:#fff;overflow:hidden}
.page::before,.page::after{content:"";position:absolute;top:0;bottom:0;width:12px;background:${LACE};z-index:2;pointer-events:none}
.page::before{left:0}.page::after{right:0}
.c{text-align:center}
.top{padding-top:23px}
.top .k{font-size:18px;line-height:29px;text-transform:uppercase;color:var(--br)}
.sc{font-family:var(--dl);font-weight:700;color:var(--r)}
.top h1{font-size:32px;line-height:42px;margin-top:28px}
.top .seal{display:block;width:77px;height:77px;margin:34px auto 0}
.top .seal svg{width:100%;height:100%;display:block;filter:drop-shadow(0 2px 3px rgba(0,0,0,.12))}
.top .t{font-family:var(--qs);font-weight:500;font-size:16.5px;line-height:26px;color:var(--br);margin-top:34px}
.top .d{font-family:var(--qs);font-weight:700;font-size:21px;line-height:34px;letter-spacing:2.25px;color:var(--br)}
.fr{position:relative;display:block;width:180px;height:277px;margin:44px auto 0;border:4px solid var(--r)}
.fr img,.h2 img,.tri img,.pc img,.alb img,.endp img{width:100%;height:100%;object-fit:cover;display:block}
.lan{position:absolute;left:4px;top:calc(100% + 2px);display:flex;gap:16px}
.lan svg{width:12px;height:40px;transform-origin:50% 0;animation:sway 3s ease-in-out infinite alternate}
.lan svg:nth-child(2){animation-delay:.6s;height:46px}.lan svg:nth-child(3){animation-delay:1.2s}
@keyframes sway{from{rotate:-6deg}to{rotate:6deg}}
.med{display:block;width:44px;height:44px;margin:84px auto 0}
.fam{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:0 30px;margin-top:22px;padding:0 28px}
.fam::after{content:"";position:absolute;left:50%;top:30px;width:1px;height:52px;background:#000}
.fam h3{font-family:var(--pr);font-weight:400;font-size:19.5px;margin-bottom:6px}
.fam div:first-child{text-align:right}
.fam p{font-size:11.25px;line-height:20px}
.fam small{display:block;font-size:8.5px;line-height:15px}
.ico{position:absolute;left:50%;top:2px;width:18px;margin-left:-9px;color:var(--r);font-size:16px}
.ann{font-size:14.25px;line-height:22.8px;margin-top:26px}
.nm{font-size:39px;line-height:50px;margin-top:10px}
.h2{display:block;width:285px;height:190px;margin:52px auto 0}
.kv{font-size:12.75px;line-height:20px;text-transform:uppercase;margin-top:34px}
.gu{display:inline-block;font-style:italic;font-size:30px;line-height:41px;min-width:160px;border-bottom:1px dotted #000;padding:0 8px 2px}
.tri{position:relative;height:170px;margin-top:30px}
.tri span{position:absolute;top:5px;width:100px;height:150px}
.tri .m{top:0;left:135px;width:104px;height:162px;border:3px solid var(--r);z-index:1}
.eat{font-size:13.5px;line-height:22px;color:var(--r);margin-top:34px}
.qs{font-family:var(--qs);font-weight:500}
.dt{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;margin:2px 26px 0}
.dt span{font-family:var(--pr);font-size:21.75px}
.dt span:first-child{text-align:right;padding-right:10px}.dt span:last-child{text-align:left;padding-left:10px}
.dt b{font-family:var(--pr);font-weight:400;font-size:42px;line-height:68px;color:var(--r);padding:0 10px;border-left:1px solid #000;border-right:1px solid #000}
.up{font-family:var(--qs);font-weight:700;text-transform:uppercase}
.mapw{width:268px;height:194px;margin:24px auto 0;overflow:hidden}
.mapw .map,.mapw iframe{width:100%;height:100%;border:0;display:block}
.calw{position:relative;width:244px;margin:22px auto 0;font-family:Arial,sans-serif}
.calw .hd{background:var(--r);color:#fff;font-size:29px;line-height:32px;padding-left:22px}
.calw .yr{position:absolute;left:0;right:0;top:50px;text-align:center;font-size:100px;line-height:150px;color:var(--r);opacity:.15;pointer-events:none}
.calw .cal{position:relative;width:224px;margin:6px auto 0;gap:0}
.calw .cal-h{opacity:1;font-size:10.5px;line-height:25px;letter-spacing:0}
.calw .cal-d{height:24.5px;font-size:10.5px;color:#333}
.calw .cal-d.is-day i{font-size:30px;color:var(--r)}
.pc{position:relative;display:block;width:308px;height:205px;margin:44px auto 0}
.pc .cd{position:absolute;left:14px;right:14px;bottom:-12px;display:flex;justify-content:space-between}
.cd-cell{display:grid;width:55px;height:64px;align-content:center;background:var(--r);color:#fff;border-radius:7.5px;font-size:12px;line-height:18px}
.cd-cell b{font-weight:400}
.swirl{display:block;width:260px;margin:70px auto 0}
.rsvp-box{width:266px;margin:30px auto 0;background:#fff;border:1px solid #e0e0e0;border-radius:3.75px;box-shadow:0 0 10px rgba(0,0,0,.5);padding:38px 13px 30px}
.rsvp{gap:6px;color:#333}
.rsvp h3{font-size:16px;font-weight:700}
.rsvp label,.rsvp fieldset{font-size:11px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:4px 8px;font-size:11px;border-color:#e0e0e0;border-radius:4px}
.rsvp input[type=radio]{accent-color:#c0303c}
.rsvp button[type=submit]{background:var(--r);color:#fff;border-radius:4px;font-size:11px;font-weight:400;padding:5px}
.at{font-size:38px;line-height:50px;margin-top:56px}
.alb{display:grid;grid-template-columns:147px 147px;justify-content:center;gap:11px 13px;margin-top:0}
.alb span{height:220px}
.endp{display:block;width:306px;height:300px;margin:30px auto 0}
.ty{font-family:'Great Vibes',cursive;font-size:36px;line-height:54px;margin-top:18px}
.hh{font-size:16.5px;line-height:26px;padding-bottom:50px}
`;

const LANTERN = `<svg viewBox="0 0 12 40" aria-hidden="true"><path d="M6 0v9" stroke="#c9a24a" stroke-width=".8"/><rect x="4" y="8" width="4" height="2" fill="#c9a24a"/><ellipse cx="6" cy="16" rx="5.6" ry="6.4" fill="#d81e1e"/><path d="M6 9.6v12.8M2.6 11.4c-1.2 3-1.2 6.2 0 9.2M9.4 11.4c1.2 3 1.2 6.2 0 9.2" stroke="#a80f0f" stroke-width=".6" fill="none"/><rect x="4" y="22" width="4" height="2" fill="#c9a24a"/><path d="M5 24v14M6 24v16M7 24v14" stroke="#d81e1e" stroke-width=".6"/></svg>`;

const MEDALLION = `<svg class="med" viewBox="0 0 44 44" aria-hidden="true" data-anim="zoomIn"><circle cx="22" cy="22" r="21" fill="#c3171d"/><circle cx="22" cy="22" r="17.5" fill="none" stroke="#fff" stroke-width="1.2" stroke-dasharray="2 1.6"/><circle cx="22" cy="22" r="15" fill="#fff"/><text x="22" y="30" font-size="21" text-anchor="middle" fill="#c3171d" font-family="'Noto Serif SC','Songti SC',serif" font-weight="700">囍</text></svg>`;

const SWIRL = `<svg class="swirl" viewBox="0 0 260 80" aria-hidden="true" data-anim="fadeIn"><path d="M2 48c30-6 56-2 78 2s36 2 42-8M178 44c10 8 26 10 44 6s30-2 36 0" fill="none" stroke="#a40e14" stroke-width="2" stroke-linecap="round"/><path d="M118 40c-6 10-2 22 10 26" fill="none" stroke="#a40e14" stroke-width="1.6" stroke-linecap="round"/><text x="130" y="60" font-size="54" text-anchor="middle" fill="#a40e14" font-family="'Noto Serif SC','Songti SC',serif" font-weight="700" transform="rotate(-6 130 40)" font-style="italic">囍</text></svg>`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;

export function renderHyRenDoHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const hero = v.photos.hero || q.next();
  const wide = q.next();
  const tri = [v.photos.bride || q.next(), q.next(), v.photos.groom || q.next()];
  const pc = q.next();
  const alb = q.take(6);
  const endP = q.next();
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const lun = v.lunar.replace(/^\(|\)$/g, '');
  const par = (x: typeof g) => `${x.father ? `<p>Ông : ${x.father}</p>` : ''}${x.mother ? `<p>Mẹ : ${x.mother}</p>` : ''}`;

  let cal = '';
  if (v.hasDate) {
    const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
    const days = new Date(v.year, v.monthIndex + 1, 0).getDate();
    const cells = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map((h) => `<span class="cal-h" aria-hidden="true">${h}</span>`);
    for (let i = 0; i < lead; i++) cells.push('<span class="cal-d is-empty" aria-hidden="true"></span>');
    for (let n = 1; n <= days; n++) cells.push(n === v.dayNum ? `<span class="cal-d is-day" aria-label="Ngày cưới ${n}"><i aria-hidden="true">${HEART}</i><b>${n}</b></span>` : `<span class="cal-d">${n}</span>`);
    cal = `<div class="calw" data-anim="fadeInUp"><p class="hd">${Number(v.month)} . ${v.yearStr}</p><span class="yr" aria-hidden="true">${v.yearStr}</span><div class="cal" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}">${cells.join('')}</div></div>`;
  }

  const body = `
<div class="page">
  <section class="top c" data-after-open>
    <p class="k" data-anim="fadeInDown">Nhà có hỷ</p>
    <h1 class="sc" data-anim="zoomIn">${g.name} - ${b.name}</h1>
    <span class="seal" data-anim="zoomIn">${hySeal('#d4141c')}</span>
    ${v.hasDate ? `<p class="t" data-anim="fadeInUp">${v.weekday} - ${v.time}</p><p class="d" data-anim="fadeInUp">${v.day}.${v.month}.${v.yearStr}</p>` : ''}
  </section>
  ${hero ? `<span class="fr" data-anim="fadeInUp">${img(hero, alt, '', true)}<span class="lan" aria-hidden="true">${LANTERN}${LANTERN}${LANTERN}</span></span>` : ''}
  ${MEDALLION}
  <div class="fam" data-anim="fadeInUp"><span class="ico" aria-hidden="true">❤</span><div><h3>Nhà Trai</h3>${par(g)}</div><div><h3>Nhà Gái</h3>${par(b)}</div></div>
  <p class="ann c" data-anim="fadeInUp">Trân trọng thông báo<br/>LỄ THÀNH HÔN của</p>
  <p class="nm sc c" data-anim="fadeInLeft">${g.name}</p>
  <p class="nm sc c" style="margin-top:12px" data-anim="zoomIn">&amp;</p>
  <p class="nm sc c" style="margin-top:12px" data-anim="fadeInRight">${b.name}</p>
  ${wide ? `<span class="h2" data-anim="fadeInUp">${img(wide, alt)}</span>` : ''}
  <p class="kv c" data-anim="fadeInUp">Trân trọng kính mời</p>
  <p class="c" data-anim="fadeInUp"><span class="gu sc">${v.guest}</span></p>
  <div class="tri">${tri[0] ? `<span style="left:27px" data-anim="fadeInLeft">${img(tri[0], alt)}</span>` : ''}${tri[1] ? `<span class="m" data-anim="fadeInUp">${img(tri[1], alt)}</span>` : ''}${tri[2] ? `<span style="left:248px" data-anim="fadeInRight">${img(tri[2], alt)}</span>` : ''}</div>
  <p class="eat c" data-anim="fadeInUp">Tới dự bữa cơm thân mật cùng gia đình</p>
  ${v.hasDate ? `<p class="qs c" style="font-size:12px;margin-top:22px" data-anim="fadeInUp">Vào ${v.weekday} - ${v.time}</p>
  <div class="dt" data-anim="fadeInUp"><span>Tháng ${v.month}</span><b>${v.day}</b><span>Năm ${v.yearStr}</span></div>
  ${lun ? `<p class="qs c" style="font-size:11.25px" data-anim="fadeInUp">${lun.charAt(0).toUpperCase() + lun.slice(1)}</p>` : ''}` : ''}
  ${v.venue ? `<p class="up c" style="font-size:12.75px;line-height:28px;margin-top:6px" data-anim="fadeInUp">${v.venue}</p>` : ''}
  ${v.address ? `<p class="up c" style="font-size:13.5px;line-height:30px;padding:0 30px" data-anim="fadeInUp">${v.address}</p>` : ''}
  ${v.mapEmbed ? `<div class="mapw" data-anim="fadeInUp">${mapHtml(v)}</div>` : ''}
  ${cal}
  ${pc ? `<span class="pc" data-anim="fadeInUp">${img(pc, alt)}${countdownHtml(v)}</span>` : countdownHtml(v)}
  ${SWIRL}
  <div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div>
  ${giftBoxHtml(v)}
  ${alb.length ? `<h2 class="at sc c" data-anim="fadeIn">Album ảnh cưới</h2><div class="alb">${alb.map((x, i) => `<span data-anim="${i % 2 ? 'fadeInRight' : 'fadeInLeft'}">${img(x, alt)}</span>`).join('')}</div>` : ''}
  ${endP ? `<span class="endp" data-anim="fadeInUp">${img(endP, alt)}</span>` : ''}
  <p class="ty c" data-anim="fadeIn">Cảm ơn!</p>
  <p class="hh c" data-anim="fadeInUp">Hân hạnh được đón tiếp!</p>
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: HY_REN_DO_ID, noCover: true });
}
