import type { WeddingConfig } from '../types';
import { buildView, countdownHtml, documentHtml, giftsHtml, HEART_PATH, img, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Hỷ Cổ Điển, dựng lại 1:1 theo mẫu CineLove "thiep-cuoi-49" (đo ở khổ 375px, cao 5520px):
 * nền đỏ #6f0c06 có hoa văn nét vàng và kim tuyến; ảnh trong khung vòm trắng với chữ cong "WELCOME TO OUR WEDDING"
 * và chữ 囍 vàng; dải trắng uốn sóng với câu viết tay và dấu 囍 tròn; hai ảnh viền trắng; câu chuyện; Save The Date;
 * hai họ; tên viết tay với "And" vàng; ảnh lớn; lễ thành hôn và lễ vu quy kèm chibi; lịch thẻ trắng chữ năm mờ;
 * đếm ngược ô trắng; hồi âm; lưới ảnh viền trắng; phong bì quà lắc lư; ảnh vòm và "LOVE YOU FOREVER".
 * Font: Quicksand giữ đúng bản gốc; Katty Diona → Great Vibes, Aquarelle → Dancing Script, Times New Roman → Tinos.
 * Hoa văn, chibi, phong bì: SVG.
 */
export const HY_CO_DIEN_ID = 'hy-co-dien';

const FONTS = 'family=Quicksand:wght@400;500;700&family=Great+Vibes&family=Dancing+Script:wght@500&family=Tinos&family=Playfair+Display:wght@500&family=Noto+Serif+SC:wght@700';

const CSS = `
:root{--r:#6f0c06;--r2:#8f1a12;--gd:#e5b30d;--wh:#fafafa;--q:'Quicksand',sans-serif;--gv:'Great Vibes',cursive;--ds:'Dancing Script',cursive}
body{background:#4d0804;font-family:var(--q);color:var(--wh)}
.page{position:relative;overflow:hidden;background:var(--r)}
.page::before{content:"";position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(circle,rgba(229,179,13,.55) 1px,transparent 1.6px),radial-gradient(circle,rgba(255,255,255,.25) 1px,transparent 1.5px);background-size:47px 53px,71px 61px;background-position:0 0,20px 30px}
.c{text-align:center}
.orn{position:absolute;opacity:.35;pointer-events:none}
.top{position:relative;height:540px}
.top .nm{position:absolute;top:55px;left:0;right:0;font-family:'Tinos',serif;font-size:18px}
.archw{position:absolute;top:86px;left:0;width:300px;height:360px;background:#fff;border-radius:0 150px 150px 0 / 0 150px 150px 0;clip-path:inset(0 0 0 0)}
.arch{position:absolute;top:140px;left:50%;margin-left:-132px;width:264px;height:316px;border:8px solid #fff;border-radius:132px 132px 0 0;overflow:hidden;z-index:2;box-shadow:0 0 0 2px rgba(229,179,13,.6)}
.arch img,.duo img,.ph img,.grid img{width:100%;height:100%;object-fit:cover;display:block}
.arcsvg{position:absolute;top:66px;left:32px;width:310px;height:130px;z-index:3}
.dd{position:absolute;top:470px;left:0;right:0;z-index:3;font-weight:700;font-size:15.75px;text-align:center}
.wave{position:relative;background:#fff;color:var(--r);padding:20px 0 60px}
.wave::before,.wave::after{content:"";position:absolute;left:0;right:0;height:30px;background:#fff}
.wave::before{top:-28px;border-radius:50% 50% 0 0/100% 100% 0 0}
.wave::after{bottom:-1px;background:var(--r);border-radius:50% 50% 0 0/100% 100% 0 0}
.quote{font-family:var(--gv);font-size:30px;line-height:40px}
.stamp{display:block;width:50px;height:50px;margin:10px auto 0;border-radius:50%;background:#c3161c;color:#fff;font-family:'Noto Serif SC',serif;font-weight:700;font-size:28px;line-height:50px;text-align:center;box-shadow:0 0 0 3px #fff,0 0 0 4px #c3161c}
.duo{display:grid;grid-template-columns:1fr 1fr;gap:20px;padding:16px 14px 0;background:var(--r);margin:0 -0px}
.duo span{height:186px;border:5px solid #fff}
.dn{display:grid;grid-template-columns:1fr 40px 1fr;align-items:center;font-family:var(--ds);font-size:20px;padding:6px 0 12px}
.story{background:#fff;color:var(--r);font-size:11.25px;line-height:22px;padding:22px 15px 60px;text-align:center;position:relative}
.story::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:30px;background:var(--r);border-radius:50% 50% 0 0/100% 100% 0 0}
.h2{font-size:21.75px;font-weight:500;margin-top:20px}
.fam{display:grid;grid-template-columns:1fr 1fr;margin-top:24px;font-size:14.25px;line-height:22.7px}
.fam h3{font-weight:700;font-size:19.5px;margin-bottom:12px}
.fn{font-family:var(--ds);font-size:24px;line-height:40px}
.and{font-family:var(--ds);font-size:24px;color:var(--gd);line-height:50px}
.ph{display:block;height:415px;margin-top:20px}
.ev{position:relative;padding:20px;margin-top:16px}
.ev h3{font-weight:500;font-size:24px;text-transform:uppercase}
.ev p{font-weight:500;font-size:19.5px;line-height:27px}
.ev small{font-size:15px}
.ev .chibi{position:absolute}
.calw{margin:30px 8px 0;background:#fff;color:#333;box-shadow:0 6px 14px rgba(0,0,0,.3);position:relative;overflow:hidden}
.calw .hd{background:var(--r2);color:#fff;font-family:Arial,sans-serif;font-size:29px;line-height:44px;padding-left:12px}
.calw .big{position:absolute;left:0;right:0;top:120px;text-align:center;font-family:'Playfair Display',serif;font-size:100px;color:rgba(111,12,6,.16)}
.calw .cal{position:relative;z-index:1;gap:0;padding:6px 6px 10px}
.calw .cal-h{opacity:1;font-size:11px;line-height:30px}
.calw .cal-d{height:30px;font-size:11px}
.calw .cal-d.is-day i{font-size:34px;color:#e0303c}
.cd{display:flex;justify-content:center;gap:12px;margin-top:20px}
.cd-cell{display:grid;width:72px;height:66px;align-content:center;background:#fafafa;color:var(--r);border-radius:4px;font-family:Arial,sans-serif;font-size:12px;line-height:18px}
.cd-cell b{font-weight:400}
.rsvp-box{width:260px;margin:24px auto 0;background:#fff;border-radius:5px;padding:16px 18px 14px;font-family:Arial,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.2)}
.rsvp{gap:8px;color:#333}
.rsvp h3{font-size:14.5px;font-weight:700}
.rsvp label,.rsvp fieldset{font-size:10.5px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:7px 9px;font-size:11px;border-color:#e0e0e0;border-radius:4px}
.rsvp button[type=submit]{background:var(--r);color:#fff;border-radius:4px;font-size:10.5px;font-weight:400;padding:6px}
.txt{font-size:11.25px;line-height:22px;padding:0 20px;margin-top:30px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:16px 14px 0}
.grid span{height:176px;border:5px solid #fff}
.grid .w{grid-column:1/-1;height:170px}
.gm{font-size:19.5px;margin-top:40px;letter-spacing:.02em}
.giftb{display:block;width:100px;height:100px;margin:14px auto 0;border:0;background:none;padding:0;cursor:pointer}
.gift-list{padding:0 18px}
.gift-card{background:#fff;border-radius:10px;padding:12px;margin-top:12px;text-align:center;color:#333}
.gift-qr{width:140px;height:140px;margin:8px auto}
.lyf{position:relative;height:330px;margin-top:40px;background:#fff;border-radius:50% 50% 0 0/40px 40px 0 0}
.lyf .a{position:absolute;top:16px;left:14px;width:170px;height:290px;border:5px solid #fff;border-radius:85px 85px 0 0;overflow:hidden;box-shadow:0 0 0 2px var(--r)}
.lyf .b{position:absolute;top:56px;left:186px;width:110px;height:190px;border:5px solid #fff;overflow:hidden;box-shadow:0 4px 10px rgba(0,0,0,.3)}
.lyf img{width:100%;height:100%;object-fit:cover}
.lyf p{position:absolute;top:250px;left:186px;width:150px;color:var(--r);font-size:15px;text-align:center;font-weight:500}
`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const ORN = `<svg viewBox="0 0 200 200" fill="none" stroke="#e5b30d" stroke-width="1" aria-hidden="true"><path d="M10 190C40 140 60 90 120 40"/><path d="M60 120c-20-6-30-20-28-34 16 4 26 18 28 34zM80 90c16-14 34-16 44-10-12 12-28 16-44 10zM100 60c-6-20 2-36 14-42 4 16-2 32-14 42z"/><circle cx="130" cy="34" r="8"/><circle cx="130" cy="34" r="3"/><path d="M150 20c10 4 16 14 14 24"/></svg>`;
const ARC = `<svg class="arcsvg" viewBox="0 0 310 130" aria-hidden="true"><defs><path id="wtw" d="M20 128C30 30 270 30 286 128"/></defs><text font-family="Tinos,serif" font-size="17" letter-spacing="2.5" fill="#fff"><textPath href="#wtw" startOffset="50%" text-anchor="middle">WELCOME TO                OUR WEDDING</textPath></text><text x="148" y="76" text-anchor="middle" font-family="'Noto Serif SC',serif" font-weight="700" font-size="44" fill="#e5b30d">囍</text></svg>`;
const chibiGroom = `<svg viewBox="0 0 40 70" width="40" height="70" aria-hidden="true"><circle cx="20" cy="10" r="8" fill="#2b2622"/><circle cx="20" cy="13" r="7" fill="#fbe0cf"/><path d="M11 22h18v30H11z" fill="#222"/><path d="M19 22l1 9 1-9" fill="#fff"/><path d="M12 52h6v17h-6zM22 52h6v17h-6z" fill="#222"/></svg>`;
const chibiDance = `<svg viewBox="0 0 120 110" width="120" height="110" aria-hidden="true"><circle cx="44" cy="18" r="9" fill="#5a3a22"/><circle cx="44" cy="21" r="7.5" fill="#fbe0cf"/><path d="M34 30h18v30H34z" fill="#222"/><path d="M36 60l-6 40h8l6-30 6 30h8l-8-40z" fill="#222"/><circle cx="74" cy="34" r="8" fill="#3a2a22"/><circle cx="74" cy="37" r="7" fill="#fbe0cf"/><path d="M50 40c10-4 22 0 30 10l30 52H40l14-40z" fill="#fff" stroke="#ccc"/></svg>`;
const ENVLOVE = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M8 46L50 14l42 32v46H8z" fill="#f8d7dc" stroke="#e5a3ae"/><rect x="18" y="24" width="64" height="44" rx="3" fill="#fff" transform="rotate(-8 50 46)"/><path transform="translate(30 24) scale(1.7)" d="${HEART_PATH}" fill="#e5484d"/><text x="50" y="48" text-anchor="middle" font-family="Dancing Script,cursive" font-size="12" fill="#fff">love</text><path d="M8 46l42 30 42-30v46H8z" fill="#f4c2cb" stroke="#e5a3ae"/></svg>`;

export function renderHyCoDienHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const hero = v.photos.hero || q.next();
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const big = q.next();
  const grid = q.take(4);
  const tall = q.next();
  const a = q.next();
  const b2 = q.next();
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const dots = v.hasDate ? `${v.day}.${v.month}.${v.yearStr}` : '';
  const lunarShort = v.lunar.replace(/^\(|\)$/g, '');
  const par = (x: typeof g) => `${x.father ? `Ông: ${x.father}<br/>` : ''}${x.mother ? `Bà : ${x.mother}` : ''}`;

  let cal = '';
  if (v.hasDate) {
    const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
    const days = new Date(v.year, v.monthIndex + 1, 0).getDate();
    const cells = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((h) => `<span class="cal-h" aria-hidden="true">${h}</span>`);
    for (let i = 0; i < lead; i++) cells.push('<span class="cal-d is-empty" aria-hidden="true"></span>');
    for (let n = 1; n <= days; n++) cells.push(n === v.dayNum ? `<span class="cal-d is-day" aria-label="Ngày cưới ${n}"><i aria-hidden="true">${HEART}</i><b>${n}</b></span>` : `<span class="cal-d">${n}</span>`);
    cal = `<div class="calw" data-anim="fadeInUp"><p class="hd">${Number(v.month)} . ${v.yearStr}</p><span class="big" aria-hidden="true">${v.yearStr}</span><div class="cal" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}">${cells.join('')}</div></div>`;
  }

  const body = `
<div class="page">
  <span class="orn" style="top:0;left:-30px;width:200px;height:200px">${ORN}</span>
  <span class="orn" style="top:20px;right:-40px;width:180px;height:180px;transform:scaleX(-1)">${ORN}</span>
  <section class="top" data-after-open>
    <h1 class="nm c" style="font-weight:400" data-anim="fadeInDown">${b.name} &amp; ${g.name}</h1>
    ${ARC}
    ${hero ? `<span class="arch" data-anim="zoomIn">${img(hero, alt, '', true)}</span>` : ''}
    ${dots ? `<p class="dd" data-anim="fadeInUp">${dots}</p>` : ''}
  </section>
  <section class="wave c"><p class="quote" data-anim="fadeInUp">Điều đẹp nhất luôn tìm đến đúng lúc.</p><span class="stamp a-pulse" aria-hidden="true">囍</span></section>
  ${groomP || brideP ? `<div class="duo">${groomP ? `<span data-anim="fadeInLeft">${img(groomP, `Chú rể ${g.name}`)}</span>` : '<span></span>'}${brideP ? `<span data-anim="fadeInRight">${img(brideP, `Cô dâu ${b.name}`)}</span>` : '<span></span>'}</div>
  <p class="dn c"><span>${g.name}</span><span style="color:#e5b30d">♥</span><span>${b.name}</span></p>` : ''}
  <section class="story" data-anim="fadeInUp">${v.quote || '“Trước đây, tôi từng nghĩ tình yêu là tiếng sét ái tình. Sau này lại tin rằng tình yêu là những điều êm đềm, bền bỉ. Rồi tôi nghĩ tình yêu là cảm giác an toàn — là đồng hành, là dựa vào, là không thể buông tay. Còn bây giờ, tôi hiểu rằng: Tình yêu chính là khi tôi yêu bạn, và bạn cũng yêu tôi. Chỉ đơn giản vậy thôi.”'}</section>
  <p class="h2 c" data-anim="fadeInUp">Save The Date</p>
  <div class="fam c" data-anim="fadeInUp"><div><h3>Nhà Trai</h3>${par(g)}</div><div><h3>Nhà Gái</h3>${par(b)}</div></div>
  <p class="h2 c" style="margin-top:34px">Trân trọng thông báo</p><p class="h2 c" style="margin-top:6px;text-transform:uppercase">Lễ Thành Hôn</p>
  <p class="fn" style="padding-left:30px" data-anim="fadeInLeft">${g.fullName}</p><p class="and c" data-anim="zoomIn">And</p><p class="fn" style="text-align:right;padding-right:30px" data-anim="fadeInRight">${b.fullName}</p>
  ${big ? `<span class="ph" data-anim="fadeIn">${img(big, alt)}</span>` : ''}
  ${v.hasDate ? `<section class="ev" data-anim="fadeInLeft"><h3>Lễ Thành Hôn</h3><p>${v.time} ${v.weekday}</p><p>${dots} <small>${lunarShort ? `(${lunarShort})` : ''}</small></p>${v.venue ? `<p style="text-transform:uppercase">Tại ${v.venue}</p>` : ''}<span class="chibi a-float" style="top:20px;right:30px">${chibiGroom}</span></section>
  ${ceremony ? `<section class="ev" style="text-align:right" data-anim="fadeInRight"><h3>Lễ Vu Quy</h3><p>${ceremony.time} ${v.weekday}</p><p>${dots}</p><p style="text-transform:uppercase">Tại tư gia nhà gái</p><span class="chibi" style="top:40px;left:10px">${chibiDance}</span></section>` : ''}` : ''}
  ${cal}
  ${countdownHtml(v)}
  <div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div>
  <p class="txt c" data-anim="fadeInUp">Tôi yêu bạn, không chỉ vì con người của bạn,<br/>mà còn vì con người tôi khi ở bên bạn.</p>
  ${grid.length ? `<div class="grid">${grid.map((x, i) => `<span class="${i === 2 ? 'w' : ''}" data-anim="fadeInUp">${img(x, alt)}</span>`).join('')}</div>` : ''}
  <p class="txt c" data-anim="fadeInUp">Khi anh nói ‘anh sẽ yêu em mãi mãi’, không phải là mười năm, hai mươi năm hay năm mươi năm sau anh vẫn còn yêu em. Mà là ở chính khoảnh khắc này, tình yêu dành cho em đã đủ lớn để khiến anh có can đảm nói ra hai chữ ‘mãi mãi’.</p>
  ${tall ? `<span class="ph" style="height:330px;margin:20px 46px 0;border:5px solid #fff" data-anim="zoomIn">${img(tall, alt)}</span><p class="c" style="font-size:15px;margin-top:8px">You are my dearest love.</p>` : ''}
  <p class="txt c" style="margin-top:14px">Trăm năm hẹn một chữ tình,<br/>Bên nhau giữ trọn nghĩa mình - thương nhau.</p>
  ${v.gifts.length ? `<p class="gm c" data-anim="fadeIn">GỬI QUÀ MỪNG TỚI DÂU RỂ</p><button type="button" class="giftb a-wobble" style="animation-duration:2s" data-gift-toggle aria-expanded="false" aria-controls="gift-list" aria-label="Xem thông tin mừng cưới">${ENVLOVE}</button><div class="gift-list" id="gift-list">${giftsHtml(v)}</div>` : ''}
  ${a ? `<section class="lyf"><span class="a" data-anim="fadeInLeft">${img(a, alt)}</span>${b2 ? `<span class="b" data-anim="fadeInRight">${img(b2, alt)}</span>` : ''}<p>LOVE YOU<br/>FOREVER</p></section>` : ''}
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: HY_CO_DIEN_ID, noCover: true });
}
