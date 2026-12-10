import type { WeddingConfig } from '../types';
import { buildView, giftBoxHtml, countdownHtml, documentHtml, HEART_PATH, img, mapHtml, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Tạp Chí Our Love Begins, dựng lại 1:1 theo mẫu CineLove "thiep-cuoi-61" (đo ở khổ 375px, cao 4129px):
 * intro 5 giây (hai ảnh trượt, phóng to, chữ "LOVE OF LIFE —" rồi "BLESSING BEGINS", nút SKIP, tự mờ đi);
 * bìa tạp chí "Our Love Begins" chữ vàng trên ảnh có bụi lấp lánh; lời mời; nét tim vẽ tay; hai họ; hai ảnh bo góc;
 * tên đôi; Interview; ảnh lớn; GALLERY lưới ảnh bo 10px; Save The Date; lịch thanh vàng; LOCATION; bản đồ;
 * đếm ngược ô vàng; ảnh kết mờ dần với lời nhắn.
 * Font: Playfair Display giữ đúng bản gốc; Edwardian Script → Pinyon Script, Moving → Playfair Display đậm,
 * Belinda Avenue → Imperial Script, Katty Diona → Great Vibes, HoaTay1 → Dancing Script, Chetta Vissto → Bodoni Moda,
 * Scarlet Bradley → Prata, BrikeyMoura → Cormorant Garamond, Brotherside Signature → Ms Madi.
 */
export const TAP_CHI_LOVE_ID = 'tap-chi-love';

const FONTS =
  'family=Playfair+Display:wght@500;700;900&family=Pinyon+Script&family=Imperial+Script&family=Great+Vibes&family=Dancing+Script:wght@500&family=Bodoni+Moda:wght@500&family=Prata&family=Cormorant+Garamond:wght@500;600&family=Ms+Madi';

const CSS = `
:root{--br:#9c5a1a;--gd:#e8d29b;--ink:#3b3232;--pf:'Playfair Display',serif;--pin:'Pinyon Script',cursive;--is:'Imperial Script',cursive;--gv:'Great Vibes',cursive;--ds:'Dancing Script',cursive;--bm:'Bodoni Moda',serif;--pr:'Prata',serif;--cg:'Cormorant Garamond',serif;--mm:'Ms Madi',cursive}
body{background:#efe4dd;font-family:var(--cg);color:#000}
.page{background:#f8efe9;overflow:hidden}
.c{text-align:center}

/* Intro */
.intro{position:fixed;inset:0;z-index:70;background:#3a2c2e;overflow:hidden;transition:opacity .8s ease,visibility 0s linear .8s}
.is-open .intro{opacity:0;visibility:hidden;pointer-events:none}
.intro img{position:absolute;object-fit:cover}
.intro .i1{inset:0;width:100%;height:100%;animation:ipMoveX 2.2s ease-out both}
.intro .i2{top:-20px;left:-40px;width:calc(100% + 80px);height:calc(100% + 40px);opacity:0;animation:ipShow .4s ease 1.8s both,ipScale 3.2s ease-out 1.8s both}
.intro .ov{position:absolute;inset:0;background:#3a2c2e;opacity:0;animation:ipShow .9s ease 3.9s both}
.intro .t{position:absolute;left:34px;right:20px;bottom:86px;font-family:var(--pr);font-size:44px;line-height:46px;letter-spacing:.04em;color:#fff;text-transform:uppercase}
.intro .t1{animation:ipTxt 1.8s ease both}
.intro .t2{opacity:0;color:rgba(255,255,255,.5);animation:ipShow .8s ease 2s both}
.intro .t span{display:block}
.intro .t span+span{padding-left:46px}
.intro .w{position:absolute;bottom:40px;left:42px;right:42px;display:flex;justify-content:space-between;font-family:var(--pf);font-size:9px;letter-spacing:.2em;color:rgba(255,255,255,.75)}
.intro .skip{position:absolute;top:12px;right:12px;padding:6px 16px;border:0;border-radius:999px;background:rgba(0,0,0,.35);color:#fff;font:600 13px/24px -apple-system,system-ui,sans-serif;cursor:pointer;z-index:2}
@keyframes ipMoveX{from{transform:translateX(-12%) scale(1.08)}to{transform:none}}
@keyframes ipScale{from{transform:scale(1)}to{transform:scale(1.12)}}
@keyframes ipShow{from{opacity:0}to{opacity:1}}
@keyframes ipTxt{0%{opacity:0;transform:translateY(14px)}20%,85%{opacity:1;transform:none}100%{opacity:0}}

.cover{position:relative;height:587px;color:var(--gd)}
.cover>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.cover::after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,0) 45%,rgba(40,20,10,.35))}
.cover .o{position:absolute;top:340px;left:46px;z-index:2;font-family:var(--pin);font-size:90px;line-height:90px}
.cover .lv{position:absolute;top:350px;right:-6px;z-index:1;font-family:var(--pf);font-weight:900;font-size:96px;line-height:100px;letter-spacing:-3px}
.cover .bg{position:absolute;top:436px;right:6px;z-index:1;font-family:var(--pf);font-weight:900;font-size:96px;line-height:100px;letter-spacing:-3px}
.cover .d{position:absolute;bottom:6px;z-index:2;font-family:var(--is);font-size:24px}
.cover .h{position:absolute;bottom:42px;left:36px;width:18px;height:18px;z-index:2;color:var(--gd)}
.dust{position:absolute;inset:0;z-index:1;pointer-events:none}
.dust i{position:absolute;width:4px;height:4px;border-radius:50%;background:#f6e3a0;box-shadow:0 0 6px 2px rgba(246,227,160,.6);animation:dust 6s ease-in-out infinite}
@keyframes dust{0%,100%{opacity:.2;transform:translateY(0)}50%{opacity:1;transform:translateY(-14px)}}
.lbl{font-family:var(--pf);font-weight:500;font-size:13.5px;color:var(--br);letter-spacing:.04em}
.para{font-family:var(--cg);font-weight:500;font-size:16px;line-height:22.2px;padding:0 40px;margin-top:18px}
.loop{display:block;width:298px;height:130px;margin:6px auto 0}
.fam{display:grid;grid-template-columns:1fr 1fr;margin-top:10px;font-family:var(--pf);text-align:center}
.fam h3{font-weight:700;font-size:13.5px;text-transform:uppercase}
.fam p{font-weight:700;font-size:11.25px;line-height:17.5px;text-transform:uppercase;margin-top:10px}
.fam small{display:block;font-weight:500;font-size:12px;margin-top:6px}
.two{display:grid;grid-template-columns:151px 162px;justify-content:center;gap:21px;margin-top:20px}
.two span{height:232px;border-radius:10px;overflow:hidden;box-shadow:0 6px 14px -8px rgba(0,0,0,.4)}
.two img,.big img,.gw img,.g6 img,.endp img{width:100%;height:100%;object-fit:cover;display:block}
.nm{display:flex;justify-content:center;align-items:center;gap:14px;margin-top:22px;font-family:var(--gv);font-size:36px;color:var(--br)}
.nm svg{width:40px;height:40px}
.iv{font-family:var(--pin);font-size:54px;color:var(--br);line-height:65px;margin-top:10px}
.sub{font-family:var(--pf);font-size:12.75px;color:var(--br)}
.p2{font-family:var(--pf);font-size:13.5px;line-height:18px;margin-top:10px}
.big{display:block;width:304px;height:380px;margin:26px auto 0}
.gal{font-family:var(--bm);font-size:19.5px;letter-spacing:2px;color:var(--br);margin-top:30px}
.gw{display:block;height:197px;margin:14px 10px 0;border-radius:10px;overflow:hidden}
.g6{display:grid;grid-template-columns:repeat(3,1fr);gap:9px 10px;margin:10px 10px 0}
.g6 span{height:160px;border-radius:10px;overflow:hidden}
.std{position:relative;height:110px;margin-top:40px}
.std span{position:absolute;font-family:var(--pin);color:var(--br)}
.tm{font-family:var(--pr);font-size:19.5px;text-transform:uppercase;color:var(--ink)}
.dd{font-family:var(--pr);font-size:36px;color:var(--br);line-height:60px}
.lun{font-size:16px;color:var(--ink)}
.calc{margin:10px 7px 0;border:1px solid #c8b07a}
.calc .hd{display:grid;grid-template-columns:repeat(7,1fr);background:var(--gd);font-family:Arial,sans-serif;font-size:13px;line-height:20px;text-align:center}
.calc .cal{gap:0;padding:6px 0 10px}
.calc .cal-h{display:none}
.calc .cal-d{height:46px;font-family:Arial,sans-serif;font-size:10.5px}
.calc .cal-d.is-day i{font-size:44px;color:#e0303c}
.loc{font-family:var(--bm);font-size:19.5px;letter-spacing:2px;color:var(--br);margin-top:44px}
.vk{font-family:var(--pr);font-size:13.5px;text-transform:uppercase;color:var(--ink);margin-top:4px}
.vn{font-family:var(--mm);font-size:44px;color:var(--br);line-height:60px;padding:0 10px}
.va{font-size:16px;color:var(--ink)}
.mapw{height:218px;margin-top:14px;overflow:hidden}
.mapw .map,.mapw iframe{width:100%;height:100%;border:0;display:block}
.cd{display:flex;justify-content:center;gap:20px;margin-top:40px}
.cd-cell{display:grid;width:58px;height:49px;align-content:center;background:var(--gd);border-radius:4px;font-family:var(--cg);font-size:16.5px;line-height:18px}
.cd-cell b{font-weight:500}
.endp{position:relative;height:267px;margin-top:50px;-webkit-mask-image:linear-gradient(transparent,#000 14%,#000 86%,transparent);mask-image:linear-gradient(transparent,#000 14%,#000 86%,transparent)}
.endp::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(180,150,140,.75),rgba(180,150,140,0) 55%)}
.endp p{position:absolute;top:60px;left:31px;width:153px;z-index:1;color:#fffdfd;font-size:12px;line-height:20.8px;text-align:center}
.rsvp-box{width:280px;margin:30px auto 0;background:#fff;border:1px solid #eadfd6;border-radius:8px;box-shadow:0 2px 10px rgba(0,0,0,.08);padding:16px 18px 14px;font-family:Arial,sans-serif}
.rsvp{gap:8px;color:#333}
.rsvp h3{font-size:14.5px;font-weight:700;color:var(--br)}
.rsvp label,.rsvp fieldset{font-size:11px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:7px 9px;font-size:11px;border-color:#e6d8c8;border-radius:4px}
.rsvp button[type=submit]{background:var(--br);color:#fff;border-radius:4px;font-size:11px;font-weight:400;padding:7px}
`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const LOOP = `<svg class="loop" viewBox="0 0 298 130" aria-hidden="true"><path d="M20 120C60 128 90 110 120 70C150 30 170 10 190 14C206 17 206 36 192 38C176 40 176 20 196 18C230 14 250 30 280 14" fill="none" stroke="#111" stroke-width="1.3" stroke-linecap="round"/></svg>`;
const SPRIG = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 38V16" stroke="#7e9a5c" stroke-width="1.6"/><path d="M20 26c-6-2-10-6-10-10 6 1 9 5 10 10zM20 22c6-2 9-6 9-10-6 1-8 5-9 10z" fill="#9db67c"/>${[[14, 10], [20, 6], [26, 10], [17, 14], [23, 14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#f4f1e8" stroke="#d8cfb8" stroke-width=".6"/>`).join('')}</svg>`;

export function renderTapChiLoveHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const cover = v.photos.hero || q.next();
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const big = q.next();
  const gw = q.next();
  const g6 = q.take(6);
  const gw2 = q.next();
  const endP = q.next();
  const introB = big || brideP || cover;
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const par = (x: typeof g) => `${x.father ? `Ông ${x.father}<br/>` : ''}${x.mother ? `Bà ${x.mother}` : ''}`;
  const dust = Array.from({ length: 18 }, (_, i) => `<i style="left:${(i * 53) % 96}%;top:${8 + ((i * 37) % 80)}%;animation-delay:${-((i * 0.7) % 6).toFixed(1)}s;transform:scale(${0.5 + (i % 3) * 0.3})"></i>`).join('');

  let cal = '';
  if (v.hasDate) {
    const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
    const days = new Date(v.year, v.monthIndex + 1, 0).getDate();
    const cells: string[] = [];
    for (let i = 0; i < lead; i++) cells.push('<span class="cal-d is-empty" aria-hidden="true"></span>');
    for (let n = 1; n <= days; n++) cells.push(n === v.dayNum ? `<span class="cal-d is-day" aria-label="Ngày cưới ${n}"><i aria-hidden="true">${HEART}</i><b>${n}</b></span>` : `<span class="cal-d">${n}</span>`);
    cal = `<div class="calc" data-anim="fadeIn"><p class="hd" aria-hidden="true">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => `<span>${d}</span>`).join('')}</p><div class="cal" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}">${cells.join('')}</div></div>`;
  }

  const intro = cover
    ? `<div class="intro" data-cover aria-label="Phần mở đầu">
    <img class="i1" src="${cover}" alt="" />${introB ? `<img class="i2" src="${introB}" alt="" />` : ''}<div class="ov"></div>
    <p class="t t1"><span>Love of</span><span>Life —</span></p><p class="t t2"><span>Blessing</span><span>— Begins</span></p>
    <p class="w"><span>WEDDING</span><span>INVITATION</span></p>
    <button type="button" class="skip" data-open>SKIP ⟶</button></div>
<script>setTimeout(function(){var b=document.querySelector('.intro [data-open]');if(b&&!document.documentElement.classList.contains('is-open'))b.click();},5200);</script>`
    : '';

  const body = `
${intro}
<div class="page">
  <section class="cover" data-after-open>
    ${cover ? img(cover, alt, '', true) : ''}
    <div class="dust" aria-hidden="true">${dust}</div>
    <h1 aria-label="Our Love Begins"><span class="o" data-anim="fadeIn">Our</span><span class="lv" data-anim="fadeInRight">Love</span><span class="bg" data-anim="fadeInRight">Begins</span></h1>
    ${v.hasDate ? `<span class="h">${HEART}</span><p class="d" style="left:30px">${Number(v.day)}&nbsp;&nbsp;&nbsp;${MON[v.monthIndex].slice(0, 3)}</p><p class="d" style="right:24px">${v.yearStr}</p>` : ''}
  </section>
  <p class="lbl c" style="margin-top:40px" data-anim="fadeIn">INVITATION</p>
  <p class="lbl c" style="margin-top:22px" data-anim="fadeIn">TRÂN TRỌNG KÍNH MỜI</p>
  <p class="para c" data-anim="fadeInUp">Chúng mình mong muốn được dành một khoảng thời gian ý nghĩa để cùng nhau trao gửi lời hứa thiêng liêng, sẽ luôn ghi nhớ và trân trọng tình yêu ấy suốt đời.<br/>Rất mong ${v.guest} sẽ bớt chút thời gian đến tham dự, chứng kiến và chúc phúc cho chúng mình trong ngày trọng đại này.</p>
  ${LOOP}
  <div class="fam" data-anim="fadeInUp"><div><h3>Nhà trai</h3><p>${par(g)}</p></div><div><h3>Nhà gái</h3><p>${par(b)}</p></div></div>
  ${groomP || brideP ? `<div class="two">${groomP ? `<span data-anim="fadeInLeft">${img(groomP, `Chú rể ${g.name}`)}</span>` : '<span></span>'}${brideP ? `<span data-anim="fadeInRight">${img(brideP, `Cô dâu ${b.name}`)}</span>` : '<span></span>'}</div>` : ''}
  <p class="nm" data-anim="fadeInUp"><span>${g.name}</span>${SPRIG}<span>${b.name}</span></p>
  <h2 class="iv c" data-anim="fadeIn">Interview</h2>
  <p class="sub c">Câu chuyện của chúng mình</p>
  <p class="p2 c" data-anim="fadeInUp">Trước ngày về chung một nhà<br/>chúng mình đã chuẩn bị một cuộc trò chuyện nhỏ<br/>để kể lại hành trình của hai đứa.</p>
  ${big ? `<span class="big" data-anim="zoomIn">${img(big, alt)}</span>` : ''}
  ${gw || g6.length ? `<p class="gal c" data-anim="fadeIn">GALLERY</p>` : ''}
  ${gw ? `<span class="gw" data-anim="fadeInUp">${img(gw, alt)}</span>` : ''}
  ${g6.length ? `<div class="g6">${g6.map((x) => `<span data-anim="fadeInUp">${img(x, alt)}</span>`).join('')}</div>` : ''}
  ${gw2 ? `<span class="gw" style="height:233px;margin-top:10px" data-anim="fadeInUp">${img(gw2, alt)}</span>` : ''}
  ${v.hasDate ? `<div class="std" aria-label="Save the date"><span style="top:0;left:13px;font-size:57.75px" data-anim="fadeInLeft">Save</span><span style="top:56px;left:106px;font-size:27px;color:#000" data-anim="zoomIn">The</span><span style="top:32px;left:180px;font-size:57.75px" data-anim="fadeInRight">Date</span></div>
  <p class="tm c" data-anim="fadeInUp">${v.time}, ${v.weekday}</p>
  <p class="dd c" data-anim="zoomIn">${v.day}.${v.month}.${v.yearStr}</p>
  ${v.lunar ? `<p class="lun c">${v.lunar}</p>` : ''}
  ${cal}` : ''}
  ${v.venue || v.mapEmbed ? `<p class="loc c" data-anim="fadeIn">LOCATION</p>${v.venue ? `<p class="vk c">Địa điểm tổ chức</p><p class="vn c" data-anim="zoomIn">${v.venue}</p>` : ''}${v.address ? `<p class="va c">${v.address}</p>` : ''}<div class="mapw">${mapHtml(v)}</div>` : ''}
  ${countdownHtml(v)}
  <div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div>
  ${giftBoxHtml(v)}
  ${endP ? `<div class="endp" data-anim="fadeIn">${img(endP, alt)}<p data-anim="fadeInUp">“Hẹn gặp ${v.guest} trong ngày hạnh phúc của chúng mình.<br/>Rất mong được đón tiếp ${v.guest} trong ngày vui đặc biệt này, bởi sự hiện diện của ${v.guest} chính là niềm hạnh phúc trọn vẹn của chúng mình.”</p></div>` : '<div style="height:40px"></div>'}
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: TAP_CHI_LOVE_ID, noCover: !cover });
}
