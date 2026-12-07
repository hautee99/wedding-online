import type { WeddingConfig } from '../types';
import { buildView, countdownHtml, documentHtml, galleryHtml, img, mapHtml, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Nắng Trắng Ngời, dựng lại 1:1 theo mẫu biểu mẫu ZenLove "nang-trang-ngoi" (đo ở khổ 375px, cao 8324px):
 * nền xám sáng #ebebeb; ngày "17 / 09 / 2027" và thứ; ảnh 375×500 tan vào nền; tên đôi có chấm giữa; ngày giờ, địa chỉ;
 * lời mời; Thông tin lễ cưới (giờ, thứ | ngày lớn | tháng); Trân trọng báo tin hai họ; tên đôi Trưởng nam / Út nữ;
 * "Từ gặp gỡ đến yêu thương" ảnh bo góc, đường dọc và "Xem câu chuyện"; Lịch trình trục dọc so le; ngày, lịch chấm
 * hồng; đếm ngược số; Câu chuyện của hai chúng tôi; Địa điểm với nút Google Map / Apple Map; Xác nhận tham dự;
 * Thư viện ảnh (ảnh ngang lớn + lưới ảnh nhỏ năm cột); "( Lifetime Of Love Begins )" chữ dọc ôm ảnh; Sổ lưu bút;
 * mừng cưới dạng xếp mở Nhà trai / Nhà gái, "THE Beginning of Forever" và lời cảm ơn.
 * Font: Noto Serif, Crimson Pro, Jost, Instrument Serif giữ đúng bản gốc; Qalogre → Bodoni Moda.
 */
export const NANG_TRANG_ID = 'nang-trang';

const FONTS = 'family=Noto+Serif:ital,wght@0,400;0,500;0,700;1,400&family=Crimson+Pro&family=Jost&family=Instrument+Serif&family=Bodoni+Moda:wght@400;500';

const CSS = `
:root{--ink:#1a1a1a;--mu:#4d4c4c;--li:#999;--pk:#f79e9e;--ns:'Noto Serif',serif;--cp:'Crimson Pro',serif;--bd:'Bodoni Moda',serif}
body{background:#dcdcdc;font-family:var(--ns);color:var(--ink)}
.page{background:#ebebeb;overflow:hidden}
.c{text-align:center}
.top{padding-top:40px;color:#49413a;font-family:var(--cp)}
.top .d{font-size:30px;line-height:36px;letter-spacing:-.2px}
.top .w{font-size:16px;line-height:24px;letter-spacing:2px;text-transform:uppercase;margin-top:2px}
.hero{display:block;height:500px;margin-top:30px;-webkit-mask-image:linear-gradient(transparent,#000 8%,#000 80%,transparent);mask-image:linear-gradient(transparent,#000 8%,#000 80%,transparent)}
.hero img,.mt img,.iv img,.lf img,.endp img{width:100%;height:100%;object-fit:cover;display:block}
.nm{font-size:17px;line-height:25.5px;letter-spacing:1px;margin-top:30px}
.nm i{font-style:normal;opacity:.94;padding:0 4px}
.dl{font-size:14px;line-height:25px;color:var(--mu);margin-top:20px}
.ad{font-size:12.3px;line-height:22px;color:var(--mu);opacity:.85;padding:0 40px}
.h{font-size:18px;line-height:28px}
.p{font-size:14px;line-height:25px;color:var(--mu);padding:0 32px}
.gu{display:inline-block;min-width:187px;font-size:18px;line-height:30px;border-bottom:1px solid #c8c8c8}
.ev{margin:0 32px;padding:20px 0 26px}
.ev+.ev{border-top:1px solid #d4d4d4}
.ev h4{display:inline-block;font-weight:400;font-size:13px;line-height:20px;letter-spacing:1.3px;text-transform:uppercase;color:var(--mu);padding:0 6px 4px;border-bottom:1px solid #c8c8c8}
.ev .t{font-size:16px;letter-spacing:.96px;margin-top:22px}
.ev .row{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;margin-top:16px}
.ev .row span{font-size:12px;letter-spacing:1.2px;text-transform:uppercase;color:var(--mu)}
.ev .row span:first-child{text-align:right}.ev .row span:last-child{text-align:left}
.ev .row b{font-weight:400;font-size:56px;line-height:56px;letter-spacing:2.24px;padding:0 22px;margin:0 10px;border-left:1px solid #c8c8c8;border-right:1px solid #c8c8c8}
.ev .y{font-size:13px;letter-spacing:1.04px;color:var(--li);margin-top:14px}
.ev .l{font-size:13px;font-style:italic;color:var(--li);margin-top:24px}
.fam{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:0 40px;margin:30px 32px 0}
.fam::after{content:"";position:absolute;left:50%;top:0;width:1px;height:100%;background:#c8c8c8}
.fam small{display:block;font-size:14px;color:var(--li);line-height:22px}
.fam b{display:block;font-size:13px;line-height:20px;margin-top:6px}
.ann{font-size:12px;line-height:19px;letter-spacing:1.7px;color:var(--mu);margin-top:34px}
.fn{font-family:var(--bd);font-size:35px;line-height:52px}
.role{font-size:11px;letter-spacing:1.45px;text-transform:uppercase;color:var(--li)}
.mt{display:block;width:280px;height:220px;margin:36px auto 0;border-radius:12px;overflow:hidden;box-shadow:0 6px 14px rgba(0,0,0,.12)}
.vl{width:1px;height:90px;margin:0 auto;background:#bdbdbd}
.yr{display:block;font-family:'Jost',sans-serif;font-size:15px;color:rgba(26,26,26,.6);text-align:right;padding-right:76px;margin-top:-62px}
.more{font-weight:500;font-size:13px;margin-top:66px}
.more::after{content:"";display:block;width:8px;height:8px;margin:8px auto 0;border-right:1px solid #666;border-bottom:1px solid #666;rotate:45deg}
.tl{position:relative;margin:40px 0 0;padding:6px 0}
.tl::before{content:"";position:absolute;left:50%;top:0;bottom:0;width:1px;background:#bdbdbd}
.tl .it{position:relative;display:grid;grid-template-columns:1fr 46px 1fr;align-items:center;min-height:68px;font-size:14px;line-height:22px}
.tl .it svg{width:24px;height:24px;justify-self:center;background:#ebebeb}
.tl .it p b{display:block;font-weight:400;color:var(--mu)}
.tl .it .l{text-align:right}
.dd{font-size:20px;letter-spacing:1px;margin-top:80px}
.cal-w{margin:30px 28px 0;padding:20px 0 14px;border-top:1px solid #d4d4d4;border-bottom:1px solid #d4d4d4}
.cal{gap:0}
.cal-h{opacity:1;font-size:14px;line-height:43px;color:var(--ink)}
.cal-h:nth-child(7n){color:#b27085}
.cal-d{height:40px;font-size:14px;color:var(--mu)}
.cal-d.sun{color:#b27085}
.cal-d.is-day{color:#fff}
.cal-d.is-day::before{content:"";position:absolute;inset:0;margin:auto;width:40px;height:40px;border-radius:50%;background:var(--pk);animation:animation-pulse 2s ease-in-out infinite}
.cal-d.is-day b{font-size:14px;font-weight:400}
.cd{display:flex;justify-content:center;gap:18px;margin-top:22px;font-family:var(--cp)}
.cd-cell{position:relative;display:flex;flex-direction:column-reverse;align-items:center}
.cd-cell span{font-size:12px;line-height:18px;color:var(--li);text-transform:capitalize}
.cd-cell b{font-weight:400;font-size:24px;line-height:32px;color:var(--mu)}
.cd-cell+.cd-cell::before{content:":";position:absolute;left:-12px;bottom:3px;font-size:20px;color:#bbb}
.left{font-size:14px;line-height:25px;color:var(--mu);margin-top:10px;padding:0 20px}
.iv{display:block;width:311px;height:417px;margin:32px auto 0;border-radius:12px;overflow:hidden}
.btn{display:inline-flex;align-items:center;gap:6px;padding:10px 20px;background:#fff;border:1px solid #eee;border-radius:12px;font-family:var(--ns);font-size:14px;color:var(--ink);cursor:pointer;text-decoration:none}
.btn svg{width:14px;height:14px}
.loc p{font-size:16px;line-height:24px;color:var(--li);letter-spacing:-.2px;margin-top:30px;padding:0 32px}
.mapw{height:300px;margin-top:32px;border-radius:12px;overflow:hidden;background:#f3f3f3}
.mapw .map,.mapw iframe{width:100%;height:100%;border:0;display:block}
.mb{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:20px 32px 0}
.mb a{display:flex;justify-content:center;align-items:center;gap:6px;height:40px;background:#fff;border:1px solid rgba(64,64,64,.16);border-radius:8px;font-size:12px;color:var(--ink);text-decoration:none}
.rsvp-box{margin:24px 24px 0;background:#fff;border-radius:12px;padding:16px 14px;box-shadow:0 2px 10px rgba(0,0,0,.06)}
.rsvp-box[hidden]{display:none}
.rsvp{gap:8px}
.rsvp h3{font-size:15px;font-weight:400}
.rsvp label,.rsvp fieldset{font-size:12px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:7px 10px;font-size:12px;border-color:#e0e0e0;border-radius:8px}
.rsvp input[type=radio]{accent-color:#c0303c}
.rsvp button[type=submit]{background:var(--ink);color:#fff;border-radius:8px;font-size:12px;font-weight:400;padding:8px}
.glw{position:relative;margin-top:32px}
.gal [data-main]{aspect-ratio:375/211}
.gal .thumbs{display:grid;grid-template-columns:repeat(5,72px);gap:4px 4px;justify-content:space-between;overflow:visible;padding:4px 0 0}
.gal .thumbs button{width:72px;height:72px;border:0;border-radius:0;opacity:.85}
.gal .thumbs button[aria-pressed=true]{opacity:1;outline:2px solid #fff;outline-offset:-2px}
.glw .ar{position:absolute;top:94px;width:24px;height:24px;border:0;background:none;color:#fff;font-size:22px;line-height:24px;cursor:pointer;text-shadow:0 1px 3px rgba(0,0,0,.4)}
.lf{position:relative;height:400px;margin-top:100px}
.lf p{position:absolute;left:50%;top:50%;width:376px;font-family:'Instrument Serif',serif;font-size:42px;line-height:63px;text-align:center;white-space:nowrap;transform:translate(-50%,-50%) rotate(90deg)}
.lf span{position:absolute;left:108px;top:88px;width:160px;height:200px;z-index:1}
.gb{margin:30px 30px 0;display:grid;gap:8px;list-style:none}
.gb li{padding:16px;background:#fff;border-radius:8px;box-shadow:0 4px 10px rgba(0,0,0,.2)}
.gb b{display:block;font-size:14px;line-height:22px}
.gb p{font-size:14px;line-height:25px;color:var(--mu);margin-top:12px}
.wr{display:flex;justify-content:flex-end;margin:14px 30px 0}
.acd{margin:32px 33px 0}
.acd button{display:flex;justify-content:center;align-items:center;gap:8px;width:100%;height:53px;margin-top:12px;border:0;border-radius:8px 8px 0 0;background:#f3f3f3;font-family:var(--ns);font-size:14px;color:var(--ink);cursor:pointer;position:relative}
.acd button::after{content:"";position:absolute;right:18px;top:22px;width:5px;height:5px;border-right:1px solid #888;border-bottom:1px solid #888;rotate:45deg;transition:rotate .3s}
.acd button[aria-expanded=true]::after{rotate:225deg}
.acd ul{list-style:none;background:#fff}
.acd ul[hidden]{display:none}
.acd li{padding:16px 16px 16px 40px;font-size:14px;line-height:22px;border-bottom:1px solid #f0f0f0}
.acd li span{display:block;color:var(--mu)}
.acd li img{width:120px;height:120px;margin-top:8px}
.acd .gift-copy{margin-left:6px;border:0;background:none;cursor:pointer;color:var(--mu)}
.endp{position:relative;height:553px;margin-top:60px;-webkit-mask-image:linear-gradient(#000 55%,transparent);mask-image:linear-gradient(#000 55%,transparent)}
.bof{font-family:var(--bd);font-weight:500;line-height:1}
.bof small{display:block;font-size:13px;letter-spacing:1px}
.bof b{display:block;font-weight:500;font-size:30px}
.bof i{font-style:normal;font-size:15px}
.end{font-weight:500;font-size:14px;line-height:25px;padding:0 10px 90px;margin-top:40px}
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

const WISHES = [
  ['Khách mời Nguyễn An', 'Chúc hai bạn thật nhiều hạnh phúc! Mong những ngày phía trước luôn ngọt ngào và rực rỡ. Thương mến gửi lời chúc tốt đẹp nhất.'],
  ['Gia đình Minh Thư', 'Chúc mừng hạnh phúc hai con! Trăm năm tình viên mãn, bạc đầu nghĩa phu thê.'],
  ['Bạn thân Quốc Bảo', 'Cuối cùng cũng đến ngày này rồi! Chúc hai bạn mãi mãi hạnh phúc bên nhau nhé.'],
];

const JS = `<script>(function(){
document.querySelectorAll('[data-acd]').forEach(function(b){b.addEventListener('click',function(){var l=document.getElementById(b.getAttribute('aria-controls'));var o=l.hidden;l.hidden=!o;b.setAttribute('aria-expanded',o?'true':'false')})});
document.querySelectorAll('[data-rsvp-open]').forEach(function(r){r.addEventListener('click',function(){var f=document.getElementById('rsvp-box');f.hidden=false;r.setAttribute('aria-expanded','true');f.scrollIntoView({behavior:'smooth',block:'center'})})});
document.querySelectorAll('[data-step]').forEach(function(b){b.addEventListener('click',function(){var t=[].slice.call(document.querySelectorAll('.gal [data-thumb]'));if(!t.length)return;var i=t.findIndex(function(x){return x.getAttribute('aria-pressed')==='true'});t[(i+Number(b.getAttribute('data-step'))+t.length)%t.length].click()})});
})();</script>`;

export function renderNangTrangHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const hero = v.photos.hero || q.next();
  const mt = q.next();
  const iv = v.photos.walk && v.photos.walk !== hero ? v.photos.walk : q.next();
  const gal = q.take(25);
  const lf = q.next() || v.photos.bride || hero;
    const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const days = v.iso ? Math.max(0, Math.ceil((new Date(v.iso).getTime() - Date.now()) / 864e5)) : 0;
  const mon = v.hasDate ? `Tháng ${Number(v.month)}` : '';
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

  const gallery = gal.length >= 3 ? `<div class="glw" data-anim="fadeIn">${galleryHtml(gal, alt)}<button type="button" class="ar" style="left:10px" data-step="-1" aria-label="Ảnh trước">‹</button><button type="button" class="ar" style="right:10px" data-step="1" aria-label="Ảnh sau">›</button></div>` : gal.map((x) => `<span class="mt" style="width:100%;border-radius:0">${img(x, alt)}</span>`).join('');
  const gifts = v.gifts.slice(0, 2);

  const body = `
<div class="page">
  <section class="top c" data-after-open>
    ${v.hasDate ? `<p class="d" data-anim="fadeInDown">${v.day} / ${v.month} / ${v.yearStr}</p><p class="w" data-anim="fadeIn">${v.weekday}</p>` : ''}
  </section>
  ${hero ? `<span class="hero" data-anim="fadeIn">${img(hero, alt, '', true)}</span>` : ''}
  <h1 class="nm c" style="font-weight:400" data-anim="fadeInUp">${g.fullName}<i>·</i>${b.fullName}</h1>
  ${v.hasDate ? `<p class="dl c" data-anim="fadeInUp">${v.weekday}, ${Number(v.day)} tháng ${Number(v.month)}, ${v.yearStr}, ${v.time}</p>` : ''}
  ${v.address ? `<p class="ad c" data-anim="fadeInUp">${v.address}</p>` : ''}
  <p class="h c" style="margin-top:72px" data-anim="fadeInUp">Trân trọng kính mời</p>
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
  <p class="c" style="font-size:22px;line-height:30px;margin-top:76px" data-anim="fadeInUp">Từ gặp gỡ đến yêu thương</p>
  <p class="c" style="font-size:14px;line-height:22px;margin-top:8px" data-anim="fadeInUp">Những khoảnh khắc tạo nên chúng ta</p>
  ${mt ? `<span class="mt" data-anim="zoomIn">${img(mt, alt)}</span>` : ''}
  <div class="vl" aria-hidden="true"></div>
  ${v.yearStr ? `<span class="yr" aria-hidden="true">${v.yearStr}</span>` : ''}
  <p class="more c">Xem câu chuyện</p>
  ${v.schedule.length ? `<p class="h c" style="margin-top:100px" data-anim="fadeInUp">Lịch trình ngày cưới</p><div class="tl">${v.schedule.map((s, i) => `<div class="it" data-anim="${i % 2 ? 'fadeInLeft' : 'fadeInRight'}">${i % 2 ? `<p class="l"><b>${s.time}</b>${s.title}</p>${ICONS[i % ICONS.length]}<span></span>` : `<span></span>${ICONS[i % ICONS.length]}<p><b>${s.time}</b>${s.title}</p>`}</div>`).join('')}</div>` : ''}
  ${v.hasDate ? `<p class="dd c" data-anim="fadeIn">${v.day}.${v.month}.${v.yearStr}</p><p class="c" style="font-size:14px;color:var(--mu);margin-top:8px">${v.weekday}, ${v.time}</p>` : ''}
  ${cal}
  ${countdownHtml(v)}
  ${v.iso ? `<p class="left c">Còn <b>${days}</b> ngày nữa là đến lễ cưới của ${g.name}, ${b.name}.</p>` : ''}
  ${iv ? `<p class="h c" style="margin-top:80px" data-anim="fadeInUp">Câu chuyện của hai chúng tôi</p><p class="p c" style="margin-top:32px" data-anim="fadeInUp">Trước thềm lễ cưới, chúng tôi đã chuẩn bị<br/>bài phỏng vấn của hai chúng tôi.</p><span class="iv" data-anim="fadeInUp">${img(iv, alt)}</span><p class="c" style="margin-top:32px"><span class="btn">${MAIL}Đọc phỏng vấn của chú rể &amp; cô dâu</span></p>` : ''}
  ${v.venue || v.address || v.mapEmbed ? `<p class="h c" style="margin-top:80px" data-anim="fadeInUp">Địa điểm tổ chức</p><div class="loc c" data-anim="fadeInUp"><p>${[v.venue, v.address].filter(Boolean).join(', ')}</p></div>${v.mapEmbed ? `<div class="mapw">${mapHtml(v)}</div>` : ''}${v.mapUrl ? `<div class="mb"><a href="${v.mapUrl}" target="_blank" rel="noopener">${PIN}Google Map</a><a href="https://maps.apple.com/?q=${encodeURIComponent(v.address || v.venue)}" target="_blank" rel="noopener"> Apple Map</a></div>` : ''}` : ''}
  <p class="h c" style="margin-top:60px" data-anim="fadeInUp">Xác nhận tham dự</p>
  <p class="p c" style="margin-top:32px" data-anim="fadeInUp">${v.guest} có thể gửi thông tin tham dự<br/>để cô dâu chú rể chuẩn bị chu đáo hơn.</p>
  <p class="c" style="margin-top:32px"><button type="button" class="btn" data-rsvp-open aria-expanded="false" aria-controls="rsvp-box">${MAIL}Xác nhận tham dự</button></p>
  <div class="rsvp-box" id="rsvp-box" hidden>${rsvpHtml(v)}</div>
  ${gal.length ? `<p class="h c" style="margin-top:60px" data-anim="fadeInUp">Thư viện ảnh cưới</p>${gallery}` : ''}
  ${lf ? `<div class="lf" data-anim="fadeIn"><p aria-hidden="true">( Lifetime Of Love Begins )</p><span>${img(lf, alt)}</span></div>` : ''}
  ${!v.real ? `<p class="h c" style="margin-top:60px" data-anim="fadeInUp">Sổ lưu bút</p><ul class="gb">${WISHES.map(([n, m]) => `<li data-anim="fadeInUp"><b>${n}</b><p>${m}</p></li>`).join('')}</ul>` : `<p class="h c" style="margin-top:60px" data-anim="fadeInUp">Sổ lưu bút</p>`}
  <div class="wr"><button type="button" class="btn" style="font-weight:500" data-rsvp-open aria-controls="rsvp-box">Viết lời chúc</button></div>
  ${gifts.length ? `<p class="h c" style="margin-top:70px" data-anim="fadeInUp">Thông tin mừng cưới</p><p class="p c" style="margin-top:32px">Đối với những vị khó có thể đến tham dự,<br/>chúng con đã ghi số tài khoản.<br/>Mong quý vị rộng lòng thông cảm.</p>
  <div class="acd">${gifts.map((x, i) => `<button type="button" data-acd aria-expanded="false" aria-controls="acd-${i}">${i === 0 ? 'Nhà trai' : 'Nhà gái'}</button><ul id="acd-${i}" hidden><li>${x.owner || x.label}<span>${x.bank} ${x.number}<button type="button" class="gift-copy" data-copy="${x.number}" aria-label="Sao chép số tài khoản">${COPY}</button></span>${x.qr ? `<img src="${x.qr}" alt="Mã QR ${x.bank}" loading="lazy"/>` : ''}</li></ul>`).join('')}</div>` : ''}
  <div style="height:190px"></div>
  <p class="bof c" data-anim="fadeIn"><small>THE</small><b>Beginning</b><i>of</i> <b style="display:inline">Forever</b></p>
  <p class="end c" data-anim="fadeInUp">Cảm ơn vì đã hiện diện trong ngày đặc biệt của chúng tôi.<br/>Mỗi lời chúc và nụ cười của quý vị<br/>sẽ là kỷ niệm thật đẹp trên hành trình mới.</p>
</div>
${JS}`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: NANG_TRANG_ID, noCover: true });
}
