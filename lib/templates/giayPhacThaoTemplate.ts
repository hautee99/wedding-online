import type { WeddingConfig } from '../types';
import { toneOf } from './ids';
import { buildView, gsapScripts, calendarHtml, countdownHtml, documentHtml, giftsHtml, HEART_PATH, img, photoQueue, rsvpHtml, type InviteView } from './shared';

/**
 * Mẫu Giấy Phác Thảo, theo bố cục trang profile wireframe (phamxuanhau.info.vn):
 * nền giấy xám nhạt, chữ bút dạ Sedgwick Ave Display, chữ viết tay Patrick Hand, chữ Caveat mờ vàng khổng lồ phía sau,
 * khung ảnh vẽ chì có gạch chéo chữ X và nét đan, ảnh lộ ra theo vệt chéo, nhãn dán vàng, thẻ đeo dây đỏ lắc nhẹ,
 * thẻ ghi chú chữ máy đánh chữ, vòng bút đỏ khoanh ngày, sổ tay kẻ dòng cho xác nhận, ảnh polaroid kẹp dây phơi.
 * Bìa cùng kiểu với bên trong: chữ mờ "Wedding", khung ảnh phác thảo, thẻ ghi chú dán băng dính và nút vàng viền đậm.
 */
export const GIAY_PHAC_THAO_ID = 'giay-phac-thao';

const FONTS =
  'family=Sedgwick+Ave+Display&family=Patrick+Hand&family=Caveat:wght@500;700&family=JetBrains+Mono:wght@400;600';

/** Khung chữ nhật vẽ chì hai lượt, kéo giãn theo khối. */
const SKETCH_RECT = `<svg class="sk-rect" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><g fill="none" stroke="#282828" stroke-linecap="round" vector-effect="non-scaling-stroke"><path d="M1.5 2.2C30 1.2 70 2.8 98.6 1.6M2 1C1.2 35 2.8 70 1.4 98.8M98.2 2.6C99 35 97.6 70 98.8 98.2M1 98.4C35 99.2 70 97.8 99 98.8" stroke-width="1.6" vector-effect="non-scaling-stroke"/><path d="M3 3.4C35 2.6 68 3.8 97 3M3.2 2.4C2.6 40 3.6 72 2.8 97.4M97 3.8C97.8 40 96.8 70 97.4 97M2.6 97C40 97.8 70 96.6 97.6 97.4" stroke-width=".7" opacity=".55" vector-effect="non-scaling-stroke"/></g></svg>`;
/** Hai đường chéo chữ X của khung wireframe. */
const SKETCH_X = `<svg class="sk-x" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M2 2.5C35 34 66 66 98 97.5M98 2C66 34 34 67 2.4 98" fill="none" stroke="#282828" stroke-width="1.1" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
/** Mặt cười nhỏ vẽ tay, đứng đầu nhãn dán như avatar trên profile. */
const DOODLE = `<svg class="doodle" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="none" stroke="#111" stroke-width="1.5" stroke-linecap="round"><path d="M12 3.2C17 3 20.8 6.6 20.6 12C20.4 17 16.8 20.8 11.8 20.6C7 20.4 3.4 16.8 3.4 12C3.4 7 7 3.4 12 3.2Z"/><path d="M8.6 14.4C10.4 16.4 13.8 16.4 15.6 14.2"/><path d="M5 8.6C7.6 5.2 12.4 4.4 17 6.6C15.4 4.8 12.6 3.6 9.6 4.2"/></g><circle cx="9.2" cy="10.6" r="1.1" fill="#111"/><circle cx="14.8" cy="10.6" r="1.1" fill="#111"/></svg>`;
/** Vòng bút đỏ khoanh ngày cưới trên lịch. */
const CIRCLE = `<svg viewBox="0 0 48 40" aria-hidden="true" focusable="false"><path d="M30 4.6C40.6 6 46 13 45 21.4C43.8 31 33.4 37 22.4 36.2C11.6 35.4 3.2 28.6 3.6 19.6C4 10.8 13.6 3.6 25.6 4C33 4.2 38.4 6.6 41.4 9.4" fill="none" style="stroke:var(--red)" stroke-width="2.4" stroke-linecap="round"/></svg>`;
/** Mũi tên vẽ tay chỉ xuống. */
const ARROW = `<svg class="arrow" viewBox="0 0 60 40" aria-hidden="true" focusable="false"><path d="M4 30C14 12 34 6 52 14M52 14L42 8M52 14L46 24" fill="none" stroke="#282828" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
/** Kẹp gỗ phơi ảnh. */
const PEG = `<svg class="peg" viewBox="0 0 14 34" aria-hidden="true" focusable="false"><rect x="2" y="1" width="10" height="32" rx="2.4" fill="#e7c9a0" stroke="#8a6a44" stroke-width="1"/><path d="M7 3V31" stroke="#8a6a44" stroke-width=".8"/><circle cx="7" cy="14" r="1.6" fill="#b9bcbf" stroke="#6f7377" stroke-width=".6"/></svg>`;
/** Ghim bản đồ vẽ tay, đỏ son. */
const PIN = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 22.4C9.6 19.4 4.6 14 4.8 9.4C5 5.2 8.2 2.4 12.2 2.6C16 2.8 19.2 5.8 19 9.8C18.8 14.4 14.2 19.4 12 22.4Z" style="fill:var(--red)" stroke="#282828" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="9.6" r="2.8" fill="#fff" stroke="#282828" stroke-width="1.4"/></svg>`;
const HEART = `<svg class="ht" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;

/** Bìa: từng lớp giấy rơi xuống bàn, bút dạ quét tên khách, mũi tên "click me" nhún liên tục. */
const GS_COVER = `
var bt=$('.intro .open')[0]; if(bt) bt.style.transition='none';
var tl=gsap.timeline({defaults:{ease:'back.out(1.7)'}});
tl.from('.intro .ghost',{opacity:0,duration:1.4,ease:'power2.out'})
  .from('.intro .top-pill',fx({opacity:0,y:-24,duration:.5}),.2)
  .from('.intro .cv-frame',fx({opacity:0,y:70,rotation:-12,duration:.9}),.35)
  .from('.intro .cv-frame .tag',fx({opacity:0,scale:0,rotation:-40,duration:.5}),'-=.3')
  .from('.intro .cv-note',fx({opacity:0,y:60,rotation:8,duration:.8}),'-=.35')
  .fromTo('.intro .intro-guest',{opacity:0,clipPath:'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0 0% 0 0)',duration:.6,ease:'power2.inOut',clearProps:'clipPath'},'-=.2')
  .from('.intro .open',fx({opacity:0,scale:.3,duration:.7,ease:'elastic.out(1,.5)'}),'-=.1')
  .from('.intro .bye',fx({opacity:0,x:-24,duration:.5}),'-=.4');
gsap.to('.intro .bye .arrow',{x:-6,y:5,duration:.55,repeat:-1,yoyo:true,ease:'sine.inOut',delay:2.6});
`;

/** Bên trong: khung ảnh treo đung đưa rơi xuống, tên bật từng dòng, bút dạ quét tiêu đề,
 * vòng đỏ khoanh ngày tự vẽ, ảnh kẹp dây phơi rơi xuống nảy, thẻ tiệc và sổ hồi âm đặt nghiêng lên bàn. */
const GS_INSIDE = `
sweep('.h2 u,.thx h2 span');
take('.hang').forEach(function(h){ gsap.from(h,fx({opacity:0,y:-120,rotation:-16,transformOrigin:'50% 0',duration:2.2,ease:'elastic.out(1,.32)'})); });
take('.names').forEach(function(n){ gsap.from($('span',n),fx({opacity:0,y:60,rotation:function(i){return i%2?10:-8;},duration:1,ease:'back.out(2)',stagger:.16,delay:.5})); });
take('.who').forEach(function(w){ var r=w.classList.contains('r'); gsap.from(w,fx({opacity:0,x:r?90:-90,rotation:r?8:-8,duration:1.1,ease:'power3.out',scrollTrigger:st(w)})); });
take('.date').forEach(function(d){ gsap.from(d,fx({opacity:0,scale:1.8,rotation:-6,duration:.9,ease:'back.out(1.6)',scrollTrigger:st(d)})); });
draw('.cal-d.is-day path',{duration:1.4,delay:.4});
$('.cd').forEach(function(c){ gsap.from($('.cd-cell',c),fx({opacity:0,y:40,rotation:function(i){return i%2?14:-14;},duration:.7,ease:'back.out(2.2)',stagger:.1,scrollTrigger:st(c)})); });
take('.ev').forEach(function(e){ gsap.from(e,fx({opacity:0,y:90,rotation:-7,duration:1,ease:'power3.out',scrollTrigger:st(e)})); gsap.from($('.todo li',e),fx({opacity:0,x:-24,duration:.5,stagger:.12,ease:'power2.out',scrollTrigger:st($('.todo',e)[0]||e,'top 88%')})); });
draw('.rope > svg.line path');
take('.rope').forEach(function(r){ gsap.from($('.pol',r),{translate:'0 -110px',opacity:0,duration:1.1,ease:'bounce.out',stagger:.14,scrollTrigger:st(r),clearProps:'translate,opacity'}); });
take('.pad').forEach(function(p){ gsap.from(p,fx({opacity:0,y:80,rotation:5,duration:1,ease:'power3.out',scrollTrigger:st(p)})); });
take('.thx h2').forEach(function(h){ gsap.from(h,fx({opacity:0,scale:.4,rotation:-10,duration:1,ease:'elastic.out(1,.45)',scrollTrigger:st(h)})); });
`;

/** Bộ màu từng tông (id trong TEMPLATE_TONES): nền giấy, bút dạ, mực nhấn và băng dính. */
const TONES: Record<string, string> = {
  hong: '--paper:#f7f7f7;--hl:#ffc8d8;--red:#d6336c;--tape:rgba(255,150,185,.58)',
  trang: '--paper:#ffffff;--hl:#ffd8c8;--red:#d1462d;--tape:rgba(255,160,128,.48)',
  'tim-nhe': '--paper:#f9f7fd;--hl:#e6dcf8;--red:#7a52c7;--tape:rgba(185,160,235,.42)',
};

const CSS = `
:root{--ink:#111;--ink-2:#474747;--line:#282828;--card:#fffdf8;
--mk:'Sedgwick Ave Display',cursive;--hand:'Patrick Hand',cursive;--cv:'Caveat',cursive;--mono:'JetBrains Mono',ui-monospace,monospace}
body{background:var(--paper);color:var(--ink);font-family:var(--hand);font-size:16px;line-height:1.45}
::selection{background:var(--hl);color:#000}
:focus-visible{outline:3px solid var(--ink);outline-offset:3px;box-shadow:0 0 0 7px var(--hl)}
.page{background:var(--paper);padding-bottom:36px}
.c{text-align:center}

/* ---------- Bìa: cùng giấy, khung phác thảo, thẻ ghi chú và nhãn vàng như bên trong thiệp ---------- */
.intro{position:fixed;inset:0;z-index:60;overflow:hidden auto;background:var(--paper);transition:opacity .6s ease .2s,visibility 0s linear .8s}
.is-open .intro{opacity:0;visibility:hidden;pointer-events:none}
.intro-in{position:relative;min-height:100%;max-width:440px;margin:0 auto;padding:clamp(18px,4vh,40px) 22px 28px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.intro .ghost{top:clamp(40px,10vh,110px)}
.intro .top-pill{position:relative;transform:rotate(-2deg)}
.cv-frame{position:relative;width:min(66vw,250px);aspect-ratio:4/5;margin-top:22px;transform:rotate(-1.5deg)}
.cv-frame .sk{position:absolute;inset:0}
.cv-frame > .tag{left:-16px;top:-14px;transform:rotate(-4deg)}
.cv-note{position:relative;z-index:2;width:min(80vw,300px);margin-top:-54px;padding:16px 16px 14px;background:var(--card);box-shadow:0 18px 30px -18px rgba(0,0,0,.5),0 0 0 1px rgba(0,0,0,.06);transform:rotate(1.4deg)}
.cv-note::before{content:"";position:absolute;left:50%;top:-11px;width:74px;height:22px;margin-left:-37px;background:var(--tape);transform:rotate(-3deg)}
.cv-note h2{margin-top:8px;font-family:var(--mk);font-weight:400;font-size:34px;line-height:1.05;color:var(--ink)}
.cv-note h2 .amp{font-family:var(--cv);font-weight:700;color:var(--red)}
.cv-note .when{margin-top:8px}
.intro-guest{display:inline-block;margin-top:18px;padding:2px 10px;background:var(--hl);color:#111;font-size:18px;transform:rotate(-1.2deg)}
.open{display:inline-flex;align-items:center;justify-content:center;min-height:52px;margin-top:18px;padding:4px 30px;border:3px solid var(--line);border-radius:999px;background:var(--hl);color:#111;font-family:var(--mk);font-size:24px;box-shadow:3px 4px 0 var(--line);transition:transform .2s ease,box-shadow .2s ease}
.open:hover{transform:translate(-1px,-2px);box-shadow:4px 6px 0 var(--line)}
.open:active{transform:translate(2px,3px);box-shadow:1px 1px 0 var(--line)}
.intro .bye{margin-top:10px;font-size:20px}
.map-btn{display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:4px 22px 4px 16px;border:3px solid var(--line);border-radius:999px;background:#fff;color:#111;font-family:var(--mk);font-size:20px;text-decoration:none;box-shadow:3px 4px 0 var(--line);transform:rotate(-1deg);transition:transform .2s ease,box-shadow .2s ease,background .2s ease}
.map-btn svg{width:22px;height:22px;flex:none}
.map-btn:hover{background:var(--hl);transform:rotate(-1deg) translate(-1px,-2px);box-shadow:4px 6px 0 var(--line)}
.map-btn:active{transform:rotate(-1deg) translate(2px,3px);box-shadow:1px 1px 0 var(--line)}
.intro .bye .arrow{transform:rotate(-30deg)}
@media (max-height:700px){.cv-frame{width:min(52vw,200px)}.cv-note h2{font-size:28px}.intro .ghost{font-size:120px}}

/* ---------- Thanh đầu trang ---------- */

/* ---------- Mở đầu: thẻ đeo ---------- */
.hero{position:relative;padding:8px 18px 0;text-align:center}
.ghost{position:absolute;left:50%;top:40px;transform:translateX(-50%) rotate(-4deg);font-family:var(--cv);font-weight:500;font-size:150px;line-height:.85;color:var(--hl);opacity:.45;white-space:nowrap;pointer-events:none;user-select:none}
/* Khung ảnh treo đinh: dây chữ V, khung gỗ sẫm, nền giấy trắng bên trong, lắc nhẹ quanh cây đinh */
.hang{position:relative;width:246px;margin:0 auto;padding-top:30px}
.nail{position:absolute;left:50%;top:24px;z-index:3;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#f4f4f4,#8a8d91 60%,#4b4e52);box-shadow:0 2px 3px rgba(0,0,0,.35)}
.swing{position:relative;padding-top:58px;transform-origin:50% 0;animation:pSwing 5s ease-in-out infinite}
.wire{position:absolute;left:12%;top:-1px;width:76%;height:68px;overflow:visible}
.frame{position:relative;padding:12px 12px 10px;border:9px solid #3b3029;border-radius:3px;background:#fffdf8;box-shadow:inset 0 0 0 1px rgba(0,0,0,.15),0 26px 36px -20px rgba(0,0,0,.55),0 2px 0 #241c17}
.frame .ph{position:relative;aspect-ratio:4/5;overflow:hidden;background:#e9e9e9;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)}
.frame .ph img{width:100%;height:100%;object-fit:cover}
.frame .cap{margin-top:8px;font-family:var(--cv);font-weight:700;font-size:22px;line-height:1.1;color:var(--ink-2)}
@keyframes pSwing{0%,100%{transform:rotate(-1.6deg)}50%{transform:rotate(1.6deg)}}
.tag{position:absolute;z-index:3;display:inline-flex;align-items:center;gap:6px;padding:2px 8px 2px 4px;background:var(--hl);color:#111;font-family:var(--hand);font-size:16px;line-height:1.2;white-space:nowrap;box-shadow:0 2px 0 rgba(0,0,0,.08)}
.frame .tag{left:-20px;top:-16px;transform:rotate(-4deg)}
.tag .doodle{width:22px;height:22px;flex:none;margin-top:-8px;background:#fff;border-radius:50%}
.names{margin-top:24px;font-family:var(--mk);font-weight:400;font-size:52px;line-height:1.02;color:var(--ink);letter-spacing:.01em}
.names span{display:block}
.names .amp{font-family:var(--cv);font-weight:700;font-size:40px;line-height:1;color:var(--red)}
.lead{max-width:360px;margin:16px auto 0;font-size:17px;line-height:1.45;color:var(--ink-2)}
.when{display:inline-block;margin-top:14px;font-family:var(--mono);font-size:13px;letter-spacing:.06em;color:var(--ink)}
.when b{background:linear-gradient(transparent 55%,var(--hl) 55% 92%,transparent 92%);font-weight:600}

/* ---------- Tiêu đề mục ---------- */
.sec{padding:0 18px;margin-top:64px}
.h2{text-wrap:balance;font-family:var(--mk);font-weight:400;font-size:34px;line-height:1.12;text-align:center;color:var(--ink)}
.h2 u{text-decoration:none;background:linear-gradient(transparent 62%,var(--hl) 62% 90%,transparent 90%) no-repeat;padding:0 4px}
.sub{margin-top:6px;text-align:center;font-family:var(--hand);font-size:18px;color:var(--ink-2)}

/* ---------- Khung ảnh wireframe ---------- */
.sk{position:relative;background:repeating-linear-gradient(135deg,transparent 0 7px,rgba(0,0,0,.07) 7px 8px),#f1f1f1}
.sk-rect,.sk-x{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.sk-x{opacity:.8}
.sk .ph{position:absolute;inset:9% 7%;overflow:hidden;background:#ddd;box-shadow:0 8px 18px -12px rgba(0,0,0,.5)}
.sk .ph img{width:100%;height:100%;object-fit:cover}
.sk[data-anim="wipe"],.sk[data-anim="wipe"].in{opacity:1;animation:none}
.sk[data-anim="wipe"] .ph{clip-path:polygon(0 0,0 0,-40% 100%,-40% 100%)}
.sk[data-anim="wipe"].in .ph{animation:pWipe 1.3s cubic-bezier(.25,1,.5,1) .15s both}
@keyframes pWipe{from{clip-path:polygon(0 0,0 0,-40% 100%,-40% 100%)}to{clip-path:polygon(0 0,140% 0,100% 100%,0 100%)}}
.pill{display:inline-block;padding:0 12px;border:1.6px solid var(--line);border-radius:50%;background:var(--paper);font-family:var(--hand);font-size:17px;line-height:26px;color:var(--ink)}

/* ---------- Hai bạn ---------- */
.duo{display:grid;gap:70px;margin-top:30px}
.who{position:relative;width:88%}
.who.r{margin-left:auto}
.who .sk{aspect-ratio:4/5}
.who > .tag{left:-4px;top:-14px;transform:rotate(-2deg)}
.who.r > .tag{left:auto;right:-4px;transform:rotate(2deg)}
.note{position:absolute;right:-14px;bottom:-46px;width:64%;padding:12px 14px 14px;background:var(--card);box-shadow:0 14px 26px -16px rgba(0,0,0,.45),0 0 0 1px rgba(0,0,0,.06);transform:rotate(1.6deg)}
.who.r .note{right:auto;left:-14px;transform:rotate(-1.6deg)}
.note::before{content:"";position:absolute;left:50%;top:-10px;width:64px;height:20px;margin-left:-32px;background:var(--tape);transform:rotate(-3deg)}
.hl{display:inline-block;padding:0 4px;background:var(--hl);font-family:var(--mono);font-size:12px;line-height:18px;color:#111}
.note h3{margin-top:6px;font-family:var(--mk);font-weight:400;font-size:24px;line-height:1.1;color:var(--ink)}
.note p{margin-top:6px;font-family:var(--mono);font-size:12px;line-height:1.6;color:var(--ink-2)}
.who .pill{position:absolute;left:8px;bottom:-40px;transform:rotate(-2deg)}
.who.r .pill{left:auto;right:8px;transform:rotate(2deg)}

/* ---------- Lưu ngày ---------- */
.date{margin-top:18px;text-align:center;font-family:var(--mk);font-size:54px;line-height:1;letter-spacing:.02em}
.date i{font-style:normal;color:var(--red)}
.date-sub{margin-top:8px;text-align:center;font-size:17px;color:var(--ink-2)}
.book{position:relative;margin:26px 4px 0;padding:22px 16px 20px 44px;background:var(--card);background-image:linear-gradient(90deg,transparent 30px,color-mix(in srgb,var(--red) 45%,transparent) 30px 31.5px,transparent 31.5px),repeating-linear-gradient(transparent 0 31px,rgba(40,90,170,.16) 31px 32px);box-shadow:0 18px 30px -22px rgba(0,0,0,.5),0 0 0 1px rgba(0,0,0,.06);transform:rotate(-.6deg)}
.book::before{content:"";position:absolute;left:9px;top:18px;bottom:18px;width:12px;background:radial-gradient(circle at 6px 6px,var(--paper) 5px,rgba(0,0,0,.12) 5.5px,transparent 6.5px) 0 0/12px 46px repeat-y}
.book .mt{display:flex;justify-content:space-between;align-items:baseline;font-family:var(--mk);font-size:24px;line-height:32px}
.book .mt span{font-family:var(--cv);font-weight:700;font-size:20px;color:var(--ink-2)}
.book .cal{margin-top:6px;gap:0}
.book .cal-h{font-size:15px;opacity:1;color:var(--ink-2);line-height:32px}
.book .cal-d{height:32px;font-size:17px}
.book .cal-d.is-day i{inset:-6px -2px}
.book .cal-d.is-day i svg{width:100%;height:100%;rotate:0deg}
.book .cal-d.is-day b{color:var(--red);font-size:19px;font-weight:400}
.cd{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:26px 6px 0}
.cd-cell{position:relative;padding:10px 0 8px;background:var(--card);border:2px solid var(--line);border-radius:12px 9px 13px 8px;box-shadow:2px 3px 0 var(--line)}
.cd-cell:nth-child(odd){transform:rotate(-1.5deg)}.cd-cell:nth-child(even){transform:rotate(1.2deg)}
.cd-cell b{display:block;font-family:var(--mk);font-weight:400;font-size:30px;line-height:1.1}
.cd-cell span{font-size:16px;color:var(--ink-2)}

/* ---------- Tiệc cưới ---------- */
.ev{position:relative;margin:30px 4px 0;padding:24px 18px 22px;background:var(--card);box-shadow:0 18px 30px -22px rgba(0,0,0,.5),0 0 0 1px rgba(0,0,0,.06);transform:rotate(.8deg)}
.ev::before{content:"";position:absolute;left:24px;top:-11px;width:78px;height:22px;background:var(--tape);transform:rotate(-4deg)}
.ev::after{content:"";position:absolute;right:20px;top:-10px;width:62px;height:22px;background:var(--tape);transform:rotate(5deg)}
.ev h3{margin-top:8px;font-family:var(--mk);font-weight:400;font-size:30px;line-height:1.1}
.ev .row{display:grid;grid-template-columns:86px 1fr;gap:4px 10px;margin-top:14px;font-size:17px}
.ev .row dt{color:var(--ink-2)}
.ev .row dd{color:var(--ink)}
.ev .addr{font-family:var(--mono);font-size:13px;line-height:1.6;color:var(--ink-2)}
.todo{list-style:none;margin-top:18px;padding-top:14px;border-top:1.5px dashed rgba(0,0,0,.25)}
.todo li{display:flex;align-items:center;gap:12px;min-height:36px;font-size:17px}
.todo time{font-family:var(--mono);font-size:13px;color:var(--ink-2);min-width:46px}
.box{position:relative;flex:none;width:20px;height:20px;border:1.8px solid var(--line);border-radius:3px;transform:rotate(-3deg)}
.todo li.main .box::after{content:"";position:absolute;left:3px;top:-6px;width:9px;height:16px;border:solid var(--red);border-width:0 3px 3px 0;transform:rotate(40deg)}
.ev .acts{margin-top:20px;text-align:center}

/* ---------- Dây phơi ảnh ---------- */
.rope{position:relative;margin-top:30px;padding-top:24px}
.rope > svg.line{position:absolute;left:-18px;right:-18px;top:0;width:calc(100% + 36px);height:60px}
.pols{position:relative;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.pol{position:relative;padding:6px 6px 22px;background:#fff;box-shadow:0 12px 20px -14px rgba(0,0,0,.55),0 0 0 1px rgba(0,0,0,.05);transform-origin:50% -6px;animation:pSway 6s ease-in-out infinite}
.pol:nth-child(1){transform:rotate(-4deg);margin-top:12px;animation-delay:-1s}
.pol:nth-child(2){transform:rotate(2deg);margin-top:26px;animation-delay:-3s}
.pol:nth-child(3){transform:rotate(-2deg);margin-top:14px;animation-delay:-2s}
.pol .peg{position:absolute;left:50%;top:-20px;width:12px;height:30px;margin-left:-6px}
.pol img{width:100%;aspect-ratio:3/4;object-fit:cover}
.rope.b .pol:nth-child(1){transform:rotate(3deg);margin-top:24px}
.rope.b .pol:nth-child(2){transform:rotate(-3deg);margin-top:12px}
.rope.b .pol:nth-child(3){transform:rotate(4deg);margin-top:22px}
@keyframes pSway{0%,100%{rotate:-1deg}50%{rotate:1deg}}
.sheet{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:40px}
.sheet .sk{aspect-ratio:1}
.sheet > :nth-child(3n){grid-column:span 2}
.sheet > :nth-child(3n) .sk{aspect-ratio:16/10}

/* ---------- Xác nhận ---------- */
.pad{position:relative;margin:26px 4px 0;padding:30px 18px 22px;background:var(--card);background-image:repeating-linear-gradient(transparent 0 33px,rgba(40,90,170,.14) 33px 34px);box-shadow:0 18px 30px -22px rgba(0,0,0,.5),0 0 0 1px rgba(0,0,0,.06)}
.pad::before{content:"";position:absolute;left:14px;right:14px;top:-8px;height:18px;background:radial-gradient(circle at 9px 9px,var(--paper) 5px,transparent 5.5px) 0 0/26px 18px repeat-x}
.rsvp{gap:16px;font-family:var(--hand)}
.rsvp h3{font-family:var(--mk);font-weight:400;font-size:28px;line-height:1.15}
.rsvp label,.rsvp fieldset{font-size:17px;color:var(--ink)}
.rsvp legend{font-size:18px;text-decoration:underline;text-decoration-color:var(--hl);text-decoration-thickness:5px;text-underline-offset:-1px;text-decoration-skip-ink:none}
.rsvp input[type=text],.rsvp select,.rsvp textarea{min-height:46px;padding:10px 12px;border:2px solid var(--line);border-radius:10px;background:#fff;font-family:var(--hand);font-size:17px;color:var(--ink);box-shadow:2px 3px 0 var(--line)}
.rsvp textarea{min-height:92px}
.rsvp input::placeholder,.rsvp textarea::placeholder{color:#6a6a6a}
.rsvp input[type=radio]{accent-color:#111;width:20px;height:20px}
.rsvp .opt{min-height:40px}
.rsvp button[type=submit]{min-height:50px;margin-top:4px;border:3px solid var(--line);border-radius:999px;background:var(--hl);color:#111;font-family:var(--mk);font-weight:400;font-size:22px;box-shadow:3px 4px 0 var(--line);transition:transform .2s ease,box-shadow .2s ease}
.rsvp button[type=submit]:hover{transform:translate(-1px,-2px);box-shadow:4px 6px 0 var(--line)}
.rsvp button[type=submit]:active{transform:translate(2px,3px);box-shadow:1px 1px 0 var(--line)}
.rsvp-status{font-size:17px;text-align:center}

/* ---------- Mừng cưới ---------- */
.giftb{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:54px;margin-top:22px;border:3px solid var(--line);border-radius:14px;background:#fff;color:var(--ink);font-family:var(--mk);font-size:22px;box-shadow:3px 4px 0 var(--line);transition:transform .2s ease,box-shadow .2s ease}
.giftb .ht{width:22px;height:22px;color:var(--red)}
.giftb:hover{transform:translate(-1px,-2px);box-shadow:4px 6px 0 var(--line)}
.giftb[aria-expanded="true"]{background:var(--hl)}
.gift-list{margin-top:14px}
.gift-note{font-family:var(--hand);font-size:17px;color:var(--ink-2)}
.gift-card{position:relative;margin-top:14px;padding:16px;background:var(--card);text-align:center;box-shadow:0 12px 24px -18px rgba(0,0,0,.5),0 0 0 1px rgba(0,0,0,.07)}
.gift-label{font-family:var(--mk);font-size:22px}
.gift-owner{font-size:17px}
.gift-bank{font-family:var(--mono);font-size:13px;color:var(--ink-2)}
.gift-qr{width:160px;height:160px;margin:10px auto}
.gift-copy{min-height:44px;font-family:var(--hand);font-size:16px;color:var(--ink)}

/* ---------- Cảm ơn ---------- */
.thx{margin-top:72px;padding:0 22px;text-align:center}
.thx h2{font-family:var(--mk);font-weight:400;font-size:46px;line-height:1.05}
.thx h2 span{background:linear-gradient(transparent 60%,var(--hl) 60% 92%,transparent 92%) no-repeat;padding:0 6px}
.thx p{max-width:360px;margin:14px auto 0;font-size:17px;color:var(--ink-2)}
.bye{display:flex;align-items:center;justify-content:center;gap:6px;margin-top:22px;font-family:var(--cv);font-weight:700;font-size:22px;color:var(--ink)}
.bye .arrow{width:52px;height:34px;transform:scaleY(-1) rotate(10deg)}
.sign{margin-top:8px;font-family:var(--mk);font-size:28px}
.sign .ht{width:18px;height:18px;color:var(--red);vertical-align:-2px}
@media (prefers-reduced-motion:reduce){.sk[data-anim="wipe"] .ph{clip-path:none}}
`;

/** Khung ảnh wireframe: nền đan chéo, chữ X, viền chì; ảnh lộ ra theo vệt chéo khi cuộn tới. */
const sketch = (src: string, alt: string, cls = '') =>
  `<div class="sk${cls ? ` ${cls}` : ''}" data-anim="wipe">${SKETCH_X}${src ? `<div class="ph">${img(src, alt)}</div>` : ''}${SKETCH_RECT}</div>`;

/** Dây phơi ba ảnh polaroid kẹp gỗ. */
const rope = (photos: string[], alt: string, cls = '') =>
  photos.length
    ? `<div class="rope${cls ? ` ${cls}` : ''}" data-anim="fadeIn"><svg class="line" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 6C120 34 280 34 400 6" fill="none" stroke="#6b5a45" stroke-width="1.6"/><path d="M0 7.4C120 35.4 280 35.4 400 7.4" fill="none" stroke="#b49a7a" stroke-width=".6"/></svg><div class="pols">${photos
        .map((s) => `<figure class="pol">${PEG}${img(s, alt)}</figure>`)
        .join('')}</div></div>`
    : '';

function person(x: InviteView['groom'], role: string, photo: string, side: 'l' | 'r', alt: string) {
  const par = [x.father && `Con ông ${x.father}`, x.mother && `${x.father ? '& bà' : 'Con bà'} ${x.mother}`].filter(Boolean).join('<br/>');
  return `<article class="who ${side}" data-anim="${side === 'l' ? 'fadeInLeft' : 'fadeInRight'}">
    <span class="tag">${DOODLE}${role}</span>
    ${sketch(photo, alt)}
    <div class="note"><span class="hl">${side === 'l' ? 'nhà trai' : 'nhà gái'}</span><h3>${x.fullName}</h3>${par ? `<p>${par}</p>` : ''}</div>
    <span class="pill">${x.name}</span>
  </article>`;
}

export function renderGiayPhacThaoHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const g = v.groom;
  /** Khách chưa có tên riêng (hoặc bản xem thử) thì gọi chung là Quý khách, vì thiệp gửi cho nhiều người. */
  const guest = /^(bạn|quý khách)$/i.test(v.guest) ? 'Quý khách' : v.guest;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const heroP = v.photos.hero || q.next();
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const ropeA = q.take(3);
  const ropeB = q.take(3);
  const sheet = q.take(6);
  const dots = v.hasDate ? `${v.day}.${v.month}.${v.yearStr}` : '';
  const lunar = v.lunar.replace(/^\(|\)$/g, '');
  const ceremony = v.schedule.find((r) => /lễ|thành hôn/i.test(r.title));

  const cover = `<div class="intro" data-cover role="dialog" aria-modal="true" aria-labelledby="pt-cv-t">
  <div class="intro-in">
    <span class="ghost" aria-hidden="true">Wedding</span>
    <p class="pill top-pill">thiệp mời cưới</p>
    <div class="cv-frame"><span class="tag">${DOODLE}thiệp mời nè!!!</span><div class="sk">${SKETCH_X}${heroP ? `<div class="ph">${img(heroP, alt, '', true)}</div>` : ''}${SKETCH_RECT}</div></div>
    <div class="cv-note">
      <span class="hl">we're getting married</span>
      <h2 id="pt-cv-t">${g.name} <span class="amp">&amp;</span> ${b.name}</h2>
      ${dots ? `<p class="when">save the date · <b>${dots}</b></p>` : ''}
    </div>
    <p class="intro-guest">Kính mời ${guest}</p>
    <button type="button" class="open" data-open>Mở thiệp</button>
    <p class="bye" aria-hidden="true">${ARROW}click me!</p>
  </div>
</div>`;

  let book = '';
  if (v.hasDate) {
    book = `<div class="book" data-anim="fadeInUp"><p class="mt">Tháng ${Number(v.month)}<span>${v.yearStr}</span></p>${calendarHtml(v, CIRCLE)}</div>`;
  }

  const rows = [
    v.hasDate && `<dt>Lúc</dt><dd>${v.time} · ${v.weekday}</dd>`,
    v.hasDate && `<dt>Ngày</dt><dd>${dots}${lunar ? ` <span class="addr">(${lunar})</span>` : ''}</dd>`,
    v.venue && `<dt>Ở đâu</dt><dd>${v.venue}${v.address ? `<br/><span class="addr">${v.address}</span>` : ''}</dd>`,
  ].filter(Boolean).join('');
  const todo = v.schedule.length
    ? `<ul class="todo" aria-label="Lịch trình trong ngày">${v.schedule.map((r) => `<li${r === ceremony ? ' class="main"' : ''}><span class="box" aria-hidden="true"></span><time>${r.time}</time><span>${r.title}</span></li>`).join('')}</ul>`
    : '';

  const body = `
<div class="page">
  <section class="hero" id="pt-hero" data-after-open>
    <span class="ghost" aria-hidden="true">Wedding</span>
    <div class="hang" data-anim="fadeInDown">
      <span class="nail" aria-hidden="true"></span>
      <div class="swing">
        <svg class="wire" viewBox="0 0 100 62" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M1 61L50 2L99 61" fill="none" stroke="#5b4a3c" stroke-width="1.4" vector-effect="non-scaling-stroke"/></svg>
        <figure class="frame"><span class="tag">${DOODLE}xin chào!!! tụi mình cưới nè</span><div class="ph">${img(heroP, alt, '', true)}</div>${v.hasDate ? `<figcaption class="cap">our wedding · ${v.yearStr}</figcaption>` : ''}</figure>
      </div>
    </div>
    <h1 class="names" data-anim="fadeInUp"><span>${g.name}</span><span class="amp">&amp;</span><span>${b.name}</span></h1>
    ${v.quote ? `<p class="lead" data-anim="fadeInUp">${v.quote}</p>` : ''}
    ${dots ? `<p class="when" data-anim="fadeInUp">save the date · <b>${dots}</b></p>` : ''}
  </section>

  <section class="sec" id="pt-duo" aria-labelledby="pt-duo-t">
    <h2 class="h2" id="pt-duo-t" data-anim="fadeInUp">Một chút về <u>tụi mình</u></h2>
    <p class="sub" data-anim="fadeInUp">chú rể &amp; cô dâu</p>
    <div class="duo">
      ${person(g, g.role.toLowerCase(), groomP, 'l', `Ảnh ${g.role.toLowerCase()} ${g.name}`)}
      ${person(b, b.role.toLowerCase(), brideP, 'r', `Ảnh ${b.role.toLowerCase()} ${b.name}`)}
    </div>
  </section>

  ${v.hasDate ? `<section class="sec" id="pt-day" aria-labelledby="pt-day-t" style="margin-top:110px">
    <h2 class="h2" id="pt-day-t" data-anim="fadeInUp">Khoanh ngày này <u>giúp tụi mình</u></h2>
    <p class="date" data-anim="zoomIn">${v.day}<i>.</i>${v.month}<i>.</i>${v.yearStr}</p>
    <p class="date-sub" data-anim="fadeInUp">${v.weekday}${lunar ? `, ${lunar}` : ''}</p>
    ${book}
    ${countdownHtml(v)}
  </section>` : '<span id="pt-day"></span>'}

  <section class="sec" aria-labelledby="pt-ev-t">
    <h2 class="h2" id="pt-ev-t" data-anim="fadeInUp">Hẹn gặp <u>ở tiệc cưới</u></h2>
    <article class="ev" data-anim="fadeInUp">
      <span class="hl">${v.time ? `${v.time} ${Number(v.time.slice(0, 2)) < 12 ? 'am' : 'pm'}` : 'sắp công bố'}</span>
      <h3>Tiệc mừng hôn lễ</h3>
      ${rows ? `<dl class="row">${rows}</dl>` : ''}
      ${todo}
      ${v.mapUrl ? `<p class="acts"><a class="map-btn" href="${v.mapUrl}" target="_blank" rel="noopener">${PIN}Xem chỉ đường<span class="sr"> (mở tab mới)</span></a></p>` : ''}
    </article>
  </section>

  ${ropeA.length ? `<section class="sec" aria-labelledby="pt-al-t">
    <h2 class="h2" id="pt-al-t" data-anim="fadeInUp">Vài khoảnh khắc <u>đáng nhớ</u></h2>
    <p class="sub" data-anim="fadeInUp">kẹp lên dây phơi cho mọi người xem nè</p>
    ${rope(ropeA, alt)}
    ${rope(ropeB, alt, 'b')}
    ${sheet.length ? `<div class="sheet">${sheet.map((s) => `<div>${sketch(s, alt)}</div>`).join('')}</div>` : ''}
  </section>` : ''}

  <section class="sec" id="pt-rsvp" aria-labelledby="pt-rs-t">
    <h2 class="h2" id="pt-rs-t" data-anim="fadeInUp">Xác nhận <u>tham dự</u></h2>
    <p class="sub" data-anim="fadeInUp">ghi vào sổ giúp tụi mình nha</p>
    <div class="pad" data-anim="fadeInUp">${rsvpHtml(v, 'Xác nhận tham dự')}</div>
    ${v.gifts.length ? `<button type="button" class="giftb" data-anim="fadeInUp" data-gift-toggle aria-expanded="false" aria-controls="gift-list">${HEART}Hộp mừng cưới</button><div class="gift-list" id="gift-list">${giftsHtml(v)}</div>` : ''}
  </section>

  <section class="thx" aria-labelledby="pt-thx-t">
    <h2 id="pt-thx-t" data-anim="zoomIn"><span>Cảm ơn nhiều!!</span></h2>
    <p data-anim="fadeInUp">Cảm ơn ${guest} đã dành thời gian đọc tới đây. Sự hiện diện của ${guest} là niềm vui lớn nhất của gia đình tụi mình.</p>
    <p class="bye" data-anim="fadeInUp">${ARROW}see you at the party</p>
    <p class="sign" data-anim="fadeInUp">${g.name} ${HEART} ${b.name}</p>
  </section>
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: `:root{${TONES[toneOf(GIAY_PHAC_THAO_ID, config.tone)]}}` + CSS, body, theme: GIAY_PHAC_THAO_ID, cover, scripts: gsapScripts(GS_COVER, GS_INSIDE) });
}
