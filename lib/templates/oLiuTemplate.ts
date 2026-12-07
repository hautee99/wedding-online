import type { WeddingConfig } from '../types';
import { buildView, documentHtml, HEART_PATH, img, photoQueue, rsvpHtml } from './shared';
import { FALL_CSS, heartFallHtml, initials, PAPER, SAMPLE_WISHES } from './motdoiKit';

/**
 * Mẫu Ô Liu, dựng lại 1:1 theo mẫu "Ô liu" của motdoi.com.vn (đo ở khổ 375px, cao 6608px):
 * giấy ngà, xanh ô liu #979265. Bìa: "Thân mời Quý vị & Gia đình", phong bì ô liu chữ lồng trắng, hoa mao lương
 * và đậu thơm; chạm để mở thì phong bì trượt xuống, bìa mờ dần. Trang: phong bì mở có hai ảnh polaroid và tấm vé
 * "Save our date"; dải lịch ô liu có ảnh "Moments"; thân mời, tên đôi và "&" lớn, polaroid chú rể / cô dâu; hai
 * họ; nút Nhà gái / Nhà trai đổi thẻ lễ; Lịch Trình; Dress code; Album hai cột; Xác Nhận Tham Dự; Sổ Lưu Bút;
 * Lời chúc; Gửi Quà Mừng Cưới thẻ mã QR; Cùng Đếm Ngược bốn thẻ nghiêng; ảnh cuối "Lời cảm ơn!".
 * Font: Lora, Pinyon Script, Tinos giữ đúng bản gốc; Begatri → Pinyon Script.
 * Phong bì, vé, hoa lá và chữ ký mẫu tự vẽ bằng SVG.
 */
export const O_LIU_ID = 'o-liu';

const FONTS = 'family=Lora:wght@400;700&family=Pinyon+Script&family=Tinos';

const O = '#979265';

const CSS = `
:root{--o:${O};--od:#6f6b47;--lo:'Lora',serif;--py:'Pinyon Script',cursive;--ti:'Tinos',serif}
body{background:#fcfcfc;font-family:var(--lo);color:#000}
.page{background:#fff;box-shadow:0 0 40px rgba(151,146,101,.18)}
.c{text-align:center}
.up{text-transform:uppercase}
.ppr{background:#f8f6ef ${PAPER}}
${FALL_CSS}
@keyframes olPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
@keyframes olUp{from{opacity:0;transform:translateY(60px)}to{opacity:1;transform:none}}
.fl{position:absolute;pointer-events:none}
.fl svg{display:block;width:100%;height:100%;overflow:visible}
.ol-cv{position:fixed;inset:0;z-index:70;transition:opacity .9s ease 1.2s,visibility 0s linear 2.1s}
.is-open .ol-cv{opacity:0;visibility:hidden;pointer-events:none}
.ol-cv .in{position:relative;width:375px;height:100%;max-height:812px;margin:0 auto;overflow:hidden}
.ol-cv .k{position:absolute;left:0;right:0;top:167px;font-size:12.5px;letter-spacing:1.6px}
.ol-cv .g{position:absolute;left:0;right:0;top:186px;font-family:var(--py);font-size:34px;line-height:46px;color:var(--od)}
.ol-cv .ln{position:absolute;left:55px;right:55px;top:239px;height:1px;background:rgba(111,107,71,.5)}
.ol-cv .env{position:absolute;left:27px;top:339px;width:320px;height:211px;transition:transform 1.3s cubic-bezier(.5,.1,.3,1)}
.is-open .ol-cv .env{transform:translateY(120px)}
.ol-cv .env svg{width:100%;height:100%;display:block;filter:drop-shadow(0 4px 6px rgba(0,0,0,.12))}
.ol-cv .tap{position:absolute;left:0;right:0;top:557px;display:flex;align-items:center;justify-content:center;gap:10px;font-size:11px;letter-spacing:2.4px;color:#7d7a62;transition:opacity .4s}
.ol-cv .tap::before,.ol-cv .tap::after{content:"";width:18px;height:1px;background:#a5a28a}
.is-open .ol-cv .tap{opacity:0}
.ol-cv .nm{position:absolute;left:0;right:0;top:590px;font-size:15.9px;line-height:26.8px}
.ol-cv .dt{position:absolute;left:0;right:0;top:622px;font-size:14.3px;letter-spacing:.6px}
.ol-cv button{position:absolute;inset:0;z-index:3;border:0;background:none;cursor:pointer}
.hero{position:relative;height:696px;overflow:hidden}
.hero .eb,.hero .ef{position:absolute;left:19px;top:175px;width:337px;height:387px}
.hero .ef{z-index:3}
.hero .eb svg,.hero .ef svg{width:100%;height:100%;display:block}
.hero .pol{position:absolute;z-index:2;background:#f2f1eb;box-shadow:0 3.6px 3.6px rgba(0,0,0,.25)}
.is-open .hero .pol{animation:olUp 3s ease both}
.hero .pol img{position:absolute;object-fit:cover;display:block;background:#d9d6c1}
.hero .tk{position:absolute;left:50px;top:268px;z-index:2;width:262px;height:167px;rotate:-4deg;filter:drop-shadow(0 2.7px 2.7px rgba(57,54,34,.2))}
.is-open .hero .tk{animation:zFadeInLeft 3s ease both}
.hero .tk svg{position:absolute;inset:0;width:100%;height:100%}
.hero .tk p{position:absolute;left:50px;right:0;text-align:center}
.hero .tk .a{top:20px;font-size:14.3px;line-height:21px;text-transform:uppercase}
.hero .tk .b{top:42px;font-size:21.4px;line-height:32px;letter-spacing:.86px}
.hero .tk .w{top:78px;font-family:var(--py);font-size:17.9px;line-height:27px;rotate:-1deg}
.hero .tk .s{position:absolute;left:14px;top:30px;width:21px;height:110px;writing-mode:vertical-rl;font-size:8.9px;letter-spacing:.6px;text-transform:uppercase;text-align:center}
.hero .mo{position:absolute;left:150px;top:440px;z-index:4;width:76px;font-family:var(--py);font-size:25px;line-height:20px;color:#fff;text-align:center}
.hero .mo span{display:block}
.hero .mo span+span{margin-left:14px}
.hero .nm{position:absolute;left:0;right:0;top:593px;font-size:15.9px;line-height:26.8px;text-transform:uppercase;text-align:center}
.hero .dt{position:absolute;left:0;right:0;top:627px;font-size:14.3px;line-height:21px;text-align:center}
.cl{position:relative;height:232px;background:var(--o);color:#fff}
.cl .pol{position:absolute;left:18px;top:38px;width:121px;height:156px;background:#f2f1eb;box-shadow:0 3.6px 3.6px rgba(0,0,0,.25)}
.cl .pol img{position:absolute;left:7px;top:8px;width:107px;height:121px;object-fit:cover;display:block;background:#d9d6c1}
.cl .pol p{position:absolute;left:0;right:0;bottom:6px;font-family:var(--py);font-size:12.5px;color:#000;text-align:center}
.cl h2{position:absolute;left:154px;top:34px;width:200px;font-family:var(--py);font-weight:400;font-size:14.3px;line-height:28.6px;text-align:center}
.cl table{position:absolute;left:154px;top:76px;width:203px;border-collapse:collapse;text-align:center}
.cl th{font-weight:400;font-size:8.9px;line-height:13px;text-transform:uppercase;padding-bottom:8px}
.cl td{position:relative;height:19px;font-size:8.9px}
.cl .is-day i{position:absolute;left:50%;top:50%;width:24px;height:20px;margin:-10px 0 0 -12px;color:#fff;animation:olPulse 1s ease-in-out infinite}
.cl .is-day i svg{width:100%;height:100%;display:block}
.cl .is-day b{position:relative;color:var(--od)}
.iv{position:relative;height:569px;text-align:center}
.iv .k{font-size:12.5px;line-height:18.75px;text-transform:uppercase;padding-top:26px}
.iv .g{font-family:var(--py);font-size:33.9px;line-height:45.8px;color:var(--od);margin-top:2px}
.iv .ln{display:block;width:254px;height:1px;margin:0 auto;background:rgba(111,107,71,.55)}
.iv .t{font-size:12.5px;line-height:18.75px;text-transform:uppercase;margin-top:6px}
.iv .n{font-size:21.4px;line-height:32px;text-transform:uppercase;margin-top:20px}
.iv .n+.a+.n{margin-top:0}
.iv .a{display:block;height:40px;font-family:var(--py);font-size:46px;line-height:44px;color:rgba(111,107,71,.6)}
.iv .pol{position:absolute;width:195px;height:251px;background:#f2f1eb;box-shadow:0 3.6px 3.6px rgba(0,0,0,.25)}
.iv .pol img{position:absolute;left:8px;top:7px;width:179px;height:204px;object-fit:cover;display:block;background:#d9d6c1}
.fam{display:grid;grid-template-columns:168px 168px;justify-content:space-between;padding:10px 13px 0;height:100px;text-align:center;font-size:12.5px;line-height:18.75px}
.fam h3{font-weight:400;text-transform:uppercase}
.evs{padding:9px 14px 35px}
.sw{display:flex;justify-content:center;gap:9px}
.sw button{width:107px;height:29px;border-radius:17.9px;border:1px solid var(--o);background:#fff;font:700 11.6px/17px var(--lo);letter-spacing:.46px;text-transform:uppercase;color:var(--od);cursor:pointer}
.sw button[aria-selected=true]{background:var(--o);color:#fff;box-shadow:0 2px 4px rgba(0,0,0,.2)}
.card{margin-top:12px;padding:23px 9px 26px;border-radius:17.9px;background:var(--o);box-shadow:0 3.6px 3.6px rgba(0,0,0,.25);color:#fff;text-align:center}
.ev[hidden]{display:none}
.ev+.ev{margin-top:30px;padding-top:26px;border-top:1px dashed rgba(255,255,255,.45)}
.ev h3{font-weight:700;font-size:14.3px;line-height:21.4px;text-transform:uppercase;letter-spacing:.6px}
.ev .at{font-size:12.5px;line-height:18.75px;text-transform:uppercase;margin-top:2px}
.ev .d{display:inline-block;margin-top:17px;padding:0 6px;border-top:1px solid #fff;border-bottom:1px solid #fff;font-weight:700;font-size:17.9px;line-height:25.9px;letter-spacing:.36px}
.ev .lu{font-size:10.7px;line-height:16px;text-transform:uppercase;margin-top:8px}
.ev .pin{display:block;width:16px;height:20px;margin:22px auto 0}
.ev .pl{font-size:14.3px;line-height:21.4px;letter-spacing:.29px;text-transform:uppercase;margin-top:6px}
.ev .ad{font-size:10.7px;line-height:16px;text-transform:uppercase;margin-top:3px}
.ev a{display:block;width:162px;height:23px;margin:8px auto 0;border:1px solid #fff;border-radius:44.6px;font-size:10.7px;line-height:21px;text-transform:uppercase;color:#fff;text-decoration:none}
.sh{font-family:var(--py);font-weight:400;font-size:28.6px;line-height:42.9px;text-align:center}
.sec{padding-top:16px}
.sch{margin:12px 14px 0;padding:16px 20px;border-radius:17.9px;background:var(--o);box-shadow:0 3.6px 3.6px rgba(0,0,0,.25);list-style:none;color:#fff}
.sch li{display:flex;align-items:center;height:38.5px;border-top:1px dashed rgba(255,255,255,.5)}
.sch li:first-child{border-top:0}
.sch time{width:54px;text-align:right;font-weight:700;font-size:15.2px}
.sch li i{width:12px;height:12px;margin:0 16px 0 14px}
.sch li i svg{width:100%;height:100%;display:block}
.sch li span{font-size:12.5px;text-transform:uppercase}
.dc{margin-top:16px;text-align:center}
.dc em{display:block;font-family:var(--py);font-style:normal;font-size:23.2px;line-height:30px}
.dc div{display:flex;justify-content:center;gap:9px;margin-top:7px}
.dc i{width:30px;height:30px;border-radius:50%;border:2px solid #f2f1eb;box-shadow:0 3.6px 3.6px rgba(0,0,0,.25)}
.alb{display:grid;grid-template-columns:175px 175px;justify-content:space-between;row-gap:7px;padding:10px 9px 0}
.alb span{height:261px;border:1px solid var(--o);background:#f2f1eb;padding:1px}
.alb img{width:100%;height:100%;object-fit:cover;display:block}
.dsc{font-family:var(--ti);font-size:10.7px;line-height:16px;text-transform:uppercase;text-align:center;padding:0 29px;margin-top:4px}
.rs{padding:12px 29px 0}
.rsvp{gap:10px}
.rsvp h3{display:none}
.rsvp>label:first-of-type{font-size:0;gap:0}
.rsvp input[type=text],.rsvp textarea{height:39px;padding:0 16px;border:1px solid #000;border-radius:44.6px;background:#fff;font:400 15px var(--lo);color:#000}
.rsvp textarea{height:60px;padding:8px 16px;border-radius:16px;resize:none}
.rsvp input::placeholder,.rsvp textarea::placeholder{color:#444}
.rsvp label,.rsvp legend{font-family:var(--ti);font-size:10.7px;line-height:16px;text-transform:uppercase}
.rsvp fieldset{display:grid;grid-template-columns:1fr 1fr;gap:6px 9px}
.rsvp fieldset legend{grid-column:1/-1;text-align:center;margin-bottom:6px}
.rsvp label.opt{display:flex;align-items:center;justify-content:center;height:31px;border:1px solid #000;border-radius:44.6px;background:#fff;font-family:var(--lo);font-size:10.7px;text-transform:none;cursor:pointer}
.rsvp label.opt:has(input:checked){background:var(--o);border-color:var(--o);color:#fff}
.rsvp label.opt input{position:absolute;opacity:0;pointer-events:none}
.rsvp [data-guests]{display:flex;align-items:center;justify-content:space-between;height:38px;padding:0 6px 0 16px;border:1px solid #000;border-radius:44.6px;font-family:var(--lo);font-size:10.7px;text-transform:none}
.rsvp [data-guests][hidden]{display:none}
.rsvp [data-guests] small{font-size:8.9px;opacity:.7}
.stp{display:flex;align-items:center;gap:7px}
.stp button{width:24px;height:24px;border:0;border-radius:50%;background:var(--o);color:#fff;font-size:16px;line-height:1;cursor:pointer}
.stp button:first-child{opacity:.35}
.stp output{min-width:21px;text-align:center;font-weight:700;font-size:14.3px}
.rsvp button[type=submit],.bt{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:37px;border:1px solid var(--o);border-radius:44.6px;background:var(--o);color:#fff;font:400 16px/24px var(--lo);text-transform:uppercase;cursor:pointer}
.bt svg,.rsvp button[type=submit] svg{width:15px;height:15px}
.gb{position:relative;margin:13px 14px 0;height:520px;border-radius:12.5px;background:#f2f1eb;box-shadow:0 5.4px 17.9px rgba(151,146,101,.2);overflow:hidden}
.gb img{width:100%;height:100%;object-fit:cover;display:block}
.gb small{position:absolute;left:7px;top:7px;padding:2px 10px;border-radius:17.9px;background:var(--o);font-size:9.8px;line-height:15.7px;text-transform:uppercase;color:#fff}
.wh{display:flex;justify-content:space-between;align-items:baseline;margin:18px 18px 0}
.wh strong{font-family:var(--py);font-weight:400;font-size:21.4px;line-height:25.7px}
.wh span{font-family:var(--ti);font-size:10.7px;text-transform:uppercase}
.wi{margin:14px 18px 0;padding-bottom:11px;border-bottom:1px solid rgba(151,146,101,.35)}
.wi .h{display:flex;align-items:center;gap:7px}
.wi .h i{display:grid;place-items:center;width:50px;height:30px;border-radius:5.4px;background:#f2f1eb}
.wi .h i svg{width:45px;height:17px}
.wi .h strong{flex:1;font-size:11.6px;text-transform:uppercase}
.wi .h time{font-family:var(--ti);font-size:9.8px;opacity:.7}
.wi p{font-family:var(--ti);font-size:12px;line-height:18.7px;margin-top:8px}
.gq{padding:14px 29px 0}
.gq .cd2{display:flex;gap:10px;margin-top:12px;padding:9px;border-radius:5.4px;border:1px solid #000;background:var(--o);color:#fff}
.gq .cd2:first-child{margin-top:0}
.gq .qr{flex:none;display:grid;place-items:center;width:136px;height:136px;background:#fff;border:1px solid #aeaeae}
.gq .qr img{width:134px;height:134px;object-fit:contain;display:block}
.gq .qr b{padding:6px;font-family:var(--ti);font-size:13px;color:#000;word-break:break-all;text-align:center}
.gq .in{flex:1;font-family:var(--ti);font-size:10.7px;line-height:16px;text-transform:uppercase}
.gq .in strong{display:block;font-weight:400;padding-bottom:4px;border-bottom:1px solid rgba(255,255,255,.7)}
.gq .in p{margin-top:12px}
.gq .in a,.gq .in button{display:flex;align-items:center;justify-content:center;gap:6px;width:100px;height:34px;margin:12px 0 0 auto;border:1px solid #fff;border-radius:44.6px;background:none;font:500 9.8px var(--ti);letter-spacing:.39px;text-transform:uppercase;color:#fff;text-decoration:none;cursor:pointer}
.gq .in svg{width:12px;height:12px}
.cdw{position:relative;height:215px;margin-top:40px;background:var(--o);color:#fff;text-align:center;overflow:hidden}
.cdw h2{font-family:var(--py);font-weight:400;font-size:28.6px;line-height:43px;padding-top:20px}
.cdw p{font-size:12.5px;line-height:18.75px;letter-spacing:1px;text-transform:uppercase}
.cdw .cd{display:flex;justify-content:center;gap:6px;margin-top:17px}
.cdw .cd-cell{width:70px;height:86px;padding:7px 6px 0;background:#f2f1eb;box-shadow:0 3.6px 3.6px rgba(0,0,0,.25);color:#000}
.cdw .cd-cell:nth-child(odd){rotate:-4deg}
.cdw .cd-cell:nth-child(even){rotate:3deg}
.cdw .cd-cell b{display:block;height:50px;background:#fff;font-weight:700;font-size:23.2px;line-height:50px}
.cdw .cd-cell span{display:block;font-family:var(--py);font-size:15.2px;line-height:26px;text-transform:capitalize}
.ft{position:relative;height:436px;background:#3a392e;overflow:hidden}
.ft>img{width:100%;height:100%;object-fit:cover;display:block}
.ft .bd{position:absolute;left:0;right:0;top:195px;height:169px;padding:0 21px;background:rgba(151,146,101,.5);color:#fff;text-align:center}
.ft h2{font-family:var(--py);font-weight:400;font-size:35.7px;line-height:71px}
.ft p{font-size:13.4px;line-height:22px}
`;

/** Hoa mao lương xanh ngà: nhiều lớp cánh tròn ôm nhau. */
function ranun(x: number, y: number, r: number): string {
  const rings = [
    [1, '#e2e7b8', '#b9c27e'],
    [0.78, '#edf0cd', '#c7cf91'],
    [0.56, '#dfe6ad', '#b4bf74'],
    [0.34, '#cad58b', '#a3af63'],
  ] as const;
  return `<g transform="translate(${x} ${y})">${rings.map(([k, f, s]) => `<circle r="${(r * k).toFixed(1)}" fill="${f}" stroke="${s}" stroke-width=".8"/>`).join('')}<path d="M${-r * 0.7} ${-r * 0.1}C${-r * 0.3} ${-r * 0.5} ${r * 0.3} ${-r * 0.5} ${r * 0.7} ${-r * 0.1}" fill="none" stroke="#b9c27e" stroke-width=".7"/><circle r="${(r * 0.14).toFixed(1)}" fill="#8f9b4f"/></g>`;
}
/** Hoa đậu thơm tím hồng. */
const spea = (x: number, y: number, r: number, rot: number) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${r / 10})"><path d="M0 4C-9 4-12-4-8-9S4-12 8-8 8 4 0 4Z" fill="#c98aa0" stroke="#a96a82" stroke-width=".6"/><path d="M0 4C-4 2-5-3-2-5S4-4 4-1 3 4 0 4Z" fill="#e2b3c4"/><path d="M0 4C0 8 1 10 2 13" stroke="#7d8a4c" stroke-width="1.2" fill="none"/></g>`;
/** Cành lá ô liu thuôn dài. */
function spray(x: number, y: number, rot: number, len: number, n = 6): string {
  const leaves = Array.from({ length: n }, (_, i) => {
    const t = (i + 1) / (n + 1);
    const side = i % 2 ? 1 : -1;
    return `<path transform="translate(0 ${(-len * t).toFixed(1)}) rotate(${side * 52}) scale(${(1 - t * 0.4).toFixed(2)})" d="M0 0C4-6 4-16 0-22C-4-16-4-6 0 0Z" fill="${i % 3 ? '#7d8a4c' : '#93a05e'}"/>`;
  }).join('');
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 0V${-len}" stroke="#6b7840" stroke-width="1.2"/>${leaves}<path transform="translate(0 ${-len})" d="M0 0C4-6 4-14 0-20C-4-14-4-6 0 0Z" fill="#7d8a4c"/></g>`;
}
const svg = (vb: string, inner: string) => `<svg viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
const BQ_TOP = svg('0 0 148 209', `${spray(70, 200, -10, 150, 8)}${spray(60, 200, -40, 110)}${spray(80, 200, 30, 100)}${spea(44, 70, 13, -20)}${ranun(80, 110, 18)}${spea(96, 60, 9, 30)}`);
const BQ_RIGHT = svg('0 0 122 234', `${spray(60, 230, 6, 200, 9)}${spray(64, 230, 30, 130)}${ranun(70, 100, 24)}${spea(44, 76, 12, -20)}${spea(90, 160, 9, 40)}`);
const BQ_LEFT = svg('0 0 134 224', `${spray(60, 222, -14, 200, 9)}${spray(64, 222, 18, 140)}${ranun(66, 130, 24)}${spea(34, 110, 13, -30)}${spea(88, 80, 8, 20)}`);
const CL_MID = svg('0 0 108 70', `${spray(10, 64, 70, 80, 5)}${ranun(48, 40, 16)}`);
const CL_LEFT = svg('0 0 102 137', `${spray(50, 134, -20, 120, 7)}${spray(54, 134, 20, 90)}`);
const SIDE_L = svg('0 0 72 140', `${spray(36, 138, 6, 120, 7)}${ranun(40, 34, 14)}`);
const SIDE_R = svg('0 0 67 140', `${spray(34, 138, -6, 120, 7)}${spea(32, 30, 12, 10)}`);

/** Phong bì ô liu đóng (bìa): nắp tam giác, chữ lồng trắng. */
const envClosed = (a: string, b: string) =>
  `<svg viewBox="0 0 320 211" aria-hidden="true"><rect width="320" height="211" rx="3" fill="#8f8b5c"/><path d="M0 211L132 106M320 211L188 106" stroke="#a8a476" stroke-width="1.2"/><path d="M0 0H320L170 120Q160 127 150 120Z" fill="#9a966a"/><path d="M4 2L160 118L316 2" fill="none" stroke="#b5b289" stroke-width="1"/><text x="160" y="140" text-anchor="middle" font-family="Pinyon Script,cursive" font-size="24" fill="#fff">${a}</text><text x="170" y="154" text-anchor="middle" font-family="Pinyon Script,cursive" font-size="24" fill="#fff">${b}</text></svg>`;
/** Phong bì ô liu mở: thân sau (dưới ảnh) và túi trước (trên ảnh). */
const ENV_BACK = `<svg viewBox="0 0 337 387" aria-hidden="true"><path d="M8 156L168 24L329 156Z" fill="#a19d70"/><rect x="8" y="154" width="321" height="222" rx="3" fill="#8f8b5c"/></svg>`;
const ENV_FRONT = `<svg viewBox="0 0 337 387" aria-hidden="true"><path d="M8 162L168 258L329 162V376H8Z" fill="#949061"/><path d="M8 376L140 270M329 376L197 270" stroke="#a8a476" stroke-width="1.1"/><path d="M8 162L168 258L329 162" fill="none" stroke="#b9b68e" stroke-width="1.2"/></svg>`;
/** Tấm vé "Save our date" có cuống răng cưa. */
const TICKET = `<svg viewBox="0 0 262 167" preserveAspectRatio="none" aria-hidden="true"><path d="M6 4H256Q258 4 258 6V161Q258 163 256 163H6Q4 163 4 161V6Q4 4 6 4Z" fill="#f2ede0" stroke="#d2cbb4"/><path d="M42 10V157" stroke="#b7af96" stroke-dasharray="3 3"/><circle cx="42" cy="4" r="5" fill="#949061"/><circle cx="42" cy="163" r="5" fill="#949061"/><rect x="10" y="10" width="242" height="147" fill="none" stroke="#e0d9c4"/></svg>`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const HEART_O = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="none" stroke="#fff" stroke-width="2"/></svg>`;
const PIN = `<svg class="pin" viewBox="0 0 16 20" aria-hidden="true"><path d="M8 0a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.6A2.6 2.6 0 1 1 8 4.4a2.6 2.6 0 0 1 0 5.2z" fill="#fff"/></svg>`;
const ico = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const sig = (k: number) => `<svg viewBox="0 0 45 17" aria-hidden="true"><path d="M2 ${10 + k}C6 4 9 14 13 8S19 5 23 10s6 3 9-2 5-2 7 1 3 1 5-2" fill="none" stroke="#222" stroke-width="1.2" stroke-linecap="round"/></svg>`;

const JS = `<script>(function(){
document.querySelectorAll('[data-side]').forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-side');document.querySelectorAll('[data-side]').forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false')});document.querySelectorAll('[data-for]').forEach(function(p){p.hidden=p.getAttribute('data-for')!==k&&p.getAttribute('data-for')!=='all'})})});
document.querySelectorAll('.stp').forEach(function(s){var o=s.querySelector('output'),h=s.querySelector('input');function set(n){n=Math.max(1,Math.min(10,n));o.textContent=n;h.value=n}s.querySelector('[data-dec]').addEventListener('click',function(){set(+h.value-1)});s.querySelector('[data-inc]').addEventListener('click',function(){set(+h.value+1)});var f=s.closest('form');if(f)f.addEventListener('reset',function(){setTimeout(function(){set(1)})})});
var s=document.querySelector('[data-sign]');if(s)s.addEventListener('click',function(){var f=document.querySelector('.rsvp textarea');if(f){f.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(function(){f.focus()},500)}});
})();</script>`;

function calTable(v: ReturnType<typeof buildView>): string {
  const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
  const n = new Date(v.year, v.monthIndex + 1, 0).getDate();
  const cells: string[] = [];
  for (let i = 0; i < lead; i++) cells.push('<td></td>');
  for (let d = 1; d <= n; d++) cells.push(d === v.dayNum ? `<td class="is-day" aria-label="Ngày cưới ${d}"><i aria-hidden="true">${HEART}</i><b>${d}</b></td>` : `<td>${d}</td>`);
  while (cells.length % 7) cells.push('<td></td>');
  const rows = Array.from({ length: cells.length / 7 }, (_, i) => `<tr>${cells.slice(i * 7, i * 7 + 7).join('')}</tr>`).join('');
  return `<table aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}"><thead><tr>${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
}

export function renderOLiuHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const hero = v.photos.hero || q.next();
  const p2 = q.next() || hero;
  const calP = q.next() || hero;
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const alb = q.take(10);
  const gbP = q.next() || hero;
  const endP = q.next() || hero;
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const [i1, i2] = initials(v);
  const guest = v.guest === 'Quý Khách' || v.guest === 'bạn' ? 'Quý vị &amp; Gia đình' : v.guest;
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const lun = v.lunar ? `( ${v.lunar.replace(/^\(tức /, 'Nhằm ').replace(/\)$/, '')} )` : '';
  const short = (n: string) => n.trim().split(/\s+/).slice(-2).join(' ');
  const par = (x: typeof g) => `${x.father ? `<p>Ông ${x.father}</p>` : ''}${x.mother ? `<p>Bà ${x.mother}</p>` : ''}`;
  const ev = (title: string, t: string, side: string, place: string, addr: string) =>
    `<div class="ev" data-for="${side}"${side === 'trai' ? ' hidden' : ''}><h3>${title}</h3>${
      v.hasDate ? `<p class="at">Được tổ chức vào lúc ${t} - ${v.weekday}</p><p class="d">${v.day}.${v.month}.${v.yearStr}</p>${lun ? `<p class="lu">${lun}</p>` : ''}` : ''
    }${place ? `${PIN}<p class="pl">${place}</p>` : ''}${addr ? `<p class="ad">${addr}</p>` : ''}${v.mapUrl ? `<a href="${v.mapUrl}" target="_blank" rel="noopener">Xem bản đồ</a>` : ''}</div>`;
  const rsvp = rsvpHtml(v)
    .replace('placeholder="Nhập tên của bạn"', 'placeholder="Tên của bạn là gì?"')
    .replace('<legend>Bạn là khách của</legend>', '<legend>Bạn là khách mời của</legend>')
    .replace('<legend>Bạn sẽ tham dự chứ?</legend>', '<legend>Bạn có tham dự không?</legend>')
    .replace('/> Có, tôi sẽ tham dự', '/>Có, mình sẽ đến')
    .replace('/> Tôi bận, rất tiếc không thể tham dự', '/>Rất tiếc, mình bận')
    .replace('<label data-guests>', '<div data-guests>')
    .replace(
      /Số lượng người tham dự<select name="guestsCount">[\s\S]*?<\/select><\/label>/,
      '<span>Số người tham dự <small>(gồm cả bạn)</small></span><span class="stp"><button type="button" data-dec aria-label="Bớt một người">−</button><output aria-live="polite">1</output><input type="hidden" name="guestsCount" value="1" /><button type="button" data-inc aria-label="Thêm một người">+</button></span></div>'
    )
    .replace('placeholder="Gửi lời chúc tới hai bạn"', 'placeholder="Lời chúc gửi cô dâu chú rể"')
    .replace('<button type="submit">Gửi xác nhận</button>', `<button type="submit">${ico('<path d="M12 20.5 3.6 12.3A4.9 4.9 0 0 1 12 6.1a4.9 4.9 0 0 1 8.4 6.2z"/>')}Gửi xác nhận tham dự</button>`);
  const gifts = v.gifts
    .map(
      (x) => `<div class="cd2" data-anim="fadeInUp"><span class="qr">${x.qr ? `<img src="${x.qr}" alt="Mã QR chuyển khoản ${x.bank}" loading="lazy" />` : `<b>${x.number}</b>`}</span><div class="in"><strong>${x.owner || x.label}</strong><p>${x.label}</p><p>${x.bank ? `${x.bank} · ${x.number}` : 'Sự hiện diện của bạn là món quà quý giá nhất đối với chúng tôi'}</p>${
        x.qr ? `<a href="${x.qr}" download target="_blank" rel="noopener">${ico('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>')}Tải mã QR</a>` : `<button type="button" data-copy="${x.number}">Sao chép</button>`
      }</div></div>`
    )
    .join('');
  const cdCell = (k: string, l: string) => `<div class="cd-cell"><b data-cd="${k}">00</b><span>${l}</span></div>`;

  const body = `
<div class="intro ol-cv ppr" data-cover aria-label="Bìa thiệp">
  <div class="in">
    <p class="k c up">Thân mời</p>
    <p class="g c">${guest}</p>
    <i class="ln"></i>
    <span class="fl" style="left:14px;top:266px;width:60px;height:80px">${CL_LEFT}</span>
    <div class="env">${envClosed(i1, i2)}</div>
    <span class="fl" style="left:258px;top:238px;width:122px;height:234px">${BQ_RIGHT}</span>
    <span class="fl" style="left:-20px;top:410px;width:110px;height:224px">${BQ_LEFT}</span>
    <p class="tap up">Chạm vào thiệp để mở</p>
    <p class="nm c up">${g.name} &amp; ${b.name}</p>
    ${v.hasDate ? `<p class="dt c">${v.day}.${v.month}.${v.yearStr}</p>` : ''}
    <button type="button" data-open aria-label="Mở thiệp của ${g.name} và ${b.name}"></button>
  </div>
</div>
${heartFallHtml('#c98aa0', 10)}
<div class="page">
  <section class="hero ppr">
    <span class="eb">${ENV_BACK}</span>
    <span class="fl" style="left:3px;top:260px;width:102px;height:137px;z-index:1">${CL_LEFT}</span>
    ${hero ? `<span class="pol" style="left:29px;top:117px;width:178px;height:267px;rotate:-6deg"><img src="${hero}" alt="${alt}" style="left:8px;top:10px;width:162px;height:209px" /></span>` : ''}
    ${p2 ? `<span class="pol" style="left:166px;top:66px;width:178px;height:271px;rotate:5deg"><img src="${p2}" alt="${alt}" style="left:10px;top:9px;width:158px;height:212px" /></span>` : ''}
    <span class="fl" style="left:39px;top:21px;width:148px;height:209px;z-index:2">${BQ_TOP}</span>
    <span class="fl" style="left:200px;top:221px;width:108px;height:70px;z-index:2">${CL_MID}</span>
    <div class="tk">${TICKET}<p class="a">Save our date</p>${v.hasDate ? `<p class="b">${v.day}.${v.month}.${v.yearStr}</p>` : ''}<p class="w">We're getting married!</p><span class="s">${short(g.name)} - ${short(b.name)}</span></div>
    <span class="ef">${ENV_FRONT}</span>
    <p class="mo" aria-hidden="true"><span>${i1}</span><span>${i2}</span></p>
    <span class="fl" style="left:253px;top:243px;width:122px;height:234px;z-index:4">${BQ_RIGHT}</span>
    <span class="fl" style="left:-29px;top:419px;width:134px;height:224px;z-index:4">${BQ_LEFT}</span>
    <p class="nm" data-anim="fadeInLeft">${g.name} &amp; ${b.name}</p>
    ${v.hasDate ? `<p class="dt" data-anim="fadeInRight">${v.day}.${v.month}.${v.yearStr}</p>` : ''}
  </section>
  ${v.hasDate ? `<section class="cl"><span class="pol" data-anim="fadeInLeft">${calP ? img(calP, alt) : ''}<p>Moments</p></span><h2 data-anim="zoomIn">Tháng ${v.month} - ${v.yearStr}</h2>${calTable(v)}</section>` : ''}
  <section class="iv">
    <div data-anim="zoomIn"><p class="k">Thân mời</p><p class="g">${guest}</p><i class="ln"></i><p class="t">Tham dự tiệc chung vui<br/>cùng gia đình chúng tôi</p></div>
    <p class="n" data-anim="fadeInLeft">${g.name}</p><span class="a" aria-hidden="true">&amp;</span><p class="n" data-anim="fadeInRight">${b.name}</p>
    <span class="fl" style="left:283px;top:205px;width:92px;height:210px;z-index:2">${BQ_RIGHT}</span>
    ${brideP ? `<span class="pol" style="left:174px;top:284px;rotate:5deg" data-anim="fadeInRight">${img(brideP, `Cô dâu ${b.name}`)}</span>` : ''}
    ${groomP ? `<span class="pol" style="left:9px;top:301px;rotate:-6deg" data-anim="fadeInLeft">${img(groomP, `Chú rể ${g.name}`)}</span>` : ''}
    <span class="fl" style="left:0;top:444px;width:106px;height:173px;z-index:2">${BQ_LEFT}</span>
  </section>
  <section class="fam"><div><h3>Nhà trai</h3>${par(g)}</div><div><h3>Nhà gái</h3>${par(b)}</div></section>
  <section class="evs">
    ${ceremony ? `<div class="sw" role="tablist" aria-label="Xem lễ của nhà gái hoặc nhà trai"><button type="button" role="tab" data-side="gai" aria-selected="true">Nhà gái</button><button type="button" role="tab" data-side="trai" aria-selected="false">Nhà trai</button></div>` : ''}
    <div class="card" data-anim="fadeInUp">
      ${ceremony ? `${ev('Lễ Vu Quy', ceremony.time, 'gai', 'Tư gia nhà gái', '')}${ev('Lễ Thành Hôn', ceremony.time, 'trai', 'Tư gia nhà trai', '')}` : ''}
      ${ev('Tiệc Cưới', v.time, 'all', v.venue ? `Tại ${v.venue}` : '', v.address)}
    </div>
  </section>
  ${v.schedule.length ? `<section class="sec"><h2 class="sh">Lịch Trình</h2><ol class="sch" data-anim="fadeInUp">${v.schedule.map((s) => `<li><time>${s.time}</time><i>${HEART_O}</i><span>${s.title}</span></li>`).join('')}</ol>
  <div class="dc"><em>Dress code</em><div aria-label="Gợi ý màu trang phục: trắng, be, đỏ rượu"><i style="background:#fff"></i><i style="background:#d9c7b8"></i><i style="background:#8f1d2c"></i></div></div></section>` : ''}
  ${alb.length ? `<section class="sec" style="padding-top:34px"><h2 class="sh">Album Hình Cưới</h2><div class="alb">${alb.map((x, i) => `<span data-anim="${i % 2 ? 'fadeInRight' : 'fadeInLeft'}">${img(x, alt)}</span>`).join('')}</div></section>` : ''}
  <section class="sec" style="padding-top:22px"><h2 class="sh">Xác Nhận Tham Dự</h2><p class="dsc">Mong quý khách báo trước giúp chúng tôi để việc đón tiếp được chu đáo nhất. Trân trọng!</p><div class="rs">${rsvp}</div></section>
  <section class="sec" style="padding-top:30px"><h2 class="sh">Sổ Lưu Bút</h2><p class="dsc">Ký tên và gửi lời chúc đến chúng mình.</p>
    <div class="gb" data-anim="fadeInUp">${gbP ? img(gbP, alt) : ''}${v.real ? '' : '<small>2 chữ ký</small>'}</div>
    <div style="padding:15px 14px 0"><button type="button" class="bt" data-sign>${ico('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>')}Ký tên &amp; gửi lời chúc</button></div>
    ${v.real ? '' : `<p class="wh"><strong>Lời chúc</strong><span>${SAMPLE_WISHES.length} lời chúc</span></p>${SAMPLE_WISHES.map(([n, d, m], i) => `<article class="wi" data-anim="fadeInUp"><p class="h"><i>${sig(i)}</i><strong>${n}</strong><time>${d}</time></p><p>${m}</p></article>`).join('')}`}
  </section>
  ${v.gifts.length ? `<section class="sec" style="padding-top:24px"><h2 class="sh">Gửi Quà Mừng Cưới</h2><div class="gq">${gifts}</div></section>` : ''}
  ${v.iso ? `<section class="cdw"><span class="fl" style="left:-21px;top:114px;width:72px;height:140px;rotate:-12deg">${SIDE_L}</span><span class="fl" style="left:324px;top:119px;width:67px;height:140px;rotate:10deg">${SIDE_R}</span><h2>Cùng Đếm Ngược</h2>${v.hasDate ? `<p>${v.weekday} · ${v.day}.${v.month}.${v.yearStr}</p>` : ''}<div class="cd" data-countdown="${v.iso}" role="timer" aria-label="Thời gian đến ngày cưới">${cdCell('d', 'Ngày')}${cdCell('h', 'Giờ')}${cdCell('m', 'Phút')}${cdCell('s', 'Giây')}</div></section>` : ''}
  <footer class="ft">${endP ? img(endP, alt) : ''}<div class="bd"><h2 data-anim="fadeIn">Lời cảm ơn!</h2><p data-anim="fadeInUp">Cảm ơn bạn đã dành tình cảm cho chúng mình! Sự hiện diện của bạn là món quà quý giá nhất, khiến ngày trọng đại của chúng mình thêm trọn vẹn và đáng nhớ.</p></div></footer>
</div>
${JS}`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: O_LIU_ID });
}
