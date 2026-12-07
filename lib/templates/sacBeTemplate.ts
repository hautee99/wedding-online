import type { WeddingConfig } from '../types';
import { buildView, countdownHtml, documentHtml, img, mapHtml, photoQueue, rsvpHtml, slideHtml } from './shared';

/**
 * Mẫu Sắc Be Thanh Lịch, dựng lại 1:1 theo mẫu biểu mẫu ZenLove "sac-be-thanh-lich" (đo ở khổ 375px, cao 7925px):
 * intro 5 giây (ảnh chú rể trượt, ảnh cô dâu phóng to, "LOVE OF LIFE —" rồi "BLESSING BEGINS", SKIP); nền be giấy
 * #f1ece7; "INVITATION FROM US" với Groom / Bride; ảnh vuông; lời mời; Thông tin lễ cưới (giờ, thứ | ngày lớn | tháng,
 * năm, âm lịch); Trân trọng báo tin hai họ; tên đôi Trưởng nam / Út nữ; dải chữ đỏ "JOIN US AS WE CELEBRATE"; ảnh;
 * Câu chuyện của hai chúng ta với hai ảnh dọc bo góc; ngày, lịch chấm hồng ngày cưới, CN màu hồng; đếm ngược số;
 * Xác nhận tham dự (nút mở biểu mẫu); SINCE ... Our story; Lịch trình trục dọc so le có biểu tượng; Địa điểm với nút
 * Google Map / Apple Map; Thư viện ảnh trượt ngang có mũi tên; mừng cưới thẻ chuyển Nhà trai / Nhà gái; Save the Date
 * viết tay đỏ với bảng DATE / TIME; ảnh khung nghiêng có chữ "Love story"; ảnh kết với hộp lời cảm ơn mờ.
 * Font: Gowun Dodum, Licorice, Crimson Pro, Inter giữ đúng bản gốc; Qalogre → Bodoni Moda, Pretendard → Inter,
 * chữ viết tay ảnh → Ms Madi.
 */
export const SAC_BE_ID = 'sac-be';

const FONTS = 'family=Gowun+Dodum&family=Licorice&family=Crimson+Pro&family=Inter:wght@400;500;600&family=Bodoni+Moda:wght@400;500&family=Ms+Madi&family=Playfair+Display:wght@400';

const CSS = `
:root{--ink:#1a1a1a;--mu:#4d4c4c;--li:#999;--rd:#831017;--pk:#f79e9e;--gd:'Gowun Dodum',sans-serif;--li2:'Licorice',cursive;--bd:'Bodoni Moda',serif;--in:'Inter',sans-serif;--mm:'Ms Madi',cursive}
body{background:#e6e0da;font-family:var(--gd);color:var(--ink)}
.page{background:#f1ece7;overflow:hidden}
.c{text-align:center}

/* Intro */
@keyframes ipMoveX{from{transform:translateX(-12%) scale(1.08)}to{transform:none}}
@keyframes ipScale{from{transform:scale(1)}to{transform:scale(1.12)}}
@keyframes ipShow{from{opacity:0}to{opacity:1}}
@keyframes ipTxt{0%{opacity:0;transform:translateY(14px)}20%,85%{opacity:1;transform:none}100%{opacity:0}}
.intro{position:fixed;inset:0;z-index:70;background:#382c30;overflow:hidden;transition:opacity .8s ease,visibility 0s linear .8s}
.is-open .intro{opacity:0;visibility:hidden;pointer-events:none}
.intro img{position:absolute;object-fit:cover}
.intro .i1{inset:0;width:100%;height:100%;animation:ipMoveX 2.2s ease-out both}
.intro .i2{top:-15px;left:-33px;width:calc(100% + 66px);height:calc(100% + 30px);opacity:0;animation:ipShow .4s ease 1.8s both,ipScale 3.2s ease-out 1.8s both}
.intro .ov{position:absolute;inset:0;background:#382c30;opacity:0;animation:ipShow .9s ease 3.9s both}
.intro .t{position:absolute;left:28px;right:28px;bottom:86px;font-family:'Playfair Display',serif;font-size:42px;line-height:46px;letter-spacing:.03em;color:#fff;text-transform:uppercase}
.intro .t1{animation:ipTxt 1.8s ease both}
.intro .t2{opacity:0;animation:ipShow .8s ease 2s both}
.intro .t span{display:block}
.intro .t span+span{padding-left:74px}
.intro .w{position:absolute;bottom:40px;left:42px;right:42px;display:flex;justify-content:space-between;font-family:var(--in);font-weight:600;font-size:8px;letter-spacing:.15em;color:#fff}
.intro .skip{position:absolute;top:20px;right:14px;padding:3px 12px;border:0;border-radius:6px;background:rgba(0,0,0,.45);color:#fff;font:500 13px/22px var(--in);cursor:pointer;z-index:2}

.hd{position:relative;padding:12px 12px 0}
.hd small{display:block;font-family:var(--in);font-size:9px;letter-spacing:.12em}
.hd h1{font-family:var(--bd);font-weight:400;font-size:44px;line-height:44px;letter-spacing:-.01em}
.hd .gb{display:grid;grid-template-columns:1fr 1px 1fr;gap:0 10px;margin-top:10px;padding-bottom:12px;border-bottom:1px solid #cfc6bd}
.hd .gb i{background:#cfc6bd}
.hd .gb em{display:block;font-family:'Playfair Display',serif;font-size:10px;font-style:italic;color:var(--mu)}
.hd .gb span{display:block;font-family:var(--li2);font-size:28px;line-height:32px}
.sq{display:block;width:351px;height:351px;margin:2px auto 0}
.sq img,.duo img,.wd img,.os img,.ld img,.endp>img{width:100%;height:100%;object-fit:cover;display:block}
.h{font-size:18px;line-height:28px}
.p{font-size:14px;line-height:25px;color:var(--mu);padding:0 32px}
.gu{display:inline-block;min-width:187px;font-size:18px;line-height:30px;border-bottom:1px solid #cfc6bd}
.ev{margin:0 32px;padding:20px 0 26px}
.ev+.ev{border-top:1px solid #d8d0c8}
.ev h4{display:inline-block;font-weight:400;font-size:13px;line-height:20px;letter-spacing:1.3px;text-transform:uppercase;color:var(--mu);padding:0 6px 4px;border-bottom:1px solid #cfc6bd}
.ev .t{font-size:16px;letter-spacing:.96px;margin-top:20px}
.ev .row{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;margin-top:14px}
.ev .row span{font-size:12px;letter-spacing:1.2px;text-transform:uppercase;color:var(--mu)}
.ev .row span:first-child{text-align:right}.ev .row span:last-child{text-align:left}
.ev .row b{font-weight:400;font-size:56px;line-height:56px;letter-spacing:2.24px;padding:0 24px;margin:0 10px;border-left:1px solid #cfc6bd;border-right:1px solid #cfc6bd}
.ev .y{font-size:13px;letter-spacing:1.04px;color:var(--li);margin-top:12px}
.ev .l{font-size:13px;font-style:italic;color:var(--li);margin-top:20px}
.fam{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:0 40px;margin:28px 32px 0}
.fam::after{content:"";position:absolute;left:50%;top:0;width:1px;height:100%;background:#cfc6bd}
.fam small{display:block;font-size:14px;color:var(--li);line-height:22px}
.fam b{display:block;font-size:13px;line-height:20px;margin-top:6px}
.fam b+b{margin-top:6px}
.fam p{font-size:12px;line-height:18px;color:var(--li);margin-top:8px}
.ann{font-size:12px;line-height:19px;letter-spacing:1.7px;color:var(--mu);margin-top:32px}
.fn{font-family:var(--bd);font-size:35px;line-height:52px}
.role{font-size:11px;letter-spacing:1.45px;text-transform:uppercase;color:var(--li)}
.jo{display:grid;grid-template-columns:repeat(3,auto);justify-content:space-between;gap:8px 0;margin:80px 32px 0;font-family:var(--in);font-weight:500;font-size:12px;line-height:22px;color:var(--rd)}
.jo p:nth-child(3n+2){text-align:center}.jo p:nth-child(3n){text-align:right}
.wd{display:block;width:343px;height:252px;margin:24px auto 0}
.duo{display:grid;grid-template-columns:150px 150px;gap:12px;justify-content:center;margin-top:32px}
.duo span{height:266px;border-radius:8px;overflow:hidden}
.btn{display:inline-flex;align-items:center;gap:6px;padding:10px 20px;background:#fff;border:1px solid #eee;border-radius:12px;font-family:var(--gd);font-size:14px;color:var(--ink);cursor:pointer;text-decoration:none}
.btn svg{width:14px;height:14px}
.dd{font-size:20px;letter-spacing:1px;margin-top:70px}
.cal-w{margin:30px 28px 0;padding:20px 0 14px;border-top:1px solid #d8d0c8;border-bottom:1px solid #d8d0c8}
.cal{gap:0}
.cal-h{opacity:1;font-size:14px;line-height:43px;color:var(--ink)}
.cal-h:nth-child(7n){color:#b27085}
.cal-d{height:40px;font-size:14px;color:var(--mu)}
.cal-d.sun{color:#b27085}
.cal-d.is-day{color:#fff}
.cal-d.is-day::before{content:"";position:absolute;inset:4px;border-radius:50%;background:var(--pk);animation:animation-pulse 2s ease-in-out infinite}
.cal-d.is-day b{font-size:14px;font-weight:400}
.cd{display:flex;justify-content:center;gap:16px;margin-top:22px;font-family:'Crimson Pro',serif}
.cd-cell{position:relative;display:flex;flex-direction:column-reverse;align-items:center}
.cd-cell span{font-size:12px;line-height:18px;color:var(--li);text-transform:capitalize}
.cd-cell b{font-weight:400;font-size:24px;line-height:32px;color:var(--mu)}
.cd-cell+.cd-cell::before{content:":";position:absolute;left:-11px;bottom:3px;font-size:20px;color:#bbb}
.left{font-size:14px;line-height:25px;color:var(--mu);margin-top:10px}
.rsvp-box{margin:24px 24px 0;background:#fff;border-radius:12px;padding:16px 14px;box-shadow:0 2px 10px rgba(0,0,0,.06)}
.rsvp-box[hidden]{display:none}
.rsvp{gap:8px}
.rsvp h3{font-size:15px;font-weight:400}
.rsvp label,.rsvp fieldset{font-size:12px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:7px 10px;font-size:12px;border-color:#e6e0da;border-radius:8px}
.rsvp input[type=radio]{accent-color:var(--rd)}
.rsvp button[type=submit]{background:var(--ink);color:#fff;border-radius:8px;font-size:12px;font-weight:400;padding:8px}
.os{position:relative;margin:80px 24px 0}
.os .sl{display:flex;justify-content:space-between;font-family:var(--in);font-size:12px}
.os .ph{display:block;width:280px;height:320px;margin:20px auto 0;border-radius:8px;overflow:hidden}
.os .dk{display:grid;grid-template-columns:auto 1fr;align-items:end;gap:10px;margin-top:20px;padding:8px 0;border-top:1px solid #bbb;border-bottom:1px solid #bbb}
.os .dk small{font-family:var(--in);font-size:7px;line-height:11px;color:var(--mu)}
.os .dk b{font-family:var(--mm);font-weight:400;font-size:44px;line-height:44px}
.os .dk p{grid-column:1/-1;font-family:var(--in);font-size:6px;color:var(--li)}
.os .more{display:flex;justify-content:flex-end;align-items:center;gap:10px;margin-top:30px;font-size:14px}
.os .more i{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:#1d1d1d;color:#fff;font-style:normal}
.tl{position:relative;margin:40px 0 0;padding:6px 0}
.tl::before{content:"";position:absolute;left:50%;top:0;bottom:0;width:1px;background:#bfb6ad}
.tl .it{position:relative;display:grid;grid-template-columns:1fr 46px 1fr;align-items:center;min-height:68px;font-size:14px;line-height:22px}
.tl .it svg{width:24px;height:24px;justify-self:center;background:#f1ece7}
.tl .it p b{display:block;font-weight:400;color:var(--mu)}
.tl .it .l{text-align:right}
.loc h4{font-weight:400;font-size:18px;letter-spacing:-.2px;margin-top:30px}
.loc p{font-size:16px;line-height:24px;color:var(--li);letter-spacing:-.2px;margin-top:8px;padding:0 40px}
.mapw{height:300px;margin-top:26px;border-radius:12px;overflow:hidden;background:#f3f3f3}
.mapw .map,.mapw iframe{width:100%;height:100%;border:0;display:block}
.mb{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:20px 32px 0}
.mb a{display:flex;justify-content:center;align-items:center;gap:6px;height:40px;background:#fff;border:1px solid rgba(64,64,64,.16);border-radius:8px;font-size:12px;color:var(--ink);text-decoration:none}
.gal{position:relative;margin-top:30px}
.gal .slide{height:499px}
.gal .slide img{width:100%;height:100%;object-fit:cover}
.gal .ar{position:absolute;top:250px;width:32px;height:32px;border:0;border-radius:50%;background:rgba(255,255,255,.35);color:#fff;font-size:18px;cursor:pointer}
.tabs{display:inline-flex;margin-top:32px;padding:2px;border-radius:999px;background:rgba(0,0,0,.08)}
.tabs button{width:92px;height:44px;border:0;border-radius:999px;background:none;font-family:var(--gd);font-size:14px;color:var(--li);cursor:pointer}
.tabs button[aria-selected=true]{background:#fff;color:var(--ink)}
.acc{width:263px;margin:34px auto 0;padding:12px;border-radius:16px;background:#fff;box-shadow:0 4px 10px rgba(0,0,0,.2);font-size:14px;line-height:25px}
.acc[hidden]{display:none}
.acc p+p{margin-top:16px;color:var(--mu)}
.acc img{width:130px;height:130px;margin:10px auto 0}
.acc .gift-copy{margin-left:6px;border:0;background:none;cursor:pointer;font-size:14px}
.std{font-family:var(--mm);font-size:58px;line-height:54px;color:#c0303c;rotate:-8deg;margin-top:70px}
.std span{display:block;padding-left:60px}
.tb{display:grid;grid-template-columns:1fr 1fr;margin:40px 28px 0;font-family:var(--in);font-size:12px;line-height:22px;border-top:1px solid var(--ink);border-bottom:1px solid var(--ink)}
.tb small{font-weight:600;font-size:10px;padding:6px 0 0}
.tb p{padding:6px 0}
.tb .w{grid-column:1/-1;border-top:1px solid #bbb;text-transform:uppercase}
.ld{position:relative;height:250px;margin-top:70px}
.ld .f{position:absolute;left:63px;top:0;width:250px;height:185px;padding:6px;background:linear-gradient(135deg,#f4f0ea,#ddd5cc);box-shadow:0 6px 16px rgba(0,0,0,.15);rotate:-1.5deg}
.ld .f img{width:100%;height:100%}
.ld .w{position:absolute;left:18px;top:125px;font-family:var(--mm);font-size:24px;line-height:26px;rotate:-6deg}
.endp{position:relative;height:563px;margin-top:20px}
.endp .msg{position:absolute;left:24px;right:24px;bottom:-30px;padding:20px;border-radius:4px;background:rgba(64,64,64,.6);box-shadow:0 4px 10px rgba(0,0,0,.2);color:#fff;font-weight:500;font-size:14px;line-height:25px}
.ft{height:90px}
`;

const ICONS = [
  '<svg viewBox="0 0 24 24" fill="none" stroke="#444" stroke-width="1"><circle cx="9" cy="6" r="2.5"/><circle cx="15" cy="6" r="2.5"/><path d="M6 22V12a3 3 0 0 1 6 0v10M12 22l2-10a2 2 0 0 1 4 0l2 10z"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="#444" stroke-width="1"><rect x="3" y="7" width="18" height="12" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 7l2-3h4l2 3"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="#444" stroke-width="1"><circle cx="9" cy="14" r="5"/><circle cx="15" cy="14" r="5"/><path d="M10 6l2-3 2 3-2 2z"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="#444" stroke-width="1"><path d="M4 21h16M6 21v-6h12v6M8 15v-4h8v4M12 11V7"/><circle cx="12" cy="5" r="1.5"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="#444" stroke-width="1"><path d="M7 3h4l-1 8a2 2 0 0 1-2 0zM9 13v8M6 21h6M15 3h4l-1 8a2 2 0 0 1-2 0zM17 13v8M14 21h6"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="#444" stroke-width="1"><path d="M8 3h8l-1 5H9zM9 8l-2 13h10L15 8"/></svg>',
];

const MAIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>';
const PIN = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
const COPY = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>';

const JS = `<script>(function(){
document.querySelectorAll('[data-tab]').forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-tab');document.querySelectorAll('[data-tab]').forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false')});document.querySelectorAll('[data-pane]').forEach(function(p){p.hidden=p.getAttribute('data-pane')!==k})})});
var r=document.querySelector('[data-rsvp-open]');if(r)r.addEventListener('click',function(){var f=document.getElementById('rsvp-box');var o=f.hidden;f.hidden=!o;r.setAttribute('aria-expanded',o?'true':'false')});
document.querySelectorAll('[data-step]').forEach(function(b){b.addEventListener('click',function(){var s=b.parentNode.querySelector('.slide');s.scrollBy({left:s.clientWidth*Number(b.getAttribute('data-step')),behavior:'smooth'})})});
})();</script>`;

export function renderSacBeHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const hero = v.photos.hero || q.next();
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const wide = q.next();
  const os = q.next();
  const gal = q.take(6);
  const ld = q.next();
  const endP = q.next() || wide;
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const days = v.iso ? Math.max(0, Math.ceil((new Date(v.iso).getTime() - Date.now()) / 864e5)) : 0;
  const MON = ['', 'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];
  const mon = MON[Number(v.month)] || '';
  const par = (x: typeof g) => `<small>Ông Bà</small>${x.father ? `<b>${x.father}</b>` : ''}${x.mother ? `<b>${x.mother}</b>` : ''}`;
  const ev = (title: string, t: string) => (v.hasDate ? `<div class="ev c" data-anim="fadeInUp"><h4>${title}</h4><p class="t">${t}</p><div class="row"><span>${v.weekday}</span><b>${v.day}</b><span>${mon}</span></div><p class="y">${v.yearStr}</p>${v.lunar ? `<p class="l">${v.lunar}</p>` : ''}</div>` : '');

  let cal = '';
  if (v.hasDate) {
    const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
    const n = new Date(v.year, v.monthIndex + 1, 0).getDate();
    const cells = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((h) => `<span class="cal-h" aria-hidden="true">${h}</span>`);
    for (let i = 0; i < lead; i++) cells.push('<span class="cal-d is-empty" aria-hidden="true"></span>');
    for (let d = 1; d <= n; d++) {
      const sun = (lead + d) % 7 === 0 ? ' sun' : '';
      cells.push(d === v.dayNum ? `<span class="cal-d is-day" aria-label="Ngày cưới ${d}"><b>${d}</b></span>` : `<span class="cal-d${sun}">${d}</span>`);
    }
    cal = `<div class="cal-w" data-anim="fadeInUp"><div class="cal" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}">${cells.join('')}</div></div>`;
  }

  const intro = groomP || hero
    ? `<div class="intro" data-cover aria-label="Phần mở đầu">
    <img class="i1" src="${groomP || hero}" alt="" />${brideP ? `<img class="i2" src="${brideP}" alt="" />` : ''}<div class="ov"></div>
    <p class="t t1"><span>Love of</span><span>Life —</span></p><p class="t t2"><span>Blessing</span><span>— Begins</span></p>
    <p class="w"><span>WEDDING</span><span>INVITATION</span></p>
    <button type="button" class="skip" data-open>SKIP ⇀</button></div>
<script>setTimeout(function(){var b=document.querySelector('.intro [data-open]');if(b&&!document.documentElement.classList.contains('is-open'))b.click();},5200);</script>`
    : '';

  const gal2 = gal.length > 1 ? `<div class="gal" data-anim="fadeIn">${slideHtml(gal, alt)}<button type="button" class="ar" style="left:10px" data-step="-1" aria-label="Ảnh trước">‹</button><button type="button" class="ar" style="right:10px" data-step="1" aria-label="Ảnh sau">›</button></div>` : gal[0] ? `<div class="gal"><span style="display:block;height:499px">${img(gal[0], alt)}</span></div>` : '';

  const body = `
${intro}
<div class="page">
  <header class="hd" data-after-open>
    <small class="c" data-anim="fadeIn">INVITATION</small>
    <h1 class="c" data-anim="fadeInUp">FROM US</h1>
    <div class="gb c" data-anim="fadeInUp"><div><em>Groom.</em><span>${g.name}</span></div><i></i><div><em>Bride.</em><span>${b.name}</span></div></div>
  </header>
  ${hero ? `<span class="sq" data-anim="fadeIn">${img(hero, alt, '', true)}</span>` : ''}
  <p class="h c" style="margin-top:58px" data-anim="fadeInUp">Trân trọng kính mời</p>
  <p class="c" style="margin-top:20px" data-anim="fadeInUp"><span class="gu">${v.guest}</span></p>
  <p class="p c" style="margin-top:30px" data-anim="fadeInUp">Chúng tôi đã gặp được người khiến mỗi ngày trở nên dịu dàng hơn.<br/>Từ những điều bình dị, yêu thương lớn lên và trở thành lời hẹn ước.</p>
  <p class="p c" style="margin-top:25px" data-anim="fadeInUp">Nay chúng tôi cùng nhau bước vào một hành trình mới.<br/>Rất mong được đón quý vị đến chung vui,<br/>chứng kiến và gửi lời chúc phúc cho ngày trọng đại của chúng tôi.</p>
  ${v.hasDate ? `<p class="h c" style="margin-top:60px" data-anim="fadeInUp">Thông tin lễ cưới</p>${ceremony ? ev('Lễ Vu Quy', ceremony.time) : ''}${ev('Lễ Thành Hôn', v.time)}` : ''}
  <p class="h c" style="margin-top:50px" data-anim="fadeInUp">Trân trọng báo tin</p>
  <div class="fam c" data-anim="fadeInUp"><div>${par(g)}</div><div>${par(b)}</div></div>
  <p class="ann c" data-anim="fadeInUp">TRÂN TRỌNG BÁO TIN<br/>LỄ THÀNH HÔN CỦA CON CHÚNG TÔI.</p>
  <p class="fn c" style="margin-top:32px" data-anim="fadeInLeft">${g.name}</p><p class="role c">${/chú rể/i.test(g.role) || !g.role ? 'Trưởng nam' : g.role}</p>
  <p class="c" style="font-size:20px;color:var(--mu);margin-top:14px">&amp;</p>
  <p class="fn c" style="margin-top:14px" data-anim="fadeInRight">${b.name}</p><p class="role c">${/cô dâu/i.test(b.role) || !b.role ? 'Út nữ' : b.role}</p>
  ${v.hasDate ? `<div class="jo" data-anim="fadeInUp"><p>JOIN US</p><p>AS WE</p><p>CELEBRATE</p><p>${v.day}</p><p>${mon}</p><p>${v.yearStr}</p><p>${v.weekday}</p><p></p><p>WEDDING</p></div>` : ''}
  ${wide ? `<span class="wd" data-anim="fadeIn">${img(wide, alt)}</span>` : ''}
  <p class="h c" style="margin-top:70px" data-anim="fadeInUp">Câu chuyện của hai chúng ta</p>
  <p class="p c" style="margin-top:32px" data-anim="fadeInUp">Trước ngày kết hôn, chúng tôi đã chuẩn bị<br/>buổi phỏng vấn của hai chúng tôi.</p>
  ${groomP || brideP ? `<div class="duo">${groomP ? `<span data-anim="fadeInLeft">${img(groomP, `Chú rể ${g.name}`)}</span>` : ''}${brideP ? `<span data-anim="fadeInRight">${img(brideP, `Cô dâu ${b.name}`)}</span>` : ''}</div>` : ''}
  ${v.hasDate ? `<p class="dd c" data-anim="fadeIn">${v.day}.${v.month}.${v.yearStr}</p><p class="c" style="font-size:14px;color:var(--mu);margin-top:8px">${v.weekday}, ${v.time}</p>` : ''}
  ${cal}
  ${countdownHtml(v)}
  ${v.iso ? `<p class="left c">Còn <b>${days}</b> ngày nữa là đến lễ cưới của ${g.name}, ${b.name}.</p>` : ''}
  <p class="h c" style="margin-top:58px" data-anim="fadeInUp">Xác nhận tham dự</p>
  <p class="p c" style="margin-top:32px" data-anim="fadeInUp">${v.guest} có thể gửi thông tin tham dự<br/>để cô dâu chú rể chuẩn bị chu đáo hơn.</p>
  <p class="c" style="margin-top:32px"><button type="button" class="btn" data-rsvp-open aria-expanded="false" aria-controls="rsvp-box">${MAIL}Xác nhận tham dự</button></p>
  <div class="rsvp-box" id="rsvp-box" hidden>${rsvpHtml(v)}</div>
  ${os ? `<section class="os" data-anim="fadeInUp"><p class="sl"><span>SINCE</span><span>${v.yearStr || ''} ▸▸</span></p><span class="ph">${img(os, alt)}</span><div class="dk"><small>Collection :<br/>Ongoing Records</small><b>Our story</b><p>Milestone Documentation · These moments, carefully documented and lovingly preserved.</p></div><p class="more">Xem câu chuyện <i aria-hidden="true">→</i></p></section>` : ''}
  ${v.schedule.length ? `<p class="h c" style="margin-top:70px" data-anim="fadeInUp">Lịch trình ngày cưới</p><div class="tl">${v.schedule.map((s, i) => `<div class="it" data-anim="${i % 2 ? 'fadeInLeft' : 'fadeInRight'}">${i % 2 ? `<p class="l"><b>${s.time}</b>${s.title}</p>${ICONS[i % ICONS.length]}<span></span>` : `<span></span>${ICONS[i % ICONS.length]}<p><b>${s.time}</b>${s.title}</p>`}</div>`).join('')}</div>` : ''}
  ${v.venue || v.address || v.mapEmbed ? `<p class="h c" style="margin-top:70px" data-anim="fadeInUp">Địa điểm tổ chức</p><div class="loc c" data-anim="fadeInUp"><h4>${v.venue || 'Nơi tổ chức'}</h4>${v.address ? `<p>${v.address}</p>` : ''}</div>${v.mapEmbed ? `<div class="mapw">${mapHtml(v)}</div>` : ''}${v.mapUrl ? `<div class="mb"><a href="${v.mapUrl}" target="_blank" rel="noopener">${PIN}Google Map</a><a href="https://maps.apple.com/?q=${encodeURIComponent(v.address || v.venue)}" target="_blank" rel="noopener"> Apple Map</a></div>` : ''}` : ''}
  ${gal.length ? `<p class="h c" style="margin-top:70px" data-anim="fadeInUp">Thư viện ảnh cưới</p>${gal2}` : ''}
  ${v.gifts.length ? `<p class="h c" style="margin-top:60px" data-anim="fadeInUp">Thông tin mừng cưới</p><p class="p c" style="margin-top:32px">Đối với những vị không thể tham dự,<br/>chúng tôi xin ghi lại số tài khoản.<br/>Kính mong quý vị rộng lòng thông cảm.</p>
  ${v.gifts.length > 1 ? `<div class="c"><div class="tabs" role="tablist">${v.gifts.slice(0, 2).map((x, i) => `<button type="button" role="tab" data-tab="${i}" aria-selected="${i === 0}">${i === 0 ? 'Nhà trai' : 'Nhà gái'}</button>`).join('')}</div></div>` : ''}
  ${v.gifts.slice(0, 2).map((x, i) => `<div class="acc c" data-pane="${i}"${i ? ' hidden' : ''}><p>${x.owner || x.label}</p><p>${x.bank} ${x.number}<button type="button" class="gift-copy" data-copy="${x.number}" aria-label="Sao chép số tài khoản">${COPY}</button></p>${x.qr ? `<img src="${x.qr}" alt="Mã QR ${x.bank}" loading="lazy"/>` : ''}</div>`).join('')}` : ''}
  <p class="std c" data-anim="fadeIn" aria-label="Save the Date">Save<span>the Date</span></p>
  ${v.hasDate ? `<div class="tb" data-anim="fadeInUp"><small>DATE</small><small>TIME</small><p>${v.day}. ${v.month}. ${v.yearStr}, ${v.weekday}</p><p>${v.time}</p>${v.address ? `<p class="w">${v.address}</p>` : ''}</div>` : ''}
  ${ld ? `<div class="ld" data-anim="fadeInUp"><span class="f">${img(ld, alt)}</span><p class="w" aria-hidden="true">Love story<br/>beautiful<br/>is my favorite</p></div>` : ''}
  ${endP ? `<div class="endp" data-anim="fadeIn">${img(endP, alt)}<p class="msg">Cảm ơn vì đã hiện diện trong ngày đặc biệt của chúng tôi.<br/>Mỗi lời chúc và nụ cười của quý vị sẽ là kỷ niệm thật đẹp trên hành trình mới.</p></div>` : ''}
  <div class="ft"></div>
</div>
${JS}`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: SAC_BE_ID, noCover: true });
}
