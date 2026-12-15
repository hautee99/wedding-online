import type { WeddingConfig } from '../types';
import { buildView, coverGateHtml, calendarHtml, countdownHtml, documentHtml, giftsHtml, img, mapHtml, photoQueue, rsvpHtml, HEART_PATH } from './shared';

/**
 * Mẫu Nhung Đỏ, dựng lại 1:1 theo bố cục mẫu "Hồng Phong" của ZenLove (đo ở khổ 375px):
 * phong bì nhung đỏ rượu ôm ảnh cưới bay lơ lửng, bó hồng nhún nhảy bên trái, nền tranh khắc nhà hát,
 * tên đôi chữ Viaoda Libre trên chữ "&" The Nautigal mờ, hai thẻ đỏ rượu bo 22.5px (lễ thành hôn, tiệc cưới)
 * có cành hồng nghiêng tràn mép, slider 7 ảnh trượt-thu-phóng, lịch tháng, bản đồ, dress code, hồi âm,
 * trái tim mừng cưới lắc lư và ảnh cảm ơn cuối thiệp.
 *
 * Hoa, phong bì, con dấu, nhà hát: ghép từ tranh Redouté và tranh khắc Paris Musées (phạm vi công cộng/CC0)
 * trong public/assets/hong-phong, hoặc vẽ bằng SVG; không dùng ảnh của ZenLove.
 * Font: Viaoda Libre, The Nautigal, Cormorant Garamond, Monsieur La Doulaise, Lora giữ đúng bản gốc;
 * Times New Normal → Tinos (cùng số đo Times), Baskerville Book → EB Garamond.
 */
export const NHUNG_DO_ID = 'nhung-do';

const FONTS =
  'family=Viaoda+Libre&family=The+Nautigal:wght@400;700&family=Cormorant+Garamond:ital,wght@0,500;1,500&family=Monsieur+La+Doulaise&family=Great+Vibes&family=EB+Garamond:wght@400;500;600&family=Tinos:wght@700&family=Lora:wght@400';

const A = '/assets/hong-phong';

const CSS = `
:root{--wine:#511419;--wine-t:#590310;--cream:#ece4d8;--paper:#efe9df;--ink:#511419;
  --name:'Viaoda Libre',serif;--amp:'The Nautigal',cursive;--corm:'Cormorant Garamond',serif;--thanks:'Monsieur La Doulaise',cursive;--gar:'EB Garamond',serif;--head:'Tinos','Times New Roman',serif;--lora:'Lora',serif}
body{background:#2b0d10;color:var(--ink);font-family:var(--gar);font-size:14.5px;line-height:1.5}
.page{position:relative;background-color:var(--paper);background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' seed='3'/%3E%3CfeColorMatrix values='0 0 0 0 .45 0 0 0 0 .36 0 0 0 0 .26 0 0 0 .07 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E")}
.abs{position:absolute}
.castle{position:absolute;width:123%;aspect-ratio:461/355;background:url(${A}/castle.webp) center/cover no-repeat;opacity:.34;pointer-events:none}
.head{font-family:var(--head);font-weight:700;font-size:18px;letter-spacing:.02em;text-transform:uppercase;line-height:1.6}
.caps{text-transform:uppercase;letter-spacing:.02em}

/* Khối 1: Save the date + phong bì */
.hero{position:relative;height:780px;overflow:hidden}
.std{position:absolute;top:35px;left:0;right:0;text-align:center;font-family:var(--corm);font-style:italic;font-weight:500;font-size:18.75px;letter-spacing:.08em;text-transform:uppercase;color:var(--wine-t)}
.env{position:absolute;top:99px;width:375px;height:360px;left:50%;margin-left:-187.5px}
.env-back{position:absolute;top:56px;left:62px;width:250px;height:289px}
.env-front{position:absolute;top:180px;left:62px;width:250px;height:165px;filter:drop-shadow(0 10px 14px rgba(60,10,14,.35))}
.env svg{display:block;width:100%;height:100%}
.env-photo{position:absolute;top:20px;left:119px;width:212px;height:264px}
.env-photo .tilt{width:100%;height:100%;padding:7px;transform:rotate(8deg);background:#fff;box-shadow:0 8px 18px -8px rgba(0,0,0,.45)}
.env-photo img{width:100%;height:100%;object-fit:cover}
.bouquet{position:absolute;top:-14px;left:-8px;width:204px;height:284px;background:url(${A}/bouquet.webp) left bottom/contain no-repeat}
.seal{position:absolute;top:236px;left:50%;width:50px;height:50px;margin-left:-25px;filter:drop-shadow(0 3px 3px rgba(40,6,8,.45))}
.names{position:absolute;top:594px;left:0;right:0;text-align:center;color:var(--wine)}
.names .nm{display:block;font-family:var(--name);font-weight:400;font-size:39.75px;line-height:64px;position:relative;z-index:1}
.names .amp{position:absolute;top:7px;left:0;right:0;font-family:var(--amp);font-size:75px;line-height:120px;color:rgba(81,20,25,.28);z-index:0}
.names .nm+.amp+.sr+.nm{margin-top:14px}

/* Thẻ đỏ rượu */
.wine{position:relative;margin:0 auto;width:346px;max-width:calc(100% - 29px);background:var(--wine);color:var(--cream);border-radius:22.5px;text-align:center;padding:19px 0 28px}
.wine .head{color:var(--cream)}
.fam{position:relative;display:grid;grid-template-columns:1fr 1fr;margin:14px 14px 0;font-size:13.5px;line-height:21px}
.fam::after{content:"";position:absolute;left:50%;top:13px;width:1px;height:62px;background:rgba(236,228,216,.6)}
.fam .muted{opacity:.7}
.big{font-family:var(--name);font-size:39.75px;line-height:64px}
.big-amp{font-family:var(--amp);font-size:41.25px;line-height:66px;margin:-6px 0 -6px}
.line{font-size:14.5px;line-height:22px}
.daterow{display:grid;grid-template-columns:1fr 128px 1fr;align-items:center;margin:0 22px}
.daterow b{font-weight:400;font-size:37.5px;line-height:60px}
.lunar{font-size:13.5px;line-height:20px;font-style:italic}
.sprig{position:absolute;width:115px;height:218px;background:url(${A}/sprig.webp) center/contain no-repeat;pointer-events:none}
.cd{display:grid;grid-template-columns:repeat(4,70px);justify-content:space-between;width:281px;margin:18px auto 0}
.cd-cell{display:grid;height:64px;align-content:center;font-size:14.5px;line-height:20px}
.cd-cell b{font-weight:400}
.calbox{width:279px;margin:16px auto 0;padding:14px 10px 10px;border-radius:22.5px;background:rgba(236,228,216,.09)}
.calbox .cal-h{display:none}
.calbox .cal{gap:23px 0}
.calbox .cal-d{height:19px;font-size:13.5px}
.calbox .cal-d.is-day i{font-size:40px;color:#c0262f}
.calbox .cal-d.is-day b{color:#fff;font-weight:400}
.addcal{display:inline-block;margin-top:22px;width:150px;line-height:30px;border-radius:22.5px;background:var(--cream);color:var(--wine-t);font-size:14.5px;text-decoration:none}

/* Slider trượt-thu-phóng */
.show{position:relative;width:347px;max-width:calc(100% - 28px);aspect-ratio:347/486;margin:0 auto;border-radius:22.5px;overflow:hidden}
.show img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0}
.show img.on{opacity:1}
.show img.out{opacity:1;animation:aniZoomOut 1.9s cubic-bezier(.8,0,.2,1) both}
.show img.in{opacity:1;z-index:1;transform-origin:0 50%;animation:aniZoomIn 1.9s cubic-bezier(.8,0,.2,1) both}
@keyframes aniZoomIn{0%{transform:translate3d(100%,0,0) scale(1.5)}100%{transform:none}}
@keyframes aniZoomOut{0%{transform:none}100%{transform:translate3d(-100%,0,0)}}

.venue{text-align:center;padding:39px 11px 0}
.venue .head{color:var(--wine-t)}
.map{width:266px;margin:17px auto 0;border-radius:22.5px;overflow:hidden;height:193px}
.map iframe{display:block;width:100%;height:100%;border:0}
.mapbtn{display:block;width:266px;margin:-34px auto 0;position:relative;z-index:2;text-align:center}
.mapbtn a{display:inline-block;padding:2px 14px;border-radius:6px;background:#fff;color:#222;font:12px/22px system-ui,sans-serif;text-decoration:none;box-shadow:0 2px 6px rgba(0,0,0,.2)}
.dress{display:flex;justify-content:center;gap:25px;margin-top:22px}
.dress span{width:46px;height:46px;border-radius:50%}
.rsvp-wrap{width:322px;max-width:calc(100% - 40px);margin:54px auto 0;background:#fff;border:1px solid #e0e0e0;border-radius:3.75px;padding:24px 13px 18px}
.rsvp{gap:10px;color:var(--wine)}
.rsvp h3{font-family:var(--gar);font-weight:600;font-size:20px}
.rsvp label,.rsvp fieldset{font-size:16px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{border-radius:6px;border-color:#d9d9d9;font-size:14px;padding:6px 11px}
.rsvp input[type=radio]{accent-color:var(--wine)}
.rsvp button[type=submit]{background:var(--wine);color:#fff;border-radius:6px;font-family:var(--gar);font-size:16px;padding:6px}
.gifts-sec{text-align:center;padding:28px 11px 30px}
.gifts-sec .head{color:var(--wine-t)}
.heart{display:block;width:180px;height:180px;margin:12px auto 0;padding:0;border:0;background:none;cursor:pointer;animation:animation-wobble 4s ease-in-out infinite}
.heart svg{width:100%;height:100%}
@keyframes animation-wobble{0%{transform:scale(1)}10%,20%{transform:scale(.9) rotate(-3deg)}30%,50%,70%,90%{transform:scale(1.1) rotate(3deg)}40%,60%,80%{transform:scale(1.1) rotate(-3deg)}100%{transform:scale(1) rotate(0)}}
.gift-list{display:none;margin-top:8px}
.gift-list.open{display:block}
.gift-card{background:#fff;border:1px solid #e0d6cc;border-radius:12px;padding:16px;margin-top:12px}
.gift-owner{font-family:var(--name);font-size:20px}
.gift-qr{width:140px;height:140px;margin:8px auto}
.end{position:relative;height:274px;overflow:hidden}
.end img{width:100%;height:100%;object-fit:cover}
.end::after{content:"";position:absolute;left:0;right:0;bottom:0;height:182px;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.5))}
.end-text{position:absolute;left:15px;right:7px;bottom:22px;z-index:1;color:#fff;text-align:center}
.end-text p:first-child{font-family:var(--thanks);font-size:31.5px;line-height:47px}
.end-text p+p{font-family:var(--lora);font-size:12px;line-height:18px;margin-top:15px}
.end.plain{height:auto;background:var(--wine)}
.end.plain::after{display:none}
.end.plain .end-text{position:static;padding:30px 15px}

/* Hiệu ứng lặp đúng bản gốc */
@keyframes animation-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
@keyframes animation-bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-15px)}}
@keyframes bounce-delay{0%,20%{transform:translateY(-25%);animation-timing-function:cubic-bezier(.8,0,1,1)}10%,30%{transform:translateY(0);animation-timing-function:cubic-bezier(0,0,.2,1)}100%{transform:translateY(0)}}
.float{animation:animation-float 3.1s ease-in-out infinite}
.bob{animation:animation-bounce 4.7s ease-in-out infinite}
.hop{animation:bounce-delay 5s ease infinite}
`;

/** Mặt sau phong bì: thân nhung và nắp mở có viền ren ở bên trái. */
const ENV_BACK = `<svg viewBox="0 0 250 289" aria-hidden="true" focusable="false"><defs>
<filter id="velvet" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="2" seed="8" result="t"/><feColorMatrix in="t" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .22 0" result="g"/><feComposite in="g" in2="SourceGraphic" operator="in" result="gi"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gi"/></feMerge></filter>
<linearGradient id="eb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a1116"/><stop offset="1" stop-color="#5e171d"/></linearGradient>
<pattern id="lace" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="4.5" r="2.6" fill="none" stroke="#7a2a31" stroke-width="1"/><circle cx="4.5" cy="4.5" r=".9" fill="#7a2a31"/></pattern></defs>
<path d="M0 124L125 6L250 124Z" fill="url(#eb)" filter="url(#velvet)"/>
<path d="M3 124L126 8" stroke="url(#lace)" stroke-width="9" fill="none"/>
<path d="M0 124L125 6L250 124" stroke="#3a0c10" stroke-width="1" fill="none" opacity=".7"/>
<rect x="0" y="124" width="250" height="165" fill="url(#eb)" filter="url(#velvet)"/>
</svg>`;

/** Mặt trước phong bì: hai cánh bên, cánh dưới và đường gấp, phủ vân nhung. */
const ENV_FRONT = `<svg viewBox="0 0 250 165" aria-hidden="true" focusable="false"><defs>
<filter id="velvet2" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="2" seed="4" result="t"/><feColorMatrix in="t" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .2 0" result="g"/><feComposite in="g" in2="SourceGraphic" operator="in" result="gi"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gi"/></feMerge></filter>
<linearGradient id="ef" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6a1a21"/><stop offset="1" stop-color="#55141a"/></linearGradient>
<linearGradient id="eb2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5c161c"/><stop offset="1" stop-color="#6b1d24"/></linearGradient></defs>
<g filter="url(#velvet2)">
<path d="M0 0L125 78L250 0L250 165L0 165Z" fill="url(#ef)"/>
<path d="M0 165L84 76L166 76L250 165Z" fill="url(#eb2)"/>
</g>
<path d="M0 165L84 76L166 76L250 165" fill="none" stroke="#3e0d11" stroke-opacity=".45" stroke-width="1"/>
<path d="M1 1L125 78L249 1" fill="none" stroke="#86313a" stroke-opacity=".5" stroke-width="1"/>
</svg>`;

/** Con dấu sáp vàng có tim nổi. */
const SEAL = `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><defs>
<radialGradient id="gold" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#f3dc9a"/><stop offset=".5" stop-color="#cfa354"/><stop offset="1" stop-color="#8a6326"/></radialGradient>
<radialGradient id="gold2" cx=".6" cy=".65" r=".7"><stop offset="0" stop-color="#e5c27a"/><stop offset="1" stop-color="#a77c35"/></radialGradient></defs>
<path d="M24 1.8C29.6 1.4 32.6 4.8 37.4 6.6C43 8.6 46.2 14.4 45.6 20.4C47.2 26.4 44.8 31.8 41.4 36.4C38 42 32 46 25 46.2C18.6 46.8 12.6 44 8.8 39.6C4.2 35.4 1.6 29.2 2.4 22.8C2.2 16.8 5.2 11.6 9.6 7.8C13.6 4 18.4 2 24 1.8Z" fill="url(#gold)"/>
<circle cx="24" cy="24" r="15" fill="url(#gold2)" stroke="#8a6326" stroke-opacity=".5" stroke-width="1.2"/>
<path transform="translate(14.4 14.6) scale(.8)" d="${HEART_PATH}" fill="none" stroke="#7d5820" stroke-width="2.2" stroke-linejoin="round"/>
<path transform="translate(14.4 14.6) scale(.8)" d="${HEART_PATH}" fill="none" stroke="#f6e3ac" stroke-opacity=".55" stroke-width=".9" stroke-linejoin="round"/>
<path d="M10 14C13 9.6 17.6 7.2 22.4 6.8" fill="none" stroke="#fff6d6" stroke-opacity=".6" stroke-width="1.4" stroke-linecap="round"/></svg>`;

/** Trái tim mừng cưới tô bằng nét sáp màu đỏ. */
const SCRIBBLE_HEART = (() => {
  const strokes: string[] = [];
  // nét tô qua lại như bút sáp: đi chéo sang phải rồi quay lại, biên độ hơi lệch từng nét
  let d = 'M1 4';
  for (let i = 0; i < 24; i++) {
    const y = 4 + i * 0.82;
    const x = i % 2 ? 1 + ((i * 7) % 5) * 0.25 : 23 - ((i * 3) % 4) * 0.3;
    d += `L${x.toFixed(2)} ${(y + (i % 2 ? 2.4 : -1.2)).toFixed(2)}`;
  }
  strokes.push(d);
  return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><defs><clipPath id="hc"><path d="${HEART_PATH}"/></clipPath>
<filter id="crayon"><feTurbulence type="fractalNoise" baseFrequency="2.4" numOctaves="1" seed="2"/><feDisplacementMap in="SourceGraphic" scale=".9"/></filter></defs>
<g clip-path="url(#hc)" filter="url(#crayon)"><path d="${strokes.join('')}" fill="none" stroke="#c1323a" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>
<path d="${HEART_PATH}" fill="none" stroke="#b02a32" stroke-width=".8" opacity=".9"/></g></svg>`;
})();

/** Liên kết Google Lịch cho nút "Thêm vào lịch". */
function calendarLink(iso: string, title: string): string {
  const start = iso.replace(/[-:]/g, '');
  const d = new Date(iso);
  d.setHours(d.getHours() + 3);
  const pad = (n: number) => String(n).padStart(2, '0');
  const end = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&amp;text=${encodeURIComponent(title)}&amp;dates=${start}/${end}`;
}



export function renderNhungDoHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero]);
  const envPhoto = v.photos.hero || q.next();
  const slides = q.take(7);
  const endPhoto = q.next();
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const fam = (p: typeof g) =>
    `<div><p class="muted">Ông Bà</p><p>${p.father || '&nbsp;'}</p><p>${p.mother || '&nbsp;'}</p></div>`;
  const hasFamily = !!(g.father || g.mother || b.father || b.mother);
  const ceremonyTime = v.schedule.length > 1 ? v.schedule[0].time : v.time;
  const dateBlock = (time: string) =>
    v.hasDate
      ? `<p class="line caps" style="margin-top:17px">Vào lúc ${time}</p>
      <div class="daterow line"><span>${v.weekday}</span><b>${v.day}</b><span>tháng ${Number(v.month)}</span></div>
      <p class="line">năm ${v.yearStr}</p>${v.lunar ? `<p class="lunar" style="margin-top:8px">${v.lunar}</p>` : ''}`
      : '';

  const body = `
<div class="page">
  <section class="hero" data-after-open>
    <div class="castle" style="top:197px;left:-43px" data-anim="fadeIn" aria-hidden="true"></div>
    <div class="castle" style="top:642px;left:-36px" data-anim="fadeIn" aria-hidden="true"></div>
    <p class="std" data-anim="fadeIn">Save the date</p>
    <div class="env">
      <div class="env-back" data-anim="fadeIn">${ENV_BACK}</div>
      ${envPhoto ? `<div class="env-photo float"><div class="tilt">${img(envPhoto, alt, '', true)}</div></div>` : ''}
      <div class="bob" style="position:absolute;top:0;left:0"><div class="bouquet" data-anim="fadeIn" aria-hidden="true"></div></div>
      <div class="env-front" data-anim="fadeIn">${ENV_FRONT}</div>
      <span class="seal" data-anim="fadeIn">${SEAL}</span>
    </div>
    <h1 class="names" data-anim="fadeIn"><span class="nm">${g.name}</span><span class="amp" aria-hidden="true">&amp;</span><span class="sr"> và </span><span class="nm">${b.name}</span></h1>
  </section>

  <div style="position:relative">
    <div class="castle" style="top:386px;left:-14px;width:374px" data-anim="fadeIn" aria-hidden="true"></div>
    <article class="wine" data-anim="fadeIn">
      <h2 class="head">Thông tin lễ cưới</h2>
      ${hasFamily ? `<div class="fam">${fam(g)}${fam(b)}</div>` : ''}
      <p class="line caps" style="margin-top:${hasFamily ? 25 : 14}px">Trân trọng báo tin lễ thành hôn<br/>của con chúng tôi</p>
      <p class="big" style="margin-top:20px">${g.fullName}</p>
      <p class="big-amp" aria-hidden="true">&amp;</p>
      <p class="big">${b.fullName}</p>
      <p class="line caps" style="margin-top:18px">Lễ thành hôn được cử hành</p>
      ${dateBlock(ceremonyTime)}
      <span class="sprig" style="top:139px;right:-36px;transform:rotate(8deg)" data-anim="fadeIn" aria-hidden="true"></span>
    </article>
  </div>

  ${slides.length >= 2 ? `<div style="position:relative;padding-top:32px">
    <div class="castle" style="top:115px;left:-48px" data-anim="fadeIn" aria-hidden="true"></div>
    <div class="show" data-show role="region" aria-label="${alt}">${slides.map((s, i) => `<img src="${s}" alt="${alt} ${i + 1}" loading="lazy" decoding="async" />`).join('')}</div>
  </div>` : ''}

  ${v.hasDate ? `<div style="position:relative;padding-top:38px">
    <article class="wine" data-anim="fadeIn" style="width:347px">
      <h2 class="head">Thông tin tiệc cưới</h2>
      ${dateBlock(v.time)}
      ${countdownHtml(v)}
      <div class="calbox">${calendarHtml(v)}</div>
      <a class="addcal" href="${calendarLink(v.iso, 'Lễ cưới')}" target="_blank" rel="noopener">Thêm vào lịch</a>
      <span class="sprig" style="top:169px;left:-42px;width:112px;height:217px;transform:rotate(-7.1deg) scaleX(-1)" data-anim="fadeIn" aria-hidden="true"></span>
    </article>
  </div>` : ''}

  ${v.venue || v.address || v.mapEmbed ? `<section class="venue" style="position:relative">
    <div class="castle" style="top:128px;left:-38px;width:127%" data-anim="fadeIn" aria-hidden="true"></div>
    <h2 class="head" style="position:relative">Tiệc cưới tổ chức tại</h2>
    ${v.venue || v.address ? `<p class="line" style="position:relative;margin-top:10px">${[v.venue, v.address].filter(Boolean).join(', ')}</p>` : ''}
    ${v.mapEmbed ? `<div style="position:relative" data-anim="fadeIn">${mapHtml(v)}</div>` : ''}
    ${v.mapUrl ? `<p class="mapbtn hop"><a href="${v.mapUrl}" target="_blank" rel="noopener">Mở</a></p>` : ''}
  </section>` : ''}

  <section class="venue" style="padding-top:40px">
    <h2 class="head">Dress code</h2>
    <div class="dress" role="img" aria-label="Màu trang phục gợi ý: đen, đỏ, đỏ rượu"><span style="background:#000" data-anim="fadeIn"></span><span style="background:#8b2a22" data-anim="fadeIn"></span><span style="background:#4a161b" data-anim="fadeIn"></span></div>
  </section>

  <div class="rsvp-wrap" data-anim="fadeIn">${rsvpHtml(v)}</div>

  ${v.gifts.length ? `<section class="gifts-sec">
    <h2 class="head">Hộp mừng cưới</h2>
    <button type="button" class="heart" data-gift-toggle aria-expanded="false" aria-controls="gift-list" aria-label="Xem thông tin mừng cưới">${SCRIBBLE_HEART}</button>
    <div class="gift-list" id="gift-list">${giftsHtml(v)}</div>
  </section>` : '<div style="height:40px"></div>'}

  <footer class="end${endPhoto ? '' : ' plain'}" data-anim="fadeIn">
    ${endPhoto ? img(endPhoto, alt) : ''}
    <div class="end-text"><p>Thank you</p><p>Cảm ơn ${v.guest} đã dành tình cảm cho gia đình chúng tôi. Sự hiện diện của ${v.guest} chính là món quà ý nghĩa nhất mà gia đình chúng tôi vô cùng trân quý.</p></div>
  </footer>
</div>`;

  return documentHtml({
    title: `${g.name} &amp; ${b.name} - Thiệp cưới`,
    fonts: FONTS,
    css: CSS,
    body,
    theme: NHUNG_DO_ID,
    cover: coverGateHtml(v, { color: '#7c151a', script: "'Great Vibes',cursive", photo: envPhoto, photoAlt: alt }),
  });
}
