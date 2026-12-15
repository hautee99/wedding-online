import type { WeddingConfig } from '../types';
import { flora, FLORA_CSS } from './flora';
import { toneOf } from './ids';
import { buildView, calendarHtml, countdownHtml, documentHtml, giftsHtml, gsapScripts, HEART_PATH, img, photoQueue, rsvpHtml, svgUrl, type InviteView } from './shared';

/**
 * Mẫu Khối Men: thiệp cưới ghép từ những khối gạch men tráng gương xếp chồng như tường ốp. Nền là gạch men
 * khổ lớn trắng sứ, mạch rất mảnh, phủ một vệt sáng rộng như mặt men bóng; nội dung là các khối men vuông, chữ nhật to nhỏ xếp khít nhau
 * theo lưới: khối ảnh lớn, ba khối ngày/tháng/năm chồng lên nhau, khối tên, khối men màu xen khối trắng.
 * Mỗi khối có cạnh vát nổi, vệt sáng như mặt gương và rơi xuống xếp vào chỗ khi hiện ra.
 * Chữ in kiểu thiệp: Cormorant Garamond in hoa giãn chữ, tên viết Great Vibes, chữ thường Be Vietnam Pro.
 */
export const KHOI_MEN_ID = 'khoi-men';

const FONTS =
  'family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Great+Vibes&family=Be+Vietnam+Pro:wght@400;500;600';

/**
 * Tông men (id trong TEMPLATE_TONES['khoi-men']): nền luôn trắng sứ; --acc là men đậm cho chữ nhấn và nút
 * (đạt 4.5:1 trên trắng), --acc-l/--acc-m là men nhạt cho các khối màu (chữ trên đó dùng --ink).
 */
const TONES: Record<string, string> = {
  'xanh-bien': '--acc:#1b6690;--acc-d:#134d6e;--acc-l:#e3f2f9;--acc-m:#bfe1f0;--ink:#21303a;--ink-2:#55656f;--wall:#f3f8fb;--grout:#d6e5ed',
  'hong-dao': '--acc:#ad345c;--acc-d:#8a2547;--acc-l:#fbe7ee;--acc-m:#f6cddb;--ink:#3a2a31;--ink-2:#6e5962;--wall:#fcf6f8;--grout:#eedde4',
  'vang-mo': '--acc:#94560f;--acc-d:#73420a;--acc-l:#fdf1de;--acc-m:#f8ddb4;--ink:#35291c;--ink-2:#6b5b49;--wall:#fcf8f1;--grout:#ece2d2',
};

/**
 * Hoa văn men chìm trên gạch khổ lớn (180px): ở mỗi giao mạch một bông hoa tám cánh nét mảnh (bốn viên ghép
 * thành bông trọn), giữa viên một hạt thoi nhỏ. Vẽ bằng màu men của tông, rất nhạt để nền vẫn yên.
 */
function slabMotif(c: string): string {
  const petal = (cx: number, cy: number) => Array.from({ length: 8 }, (_, i) =>
    `<path transform='rotate(${i * 45} ${cx} ${cy})' d='M${cx} ${cy - 4}C${cx + 5} ${cy - 10} ${cx + 4} ${cy - 19} ${cx} ${cy - 22}C${cx - 4} ${cy - 19} ${cx - 5} ${cy - 10} ${cx} ${cy - 4}Z'/>`).join('');
  const corners = [[0, 0], [180, 0], [0, 180], [180, 180]];
  return svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'>
<g fill='none' stroke='${c}' stroke-width='.9' stroke-linejoin='round' opacity='.36'>
${corners.map(([x, y]) => `${petal(x, y)}<circle cx='${x}' cy='${y}' r='27' stroke-dasharray='1 3.2'/>`).join('')}
<path d='M90 82L98 90L90 98L82 90Z'/>
</g>
<g fill='${c}' opacity='.32'>${corners.map(([x, y]) => `<circle cx='${x}' cy='${y}' r='2'/>`).join('')}<circle cx='90' cy='90' r='1.6'/></g>
</svg>`);
}
const PAINT: Record<string, string> = { 'xanh-bien': '#3a86b0', 'hong-dao': '#c4537a', 'vang-mo': '#b7803a' };

const HEART = `<svg class="ht" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const PIN = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 22C9.6 19 5 14 5 9.6A7 7 0 0 1 19 9.6C19 14 14.4 19 12 22Z" fill="currentColor"/><circle cx="12" cy="9.6" r="2.6" fill="#fff"/></svg>`;

const CSS = `
:root{--serif:'Cormorant Garamond',serif;--sans:'Be Vietnam Pro',sans-serif;--script:'Great Vibes',cursive;--gold:#c2a165;--gold-l:#efe0bd;--gap:8px;--tile:180px;
  --slab:linear-gradient(color-mix(in srgb,var(--grout) 60%,transparent) 0 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--grout) 60%,transparent) 0 1px,transparent 1px);
  --sheen:linear-gradient(118deg,rgba(255,255,255,.75) 0%,rgba(255,255,255,0) 32%,rgba(255,255,255,0) 58%,rgba(255,255,255,.5) 74%,rgba(255,255,255,0) 92%)}
body{background:var(--motif) center/var(--tile) var(--tile),var(--sheen) fixed,var(--slab) center/var(--tile) var(--tile),var(--wall);color:var(--ink);font-family:var(--sans);font-size:16px;line-height:1.65}
::selection{background:var(--acc);color:#fff}
:focus-visible{outline:2px solid var(--acc);outline-offset:3px}
button{font:inherit;cursor:pointer}
.page{max-width:460px;margin:0 auto;padding:0 16px 56px;overflow:hidden}
.caps{font-family:var(--serif);font-weight:700;text-transform:uppercase;letter-spacing:.26em}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}

/* Khối men: cạnh vát nổi, vệt sáng gương; .tint là men màu nhạt, .deep là men đậm */
.blk{position:relative;overflow:hidden;border-radius:10px;background:#fff;box-shadow:0 0 0 1px color-mix(in srgb,var(--ink) 9%,transparent),0 10px 24px -18px color-mix(in srgb,var(--ink) 45%,transparent)}
.blk::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(160deg,rgba(255,255,255,.55),rgba(255,255,255,0) 38%)}
.blk.tint{background:var(--acc-l)}
.blk.deep{background:var(--acc);color:#fff;box-shadow:0 10px 24px -16px var(--acc-d)}
.blk.ph{padding:0;background:#fff}
.blk.ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:var(--gap)}
.grid>.blk{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:14px 12px;text-align:center}

/* ---------- Bìa: tường khối men xếp ---------- */
.intro{position:fixed;inset:0;z-index:60;overflow:hidden;background:var(--motif) center/var(--tile) var(--tile),var(--sheen),var(--slab) center/var(--tile) var(--tile),var(--wall);transition:opacity .7s ease .3s,visibility 0s linear 1s}
.is-open .intro{opacity:0;visibility:hidden;pointer-events:none}
.cv .card{padding:10px 10px 20px;text-align:center}
.cv .p{height:330px;overflow:hidden;border-radius:6px}
.cv .p img{width:100%;height:100%;object-fit:cover;object-position:50% 30%}
.cv .k{margin:18px 0 2px;color:var(--acc);font-size:12px;letter-spacing:.3em}
.cv-names{margin:0;font-family:var(--script);font-weight:400;font-size:40px;line-height:1.2;color:var(--acc)}
.cv-names i{margin:0 .2em;font-family:var(--serif);font-style:italic;font-weight:500;font-size:.55em;color:var(--ink-2)}
.cv-date{display:flex;justify-content:center;align-items:baseline;gap:10px;margin:10px 0 0;font-family:var(--serif);font-variant-numeric:lining-nums;color:var(--ink)}
.cv-date b{font-size:26px;font-weight:600;line-height:1}
.cv-date span{color:var(--acc);font-size:18px}
.cv-wd{margin:6px 0 0;color:var(--ink-2);font-size:12px}
.gs{position:relative;margin:16px auto 0;padding-top:14px;width:70%;--line:1}
.gs::before{content:"";position:absolute;left:0;right:0;top:0;height:1px;background:color-mix(in srgb,var(--ink) 14%,transparent);transform:scaleX(var(--line));transition:none}
@property --line{syntax:'<number>';inherits:true;initial-value:1}
.btn.beat .ht{animation:kmBeat 2.4s ease-in-out infinite}
@keyframes kmBeat{0%,40%,100%{transform:scale(1)}10%{transform:scale(1.3)}20%{transform:scale(1)}30%{transform:scale(1.2)}}
@media (prefers-reduced-motion:reduce){.btn.beat .ht{animation:none}}
.gs span{display:block;color:var(--ink-2);font-size:12px;letter-spacing:.22em}
.gs b{display:block;font-family:var(--script);font-weight:400;font-size:28px;line-height:1.25;color:var(--ink)}
.stage{position:absolute;left:50%;top:0;width:320px;margin-left:-160px;padding:20px 0;transform-origin:50% 0;transform:scale(var(--fit,1))}
.dt{font-family:var(--serif);font-weight:600;line-height:1;font-variant-numeric:lining-nums}
.dt b{display:block;font-size:34px;font-weight:600}
.dt span{display:block;margin-top:4px;font-family:var(--serif);font-weight:700;font-size:12px;letter-spacing:.18em;text-transform:uppercase}
.btn{position:relative;display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:52px;margin-top:var(--gap);padding:0 24px;border:0;border-radius:10px;background:var(--acc);color:#fff;font-family:var(--serif);font-weight:700;font-size:16px;letter-spacing:.26em;text-transform:uppercase;transition:background .2s,transform .2s}
.btn:hover{background:var(--acc-d)}
.btn:active{transform:translateY(1px)}
.btn .ht{width:15px;height:15px;color:#fff}

/* ---------- Bên trong ---------- */
.sec{margin-top:56px}
.hd{grid-column:1/-1;padding:4px 4px 6px;text-align:center;text-shadow:0 0 12px var(--wall),0 0 4px var(--wall)}
.kick{margin:0;color:var(--acc);font-size:12px}
.h2{margin:2px 0 0;font-family:var(--serif);font-weight:600;font-size:28px;line-height:1.2;color:var(--ink)}
.hero{padding-top:28px}
.hero .p{grid-column:1/-1;aspect-ratio:4/5}
.hero .p img{object-position:50% 28%}
.hero .nm{grid-column:1/-1;padding:18px 12px 14px!important}
.names{margin:0;font-family:var(--script);font-weight:400;font-size:48px;line-height:1.15;color:var(--acc)}
.names i{margin:0 .2em;font-family:var(--serif);font-style:italic;font-weight:500;font-size:.5em;color:var(--ink-2)}
.hero .dt{grid-column:span 1;min-height:84px}
.hero .wide2{grid-column:span 2}
.hero .lunar{grid-column:1/-1;margin:0;font-family:var(--serif);font-style:italic;font-size:17px;color:var(--ink-2)}
.txt{grid-column:1/-1;padding:26px 20px 24px!important}
.lead{max-width:340px;margin:0 auto;color:var(--ink-2)}
.quote{margin-top:10px!important;font-family:var(--serif);font-style:italic;font-size:18px;line-height:1.5}
.fam{grid-column:span 2;padding:18px 10px!important}
.fam span{display:block;color:var(--acc);font-size:12px;letter-spacing:.2em}
.fam p{margin:4px 0 0;font-size:14px;line-height:1.5}
.fam b{display:block;margin-top:4px;font-family:var(--script);font-weight:400;font-size:30px;line-height:1.2;color:var(--acc)}
.month{grid-column:1/-1;padding:20px 14px 16px!important;align-items:stretch!important}
.mt{display:flex;align-items:baseline;justify-content:space-between;margin:0 6px 10px}
.mt b{font-family:var(--serif);font-weight:700;font-size:22px;letter-spacing:.14em;text-transform:uppercase;color:var(--acc)}
.mt span{font-family:var(--serif);font-weight:700;font-size:16px;letter-spacing:.2em;color:var(--ink-2)}
.cal{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center}
.cal-h{padding-bottom:6px;font-family:var(--serif);font-weight:700;font-size:13px;letter-spacing:.08em;color:var(--ink-2)}
.cal-d{position:relative;display:grid;place-items:center;height:38px;border-radius:50%;font-family:var(--serif);font-weight:600;font-size:18px;color:var(--ink)}
.cal-d.is-day{width:38px;margin:0 auto;background:var(--acc)}
.cal-d.is-day i{display:none}
.cal-d b{position:relative}
.cal-d.is-day b{color:#fff;font-weight:700}
.cd{grid-column:1/-1;display:grid;grid-template-columns:repeat(4,1fr);gap:var(--gap)}
.cd-cell{display:grid;gap:4px;padding:14px 0 12px;border-radius:10px;text-align:center;background:#fff;box-shadow:0 0 0 1px color-mix(in srgb,var(--ink) 9%,transparent),0 10px 24px -18px color-mix(in srgb,var(--ink) 45%,transparent)}
.cd-cell b{display:block;font-family:var(--serif);font-weight:600;font-size:32px;line-height:1;color:var(--acc)}
.cd-cell span{color:var(--ink-2);font-family:var(--serif);font-weight:700;font-size:12px;letter-spacing:.16em;text-transform:uppercase}
.ev h3{margin:6px 0 0;font-family:var(--serif);font-weight:700;font-size:25px;line-height:1.25}
.ev .addr{margin:6px 0 0;color:var(--ink-2);font-size:15px}
.ev .when{margin:8px 0 0;font-family:var(--serif);font-style:italic;font-size:18px}
.hr{grid-column:span 2;padding:14px 10px!important}
.hr time{display:block;font-family:var(--serif);font-weight:700;font-size:24px;line-height:1.1;color:var(--acc)}
.hr span{display:block;margin-top:2px;font-size:14px;line-height:1.4}
.hr.deep span{color:#fff}
.hr.full{grid-column:1/-1}
.map-btn{display:inline-flex;align-items:center;gap:8px;min-height:46px;margin-top:16px;padding:0 22px;border:1px solid var(--acc);border-radius:12px;color:var(--acc);font-family:var(--serif);font-weight:700;font-size:14px;letter-spacing:.2em;text-transform:uppercase;text-decoration:none;transition:background .2s,color .2s}
.map-btn svg{width:18px;height:18px}
.map-btn:hover{background:var(--acc);color:#fff}
.album{grid-auto-rows:84px;grid-auto-flow:dense}
.album .ph{grid-column:span 2;grid-row:span 2}
.album .ph.w{grid-column:1/-1;grid-row:span 3}
.album .ph.t{grid-row:span 3}
.album .tile{grid-column:span 2;grid-row:span 1}
.album .tile .kick{color:var(--ink)}
.note{grid-column:1/-1;padding:24px 18px 22px!important;align-items:stretch!important;text-align:left!important}
.rsvp h3{margin:0 0 4px;font-family:var(--serif);font-weight:600;font-size:26px;text-align:center}
.rsvp label,.rsvp fieldset{font-size:15px;color:var(--ink)}
.rsvp legend{font-weight:600}
.rsvp input[type=text],.rsvp select,.rsvp textarea{min-height:46px;border:1px solid color-mix(in srgb,var(--acc) 40%,#c9ced8);border-radius:10px;background:#fff;font-family:var(--sans);font-size:16px;color:var(--ink)}
.rsvp input[type=text]:focus-visible,.rsvp select:focus-visible,.rsvp textarea:focus-visible{outline:2px solid var(--acc);outline-offset:1px}
.rsvp input[type=radio]{accent-color:var(--acc)}
.rsvp .opt{min-height:36px}
.rsvp button[type=submit]{min-height:50px;border-radius:10px;background:var(--acc);color:#fff;font-family:var(--serif);font-weight:700;font-size:16px;letter-spacing:.24em;text-transform:uppercase}
.rsvp button[type=submit]:hover{background:var(--acc-d)}
.giftb{margin-top:var(--gap)}
.gift-list{margin-top:var(--gap)}
.gift-note{color:var(--ink-2)}
.gift-card{margin-top:var(--gap);padding:22px 16px;text-align:center}
.gift-label{margin:0;color:var(--acc);font-family:var(--serif);font-weight:700;font-size:13px;letter-spacing:.24em;text-transform:uppercase}
.gift-owner{margin:6px 0 0;font-family:var(--serif);font-weight:700;font-size:21px}
.gift-bank{margin:4px 0 0;color:var(--ink-2)}
.gift-qr{width:168px;height:168px;margin:12px auto 0}
.gift-copy{min-height:44px;color:var(--ink)}
.thx p{max-width:330px;margin:10px auto 0;color:var(--ink-2)}
.sign{margin-top:8px!important;font-family:var(--script);font-size:38px;line-height:1.3;color:var(--acc)!important}
.sign .ht{width:16px;height:16px;vertical-align:4px;color:var(--gold)}
/* Vệt sáng lướt qua mặt men một lần khi khối vào chỗ */
.blk::before{content:"";position:absolute;inset:0;z-index:2;border-radius:inherit;pointer-events:none;opacity:0;background:linear-gradient(110deg,transparent 35%,rgba(255,255,255,.75) 50%,transparent 65%) no-repeat;background-size:250% 100%;background-position:150% 0}
.blk.deep::before{background-image:linear-gradient(110deg,transparent 35%,rgba(255,255,255,.35) 50%,transparent 65%)}
.blk.lit::before{animation:kmGlint 1.3s ease-out both}
@keyframes kmGlint{0%{opacity:1;background-position:150% 0}100%{opacity:1;background-position:-60% 0}}
.cd-cell b{perspective:300px}
.cd-cell b.flip{animation:kmFlip .45s ease}
@keyframes kmFlip{0%{transform:rotateX(0)}50%{transform:rotateX(-75deg);opacity:.35}100%{transform:rotateX(0)}}
@media (prefers-reduced-motion:reduce){.blk.lit::before,.cd-cell b.flip{animation:none}}
`;

/** Thu nhỏ bức tường khối men cho vừa màn hình thấp và căn giữa theo chiều dọc. */
const FIT_JS = `<script>
(function(){
  var stage=document.querySelector('.intro .stage'); if(!stage) return;
  function fit(){ stage.style.setProperty('--fit',1); var s=Math.min(1,(window.innerHeight-8)/stage.offsetHeight,(window.innerWidth-16)/320); stage.style.setProperty('--fit',s.toFixed(3)); stage.style.top=Math.max(0,(window.innerHeight-stage.offsetHeight*s)/2)+'px'; }
  fit(); window.addEventListener('resize',fit); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fit);
})();
</script>`;

/** Các khối rơi xuống và nảy nhẹ khi xếp vào chỗ. */
/**
 * Bìa: các khối rơi xuống xếp vào chỗ, ảnh lùi nhẹ về khung, số ngày/tháng/năm đếm lên, rồi một vệt sáng
 * lướt qua mặt men. Bấm "Mở thiệp" thì các khối trượt xuống tách ra trước khi bìa mờ đi.
 */
const GS_COVER = `
var card=take('.cv .card')[0], btn=take('.intro .btn')[0];
take('.cv .card>*');
var tl=gsap.timeline({delay:.15});
if(card) tl.from(card,fx({opacity:0,y:90,scale:.9,duration:1.1,ease:'expo.out'}));
$('.cv .p').forEach(function(p){ tl.fromTo(p,{clipPath:'inset(100% 0 0 0 round 6px)'},{clipPath:'inset(0% 0 0 0 round 6px)',duration:1.1,ease:'power4.inOut',clearProps:'clipPath'},.25); });
$('.cv .p img').forEach(function(im){ tl.fromTo(im,{scale:1.3},{scale:1,duration:2.2,ease:'power3.out',clearProps:'transform'},.25); });
$('.cv .k').forEach(function(k){ tl.from(k,fx({opacity:0,letterSpacing:'.9em',duration:1,ease:'power3.out'}),.9); });
$('.cv-names').forEach(function(n){ tl.fromTo(n,{clipPath:'inset(-20% 100% -20% 0)'},{clipPath:'inset(-20% 0% -20% 0)',duration:1.5,ease:'power2.inOut',clearProps:'clipPath'},1); });
$('.cv-date').forEach(function(d){ tl.from(d.children,fx({opacity:0,y:24,duration:.6,ease:'back.out(2)',stagger:.08}),1.4); });
$('.cv-date b').forEach(function(b){ var t=b.textContent, n=parseInt(t,10); if(isNaN(n))return; var o={v:n>100?n-27:0}; tl.to(o,{v:n,duration:1.3,ease:'power2.out',onUpdate:function(){ var s=String(Math.round(o.v)); while(s.length<t.length)s='0'+s; b.textContent=s; },onComplete:function(){ b.textContent=t; }},1.4); });
tl.from('.cv-wd',fx({opacity:0,y:12,duration:.6,ease:'power3.out'}),1.8);
$('.cv .gs').forEach(function(g){ tl.fromTo(g,{'--line':0},{'--line':1,duration:.8,ease:'power2.inOut'},1.9); tl.from(g.children,fx({opacity:0,y:16,duration:.7,ease:'power3.out',stagger:.12}),2); });
if(btn) tl.from(btn,fx({opacity:0,y:40,duration:.8,ease:'back.out(1.8)',onComplete:function(){ btn.classList.add('beat'); }}),2.2);
tl.call(function(){ if(card) card.classList.add('lit'); },null,2.5);
$('[data-open]').forEach(function(b){ b.addEventListener('click',function(){ btn&&btn.classList.remove('beat'); tl.progress(1); gsap.to(btn,{y:60,opacity:0,duration:.4,ease:'power2.in'}); gsap.to(card,{y:-30,scale:.86,opacity:0,duration:.7,ease:'power3.in',delay:.08}); }); });
`;
/**
 * Bên trong: mỗi nhóm khối bật lên từ dưới (phóng nhẹ, nảy nhẹ) khi cuộn tới rồi loé sáng; ảnh mở như rèm
 * từ dưới lên và trôi chậm khi cuộn; tiêu đề mục giãn chữ; lịch gợn sóng toả ra từ ngày cưới; khung giờ
 * trượt vào từ hai bên; ô đếm ngược bật lên.
 */
const GS_INSIDE = `
$('.page .hd').forEach(function(h){ h.setAttribute('data-gs-done',''); var tl=gsap.timeline({scrollTrigger:st(h)}); tl.from($('.kick',h),fx({opacity:0,letterSpacing:'.9em',duration:.9,ease:'power3.out'})).from($('.h2',h),fx({opacity:0,y:28,duration:.8,ease:'power3.out'}),.15); });
$('.grid').forEach(function(g){ if(g.closest('.intro'))return; var bs=$(':scope>.blk:not(.ph):not(.hr),:scope>.cd',g); if(!bs.length)return; bs.forEach(function(b){ b.setAttribute('data-gs-done',''); }); gsap.from(bs,fx({opacity:0,y:60,scale:.92,duration:.85,ease:'back.out(1.5)',stagger:.1,scrollTrigger:st(g),onComplete:function(){ bs.forEach(function(b,i){ setTimeout(function(){ if(b.classList.contains('blk')) b.classList.add('lit'); },i*90); }); }})); });
$('.page .blk.ph').forEach(function(b){ b.setAttribute('data-gs-done',''); gsap.fromTo(b,{clipPath:'inset(100% 0 0 0 round 10px)'},{clipPath:'inset(0% 0 0 0 round 10px)',duration:1.1,ease:'power4.inOut',scrollTrigger:st(b),clearProps:'clipPath'}); var im=b.querySelector('img'); if(!im)return; gsap.fromTo(im,{yPercent:-6,scale:1.16},{yPercent:6,scale:1.16,ease:'none',scrollTrigger:{trigger:b,start:'top bottom',end:'bottom top',scrub:.6}}); });
$('.hr').forEach(function(h,i){ h.setAttribute('data-gs-done',''); gsap.from(h,fx({opacity:0,x:(i%2?60:-60),duration:.8,ease:'power3.out',delay:(i%2)*.08,scrollTrigger:st(h),onComplete:function(){ h.classList.add('lit'); }})); });
$('.cd').forEach(function(c){ gsap.from($('.cd-cell',c),fx({opacity:0,scale:.5,duration:.7,ease:'back.out(2)',stagger:.1,scrollTrigger:st(c)})); });
$('.cal').forEach(function(c){ var ds=$('.cal-d',c); if(!ds.length)return; var k=ds.findIndex(function(d){ return d.classList.contains('is-day'); }); gsap.from(ds,fx({opacity:0,scale:.3,duration:.5,ease:'back.out(2)',stagger:{each:.022,from:k<0?'start':k,grid:'auto'},scrollTrigger:st(c)})); });
$('.cal-d.is-day').forEach(function(d){ gsap.fromTo(d,{boxShadow:'0 0 0 0 color-mix(in srgb,var(--acc) 50%,transparent)'},{boxShadow:'0 0 0 14px color-mix(in srgb,var(--acc) 0%,transparent)',duration:1.4,repeat:-1,repeatDelay:.6,ease:'power2.out',delay:1.2,scrollTrigger:st(d)}); });
`;

/** Số đếm ngược lật xuống một nhịp mỗi khi đổi. */
const FLIP_JS = `<script>
(function(){
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  [].forEach.call(document.querySelectorAll('.cd [data-cd]'),function(b){
    var last=b.textContent;
    new MutationObserver(function(){ if(b.textContent===last) return; last=b.textContent; b.classList.remove('flip'); void b.offsetWidth; b.classList.add('flip'); }).observe(b,{childList:true,characterData:true,subtree:true});
  });
})();
</script>`;

export function renderKhoiMenHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const g = v.groom;
  const b = v.bride;
  const guest = /^(bạn|quý khách)$/i.test(v.guest) ? 'Quý khách' : v.guest;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const q = photoQueue(v, [v.photos.hero]);
  const heroP = v.photos.hero || q.next();
  const insideP = q.next() || heroP;
  const album = q.take(5);
  const dots = v.hasDate ? `${v.day}.${v.month}.${v.yearStr}` : '';
  const lunar = v.lunar.replace(/^\(|\)$/g, '');
  const tone = toneOf(KHOI_MEN_ID, config.tone);


  const cover = `<div class="intro" data-cover role="dialog" aria-modal="true" aria-labelledby="km-cv-t">
  <div class="stage">
    <div class="cv">
      <div class="blk card">
        <div class="p">${img(heroP, alt, '', true)}</div>
        <p class="k caps">Thiệp mời cưới</p>
        <h2 class="cv-names" id="km-cv-t">${g.name}<i>&amp;</i>${b.name}</h2>
        ${v.hasDate ? `<p class="cv-date"><b>${v.day}</b><span aria-hidden="true">·</span><b>${v.month}</b><span aria-hidden="true">·</span><b>${v.yearStr}</b></p><p class="cv-wd caps">${v.weekday}${v.time ? ` · ${v.time}` : ''}</p>` : ''}
        <p class="gs"><span class="caps">Trân trọng kính mời</span><b>${guest}</b></p>
      </div>
    </div>
    <button type="button" class="btn" data-open>${HEART}Mở thiệp</button>
    ${flora('fl-tl')}${flora('fl-br flip')}
  </div>
</div>`;

  const head = (k: string, t: string, id: string, _cls = '') =>
    `<div class="hd"><p class="kick caps">${k}</p><h2 class="h2" id="${id}">${t}</h2></div>`;

  const famHtml = (p: InviteView['groom'], side: string, cls: string) =>
    `<div class="blk fam${cls}"><span class="caps">${side}</span>${p.father ? `<p>Ông ${p.father}</p>` : ''}${p.mother ? `<p>Bà ${p.mother}</p>` : ''}<b>${p.name}</b></div>`;

  // Xếp khít 4 cột: ảnh ngang | 2×2 trái + 2×3 phải | 2×2 trái + khối chữ phải | ảnh ngang
  const ALB = ['w', '', 't', '', 'w'];
  const shots = album.map((src, i) => `<figure class="blk ph ${ALB[i] ?? ''}">${img(src, alt)}</figure>`);
  if (shots.length >= 4) shots.splice(4, 0, `<div class="blk tint tile"><p class="kick caps">Kỷ niệm</p></div>`);

  const hours = v.schedule
    .map((r, i, a) => `<div class="blk hr${a.length % 2 && i === a.length - 1 ? ' full' : ''}"><time>${r.time}</time><span>${r.title}</span></div>`)
    .join('');

  const body = `
<div class="page">
  <section class="hero grid" aria-labelledby="km-names">
    <div class="blk ph p">${img(insideP, alt, '', true)}</div>
    <div class="blk nm"><h1 class="names" id="km-names">${g.name}<i>&amp;</i>${b.name}</h1></div>
    ${v.hasDate ? `<div class="blk deep dt"><b>${v.day}</b><span>Ngày</span></div><div class="blk dt"><b>${v.month}</b><span>Tháng</span></div><div class="blk dt wide2"><b>${v.yearStr}</b><span>${v.weekday}</span></div>` : ''}
    ${lunar || v.time ? `<div class="blk txt" style="padding:14px 12px!important"><p class="lunar">${v.time ? `Hôn lễ lúc ${v.time}` : ''}${v.time && lunar ? ' · ' : ''}${lunar ? `${lunar.charAt(0).toUpperCase()}${lunar.slice(1)}` : ''}</p></div>` : ''}
  </section>

  <section class="sec grid" aria-labelledby="km-inv-t">
    ${head('Thư mời', 'Trân trọng kính mời', 'km-inv-t', ' tint')}
    <div class="blk txt"><p class="lead">${guest} tới chung vui trong ngày trọng đại của hai gia đình.</p>${v.quote ? `<p class="lead quote">“${v.quote}”</p>` : ''}</div>
    ${famHtml(g, 'Nhà trai', '')}${famHtml(b, 'Nhà gái', '')}
  </section>

  ${v.hasDate ? `<section class="sec grid" aria-labelledby="km-day-t">
    ${head('Ngày lành', 'Ngày chung đôi', 'km-day-t')}
    <div class="blk month"><p class="mt"><b>Tháng ${v.month}</b><span>${v.yearStr}</span></p>${calendarHtml(v)}</div>
    ${countdownHtml(v)}
  </section>` : ''}

  <section class="sec grid" aria-labelledby="km-ev-t">
    ${head('Tiệc cưới', 'Hẹn gặp ở bữa tiệc', 'km-ev-t', ' tint')}
    <article class="blk txt ev">
      <p class="kick caps">${v.hasDate ? `${v.weekday} · ${dots}` : 'Sắp công bố'}</p>
      <h3>${v.venue || 'Địa điểm sắp công bố'}</h3>
      ${v.address ? `<p class="addr">${v.address}</p>` : ''}
      ${v.time ? `<p class="when">Đón khách lúc ${v.time}</p>` : ''}
      ${v.mapUrl ? `<a class="map-btn" href="${v.mapUrl}" target="_blank" rel="noopener">${PIN}Xem chỉ đường<span class="sr"> (mở tab mới)</span></a>` : ''}
    </article>
    ${hours}
  </section>

  ${shots.length ? `<section class="sec grid album" aria-labelledby="km-al-t">
    ${head('Album', 'Những ngày đáng nhớ', 'km-al-t')}
    ${shots.join('')}
  </section>` : ''}

  <section class="sec grid" aria-labelledby="km-rs-t">
    ${head('Hồi âm', 'Xác nhận tham dự', 'km-rs-t', ' tint')}
    <div class="blk note">${rsvpHtml(v, 'Gửi lời hồi âm')}</div>
  </section>
  ${v.gifts.length ? `<button type="button" class="btn giftb" data-gift-toggle aria-expanded="false" aria-controls="gift-list">${HEART}Hộp mừng cưới</button><div class="gift-list" id="gift-list">${giftsHtml(v).replace(/class="gift-card"/g, 'class="gift-card blk"')}</div>` : ''}

  <section class="sec grid thx" aria-labelledby="km-thx-t">
    <div class="blk txt">
      <h2 class="h2" id="km-thx-t">Hẹn gặp ${guest}</h2>
      <p>Sự hiện diện của ${guest} là niềm vinh hạnh cho gia đình chúng tôi. Xin chân thành cảm ơn!</p>
      <p class="sign">${g.name} ${HEART} ${b.name}</p>
    </div>
  </section>
</div>`;

  return documentHtml({
    title: `${g.name} &amp; ${b.name} - Thiệp cưới`,
    fonts: FONTS,
    css: `:root{${TONES[tone] ?? TONES['xanh-bien']};--motif:${slabMotif(PAINT[tone] ?? PAINT['xanh-bien'])}}` + CSS + FLORA_CSS + `.stage .fl-tl{top:-14px;left:-36px;--fl-w:150px}.stage .fl-br{bottom:84px;right:-36px;--fl-w:118px}`,
    body,
    theme: KHOI_MEN_ID,
    cover,
    scripts: FIT_JS + FLIP_JS + gsapScripts(GS_COVER, GS_INSIDE),
  });
}
