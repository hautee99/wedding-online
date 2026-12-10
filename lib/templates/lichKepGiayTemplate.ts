import type { WeddingConfig } from '../types';
import { buildView, countdownHtml, documentHtml, giftsHtml, HEART_PATH, img, mapHtml, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Lịch Kẹp Giấy, dựng lại 1:1 theo mẫu CineLove "thiep-cuoi-40" (đo ở khổ 375px, cao 4041px):
 * nền trắng, chữ nâu đỏ #6f2e2e; ảnh bìa studio trắng có chữ "We get married!", tên hai người và ngày đè lên;
 * đếm ngược bốn ô; hai ảnh bo góc 35px so le; SAVE the DATE chữ lớn; hai họ có vạch giữa; tên viết tay; giờ cưới
 * cỡ lớn; tờ lịch giấy có lỗ gáy và kẹp ghim; địa điểm và bản đồ; ảnh cô dâu, chú rể so le; TIMELINE trên nền ảnh
 * mờ với biểu tượng và tim; hồi âm; hộp quà mừng có mã QR; Thank you!.
 * Font: Playfair Display, Montserrat, Open Sans giữ đúng bản gốc; Aquarelle → Great Vibes, Scarlet Bradley → Prata,
 * Katty Diona → Great Vibes, Belinda Avenue → Imperial Script, Signora → Italiana. Kẹp ghim, biểu tượng: SVG.
 */
export const LICH_KEP_GIAY_ID = 'lich-kep-giay';

const FONTS =
  'family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=Montserrat:wght@400;500&family=Open+Sans:wght@500&family=Great+Vibes&family=Prata&family=Imperial+Script&family=Italiana';

const CSS = `
:root{--br:#6f2e2e;--pf:'Playfair Display',serif;--mo:'Montserrat',sans-serif;--os:'Open Sans',sans-serif;--gv:'Great Vibes',cursive;--pr:'Prata',serif;--is:'Imperial Script',cursive;--it:'Italiana',serif}
body{background:#efeeec;font-family:var(--pf);color:#000}
.page{background:#fff;overflow:hidden}
.c{text-align:center}
.cover{position:relative;height:530px;color:var(--br)}
.cover>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.cover::after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(255,255,255,0) 30%,rgba(255,255,255,.35) 60%,rgba(255,255,255,.15))}
.cover p{position:absolute;z-index:1}
.wgm{top:152px;left:110px;width:262px;font-family:var(--gv);font-size:44px;transform:rotate(-14deg);text-align:center}
.cn{font-family:var(--pr);font-size:24px;line-height:34px}
.cd8{top:437px;left:89px;width:194px;font-family:var(--pr);font-size:15.75px;text-align:center}
.wh{top:481px;left:13px;width:348px;font-family:var(--gv);font-size:25px;text-align:center}
.cd{display:flex;justify-content:space-between;width:319px;margin:12px auto 0;font-family:var(--mo);color:var(--br)}
.cd-cell{display:grid;width:55px;height:53px;align-content:center;background:#fff;border-radius:4px;font-size:18px;line-height:22px}
.cd-cell b{font-weight:400}
.two{position:relative;height:250px;margin-top:40px}
.two span{position:absolute;border-radius:35px;overflow:hidden;box-shadow:0 8px 16px -8px rgba(0,0,0,.4)}
.two img,.who img,.tlbg img{width:100%;height:100%;object-fit:cover;display:block}
.sv{position:relative;height:150px;margin-top:40px;font-family:var(--pr);color:var(--br)}
.sv span{position:absolute;line-height:1}
.fam{position:relative;display:grid;grid-template-columns:1fr 1fr;margin:30px 8px 0;font-size:15.75px;line-height:21px;text-align:center}
.fam::after{content:"";position:absolute;left:50%;top:0;width:2px;height:120px;background:var(--br)}
.fam h3{font-weight:700;font-size:16.5px;margin-bottom:8px}
.inv{font-size:16.5px;line-height:22px;margin-top:50px;padding:0 20px}
.nm{font-family:var(--gv);font-size:44px;line-height:60px;color:var(--br)}
.amp{font-family:var(--gv);font-size:26px;color:var(--br);margin:14px 0}
.when{font-size:19.5px;margin-top:40px}
.big{width:322px;margin:12px auto 0;border-top:1px solid #000;font-family:var(--mo);font-weight:500;font-size:28px;white-space:nowrap;line-height:47.4px;text-transform:uppercase;padding-top:6px}
.lun{width:322px;margin:4px auto 0;border-bottom:1px solid var(--br);font-style:italic;font-size:16.5px;line-height:30px}
.paper{position:relative;width:308px;margin:30px auto 0;background:#f8f6f1;box-shadow:0 8px 14px -6px rgba(0,0,0,.35);padding:42px 14px 18px}
.paper::before{content:"";position:absolute;top:12px;left:24px;right:20px;height:10px;background:radial-gradient(circle,#9b9b96 3.6px,transparent 4px) 0 0/23px 10px repeat-x}
.paper .clip{position:absolute;top:-26px;left:-4px;width:34px;height:80px;transform:rotate(18deg)}
.paper .cal{gap:0}
.paper .cal-h{display:none}
.paper .cal-d{height:46px;font-family:var(--mo);font-size:11px;color:var(--br)}
.paper .cal-d.is-day i{font-size:42px;color:#e0303c}
.ad{font-size:19.5px;line-height:26px;margin-top:40px}
.map{width:301px;height:188px;margin:16px auto 0;overflow:hidden}
.map iframe{width:100%;height:100%;border:0;display:block}
.who{position:relative;height:270px}
.who .ph{position:absolute;width:180px;height:224px;box-shadow:0 8px 14px -6px rgba(0,0,0,.35)}
.who .tx{position:absolute;width:142px;text-align:center}
.who .r{font-family:var(--it);font-size:22px;color:var(--br)}
.who .n{font-size:19.5px;margin-top:4px}
.tlbg{position:relative;height:226px;margin-top:40px}
.tlbg img{opacity:.22}
.tlbg h2{position:absolute;top:-6px;left:0;right:0;font-family:var(--pr);font-weight:400;font-size:48px;color:var(--br);text-transform:uppercase;text-align:center}
.tl{position:absolute;left:0;right:0;top:96px;display:grid;grid-template-columns:repeat(var(--n),1fr);text-align:center;font-family:var(--os);font-size:13.5px;line-height:18px}
.tl::before{content:"";position:absolute;left:20px;right:20px;top:50px;height:2px;background:var(--br)}
.tl .ic{display:block;height:44px}
.tl .ic svg{height:40px;width:44px}
.tl .hd{display:block;width:12px;height:12px;margin:2px auto 8px;color:var(--br)}
.ask{color:var(--br);font-family:var(--os);font-size:14.25px;line-height:22.8px;padding:0 28px;margin-top:20px}
.rsvp-box{width:231px;margin:30px auto 0;background:#fff;border:1px solid #e0e0e0;border-radius:5px;box-shadow:0 2px 10px rgba(0,0,0,.1);padding:16px 16px 14px;font-family:Arial,sans-serif}
.rsvp{gap:8px;color:#333}
.rsvp h3{font-size:14.5px;font-weight:700}
.rsvp label,.rsvp fieldset{font-size:10.5px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:7px 9px;font-size:11px;border-color:#e0e0e0;border-radius:4px}
.rsvp button[type=submit]{background:var(--br);color:#fff;border-radius:4px;font-size:10.5px;font-weight:400;padding:6px}
.giftb{display:block;margin:60px auto 0;padding:6px 30px;border:0;border-radius:999px;background:var(--br);color:#fff;font-family:Arial,sans-serif;font-size:18px;cursor:pointer}
.qr{width:141px;height:141px;margin:20px auto 0}
.gown{font-family:Arial,sans-serif;text-align:center}
.gown .t{font-size:19.5px;margin-top:16px;border-bottom:2px solid var(--br);display:inline-block;padding:0 26px 6px}
.gown .o{font-size:19.5px;margin-top:10px}
.gown .k{font-family:var(--os);font-size:14.25px;margin-top:6px}
.gift-list{padding:0 18px}
.gift-card{border:1px solid #eee;border-radius:10px;padding:12px;margin-top:12px;text-align:center}
.gift-qr{width:140px;height:140px;margin:8px auto}
.thx{font-family:var(--it);font-size:40px;color:var(--br);margin:60px 0 40px}
`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const CLIP = `<svg class="clip" viewBox="0 0 34 80" aria-hidden="true"><path d="M12 70V18a8 8 0 0 1 16 0v46a12 12 0 0 1-24 0V22" fill="none" stroke="#8e98a3" stroke-width="2.6" stroke-linecap="round"/><path d="M12 70V18a8 8 0 0 1 16 0" fill="none" stroke="#d7dde3" stroke-width="1" stroke-linecap="round"/></svg>`;
/** Biểu tượng lịch trình: xe hoa, quà, nhẫn, máy ảnh. */
const ICONS = [
  '<svg viewBox="0 0 44 40" aria-hidden="true"><path d="M4 28l4-10h22l8 10v6H4z" fill="#e5484d"/><circle cx="12" cy="34" r="4" fill="#333"/><circle cx="32" cy="34" r="4" fill="#333"/><path d="M10 18l3-6h14l4 6" fill="#fbe3e3"/><path transform="translate(16 2) scale(.5)" d="' + HEART_PATH + '" fill="#e5484d"/></svg>',
  '<svg viewBox="0 0 44 40" aria-hidden="true"><rect x="8" y="16" width="28" height="20" rx="2" fill="#f6b9c2"/><rect x="6" y="11" width="32" height="7" rx="2" fill="#f19aa8"/><rect x="20" y="11" width="4" height="25" fill="#f7d36a"/><path d="M22 11c-6-8-14-6-12-2 1 3 8 2 12 2zM22 11c6-8 14-6 12-2-1 3-8 2-12 2z" fill="#f7d36a"/></svg>',
  '<svg viewBox="0 0 44 40" aria-hidden="true"><circle cx="17" cy="24" r="9" fill="none" stroke="#e9b949" stroke-width="3"/><circle cx="27" cy="24" r="9" fill="none" stroke="#c9ced4" stroke-width="3"/><path d="M14 12l3-4 3 4-3 3z" fill="#9fd7f0"/></svg>',
  '<svg viewBox="0 0 44 40" aria-hidden="true"><rect x="5" y="12" width="34" height="22" rx="3" fill="#f2a65a"/><circle cx="22" cy="23" r="7" fill="#fff"/><circle cx="22" cy="23" r="4" fill="#555"/><rect x="14" y="8" width="10" height="5" rx="1" fill="#e08e3e"/></svg>',
];

export function renderLichKepGiayHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const cover = v.photos.hero || q.next();
  const two = q.take(2);
  const brideP = v.photos.bride || q.next();
  const groomP = v.photos.groom || q.next();
  const tlP = q.next();
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const dots = v.hasDate ? `${v.day}.${v.month}.${v.yearStr}` : '';
  const par = (x: typeof g) => `${x.father ? `Ông. ${x.father}<br/>` : ''}${x.mother ? `Bà. ${x.mother}` : ''}`;

  let cal = '';
  if (v.hasDate) {
    const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
    const days = new Date(v.year, v.monthIndex + 1, 0).getDate();
    const cells: string[] = [];
    for (let i = 0; i < lead; i++) cells.push('<span class="cal-d is-empty" aria-hidden="true"></span>');
    for (let n = 1; n <= days; n++) cells.push(n === v.dayNum ? `<span class="cal-d is-day" aria-label="Ngày cưới ${n}"><i aria-hidden="true">${HEART}</i><b>${n}</b></span>` : `<span class="cal-d">${n}</span>`);
    cal = `<div class="paper" data-anim="fadeInUp">${CLIP}<div class="cal" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}">${cells.join('')}</div></div>`;
  }
  const sched = v.schedule.slice(0, 4);

  const body = `
<div class="page">
  <section class="cover" data-after-open>
    ${cover ? img(cover, alt, '', true) : ''}
    <p class="wgm" data-anim="fadeIn">We get married!</p>
    <p class="cn" style="top:310px;left:19px;width:197px;text-align:center" data-anim="fadeInLeft">${b.name.toUpperCase()}</p>
    <p class="cn" style="top:346px;left:150px;width:68px;text-align:center" data-anim="zoomIn">&amp;</p>
    <p class="cn" style="top:385px;left:139px;width:204px;text-align:center" data-anim="fadeInRight">${g.name.toUpperCase()}</p>
    ${dots ? `<p class="cd8" data-anim="fadeInUp">${dots}</p>` : ''}
    <p class="wh" data-anim="fadeInUp">We will become husband and wife in</p>
  </section>
  ${countdownHtml(v)}
  ${two.length ? `<div class="two">${two[0] ? `<span style="top:0;left:20px;width:158px;height:227px" data-anim="fadeInLeft">${img(two[0], alt)}</span>` : ''}${two[1] ? `<span style="top:69px;left:188px;width:174px;height:134px" data-anim="fadeInRight">${img(two[1], alt)}</span>` : ''}</div>` : ''}
  <div class="sv" aria-label="Save the date"><span style="top:0;left:56px;font-size:51.75px" data-anim="fadeInLeft">SAVE</span><span style="top:66px;left:118px;font-size:31.5px" data-anim="zoomIn">the</span><span style="top:94px;left:166px;font-size:51.75px" data-anim="fadeInRight">DATE</span></div>
  <div class="fam" data-anim="fadeInUp"><div><h3>Nhà gái</h3>${par(b)}</div><div><h3>Nhà trai</h3>${par(g)}</div></div>
  <p class="inv c" data-anim="fadeInUp">Thân mời đến dự lễ thành hôn của<br/>chúng mình!</p>
  <p class="nm c" style="margin-top:30px" data-anim="fadeInLeft">${b.fullName}</p>
  <p class="amp c" data-anim="zoomIn">&amp;</p>
  <p class="nm c" data-anim="fadeInRight">${g.fullName}</p>
  ${v.hasDate ? `<p class="when c" data-anim="fadeInUp">Được tổ chức vào lúc</p>
  <p class="big c" data-anim="zoomIn">${v.time} - ${v.weekday}<br/>${dots}</p>
  ${v.lunar ? `<p class="lun c" data-anim="fadeInUp">Nhằm ${v.lunar.replace(/^\(|\)$/g, '').replace(/^tức /i, '')}</p>` : ''}` : ''}
  ${cal}
  ${v.venue || v.address ? `<p class="ad c" data-anim="fadeInUp">Địa điểm :<br/>${v.venue || ''}${v.address ? `<br/>${v.address}` : ''}</p>` : ''}
  ${mapHtml(v)}
  <div style="height:40px"></div>
  ${brideP ? `<div class="who"><span class="ph" style="top:0;left:28px" data-anim="fadeInLeft">${img(brideP, `Cô dâu ${b.name}`)}</span><div class="tx" style="top:76px;left:211px" data-anim="fadeInRight"><p class="r">Cô dâu</p><p class="n">${b.fullName}</p></div></div>` : ''}
  ${groomP ? `<div class="who"><span class="ph" style="top:0;left:167px;width:184px;height:223px" data-anim="fadeInRight">${img(groomP, `Chú rể ${g.name}`)}</span><div class="tx" style="top:46px;left:4px" data-anim="fadeInLeft"><p class="r">Chú rể</p><p class="n">${g.fullName}</p></div></div>` : ''}
  ${sched.length ? `<section class="tlbg">${tlP ? img(tlP, alt) : ''}<h2 data-anim="zoomIn">Timeline</h2>
    <div class="tl" style="--n:${sched.length}">${sched.map((s, i) => `<div data-anim="fadeInUp"><span class="ic">${ICONS[i % ICONS.length]}</span><span class="hd">${HEART}</span>${s.time}<br/>${s.title}</div>`).join('')}</div></section>` : ''}
  <p class="ask c" data-anim="fadeInUp">Hãy xác nhận sự có mặt của ${v.guest} để chúng mình chuẩn bị đón tiếp một cách chu đáo nhất.<br/>Trân trọng!</p>
  <div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div>
  ${v.gifts.length ? `<button type="button" class="giftb a-pulse" data-gift-toggle aria-expanded="false" aria-controls="gift-list">Hộp mừng cưới</button>
  ${v.gifts[0].qr ? `<img class="qr" src="${v.gifts[0].qr}" alt="Mã QR mừng cưới" loading="lazy"/>` : ''}
  <div class="gown" data-anim="fadeInUp"><p class="t">${v.gifts[0].label || 'Mừng cưới'}</p>${v.gifts[0].owner ? `<p class="o">${v.gifts[0].owner}</p>` : ''}<p class="k">${v.gifts[0].bank} - ${v.gifts[0].number}</p></div>
  <div class="gift-list" id="gift-list">${giftsHtml(v)}</div>` : ''}
  <p class="thx c" data-anim="fadeInUp">Thank you!</p>
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: LICH_KEP_GIAY_ID, noCover: true });
}
