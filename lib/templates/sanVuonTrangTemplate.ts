import type { WeddingConfig } from '../types';
import { buildView, giftBoxHtml, countdownHtml, documentHtml, HEART_PATH, img, mapHtml, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Sân Vườn Trắng, dựng lại 1:1 theo mẫu CineLove "thiep-cuoi-28" (đo ở khổ 375px, cao 5647px):
 * nền ngà #f9f8f3, đỏ #880505; WELCOME TO OUR WEDDING chữ mảnh có nơ đỏ, "We got married" viết tay, ngày "20 / 09";
 * ảnh lớn mờ dần; GROOM / BRIDE; lời mời; chữ 囍 đỏ; Save the Date; FOREVER LOVE; thông tin hôn lễ chia đôi bởi vạch đỏ;
 * ảnh tròn chú rể, cô dâu; đếm ngược; Sweet Day; thơ căn phải; ảnh với dải "FALL IN LOVE WITH YOU"; Invitation;
 * ảnh có vòm lịch mờ và chữ 囍; ADDRESS và bản đồ; hai ảnh; hồi âm; HAPPY WEDDING và ngày.
 * Font: Signora → Sofia Sans Extra Condensed, chữ tiêu đề dạng ảnh → Italiana, chữ viết tay → Mrs Saint Delafield.
 */
export const SAN_VUON_TRANG_ID = 'san-vuon-trang';

const FONTS = 'family=Sofia+Sans+Extra+Condensed:wght@400;500&family=Italiana&family=Mrs+Saint+Delafield&family=Quicksand:wght@500&family=Noto+Serif+SC:wght@700';

const CSS = `
:root{--r:#880505;--bg:#f9f8f3;--sf:'Sofia Sans Extra Condensed',sans-serif;--it:'Italiana',serif;--sd:'Mrs Saint Delafield',cursive}
body{background:#ece9df;font-family:var(--sf);color:#000}
.page{background:var(--bg);overflow:hidden}
.c{text-align:center}
.r{text-align:right}
.it{font-family:var(--it);letter-spacing:.06em}
.wel{position:relative;padding:26px 14px 0 0;text-align:right;line-height:1}
.wel .a{font-size:36px}
.wel .b{font-size:30px;margin-top:6px}
.wel .bow{position:absolute;top:36px;right:96px;width:16px;height:22px}
.wgm{font-family:var(--sd);font-size:30px;color:var(--r);padding-left:40px;margin-top:-6px}
.dmy{position:absolute;right:16px;font-size:22px;line-height:28px;text-align:center;z-index:2}
.hero{position:relative;height:440px;margin-top:6px;-webkit-mask-image:linear-gradient(#000 70%,transparent);mask-image:linear-gradient(#000 70%,transparent)}
.hero img,.full img,.circ img,.pp img,.calp img,.two img{width:100%;height:100%;object-fit:cover;display:block}
.gb{display:grid;grid-template-columns:auto 1fr;gap:6px 22px;margin:40px 0 0 32px;align-items:baseline}
.gb .t{font-family:var(--it);font-size:30px;color:var(--r)}
.gb .n{font-size:21.75px}
.inv{font-size:16.5px;line-height:26.2px;margin-top:40px;padding:0 13px}
.hy{font-family:'Noto Serif SC',serif;font-weight:700;font-size:44px;color:var(--r);margin-top:30px}
.std{font-family:var(--sd);font-size:30px;color:var(--r);margin-top:10px}
.ph{display:block;width:190px;height:250px;margin:0 auto}
.fl{position:relative;margin:10px 0 0 40px;font-size:30px;line-height:36px}
.kh{font-size:18px;color:var(--r);text-align:right;padding-right:30px;margin-top:20px}
.info{display:grid;grid-template-columns:1fr 1px 1fr;gap:12px;margin:14px 10px 0;font-size:15px;line-height:18px;color:var(--r)}
.info i{background:var(--r)}
.info p:first-child{text-align:center}
.circ{display:grid;grid-template-columns:1fr 1fr;justify-items:center;margin-top:46px}
.circ span{display:block;width:100px;height:100px;border-radius:50%;overflow:hidden;box-shadow:0 6px 14px -6px rgba(0,0,0,.4)}
.circ p{font-size:18px;text-align:center;margin-top:20px}
.circ p b{display:block;font-weight:400;color:var(--r);margin-bottom:12px}
.cd{display:flex;justify-content:flex-end;gap:20px;margin:30px 6px 0 0}
.cd-cell{display:grid;width:55px;align-content:center;color:var(--r);font-family:Arial,sans-serif;font-size:12px;line-height:18px}
.cd-cell b{font-weight:400}
.full{display:block;height:400px;margin-top:14px;-webkit-mask-image:linear-gradient(transparent,#000 14%,#000 86%,transparent);mask-image:linear-gradient(transparent,#000 14%,#000 86%,transparent)}
.sweet{font-family:var(--sd);font-size:42px;color:var(--r);padding-left:14px;margin-top:-30px;position:relative}
.poem{font-size:18px;line-height:28.6px;padding:0 26px;margin-top:20px}
.pp{display:block;height:200px;margin-top:30px}
.fly{display:flex;justify-content:space-between;padding:6px 8px;font-family:'Quicksand',sans-serif;font-size:18px;color:var(--r)}
.invt{font-family:var(--sd);font-size:42px;color:var(--r);margin-top:30px}
.calp{position:relative;height:500px;margin:30px 34px 0}
.calp .ov{position:absolute;left:14px;right:14px;bottom:0;padding:60px 6px 6px;background:rgba(249,248,243,.88);border-radius:50% 50% 0 0/70px 70px 0 0;color:var(--r)}
.calp .ov .h{position:absolute;top:2px;left:0;right:0;font-family:'Noto Serif SC',serif;font-weight:700;font-size:30px;text-align:center}
.calp .cal{gap:0}
.calp .cal-h{display:none}
.calp .cal-d{height:30px;font-size:11px}
.calp .cal-d.is-day i{font-size:30px;color:#d32b35}
.addr{font-family:var(--it);font-size:30px;margin-top:30px}
.mapw{width:278px;height:167px;margin:10px auto 0;padding:6px;background:#fffffc;border-radius:6px}
.mapw .map,.mapw iframe{width:100%;height:100%;border:0;display:block;border-radius:6px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:30px 8px 0}
.two span{height:200px}
.rsvp-box{width:225px;margin:30px auto 0;background:#fff;border:1px solid #e0e0e0;border-radius:5px;box-shadow:0 2px 10px rgba(0,0,0,.1);padding:16px 16px 14px;font-family:Arial,sans-serif}
.rsvp{gap:8px;color:#333}
.rsvp h3{font-size:14.5px;font-weight:700}
.rsvp label,.rsvp fieldset{font-size:10.5px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:7px 9px;font-size:11px;border-color:#e0e0e0;border-radius:4px}
.rsvp button[type=submit]{background:var(--r);color:#fff;border-radius:4px;font-size:10.5px;font-weight:400;padding:6px}
.hw{font-family:var(--it);font-size:30px;margin-top:50px}
.hd{font-family:'Quicksand',sans-serif;font-size:18px;letter-spacing:3px;color:var(--r);margin:10px 0 50px}
`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const BOW = `<svg class="bow" viewBox="0 0 16 22" aria-hidden="true"><g fill="none" stroke="#880505" stroke-width="1.2" stroke-linecap="round"><path d="M8 7C5 1 1 2 2 5c1 3 4 3 6 2zM8 7c3-6 7-5 6-2-1 3-4 3-6 2z"/><path d="M7 8L4 21M9 8l3 13"/></g></svg>`;

export function renderSanVuonTrangHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const hero = v.photos.hero || q.next();
  const ph = q.next();
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const full = q.next();
  const pp = q.take(2);
  const calP = q.next();
  const two = q.take(2);
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const lun = v.lunar.replace(/^\(|\)$/g, '').replace(/^tức /i, '');

  let cal = '';
  if (v.hasDate) {
    const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
    const days = new Date(v.year, v.monthIndex + 1, 0).getDate();
    const cells: string[] = [];
    for (let i = 0; i < lead; i++) cells.push('<span class="cal-d is-empty" aria-hidden="true"></span>');
    for (let n = 1; n <= days; n++) cells.push(n === v.dayNum ? `<span class="cal-d is-day" aria-label="Ngày cưới ${n}"><i aria-hidden="true">${HEART}</i><b>${n}</b></span>` : `<span class="cal-d">${n}</span>`);
    cal = `<div class="cal" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}">${cells.join('')}</div>`;
  }
  const when = v.hasDate ? `${v.weekday} ngày ${v.day} tháng ${v.month} năm ${v.yearStr}<br/>${lun ? lun + ' ' : ''}${v.time}` : '';
  const poem = (lines: string[], cls = 'c') => `<p class="poem ${cls}" data-anim="fadeInUp">${lines.join('<br/>')}</p>`;

  const body = `
<div class="page">
  <section data-after-open style="position:relative">
    <h1 class="wel it" style="font-weight:400" data-anim="fadeInDown"><span class="a" style="display:block">WELCOME</span><span class="b" style="display:block">TO OUR WEDDING</span>${BOW}</h1>
    <p class="wgm" data-anim="fadeIn">We got married</p>
    ${v.hasDate ? `<p class="dmy" style="top:122px" data-anim="fadeIn">${v.day}<br/>/<br/>${v.month}</p>` : ''}
    ${hero ? `<div class="hero" data-anim="fadeIn">${img(hero, alt, '', true)}</div>` : ''}
  </section>
  <div class="gb" data-anim="fadeInUp"><span class="t">GROOM</span><span class="n">${g.name}</span><span class="t" style="padding-left:14px">BRIDE</span><span class="n">${b.name}</span></div>
  <p class="inv c" data-anim="fadeInUp">Thời gian trôi, tình yêu đong đầy.<br/>Chúng mình trân trọng kính mời ${v.guest} đến dự lễ cưới,<br/>Cùng chứng kiến lời thề nguyện và sẻ chia khoảnh khắc hạnh phúc.<br/>Sự hiện diện của ${v.guest} sẽ làm ngày đặc biệt này thêm rạng ngời</p>
  <p class="hy c a-pulse" aria-hidden="true">囍</p>
  <p class="c" style="font-size:15px;margin-top:20px">Gặp lại trong ngày hạnh phúc của chúng mình</p>
  <p class="std c" data-anim="fadeIn">Save the Date</p>
  ${ph ? `<span class="ph" data-anim="zoomIn">${img(ph, alt)}</span>` : ''}
  <p class="fl it" data-anim="fadeInLeft">FOREVER<br/><span style="padding-left:50px">LOVE</span></p>
  <p class="kh" data-anim="fadeInRight">Tụi mình kết hôn rồi !!</p>
  ${v.hasDate || v.venue ? `<div class="info" data-anim="fadeInUp"><p>Hôn lễ tổ chức tại<br/>${v.venue || ''}</p><i></i><p>${when}</p></div>` : ''}
  ${groomP || brideP ? `<div class="circ"><div data-anim="fadeInLeft">${groomP ? `<span>${img(groomP, `Chú rể ${g.name}`)}</span>` : ''}<p><b>Chú rể</b>${g.fullName}</p></div><div data-anim="fadeInRight">${brideP ? `<span>${img(brideP, `Cô dâu ${b.name}`)}</span>` : ''}<p><b>Cô dâu</b>${b.fullName}</p></div></div>` : ''}
  ${countdownHtml(v)}
  ${full ? `<span class="full" data-anim="fadeIn">${img(full, alt)}</span>` : ''}
  <p class="sweet" data-anim="fadeInLeft">Sweet Day</p>
  ${poem(['Xuân sang, hạ lại phai màu', 'Thu gom vàng nắng, đông sâu lạnh lùng.', 'Đời người muôn nẻo mông lung', 'Nghe tin anh đó, em cùng vượt qua.', 'Kiếp này hạnh ngộ chan hòa', 'Gặp nhau là đủ, ngọc ngà núi sông.'], 'r')}
  <p class="poem r" style="color:var(--r)" data-anim="fadeInUp">Mãi là em, mãi chỉ là em</p>
  ${poem(['Ta chẳng thể biết giá trị của khoảnh khắc', 'Cho đến khi nó hóa thành ký ức.', 'Nguyện có tháng ngày để ngoảnh lại nhìn,', 'Và dùng trọn tình sâu để cùng nhau bạc đầu.'], 'r')}
  ${pp[0] ? `<span class="pp" data-anim="fadeIn">${img(pp[0], alt)}</span><p class="fly" aria-hidden="true"><span>FALL IN</span><span>LOVE</span><span>WITH YOU</span></p>` : ''}
  ${pp[1] ? `<span class="pp" style="margin-top:0" data-anim="fadeIn">${img(pp[1], alt)}</span>` : ''}
  <p class="invt c" data-anim="fadeIn">Invitation</p>
  ${poem(['Ngày nắng đẹp, chợt muốn đi chơi', 'Vào tiệm hoa, hái một cành xuân.', 'Kịp gặp em khi tuổi còn trẻ', 'Thú thật lòng, yêu em từ lâu'])}
  ${calP ? `<div class="calp" data-anim="fadeIn">${img(calP, alt)}<div class="ov"><span class="h" aria-hidden="true">囍</span><p class="c" style="font-size:15px;color:#000;margin-bottom:6px">Ngày vui đã chọn, trân trọng mời bạn</p>${cal}</div></div>` : ''}
  ${v.hasDate ? `<p class="c" style="font-size:15px;line-height:24px;margin-top:20px">${when}</p>` : ''}
  ${v.venue || v.mapEmbed ? `<p class="addr c" data-anim="fadeIn">ADDRESS</p>${v.mapEmbed ? `<div class="mapw">${mapHtml(v)}</div>` : ''}<p class="c" style="font-size:15px;margin-top:8px">${[v.venue, v.address].filter(Boolean).join(', ')}</p>` : ''}
  ${two.length ? `<div class="two">${two.map((x, i) => `<span data-anim="${i ? 'fadeInRight' : 'fadeInLeft'}">${img(x, alt)}</span>`).join('')}</div>` : ''}
  ${poem(['Bao ngày qua, lòng đầy biết ơn', 'Gia đình thương, bạn bè luôn đồng hành.', 'Ngày trọng đại, mong có bạn bên cạnh', 'Cùng chúng mình khởi hành hành trình mới.'])}
  <div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div>
  ${giftBoxHtml(v)}
  <p class="hw c" data-anim="fadeIn">HAPPY WEDDING</p>
  ${v.hasDate ? `<p class="hd c">${v.day}.${v.month}.${v.yearStr}</p>` : '<div style="height:50px"></div>'}
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: SAN_VUON_TRANG_ID, noCover: true });
}
