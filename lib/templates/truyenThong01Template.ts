import type { WeddingConfig } from '../types';
import { buildView, countdownHtml, documentHtml, giftsHtml, img, photoQueue, rsvpHtml } from './shared';
import { FALL_CSS, heartFallHtml } from './motdoiKit';

/**
 * Mẫu Truyền Thống 01, dựng lại 1:1 theo mẫu "Traditional 01" của motdoi.com.vn (đo ở khổ 375px, cao 6592px).
 * Bìa: nền đỏ hoa văn mây, ô dấu vuông chữ Hỷ viền vàng, nút "Mở thiệp" vàng; khi mở hai cánh đỏ trượt sang hai bên.
 * Trang: viền chữ Hồi vàng nhạt hai bên; "Thiệp mời", tên đôi chữ viết tay, chữ Hỷ đỏ, hai nút thắt may mắn, giờ và
 * ngày; ảnh khung đỏ; Thân mời; đôi đèn lồng chữ Hỷ; hai họ; tên đôi; ảnh ngang; khung chữ lồng; ba ảnh; nút Nhà gái
 * / Nhà trai đổi thẻ lễ; Dress code; lịch tháng trên ảnh; đếm ngược ô vuông; Lịch Trình; album ghép; Sổ Lưu Bút;
 * Xác Nhận Tham Dự hai thẻ; Hộp Mừng Cưới bao lì xì; ảnh cuối "Thankyou".
 * Font: Montserrat, Inter giữ đúng bản gốc; Quarzo → Great Vibes. Hoa văn, chữ Hỷ, nút thắt, đèn lồng tự vẽ SVG.
 */
export const TRUYEN_THONG_01_ID = 'truyen-thong-01';

const FONTS = 'family=Montserrat:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Inter:wght@400;500;600&family=Great+Vibes';

const R = '#8e0101';

const enc = (s: string) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
/** Hoa văn mây cuộn trên nền đỏ. */
const CLOUD = enc(
  `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="104" viewBox="0 0 120 104"><g fill="none" stroke="#c7322c" stroke-opacity=".55" stroke-width="1.3" stroke-linecap="round"><path d="M8 40c0-10 14-12 17-4 2-9 16-9 17 1 8-3 13 6 7 11H12c-4 0-6-4-4-8z"/><path d="M22 34c-3-1-4 3-1 4M37 32c-2-3 2-6 4-3"/><path d="M66 86c0-10 14-12 17-4 2-9 16-9 17 1 8-3 13 6 7 11H70c-4 0-6-4-4-8z"/><path d="M80 80c-3-1-4 3-1 4M95 78c-2-3 2-6 4-3"/><path d="M70 22c6-8 18-4 16 4-2 6-10 5-10 0 0-3 4-4 5-2"/><path d="M14 84c6-8 18-4 16 4-2 6-10 5-10 0 0-3 4-4 5-2"/><path d="M52 58c4 0 6 4 3 6s-6-2-3-4"/><path d="M104 46c4 0 6 4 3 6s-6-2-3-4"/></g></svg>`
);
/** Viền chữ Hồi (meander) vàng nhạt. */
const KEY = enc(
  `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18"><rect width="18" height="18" fill="#fffbe9"/><path d="M2 16V2h14v12H6V6h6v4H9" fill="none" stroke="#f2df9c" stroke-width="1.4"/></svg>`
);

const CSS = `
:root{--r:${R};--mo:'Montserrat',sans-serif;--in:'Inter',sans-serif;--sc:'Great Vibes',cursive}
body{background:#fcfcfc;font-family:var(--mo);color:#000}
.page{position:relative;background:#fff;overflow:hidden}
.page::before,.page::after{content:"";position:absolute;top:0;bottom:0;width:18px;background:${KEY} 0 0/18px 18px repeat-y;z-index:0;pointer-events:none}
.page::before{left:1px}.page::after{right:1px}
.c{text-align:center}
${FALL_CSS}
@keyframes t1Pulse{0%,100%{box-shadow:0 0 0 0 rgba(142,1,1,.35)}50%{box-shadow:0 0 0 7px rgba(142,1,1,0)}}
@keyframes t1Swing{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
@keyframes t1Shake{0%,80%,100%{transform:rotate(0)}84%{transform:rotate(-5deg)}88%{transform:rotate(5deg)}92%{transform:rotate(-3deg)}96%{transform:rotate(2deg)}}
@keyframes t1Glow{0%,100%{opacity:0;transform:scale(.85)}50%{opacity:1;transform:scale(1.05)}}
@keyframes t1Ping{75%,100%{transform:scale(1.6);opacity:0}}
@keyframes t1Wiggle{0%,100%{transform:rotate(-1.5deg)}50%{transform:rotate(1.5deg)}}
.t1-cv{position:fixed;inset:0;z-index:70;pointer-events:none}
.t1-cv .hf{position:absolute;top:0;bottom:0;width:50%;background:#9e0b0b ${CLOUD} 0 0/120px 104px;pointer-events:auto;transition:transform 1.6s cubic-bezier(.7,0,.3,1)}
.t1-cv .hf.l{left:0;box-shadow:inset -12px 0 18px rgba(0,0,0,.18)}
.t1-cv .hf.r{right:0;background-position:60px 0;box-shadow:inset 12px 0 18px rgba(0,0,0,.18)}
.is-open .t1-cv .hf.l{transform:translateX(-100%)}
.is-open .t1-cv .hf.r{transform:translateX(100%)}
.is-open .t1-cv{visibility:hidden;transition:visibility 0s linear 1.7s}
.t1-cv .sq{position:absolute;right:-38px;top:50%;z-index:2;display:grid;place-items:center;width:76px;height:76px;margin-top:-38px;border:2px solid #e2b23f;border-radius:6px;background:#8a0707;box-shadow:0 0 0 3px #8a0707,0 0 0 4px rgba(226,178,63,.55),0 6px 14px rgba(0,0,0,.35);font:700 28px/1 serif;color:#e8b53c}
.t1-cv .go{position:absolute;left:50%;bottom:56px;z-index:3;width:167px;height:44px;margin-left:-83.5px;border:0;border-radius:9999px;background:#d8a62c;font:500 15px/44px var(--mo);letter-spacing:3px;text-transform:uppercase;color:#7a0606;cursor:pointer;pointer-events:auto;box-shadow:0 6px 14px rgba(0,0,0,.3);transition:opacity .4s}
.is-open .t1-cv .go{opacity:0}
.wrap{position:relative;z-index:1}
.hd{position:relative;height:575px}
.hd .k{padding-top:35px;font-weight:500;font-size:13.5px;line-height:20px;letter-spacing:4.05px;text-transform:uppercase;color:var(--r)}
.hd h1{margin-top:8px;font-family:var(--sc);font-weight:400;font-size:25px;line-height:29px;padding:0 24px}
.hd .hy{position:absolute;left:148px;top:101px;width:80px;height:80px}
.hd .kn{position:absolute;top:142px;width:64px;height:105px;opacity:.85;transform-origin:50% 0;animation:t1Swing 4s ease-in-out infinite}
.hd .tm{position:absolute;left:0;right:0;top:189px;font-weight:500;font-size:13.5px;line-height:20px;color:rgba(0,0,0,.78)}
.hd .dt{position:absolute;left:0;right:0;top:209px;font-weight:700;font-size:20.8px;line-height:31px;letter-spacing:2.08px}
.fr{display:block;border:3px solid var(--r);border-radius:4px;overflow:hidden;box-shadow:0 4px 10px rgba(0,0,0,.12)}
.fr img{width:100%;height:100%;object-fit:cover;display:block}
.hd .fr{position:absolute;left:79px;top:259px;width:218px;height:292px}
.tm2{font-weight:600;font-size:13.5px;line-height:20px;letter-spacing:1.62px;text-transform:uppercase;color:rgba(0,0,0,.82)}
.gs{font-family:var(--sc);font-size:23px;line-height:28px;color:rgba(0,0,0,.82);margin-top:4px}
.orn{display:block;width:144px;height:144px;margin:4px auto 0}
.fam{display:grid;grid-template-columns:151px 151px;justify-content:space-between;padding:8px 33px 0;text-align:center}
.fam h3{font-weight:700;font-size:12px;line-height:18px;letter-spacing:1.44px;text-transform:uppercase;color:var(--r);margin-bottom:12px}
.fam p{font-size:11.1px;line-height:19px}
.inv{margin-top:51px;font-weight:600;font-size:12.5px;line-height:18.75px;letter-spacing:2.5px;text-transform:uppercase}
.nm{font-family:var(--sc);font-size:31px;line-height:33px;margin-top:24px}
.amp{font-size:19.2px;line-height:28.8px;letter-spacing:1.92px;color:rgba(0,0,0,.62);margin:4px 0 2px}
.wide{width:335px;height:250px;margin:23px auto 0}
.mono{position:relative;width:148px;height:148px;margin:16px auto 0}
.mono svg{width:100%;height:100%;display:block}
.mono b{position:absolute;left:0;right:0;top:48px;font-family:var(--sc);font-weight:400;font-size:30px;line-height:30px;color:var(--r);text-align:center;letter-spacing:-4px}
.mono b i{font-style:normal;position:relative;top:14px}
.tm3{margin-top:18px;font-weight:600;font-size:12.5px;letter-spacing:2.5px;text-transform:uppercase}
.tri{position:relative;height:225px;margin-top:22px}
.tri .fr{position:absolute;width:99px;height:133px;border-width:2px}
.fan{position:absolute;left:158px;top:-10px;width:226px;height:226px;opacity:.15;transform:rotate(-45deg);pointer-events:none}
.sw{display:flex;justify-content:center;gap:8px;margin-top:8px}
.sw button{height:42px;padding:0 20px;border-radius:9999px;border:1px solid rgba(142,1,1,.55);background:#fff;color:var(--r);font:500 13px/19.5px var(--in);cursor:pointer}
.sw button[aria-selected=true]{background:var(--r);border-color:var(--r);color:#fff}
.card{margin:17px 17px 0;padding:20px 17px 22px;border:1px solid rgba(0,0,0,.08);border-radius:12px;background:#fff;text-align:center}
.evt[hidden]{display:none}
.evt+.evt{margin-top:36px}
.evt h3{font-weight:700;font-size:16px;line-height:24px;letter-spacing:2.4px;text-transform:uppercase;color:var(--r)}
.evt .at{margin-top:12px;font-weight:500;font-size:14px;line-height:20px;text-decoration:underline;text-underline-offset:3px}
.evt .wd{margin-top:8px;font-size:13.5px;line-height:20px;color:rgba(0,0,0,.78)}
.evt .d{display:flex;justify-content:center;align-items:center;gap:10px;margin-top:9px;font-weight:700;font-size:16px;line-height:24px}
.evt .d b{font-size:21.6px;color:var(--r)}
.evt .d s{text-decoration:none;font-weight:400;color:rgba(0,0,0,.35)}
.evt .lu{margin-top:6px;font-style:italic;font-size:13px;line-height:19.5px;color:rgba(0,0,0,.68)}
.evt .ad{margin-top:12px;font-size:13px;line-height:21.1px;color:rgba(0,0,0,.78)}
.evt a{display:inline-flex;align-items:center;gap:6px;margin-top:6px;padding:8px 0;font:500 13px/19.5px var(--in);color:var(--r);text-decoration:underline;text-underline-offset:3px}
.evt a svg{width:14px;height:14px}
.dc{position:relative;margin:24px 17px 0;height:163px;border:1px solid rgba(142,1,1,.38);background:rgba(255,255,255,.75);text-align:center}
.dc .dv{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:20px;font:400 12px/16px var(--in);color:var(--r)}
.dc .dv::before,.dc .dv::after{content:"";width:40px;height:1px;background:rgba(142,1,1,.38)}
.dc h3{margin-top:8px;font-family:var(--sc);font-weight:400;font-size:22px;line-height:28px;color:var(--r)}
.dc small{display:block;margin-top:4px;font-size:11px;line-height:16.5px;letter-spacing:1.32px;text-transform:uppercase;color:rgba(0,0,0,.55)}
.dc div{display:flex;justify-content:center;gap:8px;margin-top:15px}
.dc i{width:32px;height:32px;border-radius:8px;border:1px solid rgba(255,240,215,.55);box-shadow:0 2px 6px rgba(92,0,0,.1)}
.mc{position:relative;margin:63px 21px 0;border-radius:12px;overflow:hidden;border:1px solid rgba(0,0,0,.08)}
.mc>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.mc::before{content:"";position:absolute;inset:0;z-index:1;background:rgba(255,255,255,.8)}
.mc .h,.mc table{z-index:2}
.mc .h{position:relative;display:flex;justify-content:space-between;padding:13px 17px 0}
.mc .h em{font-family:var(--sc);font-size:19px;line-height:24px}
.mc .h b{font-size:16px;line-height:24px;letter-spacing:.8px;color:var(--r)}
.mc table{position:relative;width:100%;margin-top:13px;border-collapse:collapse;text-align:center}
.mc th{height:34px;font-weight:600;font-size:12px;letter-spacing:.24px;color:rgba(0,0,0,.62)}
.mc th:nth-child(n+6),.mc td:nth-child(n+6){color:var(--r)}
.mc td{position:relative;height:45.7px;font-size:12px;color:rgba(0,0,0,.8)}
.mc tbody tr:first-child td{padding-top:10px}
.mc .is-day i{position:absolute;left:50%;top:50%;width:33px;height:33px;margin:-16.5px 0 0 -16.5px;border:1px solid var(--r);border-radius:50%;background:rgba(142,1,1,.08);animation:t1Pulse 2s ease infinite}
.mc .is-day b{position:relative;font-weight:700;color:var(--r)}
.cdh{margin-top:24px;font-style:italic;font-size:13.5px;line-height:20px;color:rgba(0,0,0,.65)}
.cd{display:flex;justify-content:center;gap:10px;margin-top:17px}
.cd-cell{display:flex;flex-direction:column;align-items:center;width:56px}
.cd-cell b{display:grid;place-items:center;width:56px;height:56px;border-radius:4px;border:1px solid rgba(142,1,1,.3);background:rgba(142,1,1,.1);font-weight:700;font-size:20.8px}
.cd-cell span{margin-top:4px;font-weight:600;font-size:12px;line-height:18px;letter-spacing:.72px;text-transform:uppercase;color:rgba(0,0,0,.68)}
.sch{position:relative;margin:32px 21px 0;padding:32px 0 40px;border-radius:12px;background:#fff8f8;overflow:hidden}
.sch .ln{position:absolute;right:-6px;top:0;width:110px;height:143px;opacity:.12;transform:scaleX(-1)}
.sch h3{font-family:var(--sc);font-weight:400;font-size:30px;line-height:36px;letter-spacing:1.2px;color:var(--r);text-align:center}
.sch ol{position:relative;margin-top:34px;list-style:none}
.sch ol::before{content:"";position:absolute;left:97px;top:10px;bottom:10px;width:1px;background:rgba(142,1,1,.2)}
.sch li{position:relative;display:flex;align-items:center;height:36px}
.sch time{width:59px;text-align:right;font-weight:600;font-size:14px;color:var(--r)}
.sch .ic{position:relative;display:grid;place-items:center;width:36px;height:36px;margin:0 14px 0 20px;border-radius:50%;background:#fff8f8}
.sch .ic::before{content:"";position:absolute;inset:6px;border-radius:50%;background:rgba(142,1,1,.1);border:1px solid rgba(142,1,1,.3)}
.sch .ic svg{position:relative;width:12px;height:12px}
.sch li span:last-child{font-size:14px;line-height:19.25px;color:rgba(0,0,0,.85)}
.alb{position:relative;height:1225px;margin-top:59px}
.alb>span{position:absolute;overflow:hidden}
.alb>span img{width:100%;height:100%;object-fit:cover;display:block}
.alb .t{display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fffafa;border:1px solid rgba(142,1,1,.08)}
.alb .t em{font-family:var(--sc);font-style:normal;font-size:27px;line-height:28px;color:var(--r)}
.alb .t b{margin-top:8px;font-weight:400;font-style:italic;font-size:14.25px;letter-spacing:.36px;color:rgba(142,1,1,.85)}
.h2{font-weight:600;font-size:16.8px;line-height:25.2px;letter-spacing:3.02px;text-transform:uppercase;color:var(--r);text-align:center}
.sub{margin-top:7px;font-style:italic;font-size:13px;line-height:19.5px;color:rgba(0,0,0,.65);text-align:center}
.gbk{margin:103px 21px 0;background:rgba(255,255,255,.6);text-align:center}
.gbk .pi{position:relative;height:500px}
.gbk .pi img{width:100%;height:100%;object-fit:cover;display:block}
.gbk .pi::after{content:"";position:absolute;inset:0;background:rgba(0,0,0,.2)}
.gbk .pi p{position:absolute;left:50%;top:232px;z-index:1;transform:translateX(-50%);white-space:nowrap;padding:8px 14px;border-radius:9999px;background:rgba(0,0,0,.3);font:500 14px/20px var(--in);color:rgba(255,255,255,.7)}
.gbk .note{display:inline-block;margin-top:20px;padding:4px 12px;border-radius:9999px;border:1px solid #fde68a;background:#fffbeb;font:400 12px/16px var(--in);color:#d97706}
.gbk .bw{position:relative;display:inline-block;margin-top:11px}
.gbk .bw::before{content:"";position:absolute;inset:-20px -56px;border-radius:9999px;background:rgba(141,1,1,.06)}
.gbk .bw::after{content:"";position:absolute;inset:0;border-radius:9999px;background:rgba(141,1,1,.2);animation:t1Ping 1.4s cubic-bezier(0,0,.2,1) infinite}
.gbk .bw button{position:relative;z-index:1;display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 34px;border:0;border-radius:9999px;background:#8d0101;color:#fff;font:500 14px/20px var(--mo);cursor:pointer;box-shadow:0 4px 10px rgba(141,1,1,.3);animation:t1Wiggle .3s linear infinite}
.gbk .bw svg{width:16px;height:16px}
.gbk ol{display:flex;justify-content:center;gap:8px;margin-top:13px;padding:0 0 16px;list-style:none;font:400 12px/16px var(--in);color:rgba(147,113,108,.7)}
.gbk ol li{display:flex;align-items:center;gap:4px}
.gbk ol b{display:grid;place-items:center;width:16px;height:16px;border-radius:50%;background:rgba(141,1,1,.12);font-size:10px;font-weight:600;color:#8d0101}
.gbk .em{border-top:1px solid rgba(0,0,0,.08);padding:60px 20px 40px;font:400 14px/20px var(--in);color:rgba(59,45,43,.65)}
.gbk .em svg{display:block;width:32px;height:32px;margin:0 auto 12px}
.rs{margin:20px 33px 0}
.rsvp{text-align:left;gap:12px;margin-top:66px;color:#3b2d2b}
.rsvp h3{display:none}
.rsvp fieldset:nth-of-type(2){order:-1;display:grid;grid-template-columns:149px 149px;justify-content:space-between}
.rsvp fieldset:nth-of-type(2) legend{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.rsvp fieldset:nth-of-type(2) label.opt{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;height:98px;padding:16px 6px 0;border-radius:4px;border:1px solid rgba(0,0,0,.12);background:#fffafa;font:600 12.5px/17.2px var(--mo);color:rgba(0,0,0,.85);text-align:center;cursor:pointer}
.rsvp fieldset:nth-of-type(2) label.opt:first-of-type{border-color:rgba(142,1,1,.3)}
.rsvp fieldset:nth-of-type(2) label.opt::before{content:"";position:absolute;left:50%;top:20px;width:11px;height:11px;margin-left:-6.5px;border:1px solid rgba(0,0,0,.35);border-radius:50%;background:#fff}
.rsvp fieldset:nth-of-type(2) label.opt:has(input:checked){border-color:var(--r);background:#fff3f3}
.rsvp fieldset:nth-of-type(2) label.opt:has(input:checked)::before{border-color:var(--r);background:radial-gradient(var(--r) 0 3px,#fff 3.5px)}
.rsvp fieldset:nth-of-type(2) label.opt span{display:block;font-weight:500;letter-spacing:.31px;color:rgba(0,0,0,.62)}
.rsvp label.opt input{position:absolute;opacity:0;pointer-events:none}
.rsvp fieldset:nth-of-type(1){display:flex;flex-wrap:wrap;gap:8px}
.rsvp fieldset:nth-of-type(1) legend{width:100%;margin-bottom:4px}
.rsvp fieldset:nth-of-type(1) label.opt{flex:1;display:grid;place-items:center;height:40px;border-radius:9999px;border:1px solid rgba(142,1,1,.3);background:#fff;font-size:13px;cursor:pointer}
.rsvp fieldset:nth-of-type(1) label.opt:has(input:checked){background:var(--r);border-color:var(--r);color:#fff}
.rsvp:not(.pick)>:not(fieldset:nth-of-type(2)){display:none}
.rsvp label,.rsvp legend{font-size:13px;color:#93716c}
.rsvp input[type=text],.rsvp select,.rsvp textarea{border:1px solid rgba(142,1,1,.2);border-radius:10px;padding:10px 12px;font-size:14px;background:#fff;color:#3b2d2b}
.rsvp button[type=submit]{height:44px;border-radius:9999px;background:var(--r);color:#fff;font:500 14px var(--mo)}
.gfx{position:relative;margin-top:60px;text-align:center}
.gfx .ln{position:absolute;right:-8px;top:8px;width:90px;height:117px;opacity:.08;transform:scaleX(-1)}
.lx{position:relative;display:block;width:110px;height:140px;margin:96px auto 0;border:0;background:none;cursor:pointer}
.lx::before{content:"";position:absolute;left:-10px;top:-5px;width:129px;height:182px;border-radius:9999px;background:radial-gradient(rgba(142,1,1,.1),transparent 70%);animation:t1Glow 3s ease-in-out infinite}
.lx svg{position:relative;width:100%;height:100%;display:block;filter:drop-shadow(0 4px 3px rgba(0,0,0,.07)) drop-shadow(0 10px 8px rgba(0,0,0,.05));animation:t1Shake 4.5s ease-in-out infinite}
.gfx .lb{margin-top:12px;font-weight:600;font-size:12.5px;line-height:18.75px;letter-spacing:2.5px;text-transform:uppercase;color:var(--r)}
.gfx .tx{margin:20px 21px 0;font-size:13px;line-height:20.8px;color:rgba(0,0,0,.68)}
.gift-list{padding:0 21px}
.gift-card{margin-top:12px;padding:14px;border:1px solid rgba(142,1,1,.15);border-radius:12px;background:#fff;color:#3b2d2b;text-align:center}
.gift-qr{width:150px;height:150px;margin:8px auto}
.ft{position:relative;z-index:2;height:249px;margin-top:8px}
.ft>img{width:100%;height:100%;object-fit:cover;display:block}
.ft::after{content:"";position:absolute;left:0;right:0;bottom:0;height:144px;background:linear-gradient(to top,rgba(0,0,0,.72),rgba(0,0,0,0))}
.ft p{position:absolute;left:0;right:0;z-index:1;color:#fff;text-align:center}
.ft .a{bottom:58px;font-family:var(--sc);font-size:34px;line-height:39px;letter-spacing:1.3px}
.ft .b{bottom:31px;font-style:italic;font-size:14px;line-height:21px}
`;

/** Chữ Hỷ đỏ trong vòng tròn. */
const CHU_HY = `<svg class="hy" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="38" fill="#c3170f"/><circle cx="40" cy="40" r="33.5" fill="none" stroke="#fff" stroke-opacity=".35"/><text x="40" y="54" text-anchor="middle" font-family="serif" font-weight="700" font-size="40" fill="#fff">囍</text></svg>`;
/** Nút thắt may mắn vàng có tua. */
const KNOT = `<svg viewBox="0 0 64 105" aria-hidden="true"><g fill="none" stroke="#c89a3e" stroke-width="1.6" stroke-linecap="round"><path d="M32 0V14"/><circle cx="32" cy="17" r="3"/><path d="M32 22L48 38L32 54L16 38Z"/><path d="M24 30L40 46M40 30L24 46M28 26L44 42M36 26L20 42M20 34L36 50M44 34L28 50"/><path d="M16 38c-8-6-14 2-8 6 4 3 8-2 8-6zM48 38c8-6 14 2 8 6-4 3-8-2-8-6zM32 22c-6-8 2-14 6-8 3 4-2 8-6 8z"/><path d="M32 54V62"/></g><rect x="28" y="62" width="8" height="6" rx="1.5" fill="#c89a3e"/><g stroke="#e0a43a" stroke-width="1.1"><path d="M29 68V103M31 68V105M33 68V105M35 68V103M30 68V100M34 68V100"/></g></svg>`;
/** Đôi đèn lồng treo với chữ Hỷ và trái tim. */
const ORN = `<svg class="orn" viewBox="0 0 144 144" aria-hidden="true"><g stroke="#c3170f" stroke-width="1.2"><path d="M30 6V36M114 6V36"/></g>${[30, 114]
  .map(
    (x) =>
      `<g transform="translate(${x} 52)"><circle r="16" fill="#d42319"/><circle r="11" fill="none" stroke="#fff" stroke-opacity=".7" stroke-dasharray="2 2"/><path d="M-6-6L6 6M6-6L-6 6M0-9V9M-9 0H9" stroke="#fff" stroke-opacity=".6" stroke-width=".9"/><rect x="-5" y="-20" width="10" height="5" fill="#c89a3e"/><rect x="-5" y="15" width="10" height="5" fill="#c89a3e"/><path d="M-2 20V40M0 20V42M2 20V40" stroke="#d42319" stroke-width="1"/></g>`
  )
  .join('')}<text x="72" y="104" text-anchor="middle" font-family="serif" font-weight="700" font-size="44" fill="#d42319">囍</text><g fill="#d42319"><path d="M62 118c-4-4-10 0-6 5l6 6 6-6c4-5-2-9-6-5z"/><path d="M82 118c-4-4-10 0-6 5l6 6 6-6c4-5-2-9-6-5z"/></g></svg>`;
/** Khung chữ lồng: vòng vàng, chùm quạt giấy đỏ và đèn lồng nhỏ. */
const FRAME = `<svg viewBox="0 0 148 148" aria-hidden="true"><circle cx="76" cy="70" r="55" fill="none" stroke="#d8b560" stroke-width="1.6"/><circle cx="76" cy="70" r="50.5" fill="none" stroke="#e8cf8a" stroke-width=".8"/><g fill="#c89a3e"><path d="M40 26c6-6 14-8 22-6-6 2-12 6-16 12z"/><path d="M104 20c6 2 12 8 14 14-6-4-12-6-18-6z"/></g><g transform="translate(36 112)">${[0, 1, 2]
  .map((i) => `<g transform="translate(${i * 20 - 14} ${i === 1 ? -8 : 0})"><circle r="${i === 1 ? 17 : 13}" fill="#d42319"/>${Array.from({ length: 12 }, (_, k) => `<path d="M0 0L${((i === 1 ? 17 : 13) * Math.cos((k * Math.PI) / 6)).toFixed(1)} ${((i === 1 ? 17 : 13) * Math.sin((k * Math.PI) / 6)).toFixed(1)}" stroke="#a5120c" stroke-width=".8"/>`).join('')}<circle r="3" fill="#f0c04a"/></g>`)
  .join('')}</g>${[[60, 14], [74, 8], [88, 13]].map(([x, y]) => `<g transform="translate(${x} ${y})"><ellipse rx="4" ry="5" fill="#e03b2c"/><path d="M0 5V10" stroke="#c89a3e"/></g>`).join('')}<g fill="#e03b2c">${[[70, 132], [82, 128], [94, 133], [58, 136]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</g></svg>`;
/** Quạt giấy xoè làm nền mờ. */
const FAN = `<svg class="fan" viewBox="0 0 226 226" aria-hidden="true"><g transform="translate(113 200)">${Array.from({ length: 13 }, (_, i) => {
  const a = (-160 + i * 11.6) * (Math.PI / 180);
  return `<path d="M0 0L${(170 * Math.cos(a)).toFixed(1)} ${(170 * Math.sin(a)).toFixed(1)}" stroke="#8e0101" stroke-width="1.4"/>`;
}).join('')}<path d="M-160-58A170 170 0 0 1 160-58" fill="none" stroke="#8e0101" stroke-width="3"/><path d="M-80-27A85 85 0 0 1 80-27" fill="none" stroke="#8e0101" stroke-width="1.5"/></g></svg>`;
/** Chùm đèn lồng đỏ trang trí mờ. */
const LANTERNS = (cls: string) =>
  `<svg class="${cls}" viewBox="0 0 110 143" aria-hidden="true"><g stroke="#8e0101" stroke-width="1"><path d="M30 0V30M70 0V50M95 0V20"/></g>${[[30, 46, 15], [70, 68, 18], [95, 34, 11]]
    .map(([x, y, r]) => `<g transform="translate(${x} ${y})"><ellipse rx="${r}" ry="${r * 1.15}" fill="#c3170f"/><path d="M0 ${-r * 1.15}V${r * 1.15}M${-r * 0.55} ${-r}V${r}M${r * 0.55} ${-r}V${r}" stroke="#8e0101" stroke-width=".8"/><path d="M-2 ${r * 1.15}V${r * 1.15 + 18}M2 ${r * 1.15}V${r * 1.15 + 18}" stroke="#c89a3e"/></g>`)
    .join('')}</svg>`;
/** Bao lì xì đỏ, nắp hồng đậm, vòng vàng chữ Hỷ. */
const LIXI = `<svg viewBox="0 0 110 140" aria-hidden="true"><rect x="2" y="2" width="106" height="136" rx="6" fill="#c8161f"/><path d="M2 8Q2 2 8 2H102Q108 2 108 8V52L55 74L2 52Z" fill="#e2353b"/><path d="M2 52L55 74L108 52" fill="none" stroke="#a9101a" stroke-width="1"/><circle cx="55" cy="90" r="22" fill="#c8161f" stroke="#e7b443" stroke-width="3"/><text x="55" y="99" text-anchor="middle" font-family="serif" font-weight="700" font-size="22" fill="#e7b443">囍</text><g fill="#e7b443"><circle cx="12" cy="128" r="1.6"/><circle cx="98" cy="128" r="1.6"/><circle cx="12" cy="62" r="1.6"/><circle cx="98" cy="62" r="1.6"/></g></svg>`;

const ic = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="${R}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const T_ICONS = [
  ic('<path d="M3 15v-3l2-5h14l2 5v3z"/><circle cx="7" cy="16" r="2"/><circle cx="17" cy="16" r="2"/>'),
  ic('<path d="M3 11L12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
  ic('<rect x="4" y="6" width="16" height="12" rx="2"/><path d="M4 12h16M8 18v2M16 18v2"/>'),
  ic('<path d="M12 20.5 3.6 12.3A4.9 4.9 0 0 1 12 6.1a4.9 4.9 0 0 1 8.4 6.2z"/>'),
  ic('<rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 7l2-3h4l2 3"/>'),
  ic('<path d="M4 20h16M6 20v-6h12v6M8 14v-4h8v4M12 10V6"/>'),
];
const PIN = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>`;
const HEART_O = `<svg viewBox="0 0 24 24" fill="none" stroke="${R}" stroke-opacity=".6" stroke-width="1.4" aria-hidden="true"><path d="M12 20.5 3.6 12.3A4.9 4.9 0 0 1 12 6.1a4.9 4.9 0 0 1 8.4 6.2z"/></svg>`;
const PEN = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>`;

const JS = `<script>(function(){
document.querySelectorAll('[data-side]').forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-side');document.querySelectorAll('[data-side]').forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false')});document.querySelectorAll('[data-for]').forEach(function(p){p.hidden=p.getAttribute('data-for')!==k&&p.getAttribute('data-for')!=='all'})})});
document.querySelectorAll('.rsvp fieldset:nth-of-type(2) .opt').forEach(function(o){o.addEventListener('click',function(){o.closest('form').classList.add('pick')})});
var s=document.querySelector('[data-sign]');if(s)s.addEventListener('click',function(){var f=document.querySelector('.rsvp textarea');if(f){f.closest('form').classList.add('pick');f.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(function(){f.focus()},500)}});
})();</script>`;

function calTable(v: ReturnType<typeof buildView>): string {
  const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
  const n = new Date(v.year, v.monthIndex + 1, 0).getDate();
  const cells: string[] = [];
  for (let i = 0; i < lead; i++) cells.push('<td></td>');
  for (let d = 1; d <= n; d++) cells.push(d === v.dayNum ? `<td class="is-day" aria-label="Ngày cưới ${d}"><i aria-hidden="true"></i><b>${d}</b></td>` : `<td>${String(d).padStart(2, '0')}</td>`);
  while (cells.length % 7) cells.push('<td></td>');
  const rows = Array.from({ length: cells.length / 7 }, (_, i) => `<tr>${cells.slice(i * 7, i * 7 + 7).join('')}</tr>`).join('');
  return `<table aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}"><thead><tr>${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
}

export function renderTruyenThong01Html(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero]);
  const hero = v.photos.hero || q.next();
  const wide = q.next() || hero;
  const tri = q.take(3);
  const calP = q.next() || hero;
  const alb = q.take(11);
  const gbP = q.next() || hero;
  const endP = q.next() || hero;
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const guest = v.guest === 'Quý Khách' || v.guest === 'bạn' ? 'Quý Vị &amp; Gia Đình' : v.guest;
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const m = /(\d+) tháng (\d+)( nhuận)? năm (.+)\)$/.exec(v.lunar);
  const lun = m ? `( Nhằm Ngày ${m[1].padStart(2, '0')} Tháng ${m[2].padStart(2, '0')}${m[3] ? ' Nhuận' : ''} Năm ${m[4]} )` : '';
  const ini = (n: string) => (n.trim().split(/\s+/).pop() || '').charAt(0).toUpperCase();
  const par = (x: typeof g) => `${x.father ? `<p>Ông ${x.father}</p>` : ''}${x.mother ? `<p>Bà ${x.mother}</p>` : ''}`;
  const evt = (title: string, t: string, side: string, place: string) =>
    `<div class="evt" data-for="${side}"${side === 'trai' ? ' hidden' : ''}><h3>${title}</h3>${
      v.hasDate ? `<p class="at">Vào lúc: ${t}</p><p class="wd">${v.weekday}</p><p class="d"><span>THÁNG ${v.month}</span><s>|</s><b>${v.day}</b><s>|</s><span>${v.yearStr}</span></p>${lun ? `<p class="lu">${lun}</p>` : ''}` : ''
    }${place ? `<p class="ad">${place}</p>` : ''}${v.mapUrl ? `<a href="${v.mapUrl}" target="_blank" rel="noopener">${PIN}Xem bản đồ</a>` : ''}</div>`;
  const venue = [v.venue, v.address].filter(Boolean).join('<br/>');
  // Khung ghép album theo bản gốc (toạ độ trong khối album, ô thứ ba là nhãn "Album").
  const albBox: [number, number, number, number][] = [
    [17, 0, 341, 192],
    [17, 195, 111, 139],
    [247, 195, 111, 199],
    [17, 338, 226, 233],
    [247, 398, 111, 173],
    [17, 575, 169, 225],
    [190, 575, 168, 225],
    [17, 804, 169, 225],
    [190, 804, 168, 225],
    [17, 1033, 341, 192],
  ];

  const body = `
<div class="intro t1-cv" data-cover aria-label="Bìa thiệp">
  <div class="hf l"><span class="sq" aria-hidden="true">囍</span></div>
  <div class="hf r"></div>
  <button type="button" class="go" data-open aria-label="Mở thiệp của ${g.name} và ${b.name}">Mở thiệp</button>
</div>
${heartFallHtml('#f2a3b3', 10)}
<div class="page"><div class="wrap">
  <section class="hd c">
    <p class="k">Thiệp mời</p>
    <h1>${g.name} &amp; ${b.name}</h1>
    ${CHU_HY}
    <span class="kn" style="left:33px">${KNOT}</span><span class="kn" style="left:278px;scale:-1 1">${KNOT}</span>
    ${v.hasDate ? `<p class="tm">${v.time} · ${v.weekday}</p><p class="dt">${v.day}.${v.month}.${v.yearStr}</p>` : ''}
    ${hero ? `<span class="fr" data-anim="zoomIn">${img(hero, alt, '', true)}</span>` : ''}
  </section>
  <p class="tm2 c" data-anim="fadeInUp">Thân mời</p>
  <p class="gs c" data-anim="fadeInUp">${guest}</p>
  ${ORN}
  <section class="fam"><div data-anim="fadeInLeft"><h3>Nhà trai</h3>${par(g)}</div><div data-anim="fadeInRight"><h3>Nhà gái</h3>${par(b)}</div></section>
  <p class="inv c" data-anim="fadeInUp">Tham dự tiệc chung vui<br/>cùng gia đình chúng tôi</p>
  <p class="nm c" data-anim="fadeInLeft">${g.name}</p>
  <p class="amp c">&amp;</p>
  <p class="nm c" style="margin-top:0" data-anim="fadeInRight">${b.name}</p>
  ${wide ? `<span class="fr wide" data-anim="fadeInUp">${img(wide, alt)}</span>` : ''}
  <div class="mono" data-anim="zoomIn">${FRAME}<b aria-label="${ini(g.name)} và ${ini(b.name)}">${ini(g.name)}<i>${ini(b.name)}</i></b></div>
  <p class="tm3 c">Thân mời</p>
  <div class="tri">${FAN}${tri.map((x, i) => `<span class="fr" style="left:${[27, 138, 249][i]}px;top:${i === 1 ? 0 : 20}px" data-anim="fadeInUp">${img(x, alt)}</span>`).join('')}</div>
  ${ceremony ? `<div class="sw" role="tablist" aria-label="Xem lễ của nhà gái hoặc nhà trai"><button type="button" role="tab" data-side="gai" aria-selected="true">Nhà gái</button><button type="button" role="tab" data-side="trai" aria-selected="false">Nhà trai</button></div>` : ''}
  <div class="card" data-anim="fadeInUp">
    ${ceremony ? `${evt('Lễ Vu Quy', ceremony.time, 'gai', 'Tư gia nhà gái')}${evt('Lễ Thành Hôn', ceremony.time, 'trai', 'Tư gia nhà trai')}` : ''}
    ${evt('Tiệc Cưới', v.time, 'all', venue)}
  </div>
  <div class="dc" data-anim="fadeInUp"><p class="dv" aria-hidden="true">◇</p><h3>Dress code</h3><small>Màu sắc trang phục gợi ý</small><div aria-label="Gợi ý màu trang phục: trắng, be, đỏ rượu"><i style="background:#fff;border-color:rgba(142,1,1,.38)"></i><i style="background:#d9c7b8"></i><i style="background:#8f1d2c"></i></div></div>
  ${v.hasDate ? `<div class="mc" data-anim="fadeInUp">${calP ? img(calP, '') : ''}<div class="h"><em>Tháng ${v.month}</em><b>${v.yearStr}</b></div>${calTable(v)}</div><p class="cdh c">Cùng đếm ngược đến ngày trọng đại</p>${countdownHtml(v)}` : ''}
  ${v.schedule.length ? `<section class="sch">${LANTERNS('ln')}<h3 data-anim="fadeIn">Lịch Trình</h3><ol>${v.schedule.map((s, i) => `<li data-anim="fadeInUp"><time>${s.time}</time><span class="ic">${T_ICONS[i % T_ICONS.length]}</span><span>${s.title}</span></li>`).join('')}</ol></section>` : ''}
  ${alb.length ? `<section class="alb" style="height:${alb.length > 9 ? 1225 : 1030}px">${albBox
    .slice(0, alb.length)
    .map(([x, y, w, h], i) => `<span style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" data-anim="${i % 2 ? 'fadeInRight' : 'fadeInLeft'}">${img(alb[i], alt)}</span>`)
    .join('')}<span class="t" style="left:132px;top:195px;width:111px;height:139px" data-anim="zoomIn"><em>Album</em><b>Ảnh cưới</b></span></section>` : ''}
  <h2 class="h2" style="margin-top:${alb.length ? 33 : 80}px" data-anim="fadeInUp">Sổ Lưu Bút</h2>
  <p class="sub">Những lời chúc mừng hạnh phúc</p>
  <div class="gbk" style="margin-top:103px" data-anim="fadeInUp">
    <div class="pi">${gbP ? img(gbP, alt) : ''}<p>Hãy là người đầu tiên ký tên!</p></div>
    ${v.real ? '' : '<p class="note">Chế độ xem thử — lời chúc sẽ không được lưu</p><br/>'}
    <span class="bw"><button type="button" data-sign>${PEN}Thử ký tên</button></span>
    <ol aria-label="Các bước"><li><b>1</b>Ký tên</li><li>·</li><li><b>2</b>Chọn vị trí</li><li>·</li><li><b>3</b>Viết lời chúc &amp; gửi</li></ol>
    <div class="em">${HEART_O}Chưa có lời chúc nào. Hãy là người đầu tiên!</div>
  </div>
  <section class="rs"><h2 class="h2" data-anim="fadeInUp">Xác Nhận Tham Dự</h2>${rsvpHtml(v).replace('/> Có, tôi sẽ tham dự', '/><span>Có, tôi sẽ</span>tham dự').replace('/> Tôi bận, rất tiếc không thể tham dự', '/><span>Rất tiếc,</span>chưa sắp xếp được')}</section>
  ${v.gifts.length ? `<section class="gfx">${LANTERNS('ln')}<h2 class="h2" data-anim="fadeInUp">Hộp Mừng Cưới</h2><button type="button" class="lx" data-gift-toggle aria-expanded="false" aria-controls="gift-list" aria-label="Mở hộp mừng cưới">${LIXI}</button><p class="lb">Mừng cưới</p><p class="tx">Sự hiện diện của bạn là món quà quý giá nhất đối với chúng tôi</p><div class="gift-list" id="gift-list">${giftsHtml(v, undefined, false)}</div></section>` : ''}
</div>
  <footer class="ft">${endP ? img(endP, alt) : ''}<p class="a" data-anim="fadeInUp">Thankyou</p><p class="b">Rất hân hạnh được đón tiếp!</p></footer>
</div>
${JS}`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: TRUYEN_THONG_01_ID });
}
