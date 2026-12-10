import type { WeddingConfig } from '../types';
import { buildView, countdownHtml, documentHtml, HEART_PATH, img, photoQueue, rsvpHtml, SEAL_HEART, waxSeal } from './shared';
import { FALL_CSS, heartFallHtml, PAPER } from './motdoiKit';

/**
 * Mẫu Lá Thư và Thư Hỷ, dựng lại 1:1 theo hai mẫu "Lá thư" (chữ hồng đậm, phong bì hồng phấn) và "Thư hỷ" (đỏ đô,
 * phong bì đỏ đô, hoa hồng đỏ) của motdoi.com.vn; hai mẫu cùng bố cục (đo ở khổ 375px, cao 6930px).
 * Bìa: "Thân mời Quý vị & Gia đình", phong bì dấu sáp và hoa, "Chạm vào thiệp để mở", "Thiệp Mời", tên đôi, ngày.
 * Chạm bìa: phong bì mở ngay trên bìa với hai ảnh polaroid và vé "Save our date", rồi bìa mờ đi (chạm lần nữa để vào ngay).
 * Trang: tên đôi "and"; đếm ngược bốn cột; câu "Một tình
 * yêu được khắc trên tim"; ảnh lớn; thân mời, polaroid chú rể / cô dâu; hai họ; nút Nhà gái / Nhà trai đổi thẻ lễ;
 * lịch tháng trên ảnh, ngày cưới trong tim; Lịch Trình chữ viết tay; Dress code; Album hai cột; Xác Nhận Tham Dự;
 * Sổ Lưu Bút (lời chúc hiện ở khung Lưu bút live); Gửi Quà Mừng Cưới thẻ mã QR "Mừng hạnh phúc"; ảnh cuối "Lời cảm ơn!".
 * Font: Lora, Pinyon Script giữ đúng bản gốc; Rift → Barlow Condensed, Funky (chữ viết tay) → Ms Madi.
 * Phong bì, vé, hoa và chữ ký mẫu tự vẽ bằng SVG.
 */
export const LA_THU_ID = 'la-thu';
export const THU_HY_ID = 'thu-hy';

const FONTS = 'family=Lora:wght@400;700&family=Barlow+Condensed:wght@400;500;700&family=Ms+Madi&family=Pinyon+Script';

interface Theme {
  id: string;
  /** Màu chủ đạo, màu chữ vé, nền trang, nền chân trang, màu tiêu đề tối. */
  a: string; ink: string; page: string; ftBg: string; dark: string; rgb: string;
  /** Phong bì: thân sau, nắp, túi trước, nếp gấp. */
  env: [string, string, string, string];
  seal: [string, string, string];
  /** Hoa chính (hồng), lòng hoa, hoa phụ, lá. */
  fl: [string, string, string, string];
  overlay: string;
  fall: string;
}

const BLUE: Theme = {
  id: LA_THU_ID, a: '#b2566a', ink: '#c27585', page: '#ffffff', ftBg: '#f1e1e4', dark: '#000000', rgb: '178,86,106',
  env: ['#e9cfd2', '#f1dcde', '#eed3d6', '#dbb7bb'], seal: ['#e3b2b8', '#bf848b', '#f7dadc'],
  fl: ['#f0b9c0', '#d9808c', '#ffffff', '#7d8f6a'], overlay: 'rgba(242,241,235,.38)', fall: '#e9a3b0',
};
const RED: Theme = {
  id: THU_HY_ID, a: '#6e183a', ink: '#8a3655', page: '#fffaf8', ftBg: '#ded0d5', dark: '#351822', rgb: '110,24,58',
  env: ['#6e1631', '#86213f', '#7a1b38', '#4f0e22'], seal: ['#9b2a44', '#5c0f22', '#d06a7d'],
  fl: ['#b3243a', '#6d0d1d', '#f3e7dc', '#5f7449'], overlay: 'rgba(247,240,237,.38)', fall: '#c8506a',
};

const css = (T: Theme) => `
:root{--a:${T.a};--ar:${T.rgb};--ink:${T.ink};--dk:${T.dark};--ri:'Barlow Condensed',sans-serif;--fk:'Ms Madi',cursive;--lo:'Lora',serif;--py:'Pinyon Script',cursive}
body{background:#fcfcfc;font-family:var(--ri);color:#000}
.page{background:${T.page};box-shadow:0 0 40px rgba(var(--ar),.14)}
.c{text-align:center}
.up{text-transform:uppercase}
.ppr{background-color:#efede7;background-image:${PAPER}}
${FALL_CSS}
@keyframes ltPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
@keyframes ltUp{from{opacity:0;transform:translateY(60px)}to{opacity:1;transform:none}}
@keyframes ltShine{0%,100%{opacity:.35}50%{opacity:1}}
.fl{position:absolute;pointer-events:none}
.fl svg{display:block;width:100%;height:100%;overflow:visible}
/* Bìa gồm cả cảnh phong bì mở: chạm thì phong bì đóng lùi xuống, phong bì mở hiện ra với ảnh polaroid và vé, rồi cả bìa mờ đi; chạm lần nữa để vào thiệp ngay */
.lt-cv{position:fixed;inset:0;z-index:70;background:#fff;transform-origin:50% 45%;
  transition:opacity 1.1s cubic-bezier(.4,0,.2,1) 3.4s,transform 1.4s cubic-bezier(.4,0,.2,1) 3.4s,filter 1.1s ease 3.4s,visibility 0s linear 4.8s}
.is-open .lt-cv{transform:scale(1.08);filter:blur(5px)}
@keyframes ltCvOut{from{opacity:1;transform:none;filter:none}to{opacity:0;transform:scale(1.08);filter:blur(5px);visibility:hidden}}
.lt-skip .lt-cv{animation:ltCvOut .9s cubic-bezier(.4,0,.2,1) forwards}
/* Trang hiện lên cùng lúc bìa tan: trồi nhẹ từ dưới, các mục đầu trang chờ đến lúc này mới chạy hiệu ứng */
@keyframes ltPageIn{from{opacity:0;transform:translateY(36px)}to{opacity:1;transform:none}}
.lt-in .page{animation:ltPageIn 1.4s cubic-bezier(.22,.8,.24,1) backwards}
html:not(.lt-in) .page [data-anim]{animation-play-state:paused}
.page [data-anim].in{animation-duration:1.3s;animation-timing-function:cubic-bezier(.22,.8,.24,1)}
.big{overflow:hidden}
@keyframes ltKen{from{transform:scale(1.14)}to{transform:none}}
.big.in img{animation:ltKen 2.6s cubic-bezier(.22,.8,.24,1) both}
.mc.in h2{animation:zFadeInDown 1.2s cubic-bezier(.22,.8,.24,1) .2s both}
.mc.in table{animation:zFadeInUp 1.2s cubic-bezier(.22,.8,.24,1) .35s both}
.mc.in .is-day i{animation:ltPulse 1.6s ease-in-out 1.4s 3}
.is-open .lt-cv{opacity:0;visibility:hidden;pointer-events:none}
.lt-cv .in{position:relative;width:375px;height:100%;max-height:812px;margin:0 auto;overflow:hidden}
.lt-cv .k{position:absolute;left:0;right:0;top:160px;font-family:var(--lo);font-size:12px;letter-spacing:1.6px;color:#555}
.lt-cv .g{position:absolute;left:0;right:0;top:180px;font-family:var(--fk);font-size:34px;line-height:46px;color:var(--a)}
.lt-cv .ln{position:absolute;left:65px;right:65px;top:230px;height:1px;background:rgba(var(--ar),.55)}
.lt-cv .env{position:absolute;left:40px;top:315px;width:295px;height:196px;transition:transform 1.3s cubic-bezier(.5,.1,.3,1)}
.lt-cv .env svg{width:100%;height:100%;display:block}
.lt-cv .env::after{content:"";position:absolute;left:10%;right:10%;bottom:-26px;height:20px;border-radius:50%;background:radial-gradient(closest-side,rgba(var(--ar),.18),transparent)}
.lt-cv .sl{position:absolute;left:128px;top:123px;width:40px;height:40px;transition:opacity .5s,transform .5s}
.is-open .lt-cv .sl{opacity:0;transform:scale(.5)}
.lt-cv .k,.lt-cv .g,.lt-cv .ln,.lt-cv .tm,.lt-cv .nm,.lt-cv .dt,.lt-cv .fl{transition:opacity .45s}
.is-open .lt-cv .env{transform:translateY(90px);opacity:0;transition:transform 1s cubic-bezier(.5,.1,.3,1),opacity .6s ease .2s}
.is-open .lt-cv .k,.is-open .lt-cv .g,.is-open .lt-cv .ln,.is-open .lt-cv .tm,.is-open .lt-cv .nm,.is-open .lt-cv .dt,.is-open .lt-cv .in>.fl{opacity:0}
.lt-cv .hero{position:absolute;left:0;top:max(0px,calc(50% - 330px));width:375px;opacity:0;visibility:hidden;transition:opacity .6s ease .45s,visibility 0s linear .45s}
.is-open .lt-cv .hero{opacity:1;visibility:visible}
.lt-cv .tap{position:absolute;left:0;right:0;top:536px;display:flex;align-items:center;justify-content:center;gap:10px;font-family:var(--lo);font-size:11px;letter-spacing:2.4px;color:#777;transition:opacity .4s}
.lt-cv .tap::before,.lt-cv .tap::after{content:"";width:22px;height:1px;background:#999}
.is-open .lt-cv .tap{opacity:0}
.lt-cv .tm{position:absolute;left:0;right:0;top:560px;font-family:var(--py);font-size:26px;line-height:34px;color:var(--a)}
.lt-cv .nm{position:absolute;left:0;right:0;top:597px;font-family:var(--lo);font-size:17px;line-height:26px;color:var(--a)}
.lt-cv .dt{position:absolute;left:0;right:0;top:625px;font-family:var(--lo);font-size:13px;color:var(--a)}
.lt-cv button{position:absolute;inset:0;z-index:3;border:0;background:none;cursor:pointer}
.is-open .lt-cv{pointer-events:auto}
.lt-skip .lt-cv{pointer-events:none}
@media (prefers-reduced-motion:reduce){.lt-cv,.is-open .lt-cv{transform:none;filter:none;transition:opacity .4s ease 1.2s,visibility 0s linear 1.6s}.lt-in .page,.big.in img,.mc.in h2,.mc.in table,.mc.in .is-day i{animation:none}}
.hero{position:relative;height:600px;overflow:hidden}
.hero .eb,.hero .ef{position:absolute}
.hero .eb{left:28px;top:225px;width:313px;height:359px}
.hero .ef{left:9px;top:242px;width:357px;height:357px;z-index:3}
.hero .eb svg,.hero .ef svg{width:100%;height:100%;display:block}
.hero .pol{position:absolute;z-index:2;background:#f4f2ec;box-shadow:0 3px 6px rgba(0,0,0,.2)}
.is-open .hero .pol{animation:ltUp 3s ease both}
.hero .pol img{position:absolute;object-fit:cover;display:block;border:1px solid #000;background:#cfd3d8}
.hero .tk{position:absolute;left:46px;top:285px;z-index:2;width:263px;height:168px;rotate:-4deg;color:var(--ink);filter:drop-shadow(0 2.7px 2.7px rgba(0,0,0,.18))}
.is-open .hero .tk{animation:zFadeInLeft 3s ease both}
.hero .tk svg{position:absolute;inset:0;width:100%;height:100%}
.hero .tk p{position:absolute;left:50px;right:0;text-align:center;font-family:var(--lo)}
.hero .tk .a{top:25px;font-size:14.3px;line-height:21px;text-transform:uppercase}
.hero .tk .b{top:47px;font-size:21.4px;line-height:32px;letter-spacing:.86px}
.hero .tk .w{top:83px;font-family:var(--py);font-size:17.9px;line-height:27px;rotate:-1deg}
.hero .tk .s{position:absolute;left:13px;top:30px;width:24px;height:111px;writing-mode:vertical-rl;font-family:var(--lo);font-size:10.7px;letter-spacing:.4px;text-transform:uppercase;text-align:center}
.nm2{display:flex;align-items:baseline;justify-content:center;gap:16px;margin-top:56px;font-size:23.2px;line-height:35px;text-transform:uppercase}
.nm2 i{font-family:var(--fk);font-style:normal;text-transform:none}
.cd{display:flex;justify-content:center;margin-top:35px}
.cd-cell{display:flex;flex-direction:column;align-items:center;width:68px;color:var(--a)}
.cd-cell+.cd-cell{border-left:1px solid rgba(var(--ar),.35)}
.cd-cell b{font-weight:400;font-size:30.4px;line-height:36px;letter-spacing:.6px}
.cd-cell span{font-size:12.5px;line-height:15px;letter-spacing:1.75px;text-transform:uppercase;opacity:.85;margin-top:2px}
.qt{position:relative;z-index:1;font-size:16px;line-height:24px;text-transform:uppercase;color:var(--a);text-align:center;margin-top:20px;animation:ltShine 3s ease-in-out infinite}
.big{position:relative;height:479px;margin-top:-17px}
.big img{width:100%;height:100%;object-fit:cover;display:block}
.big::before{content:"";position:absolute;left:0;right:0;top:0;height:98px;background:linear-gradient(${T.page},rgba(255,255,255,0))}
.iv{position:relative;height:440px;text-align:center}
.iv .k{font-size:16px;line-height:24px;text-transform:uppercase;padding-top:16px}
.iv .g{font-family:var(--fk);font-size:35.7px;line-height:48px;color:var(--a);margin-top:3px}
.iv .ln{display:block;width:250px;height:1px;margin:2px auto 0;background:rgba(var(--ar),.5)}
.iv .t{font-size:16px;line-height:24px;text-transform:uppercase;margin-top:10px}
.iv .pol{position:absolute;width:192px;height:254px;padding:7px 8px 0}
.iv .pol img{display:block;width:100%;height:200px;object-fit:cover}
.iv .pol em{display:block;font-family:var(--fk);font-style:normal;font-size:21.4px;line-height:28px;color:#333;margin-top:2px}
.iv .pol b{display:block;font-family:var(--lo);font-weight:400;font-size:13.4px;line-height:18px;text-transform:uppercase}
.fam{display:grid;grid-template-columns:168px 168px;justify-content:space-between;padding:0 13px;height:105px;text-align:center;font-size:15.2px;line-height:22.8px}
.evs{padding:0 14px}
.sw{display:flex;justify-content:center;gap:9px}
.sw button{width:98px;height:31px;border-radius:44.6px;border:1px solid var(--a);background:none;font:700 13.4px/20px var(--ri);letter-spacing:.54px;text-transform:uppercase;color:var(--a);cursor:pointer}
.sw button[aria-selected=true]{background:var(--a);color:#fff}
.ev{min-height:261px;margin-top:17px;padding:17px 9px 20px;border-radius:10.7px;box-shadow:0 3.6px 3.6px rgba(0,0,0,.25);color:var(--a);font-weight:700;text-align:center;text-transform:uppercase}
.ev[hidden]{display:none}
.ev+.ev{margin-top:23px}
.ev h3{font-size:16px;line-height:24px}
.ev .at{font-size:14.3px;line-height:21.4px;margin-top:1px}
.ev .d{display:inline-block;margin-top:15px;padding:0 10px;border-top:1px solid var(--a);border-bottom:1px solid var(--a);font-size:17.9px;line-height:26.8px;letter-spacing:.36px}
.ev .lu{font-size:13.4px;line-height:20px;margin-top:8px}
.ev .pin{display:block;width:14px;height:18px;margin:14px auto 0;color:var(--a)}
.ev .ad{font-size:14.3px;line-height:21.4px;margin-top:2px}
.ev a{display:block;width:167px;height:24px;margin:8px auto 0;border:1px solid var(--a);border-radius:44.6px;font-size:13.4px;line-height:22px;color:var(--a);text-decoration:none}
.mc{position:relative;height:359px;margin-top:40px;overflow:hidden;text-align:center;color:var(--a)}
.mc>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.mc::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(rgba(255,255,255,.62),rgba(255,255,255,.18)),${T.overlay}}
.mc>*:not(img){position:relative;z-index:2}
.mc .y{font-weight:700;font-size:13.4px;line-height:20px;letter-spacing:4.3px;padding-top:23px}
.mc h2{font-family:var(--fk);font-weight:400;font-size:34px;line-height:44px}
.mc table{width:320px;margin:14px auto 0;border-collapse:collapse}
.mc th{font-weight:500;font-size:12px;line-height:20px;padding-bottom:12px;opacity:.85}
.mc td{position:relative;height:34px;font-weight:500;font-size:15px;color:#222}
.mc .is-day i{position:absolute;left:50%;top:50%;width:33px;height:31px;margin:-16px 0 0 -16.5px;color:var(--a);animation:ltPulse 3s ease infinite}
.mc .is-day i svg{width:100%;height:100%;display:block}
.mc .is-day b{position:relative;color:#fff}
.mc .wd{font-weight:500;font-size:13.4px;letter-spacing:.4px;text-transform:uppercase;margin-top:8px}
.sh{display:flex;align-items:center;gap:8px;padding:0 9px 0 11px;font-family:var(--fk);font-weight:400;font-size:28.6px;line-height:43px;color:var(--dk)}
.sh::after{content:"";flex:1;height:1px;background:var(--dk);margin-top:6px}
.sec{padding-top:19px}
.shc{justify-content:center;color:var(--a)}
.shc::after{display:none}
.sch{margin:12px 14px 0;padding:10px 16px;border-radius:10.7px;box-shadow:0 3.6px 3.6px rgba(0,0,0,.25);list-style:none;color:var(--a)}
.sch li{display:flex;align-items:center;height:37.5px;border-top:1px dashed rgba(var(--ar),.45)}
.sch li:first-child{border-top:0}
.sch time{width:55px;text-align:right;font-weight:500;font-size:14.3px}
.sch li i{width:7px;height:7px;margin:0 9px 0 11px;border-radius:50%;border:1px solid var(--a)}
.sch li span{font-family:var(--fk);font-size:19px}
.dc{text-align:center;margin-top:20px}
.dc em{display:block;font-style:normal;font-size:13.4px;text-transform:uppercase}
.dc div{display:flex;justify-content:center;gap:6px;margin-top:8px}
.dc i{width:22px;height:22px;border-radius:50%;border:1px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.25)}
.dsc{padding:0 9px;font-size:13.4px;line-height:20px;text-align:justify;text-transform:uppercase}
.alb{display:grid;grid-template-columns:175px 175px;justify-content:space-between;row-gap:7px;padding:12px 9px 0}
.alb span{height:261px;border:1px solid #f2f1eb;background:#fff}
.alb img{width:100%;height:100%;object-fit:cover;display:block}
.rs{padding:14px 29px 0}
.rsvp{gap:9px}
.rsvp h3{display:none}
.rsvp>label:first-of-type{font-size:0;gap:0}
.rsvp input[type=text],.rsvp textarea{height:31px;padding:0 12px;border:1px solid #000;border-radius:44.6px;background:rgba(255,255,255,.9);font:400 14.3px var(--ri);text-transform:uppercase;color:#000}
.rsvp textarea{height:58px;padding:6px 12px;border-radius:16px;text-transform:none;resize:none}
.rsvp input::placeholder,.rsvp textarea::placeholder{color:#333}
.rsvp label,.rsvp legend{font-size:14.3px;line-height:21px;text-transform:uppercase;padding-left:9px}
.rsvp fieldset{display:grid;grid-template-columns:1fr 1fr;gap:6px 9px}
.rsvp fieldset legend{grid-column:1/-1;margin-bottom:6px}
.rsvp fieldset:nth-of-type(2){order:-1}
.rsvp>label:first-of-type{order:-2}
.rsvp label.opt{display:flex;align-items:center;justify-content:center;gap:6px;height:31px;padding:0;border:1px solid #000;border-radius:44.6px;background:#fff;font-size:13.4px;cursor:pointer}
.rsvp label.opt:has(input:checked){background:var(--a);border-color:var(--a);color:#fff}
.rsvp label.opt input{position:absolute;opacity:0;pointer-events:none}
.rsvp label.opt svg{width:13px;height:13px}
.rsvp [data-guests]{display:flex;align-items:center;justify-content:space-between;height:31px;padding:0 4px 0 12px;border:1px solid #000;border-radius:44.6px;font-size:13.4px;text-transform:uppercase}
.rsvp [data-guests][hidden]{display:none}
.rsvp [data-guests] small{font-size:12px;opacity:.75}
.stp{display:flex;align-items:center;gap:8px}
.stp button{width:23px;height:23px;border-radius:50%;border:1px solid rgba(var(--ar),.5);background:#fff;color:var(--a);font-size:15px;line-height:1;cursor:pointer}
.stp button:first-child{opacity:.35}
.stp output{min-width:22px;text-align:center;font-size:15px}
.rsvp button[type=submit],.bt{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:31px;border:1px solid #000;border-radius:44.6px;background:var(--a);color:#fff;font:400 14.3px/21px var(--ri);text-transform:uppercase;cursor:pointer}
.bt{font-size:16px}
.bt svg,.rsvp button[type=submit] svg{width:14px;height:14px}
.gb{position:relative;margin:16px 14px 0;height:520px;border-radius:10.7px;box-shadow:0 3.6px 3.6px rgba(0,0,0,.2);overflow:hidden}
.gb img{width:100%;height:100%;object-fit:cover;display:block}
.gq{padding:18px 29px 0}
.gq .cd2{display:flex;gap:12px;margin-top:14px;padding:10px;border-radius:5.4px;border:1px solid rgba(0,0,0,.7);background:var(--a);color:#fff}
.gq .cd2:first-child{margin-top:0}
.gq .qr{flex:none;display:grid;place-items:center;width:136px;height:136px;border-radius:5.4px;background:#fff;overflow:hidden}
.gq .qr img{width:100%;height:100%;object-fit:contain;display:block}
.gq .qr b{padding:6px;font-family:var(--lo);font-size:13px;color:#000;word-break:break-all;text-align:center}
.gq .in{flex:1;font-family:var(--lo);font-size:12px;line-height:17px;text-transform:uppercase}
.gq .in em{display:block;font-family:var(--fk);font-style:normal;font-size:19.6px;line-height:25.5px;text-transform:none;opacity:.85}
.gq .in strong{display:block;font-weight:400;font-size:13px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.7)}
.gq .in p{margin-top:8px}
.gq .in small{display:block;font-size:10px;text-transform:none;margin-top:4px;opacity:.9}
.gq .in a,.gq .in button{display:inline-flex;align-items:center;gap:6px;height:34px;margin-top:10px;padding:0 18px;border:1px solid #fff;border-radius:44.6px;background:none;font:400 12px var(--lo);text-transform:uppercase;color:#fff;text-decoration:none;cursor:pointer}
.gq .in svg{width:13px;height:13px}
.ft{position:relative;height:401px;margin-top:48px;background:${T.ftBg};overflow:hidden}
.ft>img{width:100%;height:100%;object-fit:cover;display:block}
.ft .bd{position:absolute;left:0;right:0;top:196px;height:138px;padding:0 21px;background:rgba(var(--ar),.5);color:#fff;text-align:center}
.ft h2{font-family:var(--fk);font-weight:400;font-size:28.6px;line-height:57px}
.ft p{font-size:14.3px;line-height:21.4px}
`;

/** Hoa hồng nở: các cánh cuộn quanh tâm. */
function rose(x: number, y: number, r: number, c: string, d: string): string {
  return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${c}"/><path d="M${-r * 0.9} ${r * 0.1}C${-r * 0.7} ${-r * 0.8} ${r * 0.6} ${-r * 0.9} ${r * 0.9} 0" fill="none" stroke="${d}" stroke-width="${(r / 10).toFixed(1)}" opacity=".55"/><path d="M${-r * 0.55} ${r * 0.35}C${-r * 0.6} ${-r * 0.45} ${r * 0.45} ${-r * 0.55} ${r * 0.5} ${r * 0.15}" fill="none" stroke="${d}" stroke-width="${(r / 11).toFixed(1)}" opacity=".6"/><path d="M${-r * 0.25} ${r * 0.1}C${-r * 0.2} ${-r * 0.3} ${r * 0.25} ${-r * 0.3} ${r * 0.2} ${r * 0.1}" fill="none" stroke="${d}" stroke-width="${(r / 12).toFixed(1)}" opacity=".7"/><path d="M${-r * 0.8} ${r * 0.5}C${-r * 0.3} ${r * 1.05} ${r * 0.4} ${r * 1.05} ${r * 0.85} ${r * 0.45}" fill="none" stroke="${d}" stroke-width="${(r / 12).toFixed(1)}" opacity=".35"/></g>`;
}
/** Lan trắng năm cánh. */
const orchid = (x: number, y: number, r: number, c: string) =>
  `<g transform="translate(${x} ${y}) scale(${r / 10})">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="3.6" ry="7" transform="rotate(${a}) translate(0 -6)" fill="${c}" stroke="#d8d2c4" stroke-width=".5"/>`).join('')}<circle r="2.2" fill="#e7c25a"/></g>`;
const leafs = (x: number, y: number, rot: number, len: number, c: string) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 0V${-len}" stroke="${c}" stroke-width="1.1"/>${Array.from({ length: 5 }, (_, i) => `<path transform="translate(0 ${-(len * (i + 1)) / 6}) rotate(${i % 2 ? 48 : -48})" d="M0 0C3-5 3-12 0-17C-3-12-3-5 0 0Z" fill="${c}"/>`).join('')}</g>`;
const blueBuds = (x: number, y: number) => `<g fill="#8aa3c9">${[[0, 0], [5, -6], [-4, -9], [2, -14]].map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r="2.4"/>`).join('')}</g>`;

const arts = (T: Theme) => {
  const [rc, rd, oc, lc] = T.fl;
  const sv = (vb: string, s: string) => `<svg viewBox="${vb}" aria-hidden="true">${s}</svg>`;
  return {
    top: sv('0 0 66 115', `${leafs(34, 112, 4, 90, lc)}${orchid(30, 30, 9, oc)}${orchid(44, 50, 7, oc)}${rose(26, 66, 10, rc, rd)}`),
    calla: sv('0 0 75 154', `${leafs(40, 152, -6, 130, lc)}${orchid(36, 34, 9, oc)}${orchid(50, 60, 8, oc)}${rose(28, 96, 13, rc, rd)}`),
    blue: sv('0 0 46 71', `${leafs(24, 70, 8, 50, lc)}${blueBuds(22, 24)}`),
    hydr: sv('0 0 83 68', `${[[20, 30], [34, 22], [48, 30], [30, 40], [44, 42], [60, 36]].map(([a, b]) => orchid(a, b, 7, oc)).join('')}`),
    right: sv('0 0 96 196', `${leafs(50, 194, 4, 170, lc)}${leafs(52, 194, 30, 110, lc)}${orchid(40, 30, 10, oc)}${rose(56, 110, 18, rc, rd)}${blueBuds(30, 140)}${orchid(70, 70, 8, oc)}`),
    left: sv('0 0 101 189', `${leafs(48, 186, -6, 160, lc)}${leafs(46, 186, -36, 110, lc)}${rose(40, 100, 18, rc, rd)}${orchid(60, 50, 9, oc)}${blueBuds(70, 140)}`),
    pair: sv('0 0 109 67', `${leafs(10, 60, 66, 80, lc)}${rose(70, 26, 12, rc, rd)}${orchid(92, 40, 7, oc)}`),
  };
};

const envClosed = (e: Theme['env']) =>
  `<svg viewBox="0 0 295 196" aria-hidden="true"><rect width="295" height="196" rx="3" fill="${e[0]}"/><path d="M0 196L122 100M295 196L173 100" stroke="${e[3]}" stroke-width="1" opacity=".7"/><path d="M0 0H295L156 108Q147.5 114 139 108Z" fill="${e[1]}"/><path d="M0 0L147.5 110L295 0" fill="none" stroke="${e[3]}" stroke-opacity=".6"/></svg>`;
const envBack = (e: Theme['env']) => `<svg viewBox="0 0 313 359" aria-hidden="true"><path d="M4 150L156 30L309 150Z" fill="${e[1]}"/><rect x="4" y="148" width="305" height="200" rx="3" fill="${e[0]}"/></svg>`;
const envFront = (e: Theme['env']) =>
  `<svg viewBox="0 0 357 357" aria-hidden="true"><path d="M23 127L178 200L337 140V328H23Z" fill="${e[2]}"/><path d="M23 328L160 214M337 328L200 214" stroke="${e[3]}" stroke-width="1.1" opacity=".7"/><path d="M23 127L178 200L337 140" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/></svg>`;
const TICKET = `<svg viewBox="0 0 263 168" preserveAspectRatio="none" aria-hidden="true"><path d="M6 4H257Q259 4 259 6V162Q259 164 257 164H6Q4 164 4 162V6Q4 4 6 4Z" fill="#f5f1e7" stroke="#d8d1bd"/><path d="M42 10V158" stroke="#b9b19a" stroke-dasharray="3 3"/><circle cx="42" cy="4" r="5" fill="#fff"/><circle cx="42" cy="164" r="5" fill="#fff"/><rect x="10" y="10" width="243" height="148" fill="none" stroke="#e4ddca"/></svg>`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const PIN = `<svg class="pin" viewBox="0 0 16 20" aria-hidden="true"><path d="M8 0a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.6A2.6 2.6 0 1 1 8 4.4a2.6 2.6 0 0 1 0 5.2z" fill="currentColor"/></svg>`;
const ico = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

const JS = `<script>(function(){
var cv=document.querySelector('.lt-cv'),rt=document.documentElement,lt;function reveal(){clearTimeout(lt);rt.classList.add('lt-in')}if(cv)cv.addEventListener('click',function(){if(!rt.classList.contains('is-open'))return;if(cv.dataset.armed){if(!rt.classList.contains('lt-skip')){rt.classList.add('lt-skip');reveal()}return}cv.dataset.armed='1';lt=setTimeout(reveal,window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches?1200:3300)});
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
  return `<table aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}"><thead><tr>${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
}

function renderLetter(config: WeddingConfig, guestName: string, T: Theme): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const hero = v.photos.hero || q.next();
  const p2 = q.next() || hero;
  const bigP = q.next() || hero;
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const calP = q.next() || hero;
  const alb = q.take(10);
  const gbP = q.next() || hero;
  const endP = q.next() || hero;
  const A = arts(T);
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const guest = v.guest === 'Quý Khách' || v.guest === 'bạn' ? 'Quý vị &amp; Gia đình' : v.guest;
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const lun = v.lunar ? `( ${v.lunar.replace(/^\(tức /, 'Nhằm ').replace(/\)$/, '')} )` : '';
  const short = (n: string) => n.trim().split(/\s+/).slice(-2).join(' ');
  const par = (x: typeof g) => `${x.father ? `<p>Ông ${x.father}</p>` : ''}${x.mother ? `<p>Bà ${x.mother}</p>` : ''}`;
  const ev = (title: string, t: string, side: string, addr: string) =>
    `<article class="ev ppr" data-for="${side}"${side === 'trai' ? ' hidden' : ''} data-anim="fadeInUp"><h3>${title}</h3>${
      v.hasDate ? `<p class="at">Vào lúc ${t} - ${v.weekday}</p><p class="d">${v.day}.${v.month}.${v.yearStr}</p>${lun ? `<p class="lu">${lun}</p>` : ''}` : ''
    }${addr ? `${PIN}<p class="ad">${addr}</p>` : ''}${v.mapUrl ? `<a href="${v.mapUrl}" target="_blank" rel="noopener">Xem bản đồ</a>` : ''}</article>`;
  const venue = [v.venue, v.address].filter(Boolean).join('<br/>');
  const rsvp = rsvpHtml(v)
    .replace('placeholder="Nhập tên của bạn"', 'placeholder="Tên của bạn là gì?"')
    .replace('<legend>Bạn là khách của</legend>', '<legend>Bạn là khách mời của</legend>')
    .replace('<legend>Bạn sẽ tham dự chứ?</legend>', '<legend>Bạn có tham dự không?</legend>')
    .replace('/> Có, tôi sẽ tham dự', `/>${ico('<path d="M5 12l5 5 9-10"/>')}Có, chắc chắn rồi`)
    .replace('/> Tôi bận, rất tiếc không thể tham dự', `/>${ico('<path d="M6 6l12 12M18 6L6 18"/>')}Rất tiếc, mình bận`)
    .replace('<label data-guests>', '<div data-guests>')
    .replace(
      /Số lượng người tham dự<select name="guestsCount">[\s\S]*?<\/select><\/label>/,
      '<span>Số người tham dự <small>(gồm cả bạn)</small></span><span class="stp"><button type="button" data-dec aria-label="Bớt một người">−</button><output aria-live="polite">1</output><input type="hidden" name="guestsCount" value="1" /><button type="button" data-inc aria-label="Thêm một người">+</button></span></div>'
    )
    .replace('placeholder="Gửi lời chúc tới hai bạn"', 'placeholder="Lời chúc gửi cô dâu chú rể"')
    .replace('<button type="submit">Gửi xác nhận</button>', `<button type="submit">${ico('<path d="M12 20.5 3.6 12.3A4.9 4.9 0 0 1 12 6.1a4.9 4.9 0 0 1 8.4 6.2z"/>')}Gửi xác nhận tham dự</button>`);
  const gifts = v.gifts
    .map(
      (x) => `<div class="cd2" data-anim="fadeInUp"><span class="qr">${x.qr ? `<img src="${x.qr}" alt="Mã QR chuyển khoản ${x.bank}" loading="lazy" />` : `<b>${x.number}</b>`}</span><div class="in"><em>Mừng hạnh phúc</em><strong>${x.owner || x.label}</strong><p>${x.label}</p>${x.bank ? `<small>${x.bank} · ${x.number}</small>` : ''}${
        x.qr ? `<a href="${x.qr}" download target="_blank" rel="noopener">${ico('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>')}Tải mã QR</a>` : `<button type="button" data-copy="${x.number}">Sao chép</button>`
      }</div></div>`
    )
    .join('');

  const body = `
<div class="intro lt-cv" data-cover aria-label="Bìa thiệp">
  <div class="in">
    <p class="k c up">Thân mời</p>
    <p class="g c">${guest}</p>
    <i class="ln"></i>
    <div class="env">${envClosed(T.env)}<span class="sl">${waxSeal(T.seal[0], T.seal[1], T.seal[2], SEAL_HEART, `${T.id}-s1`)}</span></div>
    <span class="fl" style="left:4px;top:232px;width:60px;height:190px">${A.calla}</span>
    <span class="fl" style="left:290px;top:396px;width:84px;height:196px">${A.right}</span>
    <p class="tap up">Chạm vào thiệp để mở</p>
    <p class="tm c">Thiệp Mời</p>
    <p class="nm c up">${g.name} &amp; ${b.name}</p>
    ${v.hasDate ? `<p class="dt c">${v.day}.${v.month}.${v.yearStr}</p>` : ''}
    <div class="hero">
      <span class="eb">${envBack(T.env)}</span>
      <span class="fl" style="left:2px;top:246px;width:75px;height:154px;z-index:1">${A.calla}</span>
      ${hero ? `<span class="pol" style="left:25px;top:130px;width:190px;height:268px;rotate:-5deg"><img src="${hero}" alt="${alt}" style="left:13px;top:21px;width:160px;height:197px" /></span>` : ''}
      ${p2 ? `<span class="pol" style="left:160px;top:65px;width:178px;height:261px;rotate:3deg"><img src="${p2}" alt="${alt}" style="left:14px;top:21px;width:152px;height:191px" /></span>` : ''}
      <span class="fl" style="left:125px;top:46px;width:66px;height:115px;z-index:2">${A.top}</span>
      <span class="fl" style="left:186px;top:266px;width:83px;height:68px;z-index:2">${A.hydr}</span>
      <div class="tk">${TICKET}<p class="a">Save our date</p>${v.hasDate ? `<p class="b">${v.day}.${v.month}.${v.yearStr}</p>` : ''}<p class="w">We're getting married!</p><span class="s">${short(g.name)} - ${short(b.name)}</span></div>
      <span class="ef">${envFront(T.env)}</span>
      <span class="fl" style="left:38px;top:372px;width:46px;height:71px;z-index:4">${A.blue}</span>
      <span class="fl" style="left:271px;top:293px;width:96px;height:196px;z-index:4">${A.right}</span>
      <span class="fl" style="left:4px;top:455px;width:101px;height:189px;z-index:4">${A.left}</span>
    </div>
    <button type="button" data-open aria-label="Mở thiệp của ${g.name} và ${b.name}"></button>
  </div>
</div>
${heartFallHtml(T.fall, 10)}
<div class="page">
  <p class="nm2" data-anim="fadeInUp">${g.name}<i>and</i>${b.name}</p>
  <div data-anim="fadeInUp" class="d5">${countdownHtml(v)}</div>
  <div data-anim="fadeIn" class="d1"><p class="qt">“ Một tình yêu được khắc trên tim ”</p></div>
  ${bigP ? `<div class="big" data-anim="fadeIn">${img(bigP, alt)}</div>` : ''}
  <section class="iv">
    <p class="k" data-anim="fadeInUp">Thân mời</p>
    <p class="g" data-anim="fadeInUp">${guest}</p><i class="ln"></i>
    <p class="t" data-anim="fadeInUp">tham dự tiệc chung vui<br/>cùng gia đình chúng tôi</p>
    <span class="pol ppr" style="left:10px;top:164px;rotate:-5deg;box-shadow:0 3.6px 3.6px rgba(0,0,0,.25)" data-anim="fadeInLeft">${groomP ? img(groomP, `Chú rể ${g.name}`) : ''}<em>Chú rể</em><b>${g.name}</b></span>
    <span class="pol ppr" style="left:172px;top:152px;rotate:5deg;box-shadow:0 3.6px 3.6px rgba(0,0,0,.25)" data-anim="fadeInRight">${brideP ? img(brideP, `Cô dâu ${b.name}`) : ''}<em>Cô dâu</em><b>${b.name}</b></span>
    <span class="fl" style="left:260px;top:358px;width:109px;height:67px;z-index:2">${A.pair}</span>
  </section>
  <section class="fam"><div data-anim="fadeInUp"><p>Nhà trai</p>${par(g)}</div><div data-anim="fadeInUp"><p>Nhà gái</p>${par(b)}</div></section>
  <section class="evs">
    ${ceremony ? `<div class="sw" data-anim="fadeInUp" role="tablist" aria-label="Xem lễ của nhà gái hoặc nhà trai"><button type="button" role="tab" data-side="gai" aria-selected="true">Nhà gái</button><button type="button" role="tab" data-side="trai" aria-selected="false">Nhà trai</button></div>` : ''}
    ${ceremony ? `${ev('Lễ Vu Quy', ceremony.time, 'gai', 'Tư gia nhà gái')}${ev('Lễ Thành Hôn', ceremony.time, 'trai', 'Tư gia nhà trai')}` : ''}
    ${ev('Tiệc Cưới', v.time, 'all', venue)}
  </section>
  ${v.hasDate ? `<section class="mc" data-anim="fadeIn">${calP ? img(calP, '') : ''}<p class="y">${v.yearStr}</p><h2>Tháng ${Number(v.month)}</h2>${calTable(v)}<p class="wd">${v.weekday} · ${v.day}.${v.month}.${v.yearStr}</p></section>` : ''}
  ${v.schedule.length ? `<section class="sec"><h2 class="sh" data-anim="fadeInUp">Lịch Trình</h2><ol class="sch ppr" data-anim="fadeInUp">${v.schedule.map((s) => `<li><time>${s.time}</time><i></i><span>${s.title}</span></li>`).join('')}</ol>
  <div class="dc" data-anim="fadeInUp"><em>Dress code</em><div aria-label="Gợi ý màu trang phục: trắng, be, đỏ rượu"><i style="background:#fff"></i><i style="background:#d9c7b8"></i><i style="background:#8f1d2c"></i></div></div></section>` : ''}
  ${alb.length ? `<section class="sec" style="padding-top:44px"><h2 class="sh" data-anim="fadeInUp">Album Hình Cưới</h2><p data-anim="fadeInUp" class="dsc d5">Những khoảnh khắc đáng nhớ mà chúng tôi trân quý nhất trên chặng đường yêu thương — xin gửi đến bạn như một lời chia sẻ niềm hạnh phúc.</p><div class="alb">${alb.map((x, i) => `<span data-anim="${i % 2 ? 'fadeInRight' : 'fadeInLeft'}">${img(x, alt)}</span>`).join('')}</div></section>` : ''}
  <section class="sec" style="padding-top:30px"><h2 class="sh" data-anim="fadeInUp">Xác Nhận Tham Dự</h2><p data-anim="fadeInUp" class="dsc d5" style="padding:0 9px;margin-top:6px">Xin hãy dành chút thời gian xác nhận để chúng tôi chuẩn bị đón tiếp thật chu đáo!</p><div class="rs" data-anim="fadeInUp">${rsvp}</div></section>
  <section class="sec" style="padding-top:34px"><h2 class="sh" data-anim="fadeInUp">Sổ Lưu Bút</h2><p data-anim="fadeInUp" class="dsc d5" style="margin-top:6px">Để lại một chữ ký và vài dòng yêu thương — trang sổ này sẽ theo chúng tôi suốt chặng đường phía trước.</p>
    <div class="gb" data-anim="fadeInUp">${gbP ? img(gbP, alt) : ''}</div>
    <div style="padding:15px 29px 0" data-anim="fadeInUp"><button type="button" class="bt" data-sign>${ico('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>')}Ký tên &amp; gửi lời chúc</button></div>
  </section>
  ${v.gifts.length ? `<section class="sec" style="padding-top:40px"><h2 class="sh shc" data-anim="fadeInUp">Hộp Mừng Cưới</h2><p class="gift-note" data-anim="fadeInUp">Sự hiện diện của bạn là món quà quý giá nhất đối với chúng tôi</p><div class="gq">${gifts}</div></section>` : ''}
  <footer class="ft">${endP ? img(endP, alt) : ''}<div class="bd"><h2 data-anim="fadeIn">Lời cảm ơn!</h2><p data-anim="fadeInUp">Cảm ơn bạn đã dành tình cảm cho chúng mình! Sự hiện diện của bạn là món quà quý giá nhất, khiến ngày trọng đại của chúng mình thêm trọn vẹn.</p></div></footer>
</div>
${JS}`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: css(T), body, theme: T.id });
}

export const renderLaThuHtml = (config: WeddingConfig, guestName = 'Quý Khách') => renderLetter(config, guestName, BLUE);
export const renderThuHyHtml = (config: WeddingConfig, guestName = 'Quý Khách') => renderLetter(config, guestName, RED);
