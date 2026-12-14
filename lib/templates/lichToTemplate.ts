import type { WeddingConfig } from '../types';
import { jdFromDate, solarToLunar } from '../lunar';
import { toneOf } from './ids';
import { buildView, calendarHtml, countdownHtml, documentHtml, giftsHtml, gsapScripts, HEART_PATH, img, photoQueue, rsvpHtml, svgUrl, WEEKDAYS, type InviteView } from './shared';

/**
 * Mẫu Lịch Tờ: thiệp cưới in theo dáng tờ lịch bloc treo tường. Bìa là cuốn lịch treo dây chỉ vàng, bìa cứng
 * đỏ rượu viền nhũ in ảnh cưới, tờ đang mở là ngày cưới (ngày âm, can chi, giờ hoàng đạo tính thật) đóng dấu mực.
 * Bên trong là thiệp giấy ngà khung chỉ vàng: lịch tháng gáy lò xo khoanh ngày cưới, đồng hồ đếm ngược, ảnh
 * kỷ niệm, lịch trình. Chữ in kiểu thiệp truyền thống: Cormorant Garamond in hoa giãn chữ, tên viết Great Vibes.
 */
export const LICH_TO_ID = 'lich-to';

const FONTS =
  'family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Great+Vibes&family=Be+Vietnam+Pro:wght@400;500;600';

/**
 * Bộ màu từng tông (id trong TEMPLATE_TONES['lich-to']): giấy ngà, mực, màu in (đỏ rượu / hồng đào / tím nhẹ),
 * chỉ vàng, bìa cứng và tường. Chữ luôn dùng --ink/--acc trên nền giấy (đạt 4.5:1); vàng chỉ dùng cho nét viền.
 */
const TONES: Record<string, string> = {
  'trang-do': '--paper:#fffaf1;--ink:#3b2a25;--ink-2:#6f5d53;--acc:#8f2434;--acc-d:#6d1826;--gold:#b8935a;--gold-l:#ead6ad;--board:#8f2434;--board-d:#5a121d;--wall:#f5ece2',
  'hong-dao': '--paper:#fffaf7;--ink:#3d2a2e;--ink-2:#735a60;--acc:#a8395a;--acc-d:#872945;--gold:#c49a6c;--gold-l:#f6e2c6;--board:#c4607e;--board-d:#97405d;--wall:#fbefee',
  'tim-nhe': '--paper:#fcfaff;--ink:#2f2840;--ink-2:#625a76;--acc:#6a47a6;--acc-d:#553586;--gold:#c2a46e;--gold-l:#f1e4c6;--board:#8f6dc4;--board-d:#664a9c;--wall:#f4f0fa',
};

const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const LUNAR_MONTH = ['Giêng', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Một', 'Chạp'];
const MONTH_VI = ['Một', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Mười Một', 'Mười Hai'];
/** Giờ hoàng đạo theo chi của ngày (Tý/Ngọ, Sửu/Mùi, ... cùng bộ giờ), như in trên lịch bloc. */
const HOANG_DAO: Record<number, number[]> = {
  0: [0, 1, 3, 6, 8, 9], 1: [2, 3, 5, 8, 10, 11], 2: [0, 1, 4, 5, 7, 10], 3: [0, 2, 3, 6, 7, 9],
  4: [2, 4, 5, 8, 9, 11], 5: [1, 4, 6, 7, 10, 11],
};

interface Leaf { lunar: string; lunarMonth: string; year: string; canChi: string; hours: string }
function leafOf(d: Date): Leaf {
  const l = solarToLunar(d.getDate(), d.getMonth() + 1, d.getFullYear());
  const jd = jdFromDate(d.getDate(), d.getMonth() + 1, d.getFullYear());
  const chi = (jd + 1) % 12;
  return {
    lunar: l.day <= 10 ? `Mùng ${l.day}` : String(l.day),
    lunarMonth: `Tháng ${LUNAR_MONTH[l.month - 1]}${l.leap ? ' nhuận' : ''}`,
    year: `Năm ${CAN[(l.year + 6) % 10]} ${CHI[(l.year + 8) % 12]}`,
    canChi: `Ngày ${CAN[(jd + 9) % 10]} ${CHI[chi]}`,
    hours: HOANG_DAO[chi % 6].map((h) => CHI[h]).join(', '),
  };
}

/** Vân giấy mịn phủ mờ lên giấy. */
const GRAIN = svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .1 0'/></filter><rect width='180' height='180' filter='url(#n)'/></svg>`);
/** Vân lụa bìa cứng: sọc chéo rất mờ như giấy mỹ thuật dập vân. */
const LINEN = svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='f'><feTurbulence type='fractalNoise' baseFrequency='.9 .04' numOctaves='2' seed='4'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .09 0'/></filter><rect width='200' height='200' filter='url(#f)'/></svg>`);

const HEART = `<svg class="ht" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
/** Đinh mũ đồng và dây chỉ vàng treo lịch. */
const HANGER = `<svg class="hanger" viewBox="0 0 220 64" aria-hidden="true" focusable="false"><defs><radialGradient id="lt-nail" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff6e0"/><stop offset=".5" stop-color="#c9a66b"/><stop offset="1" stop-color="#6e5530"/></radialGradient></defs><path d="M110 10C92 24 60 44 26 62M110 10C128 24 160 44 194 62" fill="none" style="stroke:var(--gold)" stroke-width="1.4" stroke-linecap="round"/><ellipse cx="112.5" cy="13" rx="8" ry="5" fill="rgba(0,0,0,.14)"/><circle cx="110" cy="10" r="6.5" fill="url(#lt-nail)"/><circle cx="108.2" cy="8.2" r="1.8" fill="rgba(255,255,255,.7)"/></svg>`;
/** Nét hoa văn ngăn đoạn: hai đường chỉ, hai hạt thoi và trái tim ở giữa. */
const ORN = `<svg class="orn" viewBox="0 0 200 16" aria-hidden="true" focusable="false"><g style="stroke:var(--gold)" fill="none" stroke-width="1"><path d="M8 8H80M120 8H192"/></g><g style="fill:var(--gold)"><path d="M84 8l4-3 4 3-4 3z"/><path d="M108 8l4-3 4 3-4 3z"/></g><path transform="translate(93.6 1.6) scale(.53)" d="${HEART_PATH}" style="fill:var(--acc)"/></svg>`;
/** Hoa góc chỉ vàng cho khung thiệp. */
const CORNER = `<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><g fill="none" style="stroke:var(--gold)" stroke-width="1.1" stroke-linecap="round"><path d="M3 30V9Q3 3 9 3H30"/><path d="M9 22Q9 9 22 9"/><path d="M14 14q5 1 6 6M14 14q1 5 6 6"/></g><circle cx="14" cy="14" r="1.6" style="fill:var(--gold)"/></svg>`;
const corners = `<i class="cn tl">${CORNER}</i><i class="cn tr">${CORNER}</i><i class="cn bl">${CORNER}</i><i class="cn br">${CORNER}</i>`;
/** Vòng bút khoanh ngày cưới trên lịch tháng, nét bút hai vòng không khép. */
const CIRCLE = `<svg viewBox="0 0 52 44" aria-hidden="true" focusable="false"><path d="M33 5.2C44 6.8 49.6 14 48.4 22.6C47 32.6 36 38.8 24.4 38C12.8 37.2 3.6 30 4.2 20.4C4.8 11 15 3.8 27.6 4.4C35.4 4.8 41.2 7.6 44 10.6M30 7C40 9.6 45 15 44.2 22" fill="none" style="stroke:var(--acc)" stroke-width="2" stroke-linecap="round"/></svg>`;
const PIN = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 22C9.6 19 5 14 5 9.6A7 7 0 0 1 19 9.6C19 14 14.4 19 12 22Z" fill="currentColor"/><circle cx="12" cy="9.6" r="2.6" fill="var(--paper)"/></svg>`;

/** Dấu mực tròn "Ngày cưới": chữ chạy quanh vòng, tim ở giữa; bộ lọc làm mực loang và đứt nét như dấu đóng tay. */
function stamp(label: string, id: string): string {
  return `<svg class="stamp" viewBox="0 0 140 140" aria-hidden="true" focusable="false">
  <defs>
    <filter id="lt-ink-${id}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="8" result="n"/><feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.3 1.6" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in" result="c"/><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="1" seed="2" result="w"/><feDisplacementMap in="c" in2="w" scale="2"/></filter>
    <path id="lt-ring-${id}" d="M70 70m-48 0a48 48 0 1 1 96 0a48 48 0 1 1-96 0"/>
  </defs>
  <g filter="url(#lt-ink-${id})" style="fill:var(--acc);stroke:var(--acc)">
    <circle cx="70" cy="70" r="64" fill="none" stroke-width="3"/>
    <circle cx="70" cy="70" r="58" fill="none" stroke-width="1"/>
    <circle cx="70" cy="70" r="34" fill="none" stroke-width="1"/>
    <text font-family="'Cormorant Garamond',serif" font-weight="700" font-size="14" letter-spacing="2.6" stroke="none"><textPath href="#lt-ring-${id}" startOffset="0">${label}</textPath></text>
    <path transform="translate(52 50) scale(1.5)" d="${HEART_PATH}" stroke="none"/>
  </g>
</svg>`;
}

const CSS = `
:root{--serif:'Cormorant Garamond',serif;--sans:'Be Vietnam Pro',sans-serif;--script:'Great Vibes',cursive;--grain:${GRAIN};--linen:${LINEN}}
body{background:var(--wall);color:var(--ink);font-family:var(--sans);font-size:16px;line-height:1.65}
body::before{content:"";position:fixed;inset:0;z-index:-1;background:var(--grain);pointer-events:none}
::selection{background:var(--acc);color:var(--paper)}
:focus-visible{outline:2px solid var(--acc);outline-offset:3px}
button{font:inherit;cursor:pointer}
.page{max-width:460px;margin:0 auto;padding:0 18px 56px;overflow:hidden}
.caps{font-family:var(--serif);font-weight:700;text-transform:uppercase;letter-spacing:.28em}
.orn{display:block;width:180px;height:16px;margin:10px auto}
.cn{position:absolute;width:30px;height:30px;pointer-events:none}
.cn svg{display:block;width:100%;height:100%}
.cn.tl{left:7px;top:7px}.cn.tr{right:7px;top:7px;transform:scaleX(-1)}.cn.bl{left:7px;bottom:7px;transform:scaleY(-1)}.cn.br{right:7px;bottom:7px;transform:scale(-1)}

/* ---------- Bìa: lịch treo tường ---------- */
.intro{position:fixed;inset:0;z-index:60;overflow:hidden;background:radial-gradient(120% 80% at 50% 18%,color-mix(in srgb,var(--wall) 40%,#fff) 0%,var(--wall) 60%,color-mix(in srgb,var(--wall) 88%,var(--board-d)) 100%);transition:opacity .7s ease .3s,visibility 0s linear 1s}
.intro::before{content:"";position:absolute;inset:0;background:var(--grain);pointer-events:none}
.is-open .intro{opacity:0;visibility:hidden;pointer-events:none}
.stage{position:absolute;left:50%;top:0;width:320px;margin-left:-160px;padding:54px 0 24px;transform-origin:50% 0;transform:scale(var(--fit,1))}
.hanger{position:absolute;left:50%;top:24px;width:220px;height:64px;margin-left:-110px;z-index:3}
.board{position:relative;margin-top:30px;padding:14px 14px 18px;border-radius:4px;background:var(--linen),linear-gradient(165deg,color-mix(in srgb,var(--board) 85%,#fff) 0%,var(--board) 38%,var(--board-d) 100%);box-shadow:0 30px 40px -26px rgba(40,10,10,.55),0 8px 16px -8px rgba(40,10,10,.3);transform-origin:50% -40px;animation:ltSettle 2.4s cubic-bezier(.3,.6,.3,1) both}
.board::before{content:"";position:absolute;inset:6px;border:1px solid color-mix(in srgb,var(--gold-l) 70%,transparent);border-radius:2px;box-shadow:inset 0 0 0 3px transparent,inset 0 0 0 4px color-mix(in srgb,var(--gold-l) 35%,transparent);pointer-events:none}
@keyframes ltSettle{0%{rotate:-3deg}35%{rotate:1.8deg}60%{rotate:-.9deg}80%{rotate:.35deg}100%{rotate:0deg}}
.b-head{display:flex;align-items:center;justify-content:space-between;margin:0;padding:4px 6px 10px;color:color-mix(in srgb,var(--gold-l) 45%,#fff);font-size:13px}
.b-head b{font-weight:700;font-size:15px;letter-spacing:.24em}
.b-photo{position:relative;height:178px;overflow:hidden;border-radius:2px;box-shadow:0 0 0 2px var(--gold-l),0 0 0 4px color-mix(in srgb,var(--board-d) 70%,transparent)}
.b-photo img{width:100%;height:100%;object-fit:cover;object-position:50% 12%}
.b-photo::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 50%,rgba(20,6,6,.55));pointer-events:none}
.b-names{position:absolute;left:0;right:0;bottom:6px;margin:0;color:#fffaf1;font-family:var(--script);font-weight:400;font-size:34px;line-height:1.1;text-align:center;text-shadow:0 1px 10px rgba(0,0,0,.5)}
.b-names .amp{margin:0 .18em;font-size:.8em}
.pad{position:relative;margin-top:14px}
.pad::after{content:"";position:absolute;left:3px;right:3px;bottom:-6px;height:7px;background:repeating-linear-gradient(var(--paper) 0 1px,color-mix(in srgb,var(--paper) 72%,#9b8a77) 1px 2px);box-shadow:0 6px 8px -4px rgba(0,0,0,.4)}
.bind{position:relative;z-index:2;height:16px;margin:0 -3px -6px;border-radius:2px;background:linear-gradient(color-mix(in srgb,var(--board-d) 80%,#fff),var(--board-d));box-shadow:0 3px 4px -2px rgba(0,0,0,.45)}
.bind i{position:absolute;top:5px;width:26px;height:5px;border-radius:3px;background:linear-gradient(#fff3d6,var(--gold) 55%,#7a5e33)}
.bind i:first-child{left:22%}.bind i:last-child{right:22%}
.sheet{position:relative;padding:18px 18px 14px;background:var(--grain),linear-gradient(178deg,#fff,var(--paper) 45%,color-mix(in srgb,var(--paper) 94%,#cdb79a));text-align:center;box-shadow:0 1px 2px rgba(0,0,0,.08)}
.sheet::before{content:"";position:absolute;inset:8px;border:1px solid color-mix(in srgb,var(--gold) 70%,transparent);pointer-events:none}
.sh-month{display:flex;align-items:center;justify-content:center;gap:10px;margin:4px 0 0;color:var(--acc);font-size:13px}
.sh-month::before,.sh-month::after{content:"";width:26px;height:1px;background:var(--gold)}
.sh-num{margin:0;font-family:var(--serif);font-weight:600;font-size:124px;line-height:1;font-variant-numeric:lining-nums;color:var(--acc)}
.sh-wd{margin:0;color:var(--ink);font-size:15px;letter-spacing:.36em;text-indent:.36em}
.sh-row{display:flex;gap:12px;align-items:center;margin:10px 4px 0;text-align:left}
.sh-lunar{flex:none;display:grid;place-content:center;width:82px;height:72px;border:1px solid var(--gold);outline:1px solid var(--gold);outline-offset:2px;color:var(--acc);text-align:center}
.sh-lunar span{font-family:var(--serif);font-weight:700;font-size:12px;letter-spacing:.18em;text-transform:uppercase}
.sh-lunar b{font-family:var(--serif);font-weight:700;font-size:24px;line-height:1.1}
.sh-meta p{margin:0;font-size:12px;line-height:1.55;color:var(--ink-2)}
.sh-meta p:first-child{font-family:var(--serif);font-weight:700;font-size:17px;line-height:1.3;color:var(--ink)}
.sh-say{margin:6px 8px 4px;font-family:var(--serif);font-style:italic;font-weight:500;font-size:16px;line-height:1.4;color:var(--ink-2)}
.sheet .stamp{position:absolute;right:-2px;top:44px;width:96px;height:96px;opacity:0;pointer-events:none;mix-blend-mode:multiply;animation:ltStamp .55s cubic-bezier(.2,1.4,.4,1) 1.1s both}
@keyframes ltStamp{0%{opacity:0;transform:scale(1.8) rotate(-30deg)}70%{opacity:.85}100%{opacity:.78;transform:scale(1) rotate(-14deg)}}
.cv-done{margin-top:26px;text-align:center}
.cv-guest{margin:0;font-family:var(--serif);font-weight:700;font-size:13px;letter-spacing:.28em;text-transform:uppercase;color:var(--ink-2)}
.cv-guest b{display:block;margin-top:2px;font-family:var(--script);font-weight:400;font-size:34px;letter-spacing:0;text-transform:none;line-height:1.3;color:var(--acc)}
.btn{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:50px;margin-top:14px;padding:0 32px;border:0;border-radius:999px;background:linear-gradient(var(--acc),var(--acc-d));color:#fffaf1;font-family:var(--serif);font-weight:700;font-size:16px;letter-spacing:.26em;text-indent:.26em;text-transform:uppercase;box-shadow:inset 0 0 0 3px var(--acc-d),inset 0 0 0 4px var(--gold-l),0 1px 2px color-mix(in srgb,var(--acc) 20%,transparent),0 8px 20px color-mix(in srgb,var(--acc) 22%,transparent);transition:transform .2s ease,filter .2s ease}
.btn:hover{filter:brightness(1.08)}
.btn:active{transform:translateY(1px)}
.btn .ht{width:16px;height:16px;color:var(--gold-l)}

/* ---------- Bên trong ---------- */
.sec{margin-top:64px}
.kick{margin:0;color:var(--acc);font-size:13px;text-align:center;text-indent:.28em}
.h2{margin:4px 0 0;font-family:var(--serif);font-weight:600;font-size:32px;line-height:1.2;text-align:center;color:var(--ink)}
.lead{max-width:340px;margin:10px auto 0;color:var(--ink-2);text-align:center}
.paper{position:relative;background:var(--grain),linear-gradient(178deg,#fff,var(--paper) 50%,color-mix(in srgb,var(--paper) 95%,#cdb79a));box-shadow:0 1px 2px rgba(60,30,20,.08),0 18px 30px -22px rgba(60,30,20,.45)}
.framed::before{content:"";position:absolute;inset:8px;border:1px solid color-mix(in srgb,var(--gold) 75%,transparent);pointer-events:none}
.hero{padding-top:36px;text-align:center}
.hero-leaf{margin:0 auto;max-width:380px;padding:22px 22px 26px}
.hero-leaf .sh-month{margin:0 0 14px}
.hero-ph{height:320px;overflow:hidden;box-shadow:0 0 0 1px color-mix(in srgb,var(--gold) 60%,transparent)}
.hero-ph img{width:100%;height:100%;object-fit:cover;object-position:50% 28%}
.hero-num{display:flex;align-items:center;justify-content:center;gap:16px;margin:16px 0 0}
.hero-num b{font-family:var(--serif);font-weight:600;font-size:88px;line-height:1;color:var(--acc)}
.hero-num span{padding-left:16px;border-left:1px solid var(--gold);text-align:left;font-family:var(--serif);font-weight:700;font-size:14px;letter-spacing:.22em;line-height:1.7;text-transform:uppercase;color:var(--ink)}
.names{margin:6px 0 0;font-family:var(--script);font-weight:400;font-size:50px;line-height:1.15;color:var(--ink)}
.names i{display:block;font-family:var(--serif);font-style:italic;font-weight:500;font-size:22px;color:var(--acc)}
.hero .lunar{margin:6px 0 0;font-family:var(--serif);font-style:italic;font-size:17px;color:var(--ink-2)}
.invite{padding:34px 24px 30px;text-align:center}
.invite .lead{margin-top:4px}
.invite .quote{font-family:var(--serif);font-style:italic;font-size:18px;line-height:1.5}
.fam{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:20px;text-align:center}
.fam span{display:block;color:var(--acc);font-size:12px;letter-spacing:.2em}
.fam p{margin:6px 0 0;font-size:14px;line-height:1.5}
.fam b{display:block;margin-top:6px;font-family:var(--script);font-weight:400;font-size:32px;line-height:1.2}
.month{margin-top:22px;padding:40px 18px 20px}
.rings{position:absolute;left:12px;right:12px;top:-12px;height:34px}
.mt{display:flex;align-items:baseline;justify-content:space-between;margin:0 4px 10px}
.mt b{font-family:var(--serif);font-weight:700;font-size:24px;letter-spacing:.14em;text-transform:uppercase;color:var(--acc)}
.mt span{font-family:var(--serif);font-weight:700;font-size:16px;letter-spacing:.2em;color:var(--ink-2)}
.cal{display:grid;grid-template-columns:repeat(7,1fr);row-gap:4px;text-align:center}
.cal-h{padding-bottom:6px;border-bottom:1px solid var(--gold);font-family:var(--serif);font-weight:700;font-size:13px;letter-spacing:.08em;color:var(--ink-2)}
.cal-d{position:relative;display:grid;place-items:center;height:40px;font-family:var(--serif);font-weight:600;font-size:19px;color:var(--ink)}
.cal-d:nth-child(7n){color:var(--acc)}
.cal-d.is-day i{position:absolute;inset:-4px -6px;display:block;font-size:inherit}
.cal-d.is-day i svg{width:100%;height:100%;overflow:visible;rotate:-4deg}
.cal-d b{position:relative}
.cal-d.is-day b{color:var(--acc);font-size:21px;font-weight:700}
.cd{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:20px;perspective:400px}
.cd-cell{display:grid;gap:4px;padding:12px 0 10px;background:var(--paper);text-align:center;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--gold) 70%,transparent),0 10px 18px -14px rgba(60,30,20,.5)}
.cd-cell b{display:block;font-family:var(--serif);font-weight:600;font-size:34px;line-height:1;color:var(--acc)}
.cd-cell b.flip{animation:ltFlip .45s ease}
@keyframes ltFlip{0%{transform:rotateX(0)}50%{transform:rotateX(-70deg);opacity:.4}100%{transform:rotateX(0)}}
.cd-cell span{color:var(--ink-2);font-family:var(--serif);font-weight:700;font-size:12px;letter-spacing:.18em;text-transform:uppercase}
.ev{margin-top:22px;padding:30px 24px 26px;text-align:center}
.ev .sh-month{margin:0}
.ev h3{margin:10px 0 0;font-family:var(--serif);font-weight:700;font-size:26px;line-height:1.25}
.ev .addr{margin:6px 0 0;color:var(--ink-2);font-size:15px}
.ev .when{margin:8px 0 0;font-family:var(--serif);font-style:italic;font-size:18px}
.hours{margin:18px 0 0;padding:0;list-style:none;text-align:left}
.hours li{display:grid;grid-template-columns:76px 1fr;gap:12px;align-items:baseline;padding:11px 4px;border-bottom:1px solid color-mix(in srgb,var(--gold) 50%,transparent)}
.hours li:first-child{border-top:1px solid color-mix(in srgb,var(--gold) 50%,transparent)}
.hours time{font-family:var(--serif);font-weight:700;font-size:21px;color:var(--acc)}
.hours li.main span{font-weight:600}
.map-btn{display:inline-flex;align-items:center;gap:8px;min-height:46px;margin-top:20px;padding:0 22px;border:1px solid var(--acc);border-radius:999px;color:var(--acc);font-family:var(--serif);font-weight:700;font-size:14px;letter-spacing:.2em;text-transform:uppercase;text-decoration:none;transition:background .2s ease,color .2s ease}
.map-btn svg{width:18px;height:18px}
.map-btn:hover{background:var(--acc);color:#fffaf1}
.album{display:grid;grid-template-columns:1fr 1fr;gap:18px 14px;margin-top:24px}
.shot{margin:0;padding:10px 10px 8px;rotate:var(--rot,0deg)}
.shot .ph{aspect-ratio:3/4;overflow:hidden}
.shot .ph img{width:100%;height:100%;object-fit:cover}
.shot figcaption{margin-top:6px;color:var(--ink-2);font-size:12px;text-align:center}
.shot.wide{grid-column:1/-1}
.shot.wide .ph{aspect-ratio:4/3}
.note{margin-top:22px;padding:30px 22px 26px}
.rsvp h3{margin:0 0 4px;font-family:var(--serif);font-weight:600;font-size:26px}
.rsvp label,.rsvp fieldset{font-size:15px;color:var(--ink)}
.rsvp legend{font-weight:600}
.rsvp input[type=text],.rsvp select,.rsvp textarea{min-height:46px;border:1px solid color-mix(in srgb,var(--gold) 80%,var(--ink));border-radius:10px;background:#fff;font-family:var(--sans);font-size:16px;color:var(--ink)}
.rsvp input[type=text]:focus-visible,.rsvp select:focus-visible,.rsvp textarea:focus-visible{outline:2px solid var(--acc);outline-offset:1px}
.rsvp input[type=radio]{accent-color:var(--acc)}
.rsvp .opt{min-height:36px}
.rsvp button[type=submit]{min-height:50px;border-radius:999px;background:linear-gradient(var(--acc),var(--acc-d));color:#fffaf1;font-family:var(--serif);font-weight:700;font-size:16px;letter-spacing:.24em;text-transform:uppercase;box-shadow:inset 0 0 0 3px var(--acc-d),inset 0 0 0 4px var(--gold-l)}
.rsvp button[type=submit]:hover{filter:brightness(1.08)}
.giftb{width:100%;margin-top:22px}
.gift-list{margin-top:14px}
.gift-note{color:var(--ink-2)}
.gift-card{margin-top:14px;padding:22px 16px;text-align:center}
.gift-label{margin:0;color:var(--acc);font-family:var(--serif);font-weight:700;font-size:13px;letter-spacing:.24em;text-transform:uppercase}
.gift-owner{margin:6px 0 0;font-family:var(--serif);font-weight:700;font-size:21px}
.gift-bank{margin:4px 0 0;color:var(--ink-2)}
.gift-qr{width:168px;height:168px;margin:12px auto 0}
.gift-copy{min-height:44px;color:var(--ink)}
.thx{margin-top:64px;padding:36px 24px 32px;text-align:center}
.thx .stamp{display:block;width:104px;height:104px;margin:0 auto 4px;opacity:.78;rotate:-10deg;mix-blend-mode:multiply}
.thx p{max-width:330px;margin:10px auto 0;color:var(--ink-2)}
.sign{font-family:var(--script);font-size:38px;line-height:1.3;color:var(--acc)!important}
.sign .ht{width:16px;height:16px;vertical-align:4px;color:var(--gold)}
@media (prefers-reduced-motion:reduce){.board{animation:none}.sheet .stamp{animation:none;opacity:.78;transform:rotate(-14deg)}.cd-cell b.flip{animation:none}}
`;

/** Thu nhỏ cuốn lịch cho vừa màn hình thấp (bìa cố định, không cuộn). */
const FIT_JS = `<script>
(function(){
  var stage=document.querySelector('.intro .stage'); if(!stage) return;
  function fit(){ stage.style.setProperty('--fit',1); var s=Math.min(1,(window.innerHeight-4)/stage.offsetHeight,(window.innerWidth-16)/320); stage.style.setProperty('--fit',s.toFixed(3)); }
  fit(); window.addEventListener('resize',fit); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fit);
})();
</script>`;

/** Đồng hồ: mỗi lần số đổi thì số lật xuống một nhịp. */
const FLIP_JS = `<script>
(function(){
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  [].forEach.call(document.querySelectorAll('.cd [data-cd]'),function(b){
    var last=b.textContent;
    new MutationObserver(function(){ if(b.textContent===last) return; last=b.textContent; b.classList.remove('flip'); void b.offsetWidth; b.classList.add('flip'); }).observe(b,{childList:true,characterData:true,subtree:true});
  });
})();
</script>`;

/** Bên trong: thiệp nhẹ nhàng nổi lên, vòng bút tự khoanh, lịch trình và ảnh hiện lần lượt. */
const GS_INSIDE = `
take('.hero-leaf').forEach(function(h){ gsap.from(h,fx({opacity:0,y:40,duration:1.2,ease:'power3.out'})); });
take('.hero-num').forEach(function(n){ gsap.from(n,fx({opacity:0,y:16,duration:1,ease:'power2.out',delay:.5})); });
take('.names').forEach(function(n){ gsap.from(n,fx({opacity:0,y:20,duration:1.1,ease:'power2.out',delay:.7})); });
take('.paper.invite,.paper.ev,.paper.note,.paper.thx,.paper.month').forEach(function(p){ gsap.from(p,fx({opacity:0,y:50,duration:1.1,ease:'power3.out',scrollTrigger:st(p)})); });
draw('.cal-d.is-day path',{duration:1.4,delay:.7});
$('.cd').forEach(function(c){ gsap.from($('.cd-cell',c),fx({opacity:0,y:20,duration:.7,ease:'power2.out',stagger:.1,scrollTrigger:st(c)})); });
$('.hours').forEach(function(h){ gsap.from($('li',h),fx({opacity:0,y:10,duration:.5,stagger:.08,ease:'power2.out',scrollTrigger:st(h)})); });
$('.album').forEach(function(a){ gsap.from($('.shot',a),{opacity:0,y:40,duration:.9,ease:'power3.out',stagger:.1,scrollTrigger:st(a),clearProps:'transform,opacity'}); });
take('.thx .stamp').forEach(function(s){ gsap.from(s,fx({opacity:0,scale:1.8,rotation:-30,duration:.55,ease:'back.out(2)',scrollTrigger:st(s)})); });
`;

export function renderLichToHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const g = v.groom;
  const b = v.bride;
  const guest = /^(bạn|quý khách)$/i.test(v.guest) ? 'Quý khách' : v.guest;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const q = photoQueue(v, [v.photos.hero]);
  const heroP = v.photos.hero || q.next();
  const insideP = q.next() || heroP;
  const album = q.take(6);
  const day = v.hasDate ? new Date(v.year, v.monthIndex, v.dayNum) : null;
  const dots = v.hasDate ? `${v.day}.${v.month}.${v.yearStr}` : '';
  const monthName = v.hasDate ? `Tháng ${MONTH_VI[v.monthIndex]}` : 'Lịch cưới';
  const lunar = v.lunar.replace(/^\(|\)$/g, '');
  const ceremony = v.schedule.find((r) => /lễ|thành hôn/i.test(r.title));
  const stampLabel = `NGÀY CƯỚI · ${dots || 'SẮP CÔNG BỐ'} · ${g.name.toUpperCase()} & ${b.name.toUpperCase()} ·`;

  // Bìa: một tờ lịch ngày cưới đóng dấu; chưa có ngày thì in "Sắp công bố"
  const f = day ? leafOf(day) : null;
  const sheet = f
    ? `<article class="sheet" aria-label="Tờ lịch ngày cưới ${dots}">
      <p class="sh-month caps">${monthName} · ${v.yearStr}</p>
      <p class="sh-num">${v.dayNum}</p>
      <p class="sh-wd caps">${v.weekday}</p>
      ${ORN}
      <div class="sh-row">
        <div class="sh-lunar"><span>Âm lịch</span><b>${f.lunar}</b></div>
        <div class="sh-meta"><p>${f.lunarMonth}</p><p>${f.year}</p><p>${f.canChi}</p><p>Giờ hoàng đạo: ${f.hours}</p></div>
      </div>
      <p class="sh-say">Trăm năm tình viên mãn, bạc đầu nghĩa phu thê.</p>
      ${stamp(stampLabel, 'a')}
    </article>`
    : `<article class="sheet"><p class="sh-month caps">Ngày cưới</p><p class="sh-num" style="font-size:72px;margin:18px 0 6px">Sắp</p><p class="sh-wd caps">công bố</p>${ORN}<p class="sh-say">Trăm năm tình viên mãn, bạc đầu nghĩa phu thê.</p>${stamp(stampLabel, 'a')}</article>`;

  const cover = `<div class="intro" data-cover role="dialog" aria-modal="true" aria-labelledby="lt-cv-t">
  <div class="stage">
    ${HANGER}
    <div class="board">
      <p class="b-head caps"><span>Lịch cưới</span><b>${v.hasDate ? v.yearStr : ''}</b></p>
      <div class="b-photo">${img(heroP, alt, '', true)}<h2 class="b-names" id="lt-cv-t">${g.name}<span class="amp"> &amp; </span>${b.name}</h2></div>
      <div class="pad">
        <div class="bind"><i></i><i></i></div>
        ${sheet}
      </div>
    </div>
    <div class="cv-done">
      <p class="cv-guest">Trân trọng kính mời<b>${guest}</b></p>
      <button type="button" class="btn" data-open>${HEART}Mở thiệp</button>
    </div>
  </div>
</div>`;

  const famHtml = (p: InviteView['groom'], side: string) =>
    `<div><span class="caps">${side}</span>${p.father ? `<p>Ông ${p.father}</p>` : ''}${p.mother ? `<p>Bà ${p.mother}</p>` : ''}<b>${p.name}</b></div>`;

  const rings = `<svg class="rings" viewBox="0 0 320 34" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><linearGradient id="lt-ring-g" x1="0" x2="1"><stop offset="0" stop-color="#7a5e33"/><stop offset=".45" stop-color="#fff3d6"/><stop offset="1" stop-color="#8a6c3c"/></linearGradient><g id="lt-loop"><ellipse cx="0" cy="26" rx="3.2" ry="2" fill="rgba(60,30,20,.45)"/><path d="M-3 26C-4 12 4 4 3 0" fill="none" stroke="url(#lt-ring-g)" stroke-width="2.4" stroke-linecap="round"/></g></defs>${Array.from({ length: 14 }, (_, i) => `<use href="#lt-loop" x="${12 + i * 22.7}" y="2"/>`).join('')}</svg>`;

  const shots = album
    .map((src, i) => {
      const wide = i === 0 || i === 5;
      return `<figure class="paper shot${wide ? ' wide' : ''}" style="--rot:${[-1.2, 1.4, -1, 1.6, -1.6, .8, -1][i % 7]}deg"><div class="ph">${img(src, alt)}</div><figcaption class="caps">Kỷ niệm · ${String(i + 1).padStart(2, '0')}</figcaption></figure>`;
    })
    .join('');

  const hours = v.schedule.length
    ? `<ul class="hours" aria-label="Lịch trình trong ngày">${v.schedule.map((r) => `<li${r === ceremony ? ' class="main"' : ''}><time>${r.time}</time><span>${r.title}</span></li>`).join('')}</ul>`
    : '';

  const body = `
<div class="page">
  <section class="hero" id="lt-hero" data-after-open aria-labelledby="lt-names">
    <article class="paper framed hero-leaf">
      ${corners}
      <p class="sh-month caps">${monthName}${v.hasDate ? ` · ${v.yearStr}` : ''}</p>
      <div class="hero-ph">${img(insideP, alt, '', true)}</div>
      ${v.hasDate ? `<p class="hero-num"><b>${v.dayNum}</b><span>${v.weekday}<br/>${v.time ? `${v.time} · ` : ''}${dots}</span></p>` : ''}
      <h1 class="names" id="lt-names">${g.name}<i>và</i>${b.name}</h1>
      ${lunar ? `<p class="lunar">${lunar.charAt(0).toUpperCase()}${lunar.slice(1)}</p>` : ''}
    </article>
  </section>

  <section class="sec" aria-labelledby="lt-inv-t">
    <div class="paper framed invite">
      ${corners}
      <p class="kick caps">Thư mời</p>
      <h2 class="h2" id="lt-inv-t">Trân trọng kính mời</h2>
      ${ORN}
      <p class="lead">${guest} tới chung vui trong ngày ${v.hasDate ? 'trọng đại mà hai gia đình đã chọn' : 'trọng đại của hai gia đình'}.</p>
      ${v.quote ? `<p class="lead quote">“${v.quote}”</p>` : ''}
      <div class="fam">${famHtml(g, 'Nhà trai')}${famHtml(b, 'Nhà gái')}</div>
    </div>
  </section>

  ${v.hasDate ? `<section class="sec" id="lt-day" aria-labelledby="lt-day-t">
    <p class="kick caps">Ngày lành</p>
    <h2 class="h2" id="lt-day-t">Ngày được khoanh tròn</h2>
    <div class="paper month">
      ${rings}
      <p class="mt"><b>${monthName}</b><span>${v.yearStr}</span></p>
      ${calendarHtml(v, CIRCLE)}
    </div>
    ${countdownHtml(v)}
  </section>` : '<span id="lt-day"></span>'}

  <section class="sec" aria-labelledby="lt-ev-t">
    <p class="kick caps">Tiệc cưới</p>
    <h2 class="h2" id="lt-ev-t">Hẹn gặp ở bữa tiệc</h2>
    <article class="paper framed ev">
      ${corners}
      <p class="sh-month caps">${v.hasDate ? `${v.weekday} · ${dots}` : 'Sắp công bố'}</p>
      <h3>${v.venue || 'Địa điểm sắp công bố'}</h3>
      ${v.address ? `<p class="addr">${v.address}</p>` : ''}
      ${v.time ? `<p class="when">Đón khách lúc ${v.time}</p>` : ''}
      ${hours}
      ${v.mapUrl ? `<a class="map-btn" href="${v.mapUrl}" target="_blank" rel="noopener">${PIN}Xem chỉ đường<span class="sr"> (mở tab mới)</span></a>` : ''}
    </article>
  </section>

  ${shots ? `<section class="sec" aria-labelledby="lt-al-t">
    <p class="kick caps">Album</p>
    <h2 class="h2" id="lt-al-t">Những ngày đáng nhớ</h2>
    <div class="album">${shots}</div>
  </section>` : ''}

  <section class="sec" id="lt-rsvp" aria-labelledby="lt-rs-t">
    <p class="kick caps">Hồi âm</p>
    <h2 class="h2" id="lt-rs-t">Xác nhận tham dự</h2>
    <div class="paper framed note">${rsvpHtml(v, 'Gửi lời hồi âm')}</div>
    ${v.gifts.length ? `<button type="button" class="btn giftb" data-gift-toggle aria-expanded="false" aria-controls="gift-list">${HEART}Hộp mừng cưới</button><div class="gift-list" id="gift-list">${giftsHtml(v).replace(/class="gift-card"/g, 'class="gift-card paper framed"')}</div>` : ''}
  </section>

  <section class="paper framed thx" aria-labelledby="lt-thx-t">
    ${corners}
    ${stamp(stampLabel, 'b')}
    <h2 class="h2" id="lt-thx-t">Hẹn gặp ${guest}</h2>
    ${ORN}
    <p>Sự hiện diện của ${guest} là niềm vinh hạnh cho gia đình chúng tôi. Xin chân thành cảm ơn!</p>
    <p class="sign">${g.name} ${HEART} ${b.name}</p>
  </section>
</div>`;

  const tone = toneOf(LICH_TO_ID, config.tone);
  return documentHtml({
    title: `${g.name} &amp; ${b.name} - Thiệp cưới`,
    fonts: FONTS,
    css: `:root{${TONES[tone]}}` + CSS,
    body,
    theme: LICH_TO_ID,
    cover,
    scripts: FIT_JS + FLIP_JS + gsapScripts('', GS_INSIDE),
  });
}
