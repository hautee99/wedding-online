import type { WeddingConfig } from '../types';
import { toneOf } from './ids';
import { buildView, calendarHtml, gsapScripts, countdownHtml, documentHtml, giftsHtml, HEART_PATH, img, photoQueue, rsvpHtml } from './shared';

/**
 * Mẫu Thư Máy Chữ (tông hồng), theo trang /about của profile wireframe (phamxuanhau.info.vn/about):
 * chữ cái trên giấy nhớ hồng treo dây, máy đánh chữ hồng đang gõ lời mời, thư máy bay viền sọc hồng có tem ảnh,
 * tivi hồng kiểu cổ chiếu ảnh cưới, trang sổ xé mép dán băng dính màu ghi ngày giờ, địa điểm, lịch trình và lời nhắn.
 * Chữ: Sedgwick Ave Display (tiêu đề), Dancing Script (chữ viết thư), JetBrains Mono (chữ máy đánh), Patrick Hand (chữ phụ).
 */
export const THU_MAY_CHU_ID = 'thu-may-chu';

const FONTS =
  'family=Sedgwick+Ave+Display&family=Dancing+Script:wght@500;600;700&family=JetBrains+Mono:wght@400;600&family=Patrick+Hand';

const HEART = `<svg class="ht" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
/** Mặt cười nhỏ vẽ tay cạnh nhãn tô hồng, như avatar trên profile. */
const DOODLE = `<svg class="doodle" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="none" stroke="#111" stroke-width="1.5" stroke-linecap="round"><path d="M12 3.2C17 3 20.8 6.6 20.6 12C20.4 17 16.8 20.8 11.8 20.6C7 20.4 3.4 16.8 3.4 12C3.4 7 7 3.4 12 3.2Z"/><path d="M8.6 14.4C10.4 16.4 13.8 16.4 15.6 14.2"/><path d="M5 8.6C7.6 5.2 12.4 4.4 17 6.6C15.4 4.8 12.6 3.6 9.6 4.2"/></g><circle cx="9.2" cy="10.6" r="1.1" fill="#111"/><circle cx="14.8" cy="10.6" r="1.1" fill="#111"/></svg>`;
const PIN = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 22.4C9.6 19.4 4.6 14 4.8 9.4C5 5.2 8.2 2.4 12.2 2.6C16 2.8 19.2 5.8 19 9.8C18.8 14.4 14.2 19.4 12 22.4Z" fill="#d64545" stroke="#222" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="9.6" r="2.8" fill="#fff" stroke="#222" stroke-width="1.4"/></svg>`;

/** Mép giấy xé răng cưa không đều cho cạnh dưới trang sổ. */
const TORN = (() => {
  const pts: string[] = ['0% 0%', '100% 0%'];
  for (let i = 0; i <= 24; i++) {
    const x = 100 - (i * 100) / 24;
    const y = 100 - ((i * 7) % 5) * 0.55 - (i % 2 ? 1.6 : 0);
    pts.push(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
  }
  return `polygon(${pts.join(',')})`;
})();

/** Bìa: giấy nhớ rơi xuống dây, máy chữ trượt lên, phím bật ra rồi nhấp nhô theo nhịp gõ chữ. */
const GS_COVER = `
var kb=$('.intro .key-btn')[0]; if(kb) kb.style.transition='none';
var tl=gsap.timeline();
tl.from('.intro .notes > svg',{opacity:0,duration:.6},0)
  .from('.intro .sn',{translate:'0 -130px',opacity:0,duration:1,ease:'bounce.out',stagger:.08,clearProps:'translate,opacity'},0)
  .from('.intro .tw-bar,.intro .tw-body',fx({opacity:0,y:90,duration:.9,ease:'power3.out'}),.3)
  .from('.intro .tw-paper',fx({opacity:0,y:70,duration:.8,ease:'power2.out'}),.7)
  .from('.intro .tw-keys i',fx({scale:0,duration:.35,ease:'back.out(3)',stagger:{each:.012,from:'random'}}),.8)
  .from('.intro .label',fx({opacity:0,y:18,duration:.5,ease:'power2.out'}),1.4)
  .from('.intro .key-btn',fx({opacity:0,scale:.4,duration:.8,ease:'elastic.out(1,.5)'}),1.6);
var keys=$('.intro .tw-keys div:not(:last-child) i'), n=$('.intro .tw-paper p:not(.free)').reduce(function(a,p){ return a+(+p.style.getPropertyValue('--n')||0); },0);
if(keys.length&&n) gsap.to(keys,{y:3,duration:.05,yoyo:true,repeat:1,ease:'none',stagger:{each:.06,from:'random',amount:Math.min(n*.06,5)},delay:1.6});
gsap.to('.intro .tw-bar',{x:-4,duration:.05,yoyo:true,repeat:5,ease:'none',delay:1.6+Math.min(n*.06,5)});
`;

/** Bên trong: thư máy bay mở gập, tem đóng mạnh, dấu bưu điện in xuống, tivi bật màn hình kiểu CRT,
 * trang sổ xé nghiêng đáp xuống cùng băng dính dán, ảnh dán rơi lệch, giấy nhớ cảm ơn rơi xuống dây. */
const GS_INSIDE = `
sweep('.h2 u,.air-in mark');
$('.page .notes').forEach(function(nt){ gsap.from($('.sn',nt),{translate:'0 -110px',opacity:0,duration:1,ease:'bounce.out',stagger:.07,scrollTrigger:st(nt,'top 92%'),clearProps:'translate,opacity'}); });
take('.air').forEach(function(a){
  var t=gsap.timeline({scrollTrigger:st(a)});
  var inn=$('.air-in',a)[0];
  t.from(a,fx({opacity:0,y:70,rotation:-4,duration:.9,ease:'power3.out'}))
   .fromTo(inn,{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)',duration:1.4,ease:'power2.inOut',clearProps:'clipPath'},'-=.5')
   .from($('.stamp',a),fx({opacity:0,y:-40,scale:1.12,rotation:-8,duration:.7,ease:'back.out(1.4)'}),'-=1.1')
   .from($('.pmark',a),fx({opacity:0,scale:1.9,rotation:-40,duration:.4,ease:'power4.in'}),'-=.3')
   .from($('.sig',a),fx({opacity:0,x:40,duration:.7,ease:'power2.out'}),'-=.1');
});
take('.tv').forEach(function(tv){
  var t=gsap.timeline({scrollTrigger:st(tv)});
  t.from(tv,fx({opacity:0,y:70,duration:.9,ease:'power3.out'}))
   .fromTo($('.tv-scr',tv),{scaleY:.015,scaleX:.6,filter:'brightness(4)'},{scaleY:1,scaleX:1,filter:'brightness(1)',duration:.7,ease:'expo.out',clearProps:'transform,filter'})
   .from($('.knob',tv),fx({rotation:-180,duration:.8,ease:'power2.out',stagger:.15}),'-=.6');
  gsap.to($('.ant',tv),{rotation:4,transformOrigin:'50% 100%',duration:1.6,yoyo:true,repeat:-1,ease:'sine.inOut'});
});
take('.pg-w').forEach(function(w,i){
  gsap.from(w,fx({opacity:0,y:100,rotation:i%2?9:-9,duration:1,ease:'power3.out',scrollTrigger:st(w)}));
  gsap.from($('.tape',w),fx({opacity:0,scaleX:0,duration:.45,ease:'power2.out',delay:.55,scrollTrigger:st(w)}));
});
$('.pg .cd').forEach(function(c){ gsap.from($('.cd-cell',c),fx({opacity:0,y:-50,duration:.8,ease:'bounce.out',stagger:.1,scrollTrigger:st(c,'top 92%')})); });
$('.pg .cal-d.is-day').forEach(function(d){ gsap.from(d,fx({scale:0,duration:1,ease:'elastic.out(1,.4)',delay:.3,scrollTrigger:st(d,'top 92%')})); });
$('.pg .todo').forEach(function(l){ gsap.from($('li',l),fx({opacity:0,x:-30,duration:.5,ease:'power2.out',stagger:.13,scrollTrigger:st(l,'top 90%')})); });
$('.snaps').forEach(function(sn){ take('.snap').forEach(function(f,i){ gsap.from(f,fx({opacity:0,y:-80,rotation:i%2?18:-18,scale:1.15,duration:.9,ease:'back.out(1.4)',scrollTrigger:st(f,'top 90%')})); }); });
take('.sheet').forEach(function(s){ gsap.from(s,fx({opacity:0,y:120,duration:1.1,ease:'power3.out',scrollTrigger:st(s)})); });
`;

const CSS = `
:root{
--mk:'Sedgwick Ave Display',cursive;--ds:'Dancing Script',cursive;--mono:'JetBrains Mono',ui-monospace,monospace;--hand:'Patrick Hand',cursive}
body{background:var(--paper);color:var(--ink);font-family:var(--hand);font-size:16px;line-height:1.45}
::selection{background:var(--hl);color:#000}
:focus-visible{outline:3px solid var(--ink);outline-offset:3px;box-shadow:0 0 0 7px var(--hl)}
.page{background:var(--paper);padding-bottom:40px}
.sec{padding:0 18px;margin-top:70px}
.h2{text-wrap:balance;font-family:var(--mk);font-weight:400;font-size:34px;line-height:1.12;text-align:center}
.h2 u{text-decoration:none;background:linear-gradient(transparent 62%,var(--hl) 62% 90%,transparent 90%) no-repeat;padding:0 4px}
.label{display:flex;justify-content:center;align-items:center;gap:6px;margin-top:8px}
.label span{padding:0 8px;background:var(--hl);font-family:var(--ds);font-weight:600;font-size:17px;line-height:1.5;transform:rotate(-2deg)}
.doodle{width:24px;height:24px;flex:none;background:#fff;border-radius:50%}

/* ---------- Giấy nhớ treo dây ---------- */
.notes{position:relative;display:flex;justify-content:center;gap:6px;padding-top:14px}
.notes > svg{position:absolute;left:-30px;right:-30px;top:0;width:calc(100% + 60px);height:44px;overflow:visible}
.sn{position:relative;display:grid;place-items:center;width:44px;height:48px;background:var(--note);font-family:var(--mk);font-size:30px;line-height:1;color:#111;box-shadow:0 10px 14px -10px rgba(0,0,0,.45),inset 0 -6px 10px -8px rgba(0,0,0,.18);transform:rotate(var(--r));transform-origin:50% -10px;animation:mSway 4.5s ease-in-out var(--d) infinite}
.sn::before{content:"";position:absolute;left:50%;top:-6px;width:8px;height:12px;margin-left:-4px;border-radius:2px;background:var(--blue);box-shadow:inset 0 0 0 1px var(--pin-d)}
.sn:nth-child(odd){margin-top:8px}
@keyframes mSway{0%,100%{rotate:-2deg}50%{rotate:2deg}}

/* ---------- Bìa: máy đánh chữ ---------- */
.intro{position:fixed;inset:0;z-index:60;overflow:hidden auto;background:var(--paper);transition:opacity .6s ease .2s,visibility 0s linear .8s}
.is-open .intro{opacity:0;visibility:hidden;pointer-events:none}
.intro-in{min-height:100%;max-width:440px;margin:0 auto;padding:clamp(20px,5vh,48px) 18px 28px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.tw{position:relative;width:min(88vw,340px);margin-top:clamp(18px,4vh,36px)}
.tw-paper{position:relative;z-index:1;width:80%;margin:0 auto -12px;padding:14px 14px 26px;background:#fff;background-image:repeating-linear-gradient(transparent 0 23px,rgba(0,0,0,.07) 23px 24px);box-shadow:0 0 0 1px rgba(0,0,0,.1);text-align:left;font-family:var(--mono);font-size:13px;line-height:24px;color:#222}
.tw-paper p{overflow:hidden;white-space:nowrap;width:0;animation:mType var(--t) steps(var(--n)) var(--d) forwards}
.tw-paper p.free{width:auto;white-space:normal;animation:none}
.tw-paper p:last-child::after{content:"";display:inline-block;width:.6ch;height:1.1em;margin-left:1px;vertical-align:-.2em;background:#222;animation:mBlink 1s steps(1) infinite}
@keyframes mType{to{width:calc(var(--n) * 1ch + 1ch)}}
@keyframes mBlink{50%{opacity:0}}
.tw-bar{position:relative;z-index:2;height:22px;margin:0 6%;border-radius:11px;background:linear-gradient(#3a3a3a,#141414);box-shadow:0 3px 0 rgba(0,0,0,.25)}
.tw-bar::before,.tw-bar::after{content:"";position:absolute;top:2px;width:14px;height:18px;border-radius:4px;background:#d9d9d9;box-shadow:inset 0 0 0 1px #888}
.tw-bar::before{left:-10px}.tw-bar::after{right:-10px}
.tw-body{position:relative;z-index:2;margin-top:-4px;padding:16px 12px 18px;border-radius:14px 14px 22px 22px;background:linear-gradient(var(--tw),var(--tw-d));box-shadow:inset 0 2px 0 rgba(255,255,255,.25),0 18px 24px -14px rgba(0,0,0,.5)}
.tw-pol{position:relative;width:78%;margin:2px auto 14px;padding:7px 7px 4px;background:#fff;rotate:-2.5deg;box-shadow:0 10px 16px -12px rgba(0,0,0,.55),0 0 0 1px rgba(0,0,0,.06)}
.tw-pol img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;object-position:50% 30%}
.tw-pol figcaption{padding-top:2px;font-family:var(--ds);font-size:19px;line-height:1.5;color:var(--ink);text-align:center}
.tw-pol figcaption .ht{width:12px;height:12px;vertical-align:0;color:var(--red)}
.tw-pol .tape{top:-9px;width:62px;height:18px;margin-left:-31px}
.tw-keys{display:grid;gap:6px}
.tw-keys div{display:flex;justify-content:center;gap:5px}
.tw-keys i{width:min(6.2vw,23px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 40% 35%,#fffdf6,#e9e2d0);box-shadow:0 0 0 2px #2a2a2a,0 3px 0 #2a2a2a}
.tw-keys .sp{width:44%;aspect-ratio:auto;height:14px;border-radius:7px}
.intro .label{margin-top:16px}
.key-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:52px;margin-top:20px;padding:4px 30px;border:3px solid #222;border-radius:999px;background:radial-gradient(circle at 40% 30%,var(--btn1),var(--btn2));color:#111;font-family:var(--mk);font-size:24px;box-shadow:0 5px 0 #222;transition:transform .15s ease,box-shadow .15s ease}
.key-btn:hover{transform:translateY(-2px);box-shadow:0 7px 0 #222}
.key-btn:active{transform:translateY(4px);box-shadow:0 1px 0 #222}
.key-btn .ht{width:20px;height:20px;color:var(--red)}

/* ---------- Thư máy bay ---------- */
.air{margin:26px 2px 0;padding:9px;background:repeating-linear-gradient(135deg,var(--red) 0 12px,#fff 12px 18px,var(--blue) 18px 30px,#fff 30px 36px);box-shadow:0 22px 34px -22px rgba(0,0,0,.55);transform:rotate(-.8deg)}
.air-in{position:relative;padding:22px 18px 24px;background:var(--cream);font-family:var(--ds);font-size:19px;line-height:1.55;color:var(--ink)}
.air-top{display:flex;justify-content:space-between;align-items:center;gap:12px}
.air-top i{font-family:var(--mono);font-style:normal;font-size:12px;color:var(--ink-2)}
.air-top b{font-family:var(--mono);font-weight:600;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--rose-d);border:1.5px solid var(--rose-d);padding:2px 6px;transform:rotate(-2deg)}
.post{position:relative;margin:20px 6px 6px}
.stamp{position:relative;display:block;width:100%;aspect-ratio:4/4.6;padding:10px;background:#fff;transform:rotate(1.6deg);box-shadow:0 10px 18px -10px rgba(0,0,0,.45),0 0 0 1px rgba(0,0,0,.05)}
.stamp::after{content:"";position:absolute;inset:-4px;border:7px dotted var(--cream);pointer-events:none}
.stamp img{width:100%;height:100%;object-fit:cover}
.pmark{position:absolute;z-index:2;left:-10px;bottom:-26px;width:104px;height:104px;background:color-mix(in srgb,var(--cream) 78%,transparent);border:2px solid color-mix(in srgb,var(--rose-d) 70%,transparent);border-radius:50%;display:grid;place-items:center;text-align:center;font-family:var(--mono);font-size:13px;line-height:1.3;color:var(--rose-d);transform:rotate(-14deg);pointer-events:none}
.dear{margin-top:34px;font-weight:700;font-size:22px}
.air-in p + p{margin-top:10px}
.air-in mark{background:linear-gradient(transparent 55%,var(--hl) 55% 92%,transparent 92%) no-repeat;color:inherit;font-weight:700}
.fam{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px;padding-top:12px;border-top:1.5px dashed rgba(0,0,0,.25);font-size:17px;line-height:1.4}
.fam h3{font-family:var(--mono);font-weight:600;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink-2)}
.sig{margin-top:16px!important;text-align:right;font-weight:700;font-size:24px}
.sig .ht{width:18px;height:18px;color:var(--red);vertical-align:-2px}

/* ---------- Tivi cổ ---------- */
.tv{position:relative;width:min(100%,360px);margin:40px auto 0;padding-top:46px}
.ant{position:absolute;left:50%;top:0;width:110px;height:56px;margin-left:-55px}
.tv-box{position:relative;display:grid;grid-template-columns:1fr 74px;gap:10px;padding:14px;border-radius:24px;background:linear-gradient(160deg,var(--tv-hi),var(--wood) 45%,var(--tv-lo));box-shadow:inset 0 0 0 3px rgba(0,0,0,.18),inset 0 2px 0 rgba(255,255,255,.3),0 20px 30px -18px rgba(0,0,0,.6)}
.tv-scr{position:relative;aspect-ratio:4/3.2;overflow:hidden;border-radius:22px/26px;background:#111;box-shadow:inset 0 0 0 4px #2a2118,inset 0 0 18px rgba(0,0,0,.8)}
.tv-scr img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 1.2s ease}
.tv-scr img.on{opacity:1}
.tv-scr::after{content:"";position:absolute;inset:0;border-radius:inherit;background:repeating-linear-gradient(transparent 0 2px,rgba(0,0,0,.14) 2px 3px),radial-gradient(120% 90% at 30% 20%,rgba(255,255,255,.16),transparent 55%);pointer-events:none}
.tv-side{display:flex;flex-direction:column;align-items:center;gap:8px;padding:8px 6px;border-radius:12px;background:var(--tv-side);box-shadow:inset 0 0 0 2px rgba(0,0,0,.15)}
.ch{width:100%;padding:3px 0;border-radius:4px;background:var(--ch-bg);color:var(--ch-fg);font-family:var(--mono);font-size:13px;text-align:center}
.knob{width:30px;height:30px;border-radius:50%;background:conic-gradient(#6b6b6b,#ddd,#6b6b6b,#ddd,#6b6b6b);box-shadow:0 0 0 2px #333,0 2px 3px rgba(0,0,0,.35)}
.knob:nth-of-type(2){transform:rotate(40deg)}
.grill{width:100%;flex:1;min-height:30px;background:repeating-linear-gradient(transparent 0 4px,rgba(0,0,0,.35) 4px 6px);border-radius:4px}
.legs{display:flex;justify-content:space-between;padding:0 40px}
.legs i{width:10px;height:22px;background:var(--leg);border-radius:0 0 3px 3px}
.legs i:first-child{transform:skewX(12deg)}.legs i:last-child{transform:skewX(-12deg)}

/* ---------- Trang sổ xé ---------- */
.pages{display:grid;gap:34px;margin-top:34px}
.pg{position:relative;padding:30px 18px 34px;background:#fff;background-image:linear-gradient(90deg,transparent 22px,color-mix(in srgb,var(--red) 40%,transparent) 22px 23.5px,transparent 23.5px),repeating-linear-gradient(transparent 0 29px,color-mix(in srgb,var(--red) 14%,transparent) 29px 30px);background-position:0 0,0 14px;clip-path:${TORN};filter:drop-shadow(0 10px 12px rgba(0,0,0,.12));font-family:var(--ds);font-size:19px;line-height:30px}
.pg-w{position:relative}
.pg-w:nth-child(odd){transform:rotate(-1.4deg)}.pg-w:nth-child(even){transform:rotate(1.2deg)}
.tape{position:absolute;z-index:2;left:50%;top:-10px;width:76px;height:22px;margin-left:-38px;opacity:.88;transform:rotate(-3deg)}
.pg h3{font-family:var(--mk);font-weight:400;font-size:26px;line-height:32px;padding-left:16px}
.pg > p,.pg .row{padding-left:16px}
.big{font-family:var(--mk);font-size:42px;line-height:48px}
.pg .cal{margin:6px 0 0 12px;gap:0}
.pg .cal-h{font-family:var(--mono);font-size:12px;opacity:1;color:var(--ink-2);line-height:30px}
.pg .cal-d{height:30px;font-family:var(--hand);font-size:16px}
.pg .cal-d.is-day{color:var(--red)}
.pg .cal-d.is-day b{color:#fff;font-size:14px}
.pg .cal-d.is-day i{color:var(--red);font-size:30px}
.cd{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0 0 14px}
.cd-cell{padding:4px 0;background:var(--note);transform:rotate(-1.5deg);box-shadow:0 4px 8px -6px rgba(0,0,0,.4)}
.cd-cell:nth-child(even){transform:rotate(1.5deg)}
.cd-cell b{display:block;font-family:var(--mk);font-weight:400;font-size:26px;line-height:32px}
.cd-cell span{font-family:var(--hand);font-size:15px;line-height:20px;color:var(--ink-2)}
.mono{font-family:var(--mono);font-size:13px;line-height:30px;color:var(--ink-2)}
.todo{list-style:none;padding-left:16px}
.todo li{display:flex;gap:12px;align-items:baseline}
.todo time{min-width:52px;font-family:var(--mono);font-size:13px;color:var(--ink-2)}
.map-btn{display:inline-flex;align-items:center;gap:8px;min-height:48px;margin:12px 0 0 16px;padding:4px 20px 4px 14px;border:3px solid #222;border-radius:999px;background:#fff;color:#111;font-family:var(--mk);font-size:20px;text-decoration:none;box-shadow:3px 4px 0 #222;transition:transform .2s ease,box-shadow .2s ease,background .2s ease}
.map-btn svg{width:22px;height:22px}
.map-btn:hover{background:var(--hl);transform:translate(-1px,-2px);box-shadow:4px 6px 0 #222}
.map-btn:active{transform:translate(2px,3px);box-shadow:1px 1px 0 #222}

/* ---------- Ảnh dán băng dính ---------- */
.snaps{display:grid;grid-template-columns:1fr 1fr;gap:22px 14px;margin-top:30px}
.snap{position:relative;padding:7px 7px 9px;background:#fff;box-shadow:0 12px 20px -14px rgba(0,0,0,.55),0 0 0 1px rgba(0,0,0,.05)}
.snap img{width:100%;aspect-ratio:3/4;object-fit:cover}
.snap:nth-child(4n+1){transform:rotate(-3deg)}.snap:nth-child(4n+2){transform:rotate(2.5deg);margin-top:18px}
.snap:nth-child(4n+3){transform:rotate(2deg)}.snap:nth-child(4n){transform:rotate(-2.5deg);margin-top:18px}
.snap .tape{width:58px;height:18px;margin-left:-29px}
.snap.wide{grid-column:span 2}
.snap.wide img{aspect-ratio:16/10}

/* ---------- Hồi âm trên giấy máy đánh chữ ---------- */
.sheet{position:relative;margin:30px 2px 0;padding:30px 18px 24px;background:#fff;background-image:repeating-linear-gradient(transparent 0 33px,rgba(0,0,0,.06) 33px 34px);box-shadow:0 18px 30px -22px rgba(0,0,0,.5),0 0 0 1px rgba(0,0,0,.07)}
.rsvp{gap:16px;font-family:var(--mono)}
.rsvp h3{font-family:var(--mk);font-weight:400;font-size:28px;line-height:1.15}
.rsvp label,.rsvp fieldset{font-size:14px;color:var(--ink)}
.rsvp legend{font-weight:600}
.rsvp input[type=text],.rsvp select,.rsvp textarea{min-height:46px;padding:10px 12px;border:2px solid #222;border-radius:10px;background:#fff;font-family:var(--mono);font-size:16px;color:var(--ink)}
.rsvp textarea{min-height:92px}
.rsvp input::placeholder,.rsvp textarea::placeholder{color:#6a6a6a}
.rsvp input[type=radio]{accent-color:#111;width:20px;height:20px}
.rsvp .opt{min-height:40px;font-family:var(--hand);font-size:17px}
.rsvp button[type=submit]{min-height:52px;margin-top:4px;border:3px solid #222;border-radius:999px;background:radial-gradient(circle at 40% 30%,var(--btn1),var(--btn2));color:#111;font-family:var(--mk);font-weight:400;font-size:22px;box-shadow:0 5px 0 #222;transition:transform .15s ease,box-shadow .15s ease}
.rsvp button[type=submit]:hover{transform:translateY(-2px);box-shadow:0 7px 0 #222}
.rsvp button[type=submit]:active{transform:translateY(4px);box-shadow:0 1px 0 #222}
.rsvp-status{font-family:var(--hand);font-size:17px;text-align:center}

/* ---------- Mừng cưới ---------- */
.giftb{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:58px;margin-top:26px;padding:6px;border:0;background:repeating-linear-gradient(135deg,var(--red) 0 10px,#fff 10px 15px,var(--blue) 15px 25px,#fff 25px 30px);box-shadow:0 12px 20px -14px rgba(0,0,0,.5)}
.giftb span{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:46px;background:var(--cream);color:#111;font-family:var(--mk);font-size:22px}
.giftb .ht{width:20px;height:20px;color:var(--red)}
.giftb:hover span,.giftb[aria-expanded="true"] span{background:var(--note)}
.gift-list{margin-top:14px}
.gift-note{font-family:var(--ds);font-size:19px;color:var(--ink-2)}
.gift-card{margin-top:14px;padding:16px;background:#fff;text-align:center;box-shadow:0 12px 24px -18px rgba(0,0,0,.5),0 0 0 1px rgba(0,0,0,.07)}
.gift-label{font-family:var(--mk);font-size:22px}
.gift-owner{font-family:var(--ds);font-size:19px}
.gift-bank{font-family:var(--mono);font-size:13px;color:var(--ink-2)}
.gift-qr{width:160px;height:160px;margin:10px auto}
.gift-copy{min-height:44px;font-family:var(--hand);font-size:16px;color:var(--ink)}

/* ---------- Cảm ơn ---------- */
.thx{margin-top:80px;padding:0 18px;text-align:center}
.thx > p{max-width:360px;margin:22px auto 0;font-family:var(--ds);font-size:20px;line-height:1.5;color:var(--ink-2)}
.thx .sig{font-family:var(--ds);font-size:26px;text-align:center;color:var(--ink)}
@media (prefers-reduced-motion:reduce){.tw-paper p{width:auto;white-space:normal}}
`;

const tape = (i: number) => `<span class="tape" style="background:var(--t${(i % 4) + 1})" aria-hidden="true"></span>`;

/** Bộ màu từng tông (id trong TEMPLATE_TONES); tông đầu là bản hồng gốc. */
const TONES: Record<string, string> = {
  hong: '--paper:#fdf4f6;--ink:#2a1d22;--ink-2:#5a4650;--note:#ffd6e2;--hl:#ffb8cf;--cream:#fff7f3;--red:#d6336c;--blue:#f08cae;--rose-d:#a8325c;--tw:#eba6b9;--tw-d:#cc7d95;--wood:#e8a1b4;--wood-d:#b8667f;--btn1:#fff6f8;--btn2:#fbd9e3;--pin-d:#c25a7d;--tv-hi:#f6c7d3;--tv-lo:#cf7f96;--tv-side:#fff0f4;--ch-bg:#3a1d27;--ch-fg:#ffb3c9;--leg:#8c4a5f;--t1:#f7a8c0;--t2:#c9a7e0;--t3:#e87fa1;--t4:#ffc9a8',
  trang: '--paper:#ffffff;--ink:#2b211e;--ink-2:#634a42;--note:#ffe4d8;--hl:#ffd3c0;--cream:#fffaf6;--red:#d1462d;--blue:#ffb497;--rose-d:#b23a24;--tw:#ffc4ab;--tw-d:#f2977a;--wood:#ffd0bd;--wood-d:#e48a6a;--btn1:#ffffff;--btn2:#ffe0d3;--pin-d:#e07a58;--tv-hi:#ffe3d6;--tv-lo:#f19878;--tv-side:#fff6f1;--ch-bg:#3a2420;--ch-fg:#ffd3c0;--leg:#a8604a;--t1:#ffc9b3;--t2:#ffdca8;--t3:#f7a98f;--t4:#ffd9e2',
  'tim-nhe': '--paper:#f9f7fd;--ink:#241f2e;--ink-2:#564d66;--note:#ece5f9;--hl:#e2d7f7;--cream:#fcfbfe;--red:#7a52c7;--blue:#c7b5ee;--rose-d:#64409f;--tw:#d6c8f2;--tw-d:#ab95dc;--wood:#dacdf4;--wood-d:#9a84cc;--btn1:#fdfcff;--btn2:#ece5f9;--pin-d:#8a6dcc;--tv-hi:#efe9fb;--tv-lo:#ad98dc;--tv-side:#f8f5fd;--ch-bg:#2c2340;--ch-fg:#e2d7f7;--leg:#7a68a3;--t1:#e2d7f7;--t2:#f9cada;--t3:#c3aeed;--t4:#cfe6f5',
};

/** Một chữ viết trên các tờ giấy nhớ treo dây; dây cong vẽ bằng SVG. */
function notes(word: string) {
  const chars = Array.from(word);
  return `<div class="notes" role="img" aria-label="${word}"><svg viewBox="0 0 400 44" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 4C120 30 280 30 400 4" fill="none" stroke="#9a9a9a" stroke-width="1.2"/></svg>${chars
    .map((c, i) => (c === ' ' ? '<span style="width:10px"></span>' : `<span class="sn" aria-hidden="true" style="--r:${((i * 37) % 9) - 4}deg;--d:${(-i * 0.6).toFixed(1)}s">${c}</span>`))
    .join('')}</div>`;
}

/** Một dòng trên giấy máy đánh chữ: gõ từng ký tự nếu đủ ngắn, dài quá thì hiện luôn và cho xuống dòng. */
function typed(text: string, delay: number) {
  const n = Array.from(text.replace(/&amp;/g, '&')).length;
  return n > 30
    ? `<p class="free">${text}</p>`
    : `<p style="--n:${n};--t:${(n * 0.06).toFixed(2)}s;--d:${delay.toFixed(2)}s">${text}</p>`;
}

const KEYS = `<div class="tw-keys" aria-hidden="true">${[10, 9, 8].map((k) => `<div>${'<i></i>'.repeat(k)}</div>`).join('')}<div><i class="sp"></i></div></div>`;
const ANTENNA = `<svg class="ant" viewBox="0 0 110 56" aria-hidden="true" focusable="false"><path d="M55 54L18 4M55 54L94 2" stroke="#333" stroke-width="2.4" stroke-linecap="round"/><circle cx="18" cy="4" r="3" fill="#333"/><circle cx="94" cy="2" r="3" fill="#333"/><ellipse cx="55" cy="52" rx="14" ry="6" style="fill:var(--leg)"/></svg>`;

export function renderThuMayChuHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const g = v.groom;
  /** Khách chưa có tên riêng (hoặc bản xem thử) thì gọi chung là Quý khách, vì thiệp gửi cho nhiều người. */
  const guest = /^(bạn|quý khách)$/i.test(v.guest) ? 'Quý khách' : v.guest;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const q = photoQueue(v, [v.photos.hero]);
  const heroP = v.photos.hero || q.next();
  const tvPhotos = q.take(5);
  const snaps = q.take(7);
  const dots = v.hasDate ? `${v.day}.${v.month}.${v.yearStr}` : '';
  const lunar = v.lunar.replace(/^\(|\)$/g, '');
  const par = (x: typeof g) => [x.father && `Ông ${x.father}`, x.mother && `Bà ${x.mother}`].filter(Boolean).join('<br/>');

  const lines = ['Kính gửi', `${guest},`, 'tụi mình sắp cưới rồi!', `— ${g.name} &amp; ${b.name}`];
  let at = 1.6;
  const paper = lines
    .map((t) => {
      const html = typed(t, at);
      at += Array.from(t).length * 0.06 + 0.35;
      return html;
    })
    .join('');

  const cover = `<div class="intro" data-cover role="dialog" aria-modal="true" aria-labelledby="tm-cv">
  <div class="intro-in">
    ${notes('wedding')}
    <div class="tw">
      <div class="tw-paper"><figure class="tw-pol">${tape(2)}${img(heroP, alt, '', true)}<figcaption>${g.name} ${HEART} ${b.name}</figcaption></figure><div id="tm-cv">${paper}</div></div>
      <div class="tw-bar" aria-hidden="true"></div>
      <div class="tw-body">${KEYS}</div>
    </div>
    <p class="label">${DOODLE}<span>có một lá thư mời gửi tới ${guest}</span></p>
    <button type="button" class="key-btn" data-open>${HEART}Mở thư</button>
  </div>
</div>`;

  const pages: string[] = [];
  if (v.hasDate) {
    pages.push(`<h3>Khi nào?</h3><p class="big">${dots}</p><p>${v.time} · ${v.weekday}</p>${lunar ? `<p class="mono">${lunar}</p>` : ''}${calendarHtml(v)}${countdownHtml(v)}`);
  }
  if (v.venue || v.address) {
    pages.push(`<h3>Ở đâu?</h3><p>${v.venue}</p>${v.address ? `<p class="mono">${v.address}</p>` : ''}${v.mapUrl ? `<a class="map-btn" href="${v.mapUrl}" target="_blank" rel="noopener">${PIN}Xem chỉ đường<span class="sr"> (mở tab mới)</span></a>` : ''}`);
  }
  if (v.schedule.length) {
    pages.push(`<h3>Lịch trình</h3><ul class="todo">${v.schedule.map((r) => `<li><time>${r.time}</time><span>${r.title}</span></li>`).join('')}</ul>`);
  }
  if (v.quote) pages.push(`<h3>Lời nhắn</h3><p>${v.quote}</p>`);

  const body = `
<div class="page">
  <section class="sec" style="margin-top:28px" data-after-open aria-labelledby="tm-air">
    ${notes('thư mời')}
    <article class="air" data-anim="fadeInUp">
      <div class="air-in">
        <div class="air-top"><b id="tm-air">Par avion · Thư mời cưới</b>${dots ? `<i aria-hidden="true">No. ${v.day}${v.month}</i>` : ''}</div>
        ${heroP ? `<div class="post"><span class="stamp">${img(heroP, alt, '', true)}</span>${dots ? `<span class="pmark" aria-hidden="true">LOVE MAIL<br/>${dots}</span>` : ''}</div>` : dots ? `<div class="post"><span class="pmark" style="position:relative;left:0;bottom:0;margin:0 auto" aria-hidden="true">LOVE MAIL<br/>${dots}</span></div>` : ''}
        <p class="dear">Gửi ${guest} thân mến,</p>
        <p>Sau bao nhiêu mùa thương nhau, tụi mình là <mark>${g.fullName}</mark> và <mark>${b.fullName}</mark> đã quyết định về chung một nhà.</p>
        <p>Tụi mình viết lá thư này để mời ${guest} tới chung vui${dots ? ` vào ngày <mark>${dots}</mark>` : ''}. Có ${guest} ở đó, ngày vui sẽ trọn vẹn hơn nhiều.</p>
        ${par(g) || par(b) ? `<div class="fam"><div><h3>Nhà trai</h3>${par(g)}</div><div><h3>Nhà gái</h3>${par(b)}</div></div>` : ''}
        <p class="sig">Thương, ${g.name} ${HEART} ${b.name}</p>
      </div>
    </article>
  </section>

  ${tvPhotos.length ? `<section class="sec" aria-labelledby="tm-tv">
    <h2 class="h2" id="tm-tv" data-anim="fadeInUp">Vài thước phim <u>của tụi mình</u></h2>
    <div class="tv" data-anim="fadeInUp">
      ${ANTENNA}
      <div class="tv-box">
        <div class="tv-scr" data-fade role="region" aria-label="${alt}">${tvPhotos.map((s, i) => `<img src="${s}" alt="${alt} ${i + 1}" loading="lazy" decoding="async" />`).join('')}</div>
        <div class="tv-side" aria-hidden="true"><span class="ch">CH 01</span><span class="knob"></span><span class="knob"></span><span class="grill"></span></div>
      </div>
      <div class="legs" aria-hidden="true"><i></i><i></i></div>
    </div>
  </section>` : ''}

  ${pages.length ? `<section class="sec" aria-labelledby="tm-pg">
    <h2 class="h2" id="tm-pg" data-anim="fadeInUp">Những điều <u>cần nhớ</u></h2>
    <p class="label" data-anim="fadeInUp">${DOODLE}<span>xé ra dán tủ lạnh giúp tụi mình nha</span></p>
    <div class="pages">${pages.map((p, i) => `<div class="pg-w" data-anim="fadeInUp">${tape(i)}<div class="pg">${p}</div></div>`).join('')}</div>
  </section>` : ''}

  ${snaps.length ? `<section class="sec" aria-labelledby="tm-sn">
    <h2 class="h2" id="tm-sn" data-anim="fadeInUp">Dán vài tấm <u>ảnh kỷ niệm</u></h2>
    <div class="snaps">${snaps.map((s, i) => `<figure class="snap${i === snaps.length - 1 && snaps.length % 2 ? ' wide' : ''}" data-anim="fadeInUp">${tape(i + 1)}${img(s, alt)}</figure>`).join('')}</div>
  </section>` : ''}

  <section class="sec" aria-labelledby="tm-rs">
    <h2 class="h2" id="tm-rs" data-anim="fadeInUp">Viết thư <u>hồi âm</u></h2>
    <div class="sheet" data-anim="fadeInUp">${rsvpHtml(v, 'Xác nhận tham dự')}</div>
    ${v.gifts.length ? `<button type="button" class="giftb" data-anim="fadeInUp" data-gift-toggle aria-expanded="false" aria-controls="gift-list"><span>${HEART}Hộp mừng cưới</span></button><div class="gift-list" id="gift-list">${giftsHtml(v)}</div>` : ''}
  </section>

  <section class="thx" aria-labelledby="tm-thx">
    <h2 class="sr" id="tm-thx">Cảm ơn</h2>
    ${notes('cảm ơn')}
    <p data-anim="fadeInUp">Cảm ơn ${guest} đã đọc hết lá thư dài này. Rất mong được đón tiếp ${guest} trong ngày vui của tụi mình.</p>
    <p class="sig" data-anim="fadeInUp">${g.name} ${HEART} ${b.name}</p>
  </section>
</div>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: `:root{${TONES[toneOf(THU_MAY_CHU_ID, config.tone)]}}` + CSS, body, theme: THU_MAY_CHU_ID, cover, scripts: gsapScripts(GS_COVER, GS_INSIDE) });
}
