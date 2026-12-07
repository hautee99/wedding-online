import type { WeddingConfig } from '../types';
import { buildView, countdownHtml, documentHtml, giftsHtml, HEART_PATH, img, leafWreath, photoQueue, rsvpHtml, waxSeal } from './shared';
import { FALL_CSS, heartFallHtml, initials, PAPER, SAMPLE_WISHES } from './motdoiKit';

/**
 * Mẫu Hoa Rum, dựng lại 1:1 theo mẫu "Hoa rum" của motdoi.com.vn (đo ở khổ 375px, cao 6758px):
 * giấy kem thớ mịn, đỏ rượu #6b1526, chữ đen. Bìa: "Thân mời Quý vị & Gia đình", phong bì kem dập nổi nhành
 * rum, dấu sáp đỏ rượu, ảnh polaroid nghiêng và hai bó hoa rum; chạm để mở thì dấu sáp tan, ảnh trượt vào giữa,
 * bìa mờ dần. Trang: "Save our date!" phong bì mở hai ảnh polaroid; lịch tháng trên ảnh mờ, ngày cưới trong tim
 * trắng nhịp đập; vòng lá chữ lồng và đếm ngược bốn ô; ảnh lớn lật vào; thân mời, polaroid chú rể / cô dâu; hai
 * họ; nút Nhà gái / Nhà trai đổi thẻ lễ (giờ | ngày lớn | thứ); Lịch Trình; Dress code; Album hai cột; Xác Nhận
 * Tham Dự dạng viên thuốc; Sổ Lưu Bút khung ảnh; Lời chúc; nút Gửi quà mừng cưới; "See you on our big day!" tim
 * đếm ngày; ảnh cuối "Lời cảm ơn!".
 * Font: Lora, Inter giữ đúng bản gốc; Rift → Barlow Condensed, Funky (chữ viết tay) → Ms Madi.
 * Hoa rum, phong bì, dấu sáp và chữ ký mẫu tự vẽ bằng SVG.
 */
export const HOA_RUM_ID = 'hoa-rum';

const FONTS = 'family=Lora:wght@400;500&family=Inter:wght@700&family=Barlow+Condensed:wght@300;400;500&family=Ms+Madi&family=Great+Vibes';

const W = '#6b1526';

const CSS = `
:root{--w:${W};--ri:'Barlow Condensed',sans-serif;--fk:'Ms Madi',cursive;--lo:'Lora',serif}
body{background:#fcfcfc;font-family:var(--ri);color:#000}
.page{background:#f7f6f3 ${PAPER};box-shadow:0 0 40px rgba(0,0,0,.08)}
.c{text-align:center}
.up{text-transform:uppercase}
${FALL_CSS}
@keyframes hrPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
@keyframes hrIn{from{opacity:0;transform:translateX(40px)}to{opacity:1;transform:none}}
@keyframes hrInL{from{opacity:0;transform:translateX(-40px)}to{opacity:1;transform:none}}
.ca{position:absolute;pointer-events:none}
.ca svg{display:block;width:100%;height:100%;overflow:visible}
/* bìa */
.hr-cv{position:fixed;inset:0;z-index:70;background:#fff;transition:opacity .9s ease 1.3s,visibility 0s linear 2.2s}
.is-open .hr-cv{opacity:0;visibility:hidden;pointer-events:none}
.hr-cv .in{position:relative;width:375px;height:100%;max-height:812px;margin:0 auto}
.hr-cv .k{position:absolute;left:0;right:0;top:143px;font-size:13.4px;line-height:20px;letter-spacing:1.9px;color:#3a3a3a}
.hr-cv .g{position:absolute;left:0;right:0;top:165px;font-family:var(--fk);font-size:34px;line-height:46px;color:var(--w)}
.hr-cv .ln{position:absolute;left:65px;right:65px;top:213px;height:1px;background:rgba(107,21,38,.5)}
.hr-cv .env{position:absolute;left:46px;top:276px;width:282px;height:200px;filter:drop-shadow(0 12px 10px rgba(0,0,0,.12))}
.hr-cv .env svg{width:100%;height:100%;display:block}
.hr-cv .sl{position:absolute;left:119px;top:84px;width:46px;height:46px;transition:opacity .5s,transform .5s}
.is-open .hr-cv .sl{opacity:0;transform:scale(.6)}
.hr-cv .pol{position:absolute;left:8px;top:336px;width:148px;height:188px;padding:7px 7px 30px;background:#f2f1eb;box-shadow:0 3.6px 3.6px rgba(0,0,0,.25);rotate:-6deg;transition:transform 1.2s cubic-bezier(.4,.1,.3,1),rotate 1.2s}
.hr-cv .pol img{width:100%;height:100%;object-fit:cover;display:block}
.is-open .hr-cv .pol{transform:translate(50px,-58px);rotate:0deg}
.hr-cv .tap{position:absolute;left:0;right:0;top:540px;font-size:12.5px;line-height:20px;letter-spacing:2.6px;color:#555;display:flex;align-items:center;justify-content:center;gap:10px;transition:opacity .4s}
.hr-cv .tap::before,.hr-cv .tap::after{content:"";width:22px;height:1px;background:#777}
.is-open .hr-cv .tap{opacity:0}
.hr-cv .tm{position:absolute;left:0;right:0;top:566px;font-family:var(--fk);font-size:27px;line-height:34px;color:#333}
.hr-cv .nm{position:absolute;left:0;right:0;top:609px;font-size:21px;line-height:28px}
.hr-cv .dt{position:absolute;left:0;right:0;top:641px;font-size:14px;line-height:20px}
.hr-cv button{position:absolute;inset:0;z-index:3;border:0;background:none;cursor:pointer}
/* trang */
.hero{position:relative;height:591px}
.hero h1{position:absolute;left:0;right:0;top:21px;font-family:var(--fk);font-weight:400;font-size:32px;line-height:48px;text-align:center}
.is-open .hero h1{animation:hrIn 2s ease both}
.hero .eb{position:absolute;left:42px;top:80px;width:290px;height:363px}
.hero .eb svg,.hero .ef svg{width:100%;height:100%;display:block}
.hero .ef{position:absolute;left:42px;top:80px;width:290px;height:363px;z-index:2;pointer-events:none}
.hero .pp{position:absolute;z-index:1;padding:7px 7px 0;background:#f2f1eb;box-shadow:0 3.6px 3.6px rgba(0,0,0,.25)}
.is-open .hero .pp{animation:zZoomIn 2s ease both}
.hero .pp img{display:block;width:100%;object-fit:cover}
.hero .pp p{height:38px;display:flex;align-items:center;justify-content:center;gap:6px}
.hero .sl{position:absolute;left:168px;top:355px;z-index:3;width:46px;height:46px}
.hero .tx{position:absolute;left:0;right:0;top:507px;font-size:21.4px;line-height:32px;text-align:center;text-transform:uppercase}
.is-open .hero .tx{animation:hrInL 2s ease both}
.mc{position:relative;height:235px;overflow:hidden}
.mc>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.mc::before{content:"";position:absolute;inset:0;z-index:1;background:rgba(242,241,235,.5)}
.mc>*:not(img){position:relative;z-index:2}
.mc h2{font-family:var(--fk);font-weight:400;font-size:28.6px;line-height:57px;text-align:center;padding-top:12px}
.mc table{width:316px;margin:-4px auto 0;border-collapse:collapse;text-align:center}
.mc th{font-weight:400;font-size:16px;line-height:19px;text-transform:uppercase;padding-bottom:8px}
.mc th abbr{text-decoration:none}
.mc td{position:relative;height:22.7px;font-size:15px;line-height:16px}
.mc .is-day i{position:absolute;left:50%;top:50%;width:37px;height:32px;margin:-16px 0 0 -18.5px;color:#fff;animation:hrPulse 1s ease-in-out infinite}
.mc .is-day i svg{width:100%;height:100%;display:block}
.mc .is-day b{position:relative;font-family:var(--fk);font-weight:400;font-size:24px;color:var(--w)}
.mono{position:relative;height:214px}
.mono .wr{position:absolute;left:153px;top:9px;width:68px;height:79px;color:#000}
.mono .wr svg{width:100%;height:100%}
.mono .wr b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:'Great Vibes',cursive;font-weight:400;font-size:25px;line-height:18px;flex-direction:column}
.mono .wr b span+span{margin:-4px 0 0 12px}
.mono p{position:absolute;left:0;right:0;top:95px;font-size:15.2px;line-height:23px;text-transform:uppercase;text-align:center}
.cd{position:absolute;left:72px;top:132px;display:flex;gap:6px}
.cd-cell{display:flex;flex-direction:column;align-items:center;justify-content:center;width:56px;height:63px;border-radius:10.7px;background:#ecebe3;box-shadow:inset 0 0 0 1px rgba(0,0,0,.04)}
.cd-cell b{font-weight:400;font-size:23.2px;line-height:29px}
.cd-cell span{font-size:13.4px;line-height:16.7px;text-transform:uppercase;opacity:.9}
.big{position:relative;height:398px}
.big .fr{position:absolute;left:70px;top:1px;width:242px;height:355px;border:4px solid #f2f1eb;background:#e6e3db}
.big .fr img{width:100%;height:100%;object-fit:cover;display:block}
.inv{position:relative;height:473px;text-align:center}
.inv .k{font-size:16px;line-height:24px;text-transform:uppercase;padding-top:4px}
.inv .g{font-family:var(--fk);font-size:35.7px;line-height:48px;color:var(--w);margin-top:4px}
.inv .ln{width:250px;height:1px;margin:2px auto 0;background:rgba(107,21,38,.5)}
.inv .t{font-size:16px;line-height:24px;text-transform:uppercase;margin-top:12px}
.inv .pp{position:absolute;width:192px;height:254px;padding:7px 9px 0;background:#f2f1eb;box-shadow:0 3.6px 3.6px rgba(0,0,0,.25)}
.inv .pp img{display:block;width:100%;height:199px;object-fit:cover}
.inv .pp em{display:block;font-family:var(--fk);font-style:normal;font-size:21.4px;line-height:26px;color:#444;margin-top:2px}
.inv .pp b{display:block;font-family:var(--lo);font-weight:400;font-size:13.4px;line-height:18px;letter-spacing:.54px;text-transform:uppercase}
.fam{display:grid;grid-template-columns:168px 168px;justify-content:space-between;padding:0 13px;height:90px;text-align:center;text-transform:uppercase}
.fam h3{font-weight:500;font-size:16px;line-height:24px}
.fam p{font-size:14.3px;line-height:21.4px;color:#333}
.evs{padding-top:16px}
.sw{display:flex;justify-content:center;gap:7px}
.sw button{width:96px;height:29px;border-radius:44.6px;border:1px solid #000;background:none;font:400 14.3px/21px var(--ri);text-transform:uppercase;color:#000;cursor:pointer}
.sw button[aria-selected=true]{background:#000;color:#fff}
.ev{margin:14px 14px 0;padding:17px 15px 18px;border-radius:10.7px;background:#f2f1eb;box-shadow:0 3.6px 3.6px rgba(0,0,0,.25);text-align:center}
.ev[hidden]{display:none}
.ev+.ev{margin-top:33px}
.ev h3{font:700 17px/25.4px Inter,sans-serif;text-transform:uppercase}
.ev .row{display:grid;grid-template-columns:1fr 1px 80px 1px 1fr;align-items:center;margin-top:14px;color:var(--w);text-transform:uppercase}
.ev .row i{height:38px;background:rgba(107,21,38,.45)}
.ev .row small{display:block;font-size:11.2px;line-height:11px;letter-spacing:2.2px;opacity:.78}
.ev .row b{display:block;font-weight:500;font-size:19.6px;line-height:20px;letter-spacing:.8px;margin-top:7px}
.ev .row strong{font-weight:400;font-size:48px;line-height:51px}
.ev .lu{font-size:13px;line-height:19.4px;letter-spacing:.5px;text-transform:uppercase;color:#3a3a3a;margin-top:10px}
.ev .pin{display:block;width:16px;height:20px;margin:22px auto 0}
.ev .pl{font-family:var(--lo);font-size:17px;line-height:24.6px;margin-top:6px}
.ev .ad{font-size:14.3px;line-height:22px;letter-spacing:.7px;text-transform:uppercase;color:#3a3a3a;margin-top:4px}
.ev a{display:block;width:171px;height:25px;margin:14px auto 0;border:1px solid #000;border-radius:44.6px;font-size:13.4px;line-height:23px;text-transform:uppercase;color:#000;text-decoration:none}
.sh{display:flex;align-items:center;gap:8px;padding:0 9px 0 11px;font-family:var(--fk);font-weight:400;font-size:28.6px;line-height:43px}
.sh::after{content:"";flex:1;height:1px;background:#000;margin-top:4px}
.sec{padding-top:19px}
.sec>p.d{padding:0 9px;font-size:13.4px;line-height:20px;text-align:justify;text-transform:uppercase}
.sch{margin:14px 14px 0;padding:13px 16px;border-radius:10.7px;background:#f2f1eb;box-shadow:0 3.6px 3.6px rgba(0,0,0,.25);list-style:none}
.sch li{display:flex;align-items:center;height:34.6px;border-top:1px dashed rgba(0,0,0,.35)}
.sch li:first-child{border-top:0}
.sch time{width:52px;font-weight:500;font-size:16px}
.sch li span{display:flex;align-items:center;gap:10px;font-size:15.2px;text-transform:uppercase}
.sch li span::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--w);margin-left:6px}
.dc{display:flex;align-items:center;justify-content:center;gap:6px;margin-top:18px}
.dc em{font-family:var(--fk);font-style:normal;font-size:21.4px;line-height:32px;margin-right:4px}
.dc i{width:21px;height:21px;border-radius:50%;border:1px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.25)}
.alb{display:grid;grid-template-columns:175px 175px;justify-content:space-between;row-gap:7px;padding:9px 9px 0}
.alb span{height:261px;border:1px solid #f2f1eb;background:#e6e3db}
.alb img{width:100%;height:100%;object-fit:cover;display:block}
.rs{padding:17px 29px 0}
.rsvp{gap:14px}
.rsvp h3{display:none}
.rsvp>label:first-of-type{font-size:0;gap:0}
.rsvp input[type=text],.rsvp textarea{height:31px;padding:0 15px;border:1px solid #000;border-radius:44.6px;background:rgba(255,255,255,.35);font:400 14.3px var(--ri);text-transform:uppercase;color:#000}
.rsvp textarea{height:62px;padding:6px 15px;border-radius:16px;text-transform:none;resize:none}
.rsvp input::placeholder,.rsvp textarea::placeholder{color:#333}
.rsvp label,.rsvp legend{font-size:13.4px;line-height:20px;text-transform:uppercase;padding-left:13px}
.rsvp fieldset{display:grid;grid-template-columns:1fr 1fr;gap:6px 8px}
.rsvp fieldset legend{grid-column:1/-1;margin-bottom:6px}
.rsvp label.opt{display:flex;align-items:center;justify-content:center;gap:6px;height:31px;padding:0;border:1px solid #000;border-radius:44.6px;font-size:12.5px;cursor:pointer}
.rsvp label.opt:has(input:checked){background:#000;color:#fff}
.rsvp label.opt input{position:absolute;opacity:0;pointer-events:none}
.rsvp [data-guests]{position:relative;display:flex;align-items:center;justify-content:space-between;height:42px;padding:0 4px 0 15px;border:1px solid #000;border-radius:44.6px;font-size:12.5px}
.rsvp [data-guests][hidden]{display:none}
.rsvp [data-guests] small{font-size:12.5px;text-transform:none;opacity:.75}
.stp{display:flex;align-items:center;gap:10px}
.stp button{width:28px;height:28px;border-radius:50%;border:1px solid #000;background:none;font-size:18px;line-height:1;cursor:pointer}
.stp button:first-child{border-color:rgba(0,0,0,.3);color:rgba(0,0,0,.45)}
.stp output{min-width:23px;text-align:center;font-family:var(--lo);font-size:16px}
.rsvp button[type=submit],.bk{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:31px;border:1px solid #000;border-radius:44.6px;background:#000;color:#fff;font:400 16px/24px var(--ri);text-transform:uppercase;cursor:pointer}
.bk svg{width:15px;height:15px}
.gb{position:relative;margin:19px 21px 0;padding:7px 7px 32px;background:#f2f1eb;box-shadow:0 3.6px 3.6px rgba(0,0,0,.25)}
.gb .ph{position:relative;height:477px;background:#fbfaf7}
.gb .ph img{width:100%;height:100%;object-fit:cover;display:block}
.gb .ph small{position:absolute;right:8px;top:7px;padding:2px 7px;border-radius:44.6px;background:rgba(0,0,0,.72);color:#fff;font-size:12.5px;line-height:19px;text-transform:uppercase}
.gb .ph svg.sg{position:absolute}
.gb>svg{position:absolute;right:13px;bottom:9px;width:14px;height:14px}
.wh{display:flex;justify-content:space-between;align-items:baseline;margin:16px 14px 0;padding-bottom:8px;border-bottom:1px solid #000}
.wh strong{font-family:var(--fk);font-weight:400;font-size:23.2px;line-height:30px}
.wh span{font-size:13.4px;text-transform:uppercase}
.wi{margin:12px 14px 0;padding:11px 13px 13px;border-radius:10.7px;background:#f2f1eb;box-shadow:0 1.8px 3.6px rgba(0,0,0,.12)}
.wi .hd{display:flex;align-items:center;gap:7px}
.wi .hd i{display:grid;place-items:center;width:52px;height:27px;border-radius:5.4px;background:#fff}
.wi .hd i svg{width:47px;height:17px}
.wi .hd strong{flex:1;font-weight:500;font-size:13.4px;text-transform:uppercase}
.wi .hd time{font-size:12.5px;opacity:.75}
.wi p{font-family:var(--lo);font-size:13.4px;line-height:21.4px;margin-top:8px}
.gf{padding:22px 29px 0;text-align:center}
.gf p{font-size:13.4px;line-height:20px;text-transform:uppercase;margin-bottom:11px}
.gift-list{margin-top:8px}
.gift-card{margin-top:10px;padding:14px;border-radius:10.7px;background:#f2f1eb;box-shadow:0 1.8px 3.6px rgba(0,0,0,.12);font-family:var(--lo);font-size:14px}
.gift-qr{width:150px;height:150px;margin:8px auto}
.sy{position:relative;margin:42px 14px 0;padding:19px 15px 22px;border-radius:10.7px;background:#f2f1eb;box-shadow:0 3.6px 3.6px rgba(0,0,0,.25);text-align:center}
.sy h2{font-family:var(--fk);font-weight:400;font-size:26.8px;line-height:40px}
.sy .ht{position:relative;width:112px;height:97px;margin:6px auto 0;color:var(--w);animation:hrPulse 1s ease-in-out infinite}
.sy .ht svg{width:100%;height:100%;display:block}
.sy .ht b{position:absolute;left:0;right:0;top:22px;font-weight:400;font-size:42.9px;line-height:43px;color:#fff}
.sy .nd{font-size:16px;line-height:24px;text-transform:uppercase;margin-top:2px}
.sy .hm{display:flex;justify-content:center;margin-top:14px}
.sy .hm span{width:72px;font-size:23px;line-height:26px}
.sy .hm span+span{border-left:1px solid #000}
.sy .hm small{display:block;font-size:14.3px;line-height:17px;text-transform:uppercase}
.sy .dd{display:inline-block;margin-top:14px;padding:4px 0;border-top:1px solid #000;border-bottom:1px solid #000;font-size:14.3px;line-height:21px;text-transform:uppercase}
.ft{position:relative;height:303px;margin-top:33px;overflow:hidden}
.ft>img{width:100%;height:100%;object-fit:cover;display:block}
.ft .bd{position:absolute;left:0;right:0;top:102px;height:138px;padding:9px 7px 0;background:rgba(242,241,235,.5);text-align:center}
.ft h2{font-family:var(--fk);font-weight:400;font-size:28.6px;line-height:48.6px}
.ft p{font-size:14.3px;line-height:21.4px}
`;

/** Một bông rum: mo hoa cuộn, nhị vàng, cuống xanh. (x, y) là gốc hoa. */
function calla(x: number, y: number, rot: number, s: number, cream: boolean, stem = 0): string {
  const [o, i2, sh] = cream ? ['#f1ead8', '#fbf7ec', '#d8cdb0'] : ['#6b1526', '#8e2238', '#4a0c19'];
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${stem ? `<path d="M0 0C1 ${stem * 0.4} -1 ${stem * 0.7} 1 ${stem}" fill="none" stroke="#5f7a3a" stroke-width="2.6" stroke-linecap="round"/>` : ''}<path d="M0 2C-9-5-17-22-15-40C-13-52-3-58 9-63C6-55 10-47 19-45C12-30 9-12 0 2Z" fill="${o}" stroke="${sh}" stroke-width=".8"/><path d="M9-63C2-51 2-41 6-35C10-41 14-44 19-45C10-47 6-55 9-63Z" fill="${i2}"/><path d="M-3-6C-10-16-12-30-8-42" fill="none" stroke="${sh}" stroke-opacity=".6" stroke-width="1"/><path d="M2-8C3-18 4-26 6-33" stroke="#e8b839" stroke-width="3.4" stroke-linecap="round"/><path d="M-2 2Q0 6 2 2" fill="#5f7a3a"/></g>`;
}
const leaf = (x: number, y: number, rot: number, s: number) =>
  `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" d="M0 0C-8-14-8-34 0-50C8-34 8-14 0 0Z" fill="#5f7a3a" stroke="#435a26" stroke-width=".8"/><path transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" d="M0 0V-46" stroke="#435a26" stroke-width=".7"/>`;

/** Bó rum: hai đến bốn bông đỏ rượu và kem, lá dài, cuống buộc lại. */
const BOUQUET = `<svg viewBox="0 0 160 190" aria-hidden="true">${leaf(78, 150, -40, 1.1)}${leaf(82, 150, 30, 1)}<g fill="none" stroke="#5f7a3a" stroke-width="2.4" stroke-linecap="round"><path d="M80 186L60 70M80 186L84 52M80 186L108 72M80 186L40 92M80 186L122 100"/></g><path d="M74 150h12v8H74z" fill="#efe6d4"/>${calla(60, 72, -18, 1, false)}${calla(84, 56, 4, 1.05, false)}${calla(108, 76, 24, 0.95, true)}${calla(40, 96, -36, 0.85, true)}${calla(122, 102, 40, 0.85, false)}</svg>`;
/** Một cành rum đơn. */
const SPRIG = `<svg viewBox="0 0 100 120" aria-hidden="true">${leaf(48, 116, -24, 0.9)}<path d="M50 118L44 58M50 118L62 64" fill="none" stroke="#5f7a3a" stroke-width="2.2" stroke-linecap="round"/>${calla(44, 60, -10, 0.9, false)}${calla(62, 66, 18, 0.8, true)}</svg>`;
/** Cành rum dài nằm ngang (trang trí cạnh ảnh cô dâu). */
const STEM = `<svg viewBox="0 0 180 120" aria-hidden="true"><path d="M8 116C50 90 100 60 150 30M30 104C70 80 110 66 160 56" fill="none" stroke="#5f7a3a" stroke-width="2.2" stroke-linecap="round"/>${calla(150, 30, 60, 0.75, false)}${calla(160, 56, 80, 0.7, false)}</svg>`;

/** Nhành rum dập nổi trên nắp phong bì. */
const EMBOSS = `<g fill="none" stroke-linecap="round"><g stroke="#fff" stroke-width="1.3"><path d="M141 92C140 70 138 52 132 32"/><path d="M132 32C124 26 122 16 126 6C132 12 138 16 146 18C140 22 136 26 132 32Z"/><path d="M136 70C146 62 152 50 150 38"/></g><g stroke="#cfc5b2" stroke-width=".9" transform="translate(.8 .8)"><path d="M141 92C140 70 138 52 132 32"/><path d="M132 32C124 26 122 16 126 6C132 12 138 16 146 18C140 22 136 26 132 32Z"/><path d="M136 70C146 62 152 50 150 38"/></g></g>`;

/** Phong bì kem đóng (bìa). */
const ENV_CLOSED = `<svg viewBox="0 0 282 200" aria-hidden="true"><rect x="1" y="1" width="280" height="198" rx="3" fill="#eee9de" stroke="#ddd6c8"/><path d="M1 199L120 104M281 199L162 104" stroke="#d9d1c2" stroke-width="1"/><path d="M1 1H281L146 110Q141 114 136 110Z" fill="#f3efe6" stroke="#ddd6c8"/><path d="M8 4L141 104L274 4" fill="none" stroke="#b9969a" stroke-opacity=".5"/>${EMBOSS}</svg>`;
/** Phong bì kem mở: thân sau, nắp dựng lên, viền đỏ nhạt (lớp dưới ảnh). */
const ENV_BACK = `<svg viewBox="0 0 290 363" aria-hidden="true"><path d="M4 120L145 4L286 120Z" fill="#efebe2" stroke="#ddd6c8"/><path d="M14 118L145 12L276 118" fill="none" stroke="#b47f86" stroke-opacity=".6"/><rect x="4" y="118" width="282" height="242" rx="3" fill="#ebe6db" stroke="#ddd6c8"/>${EMBOSS.replace('<g fill="none"', '<g fill="none" transform="translate(4 30)"')}</svg>`;
/** Túi trước của phong bì mở (lớp trên ảnh). */
const ENV_FRONT = `<svg viewBox="0 0 290 363" aria-hidden="true"><path d="M4 262L145 300L286 262V360H4Z" fill="#f1ede4" stroke="#ddd6c8"/><path d="M4 360L130 290M286 360L160 290" stroke="#d9d1c2"/><path d="M4 262L145 300L286 262" fill="none" stroke="#d6cdbc"/></svg>`;

const SEAL_CALLA = `<path d="M0 9C-1 3-5-1-4-7C-2-9 2-9 4-10C3-6 4-3 6-2C3 1 1 4 0 9Z"/><path d="M0 9V12" stroke-width="1.2"/>`;
const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const PIN = `<svg class="pin" viewBox="0 0 16 20" aria-hidden="true"><path d="M8 0a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.6A2.6 2.6 0 1 1 8 4.4a2.6 2.6 0 0 1 0 5.2z" fill="#000"/></svg>`;
const ico = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
/** Nét chữ ký mẫu nguệch ngoạc. */
const sig = (seed: number) => `<svg class="sg" viewBox="0 0 47 17" aria-hidden="true"><path d="M2 ${10 + (seed % 3)}C6 4 9 14 13 8S19 ${4 + seed} 23 10s6 3 9-2 5-2 7 1 4 1 6-2" fill="none" stroke="#111" stroke-width="1.3" stroke-linecap="round"/></svg>`;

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
  const days = [['Mon', 'Thứ hai'], ['Tue', 'Thứ ba'], ['Wed', 'Thứ tư'], ['Thu', 'Thứ năm'], ['Fri', 'Thứ sáu'], ['Sat', 'Thứ bảy'], ['Sun', 'Chủ nhật']];
  return `<table aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}"><thead><tr>${days.map(([a, t]) => `<th scope="col"><abbr title="${t}">${a}</abbr></th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
}

export function renderHoaRumHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const hero = v.photos.hero || q.next();
  const p2 = q.next() || hero;
  const calP = q.next() || hero;
  const bigP = q.next() || hero;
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
  const lun = v.lunar ? `(${v.lunar.replace(/^\(tức /, 'Nhằm ').replace(/\)$/, '')})` : '';
  const short = (n: string) => n.trim().split(/\s+/).slice(-1)[0];
  const par = (x: typeof g) => `${x.father ? `<p>Ông ${x.father}</p>` : ''}${x.mother ? `<p>Bà ${x.mother}</p>` : ''}`;
  const ev = (title: string, t: string, side: string, place: string, addr: string) =>
    `<article class="ev" data-for="${side}"${side === 'trai' ? ' hidden' : ''} data-anim="fadeInUp"><h3>${title}</h3>${
      v.hasDate ? `<div class="row"><span><small>Vào lúc</small><b>${t}</b></span><i></i><strong>${v.day}</strong><i></i><span><small>${v.weekday}</small><b>${v.month}.${v.yearStr}</b></span></div>${lun ? `<p class="lu">${lun}</p>` : ''}` : ''
    }${place ? `${PIN}<p class="pl">${place}</p>` : ''}${addr ? `<p class="ad">${addr}</p>` : ''}${v.mapUrl ? `<a href="${v.mapUrl}" target="_blank" rel="noopener">Xem bản đồ</a>` : ''}</article>`;
  const rsvp = rsvpHtml(v)
    .replace('placeholder="Nhập tên của bạn"', 'placeholder="Tên của bạn là gì?"')
    .replace('<legend>Bạn sẽ tham dự chứ?</legend>', '<legend>Bạn có tham dự không?</legend>')
    .replace('/> Có, tôi sẽ tham dự', `/>${ico('<path d="M5 12l5 5 9-10"/>').replace('<svg ', '<svg width="13" height="13" ')}Có, chắc chắn rồi`)
    .replace('/> Tôi bận, rất tiếc không thể tham dự', `/>${ico('<path d="M6 6l12 12M18 6L6 18"/>').replace('<svg ', '<svg width="13" height="13" ')}Rất tiếc, mình bận`)
    .replace('<label data-guests>', '<div data-guests>').replace(/Số lượng người tham dự<select name="guestsCount">[\s\S]*?<\/select>/, '<span>Số người tham dự <small>(tính cả bạn)</small></span><span class="stp"><button type="button" data-dec aria-label="Bớt một người">−</button><output aria-live="polite">1</output><input type="hidden" name="guestsCount" value="1" /><button type="button" data-inc aria-label="Thêm một người">+</button></span></div>').replace('</span></div></label>', '</span></div>')
    .replace('placeholder="Gửi lời chúc tới hai bạn"', 'placeholder="Lời chúc gửi cô dâu chú rể"')
    .replace('<button type="submit">Gửi xác nhận</button>', `<button type="submit">${ico('<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>').replace('<svg ', '<svg width="15" height="15" ')}Xác nhận tham dự</button>`);

  const body = `
<div class="intro hr-cv" data-cover aria-label="Bìa thiệp">
  <div class="in">
    <p class="k c up">Thân mời</p>
    <p class="g c">${guest}</p>
    <i class="ln"></i>
    <span class="ca" style="left:-6px;top:226px;width:72px;height:128px;rotate:-6deg">${SPRIG}</span>
    <div class="env">${ENV_CLOSED}<span class="sl">${waxSeal('#6b1526', '#3e0a14', '#a8455a', SEAL_CALLA, 'hr-s1')}</span></div>
    ${hero ? `<span class="pol">${img(hero, alt, '', true)}</span>` : ''}
    <span class="ca" style="left:292px;top:408px;width:80px;height:132px;rotate:10deg">${SPRIG}</span>
    <p class="tap up">Chạm vào thiệp để mở</p>
    <p class="tm c">Thiệp Mời</p>
    <p class="nm c up">${g.name} &amp; ${b.name}</p>
    ${v.hasDate ? `<p class="dt c">${v.day}.${v.month}.${v.yearStr}</p>` : ''}
    <button type="button" data-open aria-label="Mở thiệp của ${g.name} và ${b.name}"></button>
  </div>
</div>
${heartFallHtml('#d98597', 10)}
<div class="page">
  <section class="hero">
    <h1>Save our date!</h1>
    <span class="eb">${ENV_BACK}</span>
    <span class="ca" style="left:-12px;top:87px;width:94px;height:123px;rotate:-12deg;z-index:3">${SPRIG}</span>
    <span class="ca" style="left:-20px;top:152px;width:153px;height:182px;rotate:-6deg;z-index:0">${BOUQUET}</span>
    ${hero ? `<span class="pp" style="left:26px;top:101px;width:194px;height:241px;rotate:-12deg"><img src="${hero}" alt="${alt}" style="height:196px" /><p style="font-family:var(--fk);font-weight:700;font-size:16px">${short(g.name)} <span style="color:#c4161c">❤</span> ${short(b.name)}</p></span>` : ''}
    ${p2 ? `<span class="pp" style="left:178px;top:110px;width:189px;height:241px;rotate:9deg"><img src="${p2}" alt="${alt}" style="height:196px" /><p style="font-size:14.3px">${v.hasDate ? `${v.day}.${v.month}.${v.yearStr}` : ''}</p></span>` : ''}
    <span class="ef">${ENV_FRONT}</span>
    <span class="sl">${waxSeal('#6b1526', '#3e0a14', '#a8455a', SEAL_CALLA, 'hr-s2')}</span>
    <span class="ca" style="left:237px;top:290px;width:163px;height:190px;rotate:10deg;z-index:3">${BOUQUET}</span>
    <p class="tx">Một tình yêu được khắc trên tim</p>
  </section>
  ${v.hasDate ? `<section class="mc">${calP ? img(calP, '') : ''}<h2>Tháng ${v.month} - ${v.yearStr}</h2>${calTable(v)}</section>` : ''}
  <section class="mono">
    <span class="ca" style="left:277px;top:-66px;width:131px;height:146px;rotate:150deg;z-index:2">${SPRIG}</span>
    <span class="ca" style="left:270px;top:-30px;width:110px;height:200px;rotate:-122deg;z-index:2">${BOUQUET}</span>
    <span class="wr" role="img" aria-label="Chữ lồng ${i1} ${i2}">${leafWreath('#222', 11)}<b aria-hidden="true"><span>${i1}</span><span>${i2}</span></b></span>
    <p data-anim="fadeInLeft">Happily ever after starts in...</p>
    ${countdownHtml(v)}
  </section>
  <section class="big">
    ${bigP ? `<span class="fr" data-anim="flipInY">${img(bigP, alt)}</span>` : ''}
    <span class="ca" style="left:-17px;top:199px;width:119px;height:147px;rotate:18deg;z-index:1">${SPRIG}</span>
    <span class="ca" style="left:-60px;top:229px;width:180px;height:190px;rotate:40deg">${BOUQUET}</span>
  </section>
  <section class="inv">
    <p class="k" data-anim="fadeInUp">Thân mời</p>
    <p class="g" data-anim="fadeInUp">${guest}</p>
    <i class="ln" style="display:block"></i>
    <p class="t" data-anim="fadeInUp">tham dự tiệc chung vui<br/>cùng gia đình chúng tôi</p>
    <span class="pp" style="left:10px;top:168px;rotate:-5deg" data-anim="fadeInLeft">${groomP ? img(groomP, `Chú rể ${g.name}`) : ''}<em>Chú rể</em><b>${g.name}</b></span>
    <span class="pp" style="left:172px;top:156px;rotate:5deg" data-anim="fadeInRight">${brideP ? img(brideP, `Cô dâu ${b.name}`) : ''}<em>Cô dâu</em><b>${b.name}</b></span>
    <span class="ca" style="left:207px;top:360px;width:184px;height:120px;rotate:-14deg;z-index:2">${STEM}</span>
  </section>
  <section class="fam"><div data-anim="fadeInUp"><h3>Nhà trai</h3>${par(g)}</div><div data-anim="fadeInUp"><h3>Nhà gái</h3>${par(b)}</div></section>
  <section class="evs">
    ${ceremony ? `<div class="sw" role="tablist" aria-label="Xem lễ của nhà gái hoặc nhà trai"><button type="button" role="tab" data-side="gai" aria-selected="true">Nhà gái</button><button type="button" role="tab" data-side="trai" aria-selected="false">Nhà trai</button></div>` : ''}
    ${ceremony ? `${ev('Lễ Vu Quy', ceremony.time, 'gai', 'Tư gia nhà gái', '')}${ev('Lễ Thành Hôn', ceremony.time, 'trai', 'Tư gia nhà trai', '')}` : ''}
    ${ev('Tiệc Cưới', v.time, 'all', v.venue ? `Tại ${v.venue}` : '', v.address)}
  </section>
  ${v.schedule.length ? `<section class="sec"><h2 class="sh">Lịch Trình</h2><ol class="sch" data-anim="fadeInUp">${v.schedule.map((s) => `<li><time>${s.time}</time><span>${s.title}</span></li>`).join('')}</ol>
  <p class="dc"><em>Dress code</em><i style="background:#fff"></i><i style="background:#d9c7b8"></i><i style="background:#8f1d2c"></i><span class="sr">Gợi ý màu trang phục: trắng, be, đỏ rượu</span></p></section>` : ''}
  ${alb.length ? `<section class="sec" style="padding-top:22px"><h2 class="sh">Album Hình Cưới</h2><p class="d">Những khung hình nhỏ giữ lại hành trình của chúng tôi — từ ánh mắt đầu tiên đến ngày cùng nhau về chung một nhà. Mời bạn cùng chúng tôi cất giữ những khoảnh khắc thật bình yên này.</p><div class="alb">${alb.map((x, i) => `<span data-anim="${i % 2 ? 'fadeInRight' : 'fadeInLeft'}">${img(x, alt)}</span>`).join('')}</div></section>` : ''}
  <section class="sec" style="padding-top:22px"><h2 class="sh">Xác Nhận Tham Dự</h2><p class="d">Sự có mặt của quý khách là niềm vui lớn của gia đình chúng tôi. Xin dành chút thời gian xác nhận để chúng tôi chuẩn bị đón tiếp thật chu đáo. Trân trọng!</p><div class="rs">${rsvp}</div></section>
  <section class="sec" style="padding-top:30px"><h2 class="sh">Sổ Lưu Bút</h2><p class="d">Một chữ ký, vài dòng thương mến, yêu thương mà mọi người nhắn gửi, bảo đảm sẽ trở thành kỷ niệm, lưu bút đối với chúng tôi suốt những chặng đường bước đi cùng nhau về sau.</p>
    <div class="gb" data-anim="fadeInUp"><span class="ca" style="right:-26px;top:-48px;width:95px;height:111px;rotate:24deg;z-index:2">${SPRIG}</span><div class="ph">${gbP ? img(gbP, alt) : ''}${v.real ? '' : '<small>2 chữ ký</small>'}</div>${ico('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>')}</div>
    <div class="rs" style="padding-top:14px"><button type="button" class="bk" data-sign>${ico('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>')}Ký tên &amp; gửi lời chúc</button></div>
    ${v.real ? '' : `<p class="wh"><strong>Lời chúc</strong><span>${SAMPLE_WISHES.length} lời chúc</span></p>${SAMPLE_WISHES.map(([n, d, m], i) => `<article class="wi" data-anim="fadeInUp"><p class="hd"><i>${sig(i + 2)}</i><strong>${n}</strong><time>${d}</time></p><p>${m}</p></article>`).join('')}`}
  </section>
  ${v.gifts.length ? `<section class="gf"><p>Nếu muốn gửi chút quà mừng, mã QR của hai nhà đã được chuẩn bị sẵn cho bạn.</p><button type="button" class="bk" data-gift-toggle aria-expanded="false" aria-controls="gift-list">${ico('<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>')}Gửi quà mừng cưới</button><div class="gift-list" id="gift-list">${giftsHtml(v)}</div></section>` : ''}
  ${v.hasDate ? `<section class="sy" data-anim="fadeInUp"><span class="ca" style="left:-34px;top:-48px;width:96px;height:116px;rotate:-20deg">${SPRIG}</span><h2>See you on our big day!</h2><div class="ht">${HEART}<b data-cdd>0</b></div><p class="nd">Ngày nữa</p><div class="hm" data-countdown="${v.iso}"><span><b data-cd="h">00</b><small>Giờ</small></span><span><b data-cd="m">00</b><small>Phút</small></span><span><b data-cd="s">00</b><small>Giây</small></span><i data-cd="d" hidden></i></div><p class="dd">${v.weekday} · ${v.day}.${v.month}.${v.yearStr}</p></section>` : ''}
  <footer class="ft">${endP ? img(endP, alt) : ''}<div class="bd"><h2 data-anim="fadeIn">Lời cảm ơn!</h2><p data-anim="fadeInUp">Cảm ơn bạn đã dành tình cảm cho chúng mình! Sự hiện diện của bạn là món quà quý giá nhất, khiến ngày trọng đại của chúng mình thêm trọn vẹn.</p></div></footer>
</div>
${JS}
<script>(function(){var d=document.querySelector('.hm [data-cd="d"]'),o=document.querySelector('[data-cdd]');if(!d||!o)return;new MutationObserver(function(){o.textContent=d.textContent}).observe(d,{childList:true,characterData:true,subtree:true});o.textContent=d.textContent||'0'})();</script>`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: HOA_RUM_ID });
}
