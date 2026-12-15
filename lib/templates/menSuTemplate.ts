import type { WeddingConfig } from '../types';
import { flora, FLORA_CSS } from './flora';
import { toneOf } from './ids';
import { buildView, calendarHtml, countdownHtml, documentHtml, giftsHtml, gsapScripts, HEART_PATH, img, photoQueue, rsvpHtml, svgUrl, type InviteView } from './shared';

/**
 * Mẫu Men Sứ: thiệp cưới như bức tranh sứ tráng men ốp trên tường gạch men trắng. Nền là gạch men trắng sứ vẽ
 * hoa lam (bốn góc gạch ghép thành bông hoa ở mạch vữa), mặt men bóng có vệt sáng lướt qua như tráng gương.
 * Bìa là tấm tranh sứ viền vàng kim, ảnh cưới trong khung vòm vẽ hoa sen; bên trong là những chiếc đĩa sứ:
 * ảnh cưới giữa vành cánh hoa, các thẻ sứ trắng viền chỉ màu men và vàng, album là những viên gạch ảnh.
 * Chữ in kiểu thiệp: Cormorant Garamond in hoa giãn chữ, tên viết Great Vibes, chữ thường Be Vietnam Pro.
 */
export const MEN_SU_ID = 'men-su';

const FONTS =
  'family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Great+Vibes&family=Be+Vietnam+Pro:wght@400;500;600';

/**
 * Tông màu men (id trong TEMPLATE_TONES['men-su']): luôn nền trắng sứ, chỉ đổi màu vẽ men (--acc).
 * Chữ dùng --ink/--acc trên nền trắng (đạt 4.5:1); vàng kim chỉ dùng cho nét viền.
 */
const TONES: Record<string, { vars: string; paint: string }> = {
  'lam-su': { paint: '#2b5cab', vars: '--acc:#1f4f9c;--acc-d:#173d7a;--acc-l:#e3ebf7;--ink:#26303f;--ink-2:#5a6377;--wall:#f4f6f9;--grout:#dde3ec' },
  'hong-men': { paint: '#c4537a', vars: '--acc:#ad345c;--acc-d:#8a2547;--acc-l:#f9e3ea;--ink:#3a2a31;--ink-2:#6e5962;--wall:#fbf5f6;--grout:#efdfe4' },
  'xanh-ngoc': { paint: '#3c8f7e', vars: '--acc:#2c7767;--acc-d:#205a4e;--acc-l:#dff0eb;--ink:#24332f;--ink-2:#566a65;--wall:#f3f8f6;--grout:#dbe8e4' },
};

/**
 * Viên gạch men 120px kiểu hoa lam: bông hoa tám cánh giữa viên, bốn phần tư bông hoa ở bốn góc (ghép bốn viên
 * thành bông trọn ở mạch vữa), lá nhỏ chéo góc và đường chỉ viền gạch.
 */
function rosette(cx: number, cy: number, r: number, w: number): string {
  const petals = Array.from({ length: 8 }, (_, i) =>
    `<path transform='rotate(${i * 45} ${cx} ${cy})' d='M${cx} ${cy - r * 0.18}C${cx + r * 0.32} ${cy - r * 0.5} ${cx + r * 0.2} ${cy - r * 0.92} ${cx} ${cy - r}C${cx - r * 0.2} ${cy - r * 0.92} ${cx - r * 0.32} ${cy - r * 0.5} ${cx} ${cy - r * 0.18}Z'/>`).join('');
  return `<g stroke-width='${w}'>${petals}<circle cx='${cx}' cy='${cy}' r='${r * 1.12}' stroke-width='${w * 0.7}'/></g><circle cx='${cx}' cy='${cy}' r='${r * 0.14}' fill='currentColor' stroke='none'/>`;
}
const tile = (c: string) =>
  svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' color='${c}'>
<rect width='120' height='120' fill='#fff'/>
<g fill='none' stroke='${c}' stroke-linecap='round' stroke-linejoin='round' opacity='.46'>
${rosette(60, 60, 20, 1.1)}
${[[0, 0], [120, 0], [0, 120], [120, 120]].map(([x, y]) => rosette(x, y, 24, 1.1)).join('')}
<g stroke-width='.9'>${[45, 135, 225, 315].map((a) => `<path transform='rotate(${a} 60 60)' d='M60 26Q66 20 60 12Q54 20 60 26ZM60 26V34'/>`).join('')}</g>
<rect x='3' y='3' width='114' height='114' rx='2' stroke-width='.6' stroke-dasharray='1 3'/>
</g>
<rect x='.5' y='.5' width='119' height='119' fill='none' stroke='#8a94a6' stroke-opacity='.18'/>
</svg>`);

const HEART = `<svg class="ht" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;

/** Bông sen vẽ men, nét bút lông: ba cánh lớn, hai cánh bên, lá và cuống uốn. */
const LOTUS = `<svg class="lotus" viewBox="0 0 160 70" aria-hidden="true" focusable="false"><g fill="none" style="stroke:var(--paint)" stroke-linecap="round" stroke-linejoin="round">
<path d="M80 8C70 20 70 36 80 48C90 36 90 20 80 8Z" stroke-width="1.6"/><path d="M80 48C66 42 58 30 58 18C68 22 76 32 80 48Z" stroke-width="1.4"/><path d="M80 48C94 42 102 30 102 18C92 22 84 32 80 48Z" stroke-width="1.4"/>
<path d="M80 48C62 50 48 42 42 32C54 32 68 38 80 48Z" stroke-width="1.2"/><path d="M80 48C98 50 112 42 118 32C106 32 92 38 80 48Z" stroke-width="1.2"/>
<path d="M80 20V40M74 24Q77 34 80 44M86 24Q83 34 80 44" stroke-width=".7" opacity=".7"/>
<path d="M4 58Q40 50 80 60Q120 50 156 58" stroke-width="1"/><path d="M22 60Q30 46 46 52Q34 54 22 60ZM138 60Q130 46 114 52Q126 54 138 60Z" stroke-width="1.1"/>
</g><g style="fill:var(--paint)"><circle cx="80" cy="62" r="2.2"/><circle cx="66" cy="58" r="1.3"/><circle cx="94" cy="58" r="1.3"/></g></svg>`;

/** Nét ngăn đoạn: chỉ vàng hai bên, hạt men ở giữa. */
const ORN = `<svg class="orn" viewBox="0 0 200 14" aria-hidden="true" focusable="false"><path d="M10 7H84M116 7H190" fill="none" stroke="var(--gold)" stroke-width="1"/><path d="M100 1l6 6-6 6-6-6z" fill="none" style="stroke:var(--paint)" stroke-width="1.2"/><circle cx="100" cy="7" r="1.8" style="fill:var(--paint)"/><circle cx="90" cy="7" r="1.4" fill="var(--gold)"/><circle cx="110" cy="7" r="1.4" fill="var(--gold)"/></svg>`;

const PIN = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 22C9.6 19 5 14 5 9.6A7 7 0 0 1 19 9.6C19 14 14.4 19 12 22Z" fill="currentColor"/><circle cx="12" cy="9.6" r="2.6" fill="#fff"/></svg>`;

const CSS = `
:root{--serif:'Cormorant Garamond',serif;--sans:'Be Vietnam Pro',sans-serif;--script:'Great Vibes',cursive;--gold:#c2a165;--gold-l:#efe0bd;
  --glaze:linear-gradient(160deg,#fff 0%,#fdfdfd 38%,#f4f6f8 62%,#fff 78%,#f1f3f6 100%)}
body{background:var(--wall) var(--tile);background-size:120px 120px;color:var(--ink);font-family:var(--sans);font-size:16px;line-height:1.65}
body::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(115deg,rgba(255,255,255,.55) 0%,rgba(255,255,255,0) 28%,rgba(255,255,255,.35) 46%,rgba(255,255,255,0) 64%,rgba(255,255,255,.4) 100%)}
::selection{background:var(--acc);color:#fff}
:focus-visible{outline:2px solid var(--acc);outline-offset:3px}
button{font:inherit;cursor:pointer}
.page{max-width:460px;margin:0 auto;padding:0 18px 56px;overflow:hidden}
.caps{font-family:var(--serif);font-weight:700;text-transform:uppercase;letter-spacing:.28em}
.orn{display:block;width:180px;height:14px;margin:12px auto}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}

/* Mặt sứ tráng men: nền trắng bóng, viền vàng kim, chỉ màu men bên trong, vệt sáng như mặt gương */
.glaze{position:relative;isolation:isolate;background:var(--glaze);border-radius:18px;box-shadow:0 0 0 1px #fff inset,0 0 0 2px var(--gold-l),0 0 0 3px var(--gold),0 24px 40px -24px color-mix(in srgb,var(--acc-d) 45%,transparent),0 2px 6px rgba(30,40,60,.08)}
.glaze::before{content:"";position:absolute;inset:9px;z-index:-1;border:1px solid color-mix(in srgb,var(--acc) 55%,transparent);border-radius:12px;box-shadow:inset 0 0 0 3px #fff,inset 0 0 0 4px color-mix(in srgb,var(--acc) 22%,transparent);pointer-events:none}
.glaze::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.85) 44%,transparent 52%) no-repeat;background-size:250% 100%;background-position:120% 0;animation:msShine 7s ease-in-out infinite}
@keyframes msShine{0%,55%{background-position:120% 0}100%{background-position:-60% 0}}

/* ---------- Bìa: tranh sứ ốp trên tường gạch men ---------- */
.intro{position:fixed;inset:0;z-index:60;overflow:hidden;background:var(--wall) var(--tile);background-size:120px 120px;transition:opacity .7s ease .3s,visibility 0s linear 1s}
.intro::before{content:"";position:absolute;inset:0;background:radial-gradient(90% 60% at 50% 45%,rgba(255,255,255,.75),rgba(255,255,255,.15) 70%,transparent);pointer-events:none}
.is-open .intro{opacity:0;visibility:hidden;pointer-events:none}
.stage{position:absolute;left:50%;top:0;width:320px;margin-left:-160px;padding:28px 0 20px;transform-origin:50% 0;transform:scale(var(--fit,1))}
/* Tấm tranh sứ: ảnh tràn kín nửa trên, nửa dưới bo bán nguyệt; huy hiệu hoa sen nối hai nửa */
.plaque,.moon{overflow:hidden;padding:0 18px 46px;border-radius:20px 20px 160px 160px;text-align:center}
.plaque.glaze::before,.moon.glaze::before{inset:9px;border-radius:12px 12px 151px 151px}
.plaque .top,.moon .top{position:relative;height:300px;margin:0 -18px;overflow:hidden;box-shadow:0 1.5px 0 var(--gold),0 5px 0 #fff,0 6px 0 color-mix(in srgb,var(--acc) 55%,transparent)}
.plaque .top img,.moon .top img{width:100%;height:100%;object-fit:cover;object-position:50% 32%}
.plaque .top::after,.moon .top::after{content:"";position:absolute;inset:0;background:linear-gradient(125deg,rgba(255,255,255,.35) 0%,rgba(255,255,255,0) 30%),linear-gradient(transparent 70%,rgba(255,255,255,.25));pointer-events:none}
.medal{position:relative;z-index:2;display:grid;place-items:center;width:78px;height:78px;margin:-40px auto 4px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#f4f6f9);box-shadow:0 0 0 1.5px var(--gold),0 0 0 5px #fff,0 0 0 6px color-mix(in srgb,var(--acc) 55%,transparent),0 10px 18px -10px color-mix(in srgb,var(--acc-d) 60%,transparent)}
.medal .lotus{width:58px;height:26px;margin-top:4px}
.kick{margin:0;color:var(--acc);font-size:13px;text-align:center;text-indent:.28em}
.cv-names{margin:8px 0 0;font-family:var(--script);font-weight:400;font-size:42px;line-height:1.15;color:var(--acc)}
.cv-names .amp{margin:0 .2em;font-family:var(--serif);font-style:italic;font-weight:500;font-size:.62em;color:var(--ink-2)}
.cv-date{display:flex;flex-direction:column;align-items:center;gap:2px;margin:10px 0 0;font-family:var(--serif);font-weight:700;color:var(--ink)}
.cv-date b{display:flex;align-items:center;gap:10px;font-weight:600;font-size:28px;line-height:1.1;font-variant-numeric:lining-nums;color:var(--acc)}
.cv-date b i{font-style:normal;font-size:18px;color:var(--gold)}
.cv-date span{font-size:13px;letter-spacing:.3em;text-indent:.3em;text-transform:uppercase}
.cv-guest{margin:16px 0 0;font-family:var(--serif);font-weight:700;font-size:13px;letter-spacing:.28em;text-transform:uppercase;color:var(--ink-2)}
.cv-guest b{display:block;margin-top:2px;font-family:var(--script);font-weight:400;font-size:32px;letter-spacing:0;text-transform:none;line-height:1.3;color:var(--ink)}
.btn{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:50px;margin-top:14px;padding:0 32px;border:0;border-radius:999px;background:linear-gradient(180deg,color-mix(in srgb,var(--acc) 82%,#fff) 0%,var(--acc) 45%,var(--acc-d) 100%);color:#fff;font-family:var(--serif);font-weight:700;font-size:16px;letter-spacing:.24em;text-transform:uppercase;box-shadow:inset 0 1px 0 rgba(255,255,255,.45),inset 0 0 0 3px var(--acc-d),inset 0 0 0 4px var(--gold-l),0 10px 20px -10px var(--acc-d);transition:filter .2s,transform .2s}
.btn:hover{filter:brightness(1.08)}
.btn:active{transform:translateY(1px)}
.btn .ht{width:16px;height:16px;color:var(--gold-l)}

/* ---------- Bên trong ---------- */
/* Tiêu đề đặt trên tấm sứ trắng nhỏ để chữ không lẫn vào hoa văn gạch */
.ttl{width:fit-content;max-width:100%;margin:0 auto;padding:12px 28px 14px;border-radius:999px;background:linear-gradient(170deg,#fff,#f7f9fb);text-align:center;box-shadow:0 0 0 1px #fff inset,0 0 0 2px var(--gold-l),0 0 0 3px var(--gold),0 14px 22px -16px color-mix(in srgb,var(--acc-d) 55%,transparent)}
.ttl .h2{font-size:28px}
.sec{margin-top:64px}
.h2{margin:4px 0 0;font-family:var(--serif);font-weight:600;font-size:32px;line-height:1.2;text-align:center;color:var(--ink)}
.lead{max-width:340px;margin:10px auto 0;color:var(--ink-2);text-align:center}
.hero{padding-top:36px;text-align:center}
.moon{width:min(100%,340px);margin:0 auto;padding-bottom:58px;border-radius:20px 20px 170px 170px}
.moon.glaze::before{border-radius:12px 12px 161px 161px}
.moon .top{height:340px}
.names{margin:6px 0 0;font-family:var(--script);font-weight:400;font-size:50px;line-height:1.15;color:var(--acc)}
.names i{margin:0 .2em;font-family:var(--serif);font-style:italic;font-weight:500;font-size:.5em;color:var(--ink-2)}
.hero-date{margin:6px 0 0;font-family:var(--serif);font-weight:700;font-size:13px;letter-spacing:.22em;text-transform:uppercase;color:var(--ink)}
.hero .lunar{margin:4px 0 0;font-family:var(--serif);font-style:italic;font-size:17px;color:var(--ink-2)}
.card{padding:34px 24px 30px;text-align:center}
.card .quote{font-family:var(--serif);font-style:italic;font-size:18px;line-height:1.5}
.fam{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:20px;text-align:center}
.fam>div+div{border-left:1px solid color-mix(in srgb,var(--gold) 70%,transparent)}
.fam span{display:block;color:var(--acc);font-size:12px;letter-spacing:.2em}
.fam p{margin:6px 0 0;font-size:14px;line-height:1.5}
.fam b{display:block;margin-top:6px;font-family:var(--script);font-weight:400;font-size:32px;line-height:1.2;color:var(--acc)}
.month{margin-top:22px;padding:30px 18px 22px}
.mt{display:flex;align-items:baseline;justify-content:space-between;margin:0 6px 10px}
.mt b{font-family:var(--serif);font-weight:700;font-size:22px;letter-spacing:.14em;text-transform:uppercase;color:var(--acc)}
.mt span{font-family:var(--serif);font-weight:700;font-size:16px;letter-spacing:.2em;color:var(--ink-2)}
.cal{display:grid;grid-template-columns:repeat(7,1fr);row-gap:4px;text-align:center}
.cal-h{padding-bottom:6px;border-bottom:1px solid var(--gold);font-family:var(--serif);font-weight:700;font-size:13px;letter-spacing:.08em;color:var(--ink-2)}
.cal-d{position:relative;display:grid;place-items:center;height:40px;font-family:var(--serif);font-weight:600;font-size:19px;color:var(--ink)}
.cal-d.is-day i{position:absolute;inset:2px 6px;display:block;border-radius:50%;background:var(--acc);box-shadow:0 0 0 2px #fff,0 0 0 3px var(--gold)}
.cal-d.is-day i svg{display:none}
.cal-d b{position:relative}
.cal-d.is-day b{color:#fff;font-weight:700}
.cd{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:20px}
.cd-cell{display:grid;gap:4px;padding:14px 0 12px;border-radius:12px;background:var(--glaze);text-align:center;box-shadow:0 0 0 1px var(--gold),inset 0 0 0 4px #fff,inset 0 0 0 5px color-mix(in srgb,var(--acc) 35%,transparent),0 12px 18px -14px color-mix(in srgb,var(--acc-d) 60%,transparent)}
.cd-cell b{display:block;font-family:var(--serif);font-weight:600;font-size:32px;line-height:1;color:var(--acc)}
.cd-cell span{color:var(--ink-2);font-family:var(--serif);font-weight:700;font-size:12px;letter-spacing:.16em;text-transform:uppercase}
.ev{margin-top:22px}
.ev .when-top{margin:0;color:var(--acc);font-size:13px}
.ev h3{margin:10px 0 0;font-family:var(--serif);font-weight:700;font-size:26px;line-height:1.25}
.ev .addr{margin:6px 0 0;color:var(--ink-2);font-size:15px}
.ev .when{margin:8px 0 0;font-family:var(--serif);font-style:italic;font-size:18px}
.hours{margin:18px 0 0;padding:0;list-style:none;text-align:left}
.hours li{display:grid;grid-template-columns:76px 1fr;gap:12px;align-items:baseline;padding:11px 4px;border-bottom:1px solid color-mix(in srgb,var(--gold) 55%,transparent)}
.hours li:first-child{border-top:1px solid color-mix(in srgb,var(--gold) 55%,transparent)}
.hours time{font-family:var(--serif);font-weight:700;font-size:21px;color:var(--acc)}
.hours li.main span{font-weight:600}
.map-btn{display:inline-flex;align-items:center;gap:8px;min-height:46px;margin-top:20px;padding:0 22px;border:1px solid var(--acc);border-radius:999px;color:var(--acc);font-family:var(--serif);font-weight:700;font-size:14px;letter-spacing:.2em;text-transform:uppercase;text-decoration:none;transition:background .2s,color .2s}
.map-btn svg{width:18px;height:18px}
.map-btn:hover{background:var(--acc);color:#fff}
.album{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:24px;padding:8px;border-radius:14px;background:var(--grout);box-shadow:0 0 0 3px var(--gold-l),0 0 0 4px var(--gold)}
.shot{position:relative;margin:0;aspect-ratio:1;overflow:hidden;border-radius:6px;background:#fff;box-shadow:inset 0 0 0 1px rgba(255,255,255,.6)}
.shot img{width:100%;height:100%;object-fit:cover}
.shot::after{content:"";position:absolute;inset:0;background:linear-gradient(125deg,rgba(255,255,255,.5) 0%,rgba(255,255,255,0) 32%,rgba(255,255,255,0) 70%,rgba(255,255,255,.18) 100%);pointer-events:none}
.shot.wide{grid-column:1/-1;aspect-ratio:2/1}
.note{margin-top:22px;padding:30px 22px 26px}
.rsvp h3{margin:0 0 4px;font-family:var(--serif);font-weight:600;font-size:26px}
.rsvp label,.rsvp fieldset{font-size:15px;color:var(--ink)}
.rsvp legend{font-weight:600}
.rsvp input[type=text],.rsvp select,.rsvp textarea{min-height:46px;border:1px solid color-mix(in srgb,var(--acc) 40%,#c9ced8);border-radius:10px;background:#fff;font-family:var(--sans);font-size:16px;color:var(--ink)}
.rsvp input[type=text]:focus-visible,.rsvp select:focus-visible,.rsvp textarea:focus-visible{outline:2px solid var(--acc);outline-offset:1px}
.rsvp input[type=radio]{accent-color:var(--acc)}
.rsvp .opt{min-height:36px}
.rsvp button[type=submit]{min-height:50px;border-radius:999px;background:linear-gradient(180deg,color-mix(in srgb,var(--acc) 82%,#fff),var(--acc) 45%,var(--acc-d));color:#fff;font-family:var(--serif);font-weight:700;font-size:16px;letter-spacing:.24em;text-transform:uppercase;box-shadow:inset 0 0 0 3px var(--acc-d),inset 0 0 0 4px var(--gold-l)}
.rsvp button[type=submit]:hover{filter:brightness(1.08)}
.giftb{width:100%;margin-top:22px}
.gift-list{margin-top:14px}
.gift-note{color:var(--ink-2)}
.gift-card{margin-top:14px;padding:24px 16px;text-align:center}
.gift-label{margin:0;color:var(--acc);font-family:var(--serif);font-weight:700;font-size:13px;letter-spacing:.24em;text-transform:uppercase}
.gift-owner{margin:6px 0 0;font-family:var(--serif);font-weight:700;font-size:21px}
.gift-bank{margin:4px 0 0;color:var(--ink-2)}
.gift-qr{width:168px;height:168px;margin:12px auto 0}
.gift-copy{min-height:44px;color:var(--ink)}
.thx{margin-top:64px}
.thx .lotus{display:block;width:130px;height:57px;margin:0 auto}
.thx p{max-width:330px;margin:10px auto 0;color:var(--ink-2)}
.sign{font-family:var(--script);font-size:38px;line-height:1.3;color:var(--acc)!important}
.sign .ht{width:16px;height:16px;vertical-align:4px;color:var(--gold)}
@media (prefers-reduced-motion:reduce){.glaze::after{animation:none}}
`;

/** Thu nhỏ tấm tranh sứ cho vừa màn hình thấp (bìa cố định, không cuộn). */
const FIT_JS = `<script>
(function(){
  var stage=document.querySelector('.intro .stage'); if(!stage) return;
  function fit(){ stage.style.setProperty('--fit',1); var s=Math.min(1,(window.innerHeight-8)/stage.offsetHeight,(window.innerWidth-16)/320); stage.style.setProperty('--fit',s.toFixed(3)); stage.style.top=Math.max(0,(window.innerHeight-stage.offsetHeight*s)/2)+'px'; }
  fit(); window.addEventListener('resize',fit); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fit);
})();
</script>`;

const GS_COVER = `
take('.plaque').forEach(function(p){ gsap.from(p,fx({opacity:0,y:26,scale:.96,duration:1.1,ease:'power3.out'})); });
draw('.intro .lotus path',{duration:1.6,delay:.3,stagger:.06,scrollTrigger:null});
`;

const GS_INSIDE = `
take('.moon').forEach(function(p){ gsap.from(p,fx({opacity:0,y:30,duration:1.2,ease:'power3.out'})); });
take('.names,.hero-date').forEach(function(n,i){ gsap.from(n,fx({opacity:0,y:18,duration:1,ease:'power2.out',delay:.5+i*.15})); });
take('.glaze.card,.glaze.month,.glaze.note').forEach(function(p){ gsap.from(p,fx({opacity:0,y:46,duration:1.1,ease:'power3.out',scrollTrigger:st(p)})); });
$('.cd').forEach(function(c){ gsap.from($('.cd-cell',c),fx({opacity:0,y:20,duration:.7,ease:'power2.out',stagger:.1,scrollTrigger:st(c)})); });
$('.hours').forEach(function(h){ gsap.from($('li',h),fx({opacity:0,y:10,duration:.5,stagger:.08,ease:'power2.out',scrollTrigger:st(h)})); });
$('.album').forEach(function(a){ gsap.from($('.shot',a),{opacity:0,scale:.92,duration:.8,ease:'power3.out',stagger:.08,scrollTrigger:st(a),clearProps:'transform,opacity'}); });
draw('.thx .lotus path',{duration:1.6,stagger:.05});
`;

export function renderMenSuHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const g = v.groom;
  const b = v.bride;
  const guest = /^(bạn|quý khách)$/i.test(v.guest) ? 'Quý khách' : v.guest;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const q = photoQueue(v, [v.photos.hero]);
  const heroP = v.photos.hero || q.next();
  const plateP = q.next() || heroP;
  const album = q.take(5);
  const dots = v.hasDate ? `${v.day}.${v.month}.${v.yearStr}` : '';
  const lunar = v.lunar.replace(/^\(|\)$/g, '');
  const ceremony = v.schedule.find((r) => /lễ|thành hôn/i.test(r.title));
  const toneId = toneOf(MEN_SU_ID, config.tone);
  const tone = TONES[toneId] ?? TONES['lam-su'];

  const cover = `<div class="intro" data-cover role="dialog" aria-modal="true" aria-labelledby="ms-cv-t">
  <div class="stage">
    <div class="plaque glaze">
      <div class="top">${img(heroP, alt, '', true)}</div>
      <div class="medal">${LOTUS}</div>
      <p class="kick caps">Thiệp mời cưới</p>
      <h2 class="cv-names" id="ms-cv-t">${g.name}<span class="amp">&amp;</span>${b.name}</h2>
      ${v.hasDate ? `<p class="cv-date"><b>${v.day}<i>·</i>${v.month}<i>·</i>${v.yearStr}</b><span>${v.weekday}</span></p>` : '<p class="cv-date"><span>Ngày cưới sắp công bố</span></p>'}
      <p class="cv-guest">Trân trọng kính mời<b>${guest}</b></p>
      <button type="button" class="btn" data-open>${HEART}Mở thiệp</button>
    </div>
    ${flora('fl-tl')}${flora('fl-br flip')}
  </div>
</div>`;

  const famHtml = (p: InviteView['groom'], side: string) =>
    `<div><span class="caps">${side}</span>${p.father ? `<p>Ông ${p.father}</p>` : ''}${p.mother ? `<p>Bà ${p.mother}</p>` : ''}<b>${p.name}</b></div>`;

  const shots = album
    .map((src, i) => `<figure class="shot${i === 0 ? ' wide' : ''}">${img(src, alt)}</figure>`)
    .join('');

  const hours = v.schedule.length
    ? `<ul class="hours" aria-label="Lịch trình trong ngày">${v.schedule.map((r) => `<li${r === ceremony ? ' class="main"' : ''}><time>${r.time}</time><span>${r.title}</span></li>`).join('')}</ul>`
    : '';

  const body = `
<div class="page">
  <section class="hero" aria-labelledby="ms-names">
    <div class="moon glaze">
      <div class="top">${img(plateP, alt, '', true)}</div>
      <div class="medal">${LOTUS}</div>
      <h1 class="names" id="ms-names">${g.name}<i>&amp;</i>${b.name}</h1>
      ${v.hasDate ? `<p class="hero-date">${v.weekday} · ${dots}${v.time ? ` · ${v.time}` : ''}</p>` : ''}
      ${lunar ? `<p class="lunar">${lunar.charAt(0).toUpperCase()}${lunar.slice(1)}</p>` : ''}
    </div>
  </section>

  <section class="sec" aria-labelledby="ms-inv-t">
    <div class="glaze card">
      <p class="kick caps">Thư mời</p>
      <h2 class="h2" id="ms-inv-t">Trân trọng kính mời</h2>
      ${ORN}
      <p class="lead">${guest} tới chung vui trong ngày trọng đại của hai gia đình.</p>
      ${v.quote ? `<p class="lead quote">“${v.quote}”</p>` : ''}
      <div class="fam">${famHtml(g, 'Nhà trai')}${famHtml(b, 'Nhà gái')}</div>
    </div>
  </section>

  ${v.hasDate ? `<section class="sec" aria-labelledby="ms-day-t">
    <div class="ttl"><p class="kick caps">Ngày lành</p>
    <h2 class="h2" id="ms-day-t">Ngày chung đôi</h2></div>
    <div class="glaze month">
      <p class="mt"><b>Tháng ${v.month}</b><span>${v.yearStr}</span></p>
      ${calendarHtml(v)}
    </div>
    ${countdownHtml(v)}
  </section>` : ''}

  <section class="sec" aria-labelledby="ms-ev-t">
    <div class="ttl"><p class="kick caps">Tiệc cưới</p>
    <h2 class="h2" id="ms-ev-t">Hẹn gặp ở bữa tiệc</h2></div>
    <article class="glaze card ev">
      <p class="when-top caps">${v.hasDate ? `${v.weekday} · ${dots}` : 'Sắp công bố'}</p>
      <h3>${v.venue || 'Địa điểm sắp công bố'}</h3>
      ${v.address ? `<p class="addr">${v.address}</p>` : ''}
      ${v.time ? `<p class="when">Đón khách lúc ${v.time}</p>` : ''}
      ${hours}
      ${v.mapUrl ? `<a class="map-btn" href="${v.mapUrl}" target="_blank" rel="noopener">${PIN}Xem chỉ đường<span class="sr"> (mở tab mới)</span></a>` : ''}
    </article>
  </section>

  ${shots ? `<section class="sec" aria-labelledby="ms-al-t">
    <div class="ttl"><p class="kick caps">Album</p>
    <h2 class="h2" id="ms-al-t">Những ngày đáng nhớ</h2></div>
    <div class="album">${shots}</div>
  </section>` : ''}

  <section class="sec" aria-labelledby="ms-rs-t">
    <div class="ttl"><p class="kick caps">Hồi âm</p>
    <h2 class="h2" id="ms-rs-t">Xác nhận tham dự</h2></div>
    <div class="glaze note">${rsvpHtml(v, 'Gửi lời hồi âm')}</div>
    ${v.gifts.length ? `<button type="button" class="btn giftb" data-gift-toggle aria-expanded="false" aria-controls="gift-list">${HEART}Hộp mừng cưới</button><div class="gift-list" id="gift-list">${giftsHtml(v).replace(/class="gift-card"/g, 'class="gift-card glaze"')}</div>` : ''}
  </section>

  <section class="glaze card thx" aria-labelledby="ms-thx-t">
    ${LOTUS}
    <h2 class="h2" id="ms-thx-t">Hẹn gặp ${guest}</h2>
    ${ORN}
    <p>Sự hiện diện của ${guest} là niềm vinh hạnh cho gia đình chúng tôi. Xin chân thành cảm ơn!</p>
    <p class="sign">${g.name} ${HEART} ${b.name}</p>
  </section>
</div>`;

  return documentHtml({
    title: `${g.name} &amp; ${b.name} - Thiệp cưới`,
    fonts: FONTS,
    css: `:root{${tone.vars};--paint:${tone.paint};--tile:${tile(tone.paint)}}` + CSS + FLORA_CSS + `.stage .fl{--fl-c:var(--paint)}.stage .fl-tl{top:0;left:-38px;--fl-w:146px}.stage .fl-br{bottom:122px;right:-36px;--fl-w:116px}`,
    body,
    theme: MEN_SU_ID,
    cover,
    scripts: FIT_JS + gsapScripts(GS_COVER, GS_INSIDE),
  });
}
