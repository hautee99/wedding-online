import type { WeddingConfig } from '../types';
import { buildView, giftBoxHtml, countdownHtml, documentHtml, HEART_PATH, img, mapHtml, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Vàng Hoạt Hình, dựng lại bố cục mẫu ZenLove "thiep-cuoi-30-pre" (đo ở khổ 375px, cao 6025px):
 * nền vàng bơ #ffd37a, chữ nâu cam #ae620e; khung truyện tranh "WEDDING DAY" với đôi cô dâu chú rể vẽ nét; nhãn
 * 婚禮邀請; lời tâm sự; ảnh tròn GROOM / BRIDE với chữ 囍; ảnh viền vàng; WEDDING INFORMATION; lịch thanh vàng chữ năm
 * mờ; bản đồ; liên hệ; WEDDING PROCESS với biểu tượng xe hoa, nhà thờ, nhẫn, ly; đếm ngược ô nâu; RSVP; Wedding Tips;
 * huy hiệu "TO OUR WEDDING".
 * Bản gốc dùng nhân vật hoạt hình có bản quyền; ở đây thay bằng sticker tự vẽ (tim, nhẫn, bánh, pháo giấy).
 * Font: Quicksand giữ đúng bản gốc; Signora → Sofia Sans Extra Condensed, Moon Light → Dancing Script.
 */
export const VANG_HOAT_HINH_ID = 'vang-hoat-hinh';

const FONTS = 'family=Quicksand:wght@500;700&family=Sofia+Sans+Extra+Condensed:wght@500;700&family=Dancing+Script:wght@700&family=Noto+Serif+SC:wght@700';

const CSS = `
:root{--y:#ffd37a;--o:#e9a304;--br:#ae620e;--q:'Quicksand',sans-serif;--sf:'Sofia Sans Extra Condensed',sans-serif;--ds:'Dancing Script',cursive}
body{background:#f6c55f;font-family:var(--sf);color:var(--br)}
.page{position:relative;background:var(--y);overflow:hidden}
.c{text-align:center}
.st{position:absolute;pointer-events:none}
.comic{position:relative;height:380px;margin:20px 9px 0;border:3px solid #fff;border-radius:10px;background:repeating-linear-gradient(135deg,#ffe2a3 0 14px,#ffd37a 14px 28px);overflow:hidden}
.comic svg.cp{position:absolute;left:10px;bottom:0;width:250px;height:340px}
.comic .wd{position:absolute;top:110px;right:10px;font-family:var(--q);font-weight:700;font-size:26px;line-height:28px;color:#fff;text-align:center;text-shadow:2px 2px 0 var(--o),-2px -2px 0 var(--o),2px -2px 0 var(--o),-2px 2px 0 var(--o)}
.comic .mt{position:absolute;top:200px;right:20px;font-family:var(--ds);font-size:20px;color:var(--o);line-height:24px;text-align:center}
.tag{display:block;width:130px;margin:14px auto 0;padding:6px 0;background:#fff;border-radius:10px;font-family:'Noto Serif SC',serif;font-weight:700;font-size:20px;color:var(--br);text-align:center;box-shadow:0 3px 0 var(--o)}
.txt{font-size:17px;line-height:23px;padding:0 20px;margin-top:24px;font-weight:500}
.duo{display:grid;grid-template-columns:1fr 50px 1fr;align-items:center;justify-items:center;margin-top:40px}
.duo .cir{display:block;width:90px;height:90px;border-radius:50%;border:5px solid var(--o);overflow:hidden}
.duo img,.fr img,.sq img,.big img{width:100%;height:100%;object-fit:cover;display:block}
.duo b{display:inline-block;margin-top:12px;padding:0 10px;background:#fff3d6;font-weight:700;font-size:18px}
.duo p{font-weight:700;font-size:19.5px}
.hy{font-family:'Noto Serif SC',serif;font-weight:700;font-size:34px;color:#d23a2a}
.fr{display:block;border:6px solid var(--o);background:var(--o)}
.h2{font-family:var(--q);font-weight:700;font-size:24px;letter-spacing:3.75px;line-height:33.6px;margin-top:40px}
.calw{position:relative;margin:30px 42px 0;background:#fffbef;padding-bottom:10px;overflow:hidden}
.calw .hd{background:var(--o);color:#fff;font-family:Arial,sans-serif;font-size:29px;line-height:40px;padding-left:14px}
.calw .big2{position:absolute;left:0;right:0;top:90px;text-align:center;font-family:Arial,sans-serif;font-size:100px;color:rgba(233,163,4,.25)}
.calw .cal{position:relative;z-index:1;gap:0;font-family:Arial,sans-serif;color:#000}
.calw .cal-h{opacity:1;font-size:10.5px;line-height:30px}
.calw .cal-d{height:23px;font-size:10.5px}
.calw .cal-d.is-day i{font-size:30px;color:#e5484d}
.inf{font-weight:500;font-size:17.25px;line-height:28px;margin-top:20px}
.mapw{width:301px;height:180px;margin:16px auto 0;overflow:hidden}
.mapw .map,.mapw iframe{width:100%;height:100%;border:0;display:block}
.ct{display:flex;justify-content:space-around;margin-top:20px}
.ct span{background:#fff3d6;padding:2px 10px;font-weight:500;font-size:18px}
.quote{font-weight:500;font-size:19.5px;margin-top:20px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:20px 10px 0}
.grid span{height:172px;border:4px solid #704a0b;background:#704a0b}
.proc{position:relative;height:340px;margin-top:20px}
.proc p{position:absolute;padding:2px 10px;background:#fff3d6;font-weight:700;font-size:17.25px}
.proc svg{position:absolute;width:70px;height:64px}
.story{font-weight:500;font-size:19.5px;line-height:29.6px;padding:0 12px;margin-top:30px}
.big{position:relative;display:block;height:430px;margin:40px 20px 0;border:6px solid #fffbef;box-shadow:0 0 0 3px var(--o)}
.big .cd{position:absolute;left:0;right:0;bottom:10px;display:flex;justify-content:center;gap:9px}
.big .cd-cell{display:grid;width:42px;height:43px;align-content:center;background:var(--br);color:#fff;border-radius:7.5px;font-family:var(--q);font-weight:700;font-size:9px;line-height:13px}
.big .cd-cell b{font-size:14px}
.rs{font-family:var(--q);font-weight:700;font-size:24px;margin-top:40px}
.rsvp-box{width:200px;margin:12px auto 0;background:#fff;border:1px solid #f0d490;border-radius:4px;padding:16px 10px 12px;font-family:Arial,sans-serif;box-shadow:0 4px 10px rgba(0,0,0,.15)}
.rsvp{gap:8px;color:#333}
.rsvp h3{font-size:13px;font-weight:700}
.rsvp label,.rsvp fieldset{font-size:9.5px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:5px 7px;font-size:10px;border-color:#e0d0a0;border-radius:3px}
.rsvp input[type=radio]{accent-color:#c94b2b}
.rsvp button[type=submit]{background:var(--br);color:#fff;border-radius:3px;font-size:9.5px;font-weight:400;padding:5px}
.tips{font-weight:500;font-size:16px;line-height:25px;padding:0 20px;margin-top:20px}
.tips li{margin-left:14px}
.badge{display:block;width:200px;height:200px;margin:30px auto 0}
.end{font-weight:500;font-size:15px;line-height:22px;padding:0 20px 50px;margin-top:20px}
`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const heartSt = (x: number, y: number, s: number, c = '#e5484d', r = 0) => `<svg class="st" viewBox="0 0 24 24" style="top:${y}px;left:${x}px;width:${s}px;height:${s}px;rotate:${r}deg" aria-hidden="true"><path d="${HEART_PATH}" fill="${c}" stroke="#7a3b10" stroke-width="1"/></svg>`;
const confetti = (x: number, y: number, c: string, r: number) => `<span class="st" style="top:${y}px;left:${x}px;width:12px;height:8px;background:${c};rotate:${r}deg;border-radius:2px"></span>`;
/** Đôi cô dâu chú rể vẽ nét kiểu truyện tranh. */
const COUPLE = `<svg class="cp" viewBox="0 0 250 340" aria-hidden="true"><g stroke="#2a1a0a" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
<circle cx="80" cy="58" r="22" fill="#fde3cf"/><path d="M58 52c4-20 40-22 46 0-10-6-30-6-46 0z" fill="#2a1a0a"/><path d="M68 62q4 3 8 0M86 62q4 3 8 0M74 72q6 5 12 0" fill="none"/>
<path d="M56 90h48l10 130H48z" fill="#2c2420"/><path d="M74 90l6 24 6-24" fill="#fff"/><path d="M78 92l2 6 2-6z" fill="#c0392b"/><path d="M50 220l-6 110h24l12-90 10 90h24l-6-110z" fill="#2c2420"/>
<path d="M104 100c20-20 40-40 56-70" fill="none"/><circle cx="160" cy="30" r="8" fill="#fde3cf"/>
<circle cx="176" cy="82" r="20" fill="#fde3cf"/><path d="M156 80c-4-28 40-34 42-2 6 30-6 60-6 60" fill="#3a2418"/><path d="M166 86q4 3 8 0M182 86q4 3 8 0M172 96q6 5 12 0" fill="none"/>
<path d="M150 112c20-10 40-10 56 6l40 216H96z" fill="#fff"/><path d="M152 150c-14 40-30 120-40 186M200 150c10 50 24 120 30 186" fill="none" stroke-width="1.4"/>
<path d="M120 170c-16 6-20 26-8 34 14 6 26-8 20-24z" fill="#fff4c9"/><circle cx="114" cy="180" r="6" fill="#f7b267"/><circle cx="126" cy="186" r="6" fill="#f28f6b"/></g></svg>`;
const ICON = {
  car: `<svg viewBox="0 0 70 64" fill="#fff" stroke="#2a1a0a" stroke-width="2.4" stroke-linejoin="round"><path d="M6 46V30l10-14h38l10 14v16z"/><path d="M20 18h30l6 12H14z" fill="#cfe9f7"/><circle cx="20" cy="48" r="7"/><circle cx="50" cy="48" r="7"/><path transform="translate(26 0) scale(.75)" d="${HEART_PATH}" fill="#e5484d"/></svg>`,
  church: `<svg viewBox="0 0 70 64" fill="#fff" stroke="#2a1a0a" stroke-width="2.4" stroke-linejoin="round"><path d="M10 62V34L35 14l25 20v28z"/><path d="M35 2v12M30 7h10"/><path d="M28 62V46h14v16"/><rect x="16" y="38" width="8" height="10"/><rect x="46" y="38" width="8" height="10"/></svg>`,
  ring: `<svg viewBox="0 0 70 64" fill="none" stroke="#2a1a0a" stroke-width="2.6"><circle cx="35" cy="40" r="18"/><path d="M26 14l9-10 9 10-9 8z" fill="#fff"/></svg>`,
  wine: `<svg viewBox="0 0 70 64" fill="#fff" stroke="#2a1a0a" stroke-width="2.4" stroke-linejoin="round"><path d="M14 62V30q0-8 6-12V4h8v14q6 4 6 12v32z" fill="#7a2a20"/><path d="M42 20h20q0 18-10 22v14h8v6H44v-6h8V42q-10-4-10-22z"/><path d="M44 28h16" stroke="#c0392b"/></svg>`,
};
const BADGE = `<svg class="badge" viewBox="0 0 200 200" aria-hidden="true"><defs><path id="bdg" d="M30 100a70 70 0 0 1 140 0"/></defs><circle cx="100" cy="110" r="62" fill="#fff8e6" stroke="#8fb4d8" stroke-width="6"/><circle cx="100" cy="110" r="52" fill="none" stroke="#e9a304" stroke-width="2"/>
<text font-family="Quicksand,sans-serif" font-weight="700" font-size="24" fill="#e9a304" letter-spacing="2"><textPath href="#bdg" startOffset="50%" text-anchor="middle">TO OUR WEDDING</textPath></text><path transform="translate(70 80) scale(2.5)" d="${HEART_PATH}" fill="#e5484d" stroke="#7a3b10" stroke-width=".6"/></svg>`;

export function renderVangHoatHinhHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const p1 = v.photos.hero || q.next();
  const p2 = q.take(2);
  const grid = q.take(4);
  const big = q.next();
  const last = q.next();
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const icons = [ICON.car, ICON.church, ICON.ring, ICON.wine];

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
  ${heartSt(330, 60, 18, '#f39aa6', 20)}${confetti(30, 470, '#f06292', 30)}${confetti(320, 1500, '#e57373', -20)}${confetti(40, 2150, '#f48fb1', 40)}${confetti(300, 3300, '#ef9a9a', -30)}
  <section data-after-open>
    <div class="comic" data-anim="zoomIn">${COUPLE}<p class="wd">WEDDING<br/>DAY</p><p class="mt">${g.name.charAt(0)}<br/>&amp;<br/>${b.name.charAt(0)}</p>${heartSt(220, 30, 26, '#e5484d', -10)}${heartSt(190, 300, 20, '#f39aa6', 14)}</div>
    <p class="tag a-wiggle">婚禮邀請</p>
  </section>
  <p class="txt c" data-anim="fadeInUp">${v.quote || 'Trước đây tôi cứ nghĩ hôn lễ chỉ là một thông báo chính thức. Giờ đây mới hiểu, đó là dịp hiếm hoi trong đời để gặp gỡ và đoàn tụ. Cảm ơn gia đình và bạn bè đã luôn đồng hành cùng tôi.'}</p>
  <div class="duo"><div class="c" data-anim="fadeInLeft">${groomP ? `<span class="cir">${img(groomP, `Chú rể ${g.name}`)}</span>` : ''}<b>GROOM</b><p>${g.name}</p></div><span class="hy a-pulse" aria-hidden="true">囍</span><div class="c" data-anim="fadeInRight">${brideP ? `<span class="cir">${img(brideP, `Cô dâu ${b.name}`)}</span>` : ''}<b>BRIDE</b><p>${b.name}</p></div></div>
  ${p1 ? `<span class="fr" style="width:298px;height:404px;margin:40px auto 0" data-anim="fadeIn">${img(p1, alt)}</span>` : ''}
  ${p2.length ? `<div style="display:grid;grid-template-columns:146px 145px;gap:4px;justify-content:center;margin-top:16px">${p2.map((x) => `<span class="fr" style="height:236px" data-anim="fadeInUp">${img(x, alt)}</span>`).join('')}</div>` : ''}
  <p class="h2 c" data-anim="fadeIn">WEDDING<br/>INFORMATION</p>
  ${cal}
  ${v.hasDate ? `<p class="inf c">${v.weekday} ngày ${v.day} tháng ${v.month} năm ${v.yearStr}<br/>${v.lunar ? v.lunar.replace(/^\(|\)$/g, '') + ' ' : ''}${v.time}</p>` : ''}
  ${v.mapEmbed ? `<div class="mapw">${mapHtml(v)}</div>` : ''}
  ${v.venue || v.address ? `<p class="inf c" style="font-size:15px">${[v.venue, v.address].filter(Boolean).join(', ')}</p>` : ''}
  ${v.mapUrl ? `<div class="ct"><a href="${v.mapUrl}" target="_blank" rel="noopener" style="color:inherit;text-decoration:none"><span>Xem chỉ đường</span></a></div>` : ''}
  <p class="quote c" data-anim="fadeInUp">“Ngày mà em và anh trở thành chúng ta.”</p>
  ${grid.length ? `<div class="grid">${grid.map((x) => `<span data-anim="fadeInUp">${img(x, alt)}</span>`).join('')}</div>` : ''}
  ${v.schedule.length ? `<p class="h2 c" data-anim="fadeIn">WEDDING&nbsp;&nbsp;&nbsp;PROCESS</p><section class="proc">${v.schedule.slice(0, 4).map((s, i) => `<span style="position:absolute;top:${i * 82}px;left:${i % 2 ? 40 : 230}px" class="a-float">${icons[i].replace('<svg ', '<svg style="width:70px;height:64px" ')}</span><p style="top:${i * 82 + 20}px;left:${i % 2 ? 150 : 40}px" data-anim="${i % 2 ? 'fadeInRight' : 'fadeInLeft'}">${s.time} ${s.title}</p>`).join('')}</section>` : ''}
  <p class="story c" data-anim="fadeInUp">Chúng mình luôn tin rằng, trên thế gian này tồn tại một tình yêu giống như định mệnh, không thể trốn tránh, không ai thay thế được. Khoảnh khắc đẹp nhất trong cuộc đời chính là khi em và anh dần dần trở thành chúng ta.</p>
  ${big ? `<span class="big" data-anim="zoomIn">${img(big, alt)}${countdownHtml(v)}</span>` : countdownHtml(v)}
  <p class="rs c" data-anim="fadeIn">RSVP</p>
  <div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div>
  ${giftBoxHtml(v)}
  ${last ? `<span class="fr" style="width:222px;height:150px;margin:40px auto 0;border-color:#704a0b;background:#704a0b" data-anim="fadeIn">${img(last, alt)}</span>` : ''}
  <p class="quote c" data-anim="fadeIn">${g.name} &amp; ${b.name}</p>
  <ol class="tips" data-anim="fadeInUp"><li>Nếu bạn đang ở một thành phố khác, hoặc vì công việc bận không thể đến dự lễ cưới – không sao cả, tụi mình đã nhận được lời chúc của bạn rồi đó.</li><li>Nếu bạn có thể đến, hãy mang theo tâm trạng thật vui và chiếc bụng đói – để cùng nhau ăn uống thật ngon và cười thật tươi nhé.</li><li>Vì ngày cưới có thể sẽ hơi bận rộn, nếu có điều gì thiếu sót trong việc tiếp đón, mong bạn thông cảm và bỏ qua cho tụi mình nha.</li></ol>
  <span class="a-spin" style="display:block;width:200px;margin:0 auto;animation-duration:20s">${BADGE}</span>
  <p class="end c" data-anim="fadeInUp">Tụi mình thật sự mong được gặp bạn trong ngày đặc biệt này, để cùng nhau chứng kiến khoảnh khắc “chúng ta” bắt đầu 💍</p>
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: VANG_HOAT_HINH_ID, noCover: true });
}
