import type { WeddingConfig } from '../types';
import { buildView, countdownHtml, coverGateHtml, documentHtml, HEART_PATH, img, mapHtml, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Chu Sa, dựng lại 1:1 theo mẫu biểu mẫu ZenLove "chu-sa" (đo ở khổ 375px, cao 6422px):
 * bìa thẻ mời đỏ chu sa; nền be hồng #efe2d8, các dải tiêu đề đỏ #8a1c1c; đầu thiệp có hoa văn mây, hai ảnh tròn
 * với chữ 囍; Trưởng nam / Út nữ; Trân trọng kính mời; Trân trọng báo tin; tên đôi; ngày; lịch có ô ngày đỏ; đếm ngược;
 * Thông tin lễ cưới với ngày số lớn; Lịch trình ngày cưới dạng trục dọc so le có biểu tượng; Địa điểm tổ chức kèm
 * nút Google Map / Apple Map; Album cưới có "Xem thêm"; hồi âm; thông tin mừng cưới dạng thẻ chuyển nhà trai / nhà gái;
 * "The Beginning of Forever".
 * Font: Lora, Cormorant Garamond dùng thay cho font của bản gốc.
 */
export const CHU_SA_ID = 'chu-sa';

const FONTS = 'family=Lora:ital,wght@0,400;0,500;0,700;1,400&family=Cormorant+Garamond:wght@500;700&family=Noto+Serif+SC:wght@700';

const CSS = `
:root{--r:#8a1c1c;--bg:#efe2d8;--ink:#3a2a2a;--mu:#9a8a82;--lo:'Lora',serif;--cg:'Cormorant Garamond',serif}
body{background:#e4d4c8;font-family:var(--lo);color:var(--ink)}
.page{background:var(--bg);overflow:hidden}
.c{text-align:center}
.head{position:relative;height:270px;background:linear-gradient(var(--r) 0 40px,transparent 40px),radial-gradient(60px 40px at 20% 70%,rgba(138,28,28,.08),transparent 70%),radial-gradient(70px 40px at 80% 60%,rgba(138,28,28,.08),transparent 70%)}
.head .band{position:absolute;top:100px;left:0;right:0;height:40px;background:var(--r)}
.head .cir{position:absolute;top:70px;width:96px;height:96px;border-radius:50%;border:3px solid #fff;overflow:hidden;z-index:1}
.head .cir img{width:100%;height:100%;object-fit:cover}
.head .hy{position:absolute;top:96px;left:0;right:0;text-align:center;font-family:'Noto Serif SC',serif;font-weight:700;font-size:40px;color:#fff;z-index:1}
.head .who{position:absolute;top:180px;width:150px;text-align:center}
.head .who small{display:block;font-size:11px;color:var(--mu)}
.head .who b{display:block;font-weight:500;font-size:20px;color:var(--r)}
.sh{background:var(--r);color:#fff;font-size:15px;line-height:40px;text-align:center;margin-top:30px}
.guest{display:inline-block;margin-top:18px;padding:0 30px 4px;border-bottom:1px solid var(--ink);font-size:15px}
.msg{font-size:12px;line-height:21px;padding:0 24px;margin-top:20px;color:#5a4a4a}
.fam{display:grid;grid-template-columns:1fr 1fr;margin:20px 10px 0;font-size:10px;line-height:17px;color:var(--mu)}
.fam div+div{border-left:1px solid #d6c6bc}
.fam b{display:block;font-weight:700;font-size:11px;color:var(--ink)}
.bt{font-size:10.5px;letter-spacing:1px;text-transform:uppercase;margin-top:20px}
.fn{font-family:var(--cg);font-weight:500;font-size:34px;color:var(--r);line-height:40px;margin-top:20px}
.fn+small{display:block;font-size:9px;letter-spacing:1.5px;color:var(--mu)}
.dd{font-size:18px;margin-top:40px}
.dd+p{font-size:12px;color:#666}
.calw{margin:20px 30px 0;border-top:1px solid #d6c6bc;padding-top:14px}
.calw .cal{gap:0}
.calw .cal-h{opacity:1;font-size:11px;line-height:30px}
.calw .cal-h:last-child{color:var(--r)}
.calw .cal-d{height:30px;font-size:11px}
.calw .cal-d.is-day i{display:none}
.calw .cal-d.is-day b{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--r);color:#fff}
.cd{display:flex;justify-content:center;gap:6px;margin:20px 30px 0;border-top:1px solid #d6c6bc;padding-top:14px}
.cd-cell{display:grid;grid-template-rows:auto auto;min-width:46px;text-align:center}
.cd-cell b{order:2;font-weight:400;font-size:17px;letter-spacing:1px}
.cd-cell span{order:1;font-size:8px;color:var(--mu)}
.left{font-size:11px;margin-top:8px}
.ev{margin:20px 20px 0;padding-bottom:20px;border-bottom:1px solid #d6c6bc}
.ev h4{font-weight:400;font-size:10.5px;letter-spacing:1px;text-transform:uppercase;margin-top:10px}
.ev .t{font-size:13px;margin-top:14px}
.ev .row{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;margin-top:6px;font-size:9.5px;letter-spacing:1px;text-transform:uppercase;color:#666}
.ev .row b{font-family:var(--cg);font-weight:500;font-size:44px;color:var(--ink);border-left:1px solid #bbb;border-right:1px solid #bbb;padding:0 18px;line-height:54px}
.ev .y{font-size:10px;color:var(--mu);margin-top:4px}
.ev .l{font-style:italic;font-size:9.5px;color:var(--mu);margin-top:14px}
.tl{position:relative;margin:20px 0 0;padding:10px 0}
.tl::before{content:"";position:absolute;left:50%;top:0;bottom:0;width:1px;background:#bfaea4}
.tl .it{position:relative;display:grid;grid-template-columns:1fr 30px 1fr;align-items:center;min-height:50px;font-size:11px}
.tl .it svg{width:22px;height:22px;justify-self:center;background:var(--bg)}
.tl .it p b{display:block;font-weight:400;font-size:10.5px}
.tl .it .l{text-align:right}
.loc h4{font-weight:500;font-size:15px;margin-top:20px}
.loc p{font-size:11.5px;color:var(--mu);padding:0 20px;margin-top:4px}
.mapw{height:200px;margin:12px 12px 0;border-radius:10px;overflow:hidden}
.mapw .map,.mapw iframe{width:100%;height:100%;border:0;display:block}
.mb{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 12px 0}
.mb a{display:block;padding:6px;border-radius:6px;background:#fff;font-size:10px;color:#333;text-decoration:none;text-align:center}
.alb{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:14px 12px 0}
.alb span{height:116px;border-radius:2px;overflow:hidden}
.alb img{width:100%;height:100%;object-fit:cover}
.alb .more{display:none}
.alb.open .more{display:block}
.xt{display:block;margin:10px auto 0;border:0;background:none;font-family:var(--lo);font-size:11px;color:#666;cursor:pointer}
.ask{font-size:11px;line-height:18px;margin-top:16px}
.rsvp-box{width:300px;margin:16px auto 0;background:#fff;border-radius:10px;padding:14px;font-family:var(--lo)}
.rsvp{gap:8px;color:var(--ink)}
.rsvp h3{font-size:14px;font-weight:500}
.rsvp label,.rsvp fieldset{font-size:11px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:6px 8px;font-size:11px;border-color:#e0d4cc;border-radius:6px}
.rsvp input[type=radio]{accent-color:var(--r)}
.rsvp button[type=submit]{background:var(--r);color:#fff;border-radius:6px;font-size:11px;font-weight:400;padding:7px}
.tabs{display:inline-flex;margin-top:14px;padding:3px;border-radius:999px;background:#e2d4ca}
.tabs button{border:0;border-radius:999px;padding:6px 16px;background:none;font-family:var(--lo);font-size:11px;color:#aaa;cursor:pointer}
.tabs button[aria-selected=true]{background:#fff;color:var(--ink)}
.acc{width:180px;margin:12px auto 0;padding:12px;border-radius:10px;background:#fff;box-shadow:0 4px 12px rgba(0,0,0,.08);font-size:11px}
.acc[hidden]{display:none}
.acc p+p{margin-top:6px;color:#555}
.acc img{width:120px;height:120px;margin:8px auto 0}
.bof{margin-top:60px;font-family:var(--cg);font-weight:700;line-height:1}
.bof small{display:block;font-size:13px;letter-spacing:1px}
.bof b{display:block;font-size:26px}
.bof i{font-style:normal;font-size:14px}
.end{font-size:11px;line-height:19px;padding:0 24px 60px;margin-top:20px}
`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const ICONS = [
  '<svg viewBox="0 0 24 24" fill="none" stroke="#555" stroke-width="1"><circle cx="9" cy="6" r="2.5"/><circle cx="15" cy="6" r="2.5"/><path d="M6 22V12a3 3 0 0 1 6 0v10M12 22l2-10a2 2 0 0 1 4 0l2 10z"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="#555" stroke-width="1"><rect x="3" y="7" width="18" height="12" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 7l2-3h4l2 3"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="#555" stroke-width="1"><circle cx="9" cy="14" r="5"/><circle cx="15" cy="14" r="5"/><path d="M10 6l2-3 2 3-2 2z"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="#555" stroke-width="1"><path d="M4 21h16M6 21v-6h12v6M8 15v-4h8v4M12 11V7"/><circle cx="12" cy="5" r="1.5"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="#555" stroke-width="1"><path d="M7 3h4l-1 8a2 2 0 0 1-2 0zM9 13v8M6 21h6M15 3h4l-1 8a2 2 0 0 1-2 0zM17 13v8M14 21h6"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="#555" stroke-width="1"><path d="M8 3h8l-1 5H9zM9 8l-2 13h10L15 8"/></svg>',
];
const TAB_JS = `<script>(function(){document.querySelectorAll('[data-tab]').forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-tab');document.querySelectorAll('[data-tab]').forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false')});document.querySelectorAll('[data-pane]').forEach(function(p){p.hidden=p.getAttribute('data-pane')!==k})})});var m=document.querySelector('[data-more]');if(m)m.addEventListener('click',function(){var a=document.querySelector('.alb');var o=a.classList.toggle('open');m.textContent=o?'Thu gọn ⌃':'Xem thêm ⌄';m.setAttribute('aria-expanded',o?'true':'false')})})();</script>`;

export function renderChuSaHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.groom, v.photos.bride]);
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const alb = q.take(9);
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const par = (x: typeof g) => `Ông Bà<b>${x.father || '&nbsp;'}</b><b>${x.mother || '&nbsp;'}</b>`;
  const days = v.iso ? Math.max(0, Math.ceil((new Date(v.iso).getTime() - Date.now()) / 864e5)) : 0;

  let cal = '';
  if (v.hasDate) {
    const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
    const n0 = new Date(v.year, v.monthIndex + 1, 0).getDate();
    const cells = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((h) => `<span class="cal-h" aria-hidden="true">${h}</span>`);
    for (let i = 0; i < lead; i++) cells.push('<span class="cal-d is-empty" aria-hidden="true"></span>');
    for (let n = 1; n <= n0; n++) {
      const sun = (lead + n) % 7 === 0;
      cells.push(n === v.dayNum ? `<span class="cal-d is-day" aria-label="Ngày cưới ${n}"><i aria-hidden="true">${HEART}</i><b>${n}</b></span>` : `<span class="cal-d"${sun ? ' style="color:#8a1c1c"' : ''}>${n}</span>`);
    }
    cal = `<div class="calw" data-anim="fadeIn"><div class="cal" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}">${cells.join('')}</div></div>`;
  }
  const ev = (title: string, t: string) => (v.hasDate ? `<div class="ev c" data-anim="fadeInUp"><h4>${title}</h4><p class="t">${t}</p><div class="row"><span>${v.weekday}</span><b>${v.day}</b><span>Tháng ${Number(v.month)}</span></div><p class="y">${v.yearStr}</p>${v.lunar ? `<p class="l">${v.lunar}</p>` : ''}</div>` : '');
  const maps = v.mapUrl ? `<div class="mb"><a href="${v.mapUrl}" target="_blank" rel="noopener">📍 Google Map</a><a href="https://maps.apple.com/?q=${encodeURIComponent((v.address || v.venue).replace(/&amp;/g, '&'))}" target="_blank" rel="noopener"> Apple Map</a></div>` : '';

  const body = `
<div class="page">
  <section class="head" data-after-open>
    <span class="band"></span>
    ${groomP ? `<span class="cir" style="left:40px" data-anim="zoomIn">${img(groomP, `Chú rể ${g.name}`, '', true)}</span>` : ''}
    <span class="hy" aria-hidden="true">囍</span>
    ${brideP ? `<span class="cir" style="right:30px" data-anim="zoomIn">${img(brideP, `Cô dâu ${b.name}`, '', true)}</span>` : ''}
    <h1 style="font-weight:400"><span class="who" style="left:12px"><small>Trưởng nam</small><b>${g.name}</b></span><span class="who" style="right:4px"><small>Út nữ</small><b>${b.name}</b></span></h1>
  </section>
  <p class="sh">Trân trọng kính mời</p>
  <p class="c"><span class="guest" data-anim="fadeIn">${v.guest}</span></p>
  <p class="msg c" data-anim="fadeInUp">Chúng tôi đã gặp được người khiến mỗi ngày trở nên dịu dàng hơn. Từ những điều bình dị, yêu thương lớn lên và trở thành lời hẹn ước.<br/><br/>Nay chúng tôi cùng nhau bước vào một hành trình mới. Rất mong được đón quý vị đến chung vui, chứng kiến và gửi lời chúc phúc cho ngày trọng đại của chúng tôi.</p>
  <p class="sh">Trân trọng báo tin</p>
  <div class="fam c" data-anim="fadeInUp"><div>${par(g)}</div><div>${par(b)}</div></div>
  <p class="bt c">Trân trọng báo tin<br/>lễ thành hôn của con chúng tôi.</p>
  <p class="fn c" data-anim="fadeInLeft">${g.name}</p><small class="c">TRƯỞNG NAM</small>
  <p class="c" style="font-size:20px;color:var(--r);margin-top:8px">&amp;</p>
  <p class="fn c" style="margin-top:4px" data-anim="fadeInRight">${b.name}</p><small class="c">ÚT NỮ</small>
  ${v.hasDate ? `<p class="dd c" data-anim="fadeIn">${v.day}.${v.month}.${v.yearStr}</p><p class="c">${v.weekday}, ${v.time}</p>` : ''}
  ${cal}
  ${countdownHtml(v)}
  ${v.iso ? `<p class="left c">Còn <b>${days}</b> ngày nữa là đến lễ cưới của ${g.name}, ${b.name}.</p>` : ''}
  ${v.hasDate ? `<p class="sh">Thông tin lễ cưới</p>${ceremony ? ev('Lễ vu quy', ceremony.time) : ''}${ev('Lễ thành hôn', v.time)}` : ''}
  ${v.schedule.length ? `<p class="sh">Lịch trình ngày cưới</p><div class="tl">${v.schedule.map((s, i) => `<div class="it" data-anim="${i % 2 ? 'fadeInLeft' : 'fadeInRight'}">${i % 2 ? `<p class="l"><b>${s.time}</b>${s.title}</p>${ICONS[i % ICONS.length]}<span></span>` : `<span></span>${ICONS[i % ICONS.length]}<p><b>${s.time}</b>${s.title}</p>`}</div>`).join('')}</div>` : ''}
  ${v.venue || v.address || v.mapEmbed ? `<p class="sh">Địa điểm tổ chức</p><div class="loc c"><h4>${v.venue || 'Nơi tổ chức'}</h4>${v.address ? `<p>${v.address}</p>` : ''}</div>${v.mapEmbed ? `<div class="mapw">${mapHtml(v)}</div>` : ''}${maps}` : ''}
  ${alb.length ? `<p class="sh">Album cưới</p><div class="alb">${alb.map((x, i) => `<span class="${i >= 6 ? 'more' : ''}" data-anim="fadeIn">${img(x, alt)}</span>`).join('')}</div>${alb.length > 6 ? '<button type="button" class="xt" data-more aria-expanded="false">Xem thêm ⌄</button>' : ''}` : ''}
  <p class="sh">Xác nhận tham dự</p>
  <p class="ask c">${v.guest} có thể gửi thông tin tham dự<br/>để cô dâu chú rể chuẩn bị chu đáo hơn.</p>
  <div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div>
  ${v.gifts.length ? `<p class="sh">Thông tin mừng cưới</p><p class="ask c">Nếu không thể tham dự,<br/>quý vị có thể gửi lời chúc qua thông tin bên dưới.<br/>Gia đình xin chân thành cảm ơn.</p>
  <div class="c"><div class="tabs" role="tablist">${v.gifts.slice(0, 2).map((x, i) => `<button type="button" role="tab" data-tab="${i}" aria-selected="${i === 0}">${i === 0 ? 'Nhà trai' : 'Nhà gái'}</button>`).join('')}</div></div>
  ${v.gifts.slice(0, 2).map((x, i) => `<div class="acc c" data-pane="${i}"${i ? ' hidden' : ''}><p>${x.owner || x.label}</p><p>${x.bank} <b>${x.number}</b></p>${x.qr ? `<img src="${x.qr}" alt="Mã QR ${x.bank}" loading="lazy"/>` : ''}<button type="button" class="gift-copy" data-copy="${x.number}">Sao chép</button></div>`).join('')}` : ''}
  <p class="bof c" data-anim="fadeIn"><small>THE</small><b>Beginning</b><i>of</i> <b style="display:inline">Forever</b></p>
  <p class="end c" data-anim="fadeInUp">Cảm ơn vì đã hiện diện trong ngày đặc biệt của chúng tôi.<br/>Mỗi lời chúc và nụ cười của quý vị sẽ là kỷ niệm thật đẹp trên hành trình mới.</p>
</div>
${TAB_JS}`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: CHU_SA_ID, cover: coverGateHtml(v, { color: '#8a1c1c', script: "'Cormorant Garamond',serif", size: 30 }) });
}
