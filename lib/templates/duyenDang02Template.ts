import type { WeddingConfig } from '../types';
import { buildView, countdownHtml, documentHtml, giftsHtml, HEART_PATH, img, photoQueue, rsvpHtml, waxSeal } from './shared';
import { FALL_CSS, heartFallHtml, MONTHS_EN, PAPER } from './motdoiKit';

/**
 * Mẫu Duyên Dáng 02, dựng lại 1:1 theo mẫu "Graceful 02" của motdoi.com.vn (đo ở khổ 375px, cao 7274px).
 * Bìa: nền giấy, thẻ kem bo góc có tên đôi chữ viết tay, "Thân mời Quý vị & Gia đình", dấu sáp hoa hồng, nút
 * "Mở thiệp mời". Trang: ảnh bìa toàn màn hình phủ đỏ rượu, tên đôi và ngày; "Thư mời tham dự lễ cưới"; ảnh dọc;
 * "Two hearts / One soul" với hai thẻ ảnh chú rể, cô dâu; hai họ; nút Nhà gái / Nhà trai đổi lễ; nút Chỉ đường;
 * Dress code; ảnh; nút "Xác nhận tham dự"; phong bì đỏ và tờ lịch giấy; khối ảnh tối "Love fills each moment we
 * share" có lịch trình cuộn ngang; "Album of love" băng chuyền ảnh và dải ảnh nhỏ; Sổ Lưu Bút; Tham Dự hai thẻ;
 * Hộp Mừng Cưới bao lì xì có xu rơi; ảnh cuối "Thank you".
 * Font: Playfair Display, Cormorant Garamond, Great Vibes giữ đúng bản gốc. Hoa nét mảnh, phong bì, dấu sáp tự vẽ SVG.
 */
export const DUYEN_DANG_02_ID = 'duyen-dang-02';

const FONTS = 'family=Playfair+Display:ital,wght@0,500;0,600;0,700;0,800;1,500;1,600&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Great+Vibes';

const CSS = `
:root{--r:#8b1e1e;--r2:#a33b3b;--tx:#6a4d4b;--tx2:#583a38;--pf:'Playfair Display',serif;--cg:'Cormorant Garamond',serif;--gv:'Great Vibes',cursive;--grad:linear-gradient(135deg,#a33b3b,#8b1e1e)}
body{background:#fcfcfc;font-family:var(--pf);color:var(--tx2)}
.page{position:relative;background-color:#f4f0eb;background-image:${PAPER};overflow:hidden}
.page>*{position:relative}
.c{text-align:center}
${FALL_CSS}
@keyframes g2Beat{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
@keyframes g2Btn{0%,100%{box-shadow:0 8px 21px rgba(95,12,16,.34)}50%{box-shadow:0 10px 28px rgba(95,12,16,.5)}}
@keyframes g2Ping{75%,100%{transform:scale(1.9);opacity:0}}
@keyframes g2Shake{0%,100%{transform:rotate(-2.8deg) scale(1.02)}50%{transform:rotate(2.8deg) scale(1.02)}}
@keyframes g2Coin{0%{transform:translateY(-110px) scale(.4);opacity:0}30%{opacity:1}100%{transform:translateY(0) scale(1);opacity:0}}
.g2-cv{position:fixed;inset:0;z-index:70;background-color:#f4f0eb;background-image:radial-gradient(80% 70%,transparent 35%,rgba(75,14,20,.18)),${PAPER};transition:opacity 1s ease,visibility 0s linear 1s}
.is-open .g2-cv{opacity:0;visibility:hidden;pointer-events:none}
.g2-cv .cd0{position:absolute;left:50%;top:50%;width:335px;height:536px;margin:-268px 0 0 -167.5px;padding:24px 33px 0;border-radius:14px;border:1px solid rgba(139,30,30,.18);background:linear-gradient(165deg,#fdfcf9,#f5ebe0);box-shadow:0 24px 56px rgba(80,14,14,.18),0 6px 16px rgba(80,14,14,.08);text-align:center;transition:transform 1s ease}
.is-open .g2-cv .cd0{transform:translateY(-30px) scale(.96)}
.g2-cv .n{display:block;font-family:var(--gv);font-size:36px;line-height:41.4px;color:var(--r)}
.g2-cv .a{display:block;font:italic 400 22px/30.8px var(--cg);color:var(--r2)}
.g2-cv .dv{display:flex;align-items:center;gap:10px;margin:14px 6px 0;color:var(--r2)}
.g2-cv .dv::before,.g2-cv .dv::after{content:"";flex:1;height:1px;background:rgba(139,30,30,.2)}
.g2-cv .dv svg{width:11px;height:11px;animation:g2Beat 1.6s ease-in-out infinite}
.g2-cv .k{margin-top:14px;font:italic 500 18px/27px var(--cg);color:var(--r2)}
.g2-cv .g{margin-top:4px;font-family:var(--gv);font-size:30px;line-height:36px;color:var(--r)}
.g2-cv .t{margin-top:12px;font:italic 500 20px/33px var(--cg);color:var(--tx)}
.g2-cv .sl{display:block;width:84px;height:84px;margin:26px auto 0;opacity:.75;filter:drop-shadow(0 5px 10px rgba(55,8,12,.2))}
.g2-cv .sl svg{width:100%;height:100%}
.g2-cv button{display:inline-flex;align-items:center;justify-content:center;gap:10px;width:208px;height:43px;margin-top:18px;border:0;border-radius:10px;background:var(--grad);font:600 14px/21px var(--pf);letter-spacing:1.68px;text-transform:uppercase;color:#fff;cursor:pointer;animation:g2Btn 2.4s ease-in-out infinite}
.g2-cv button svg{width:13px;height:13px}
.hero{height:812px;overflow:hidden}
.hero>img{width:100%;height:100%;object-fit:cover;display:block}
.hero::after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(70,12,16,.08) 42%,rgba(60,10,14,.55) 72%,rgba(80,16,22,.88))}
.hero h1{position:absolute;left:0;right:0;top:689px;z-index:1;font:800 20.5px/25px var(--pf);letter-spacing:.4px;text-transform:uppercase;color:#fff}
.hero h1 i{font-style:normal;font-weight:500;margin:0 6px}
.hero p{position:absolute;left:0;right:0;top:726px;z-index:1;font:600 20px/30px var(--pf);letter-spacing:3.2px;color:#fbeaea}
.lf{position:absolute;pointer-events:none;opacity:.55}
.lf svg{width:100%;height:100%;display:block}
.ttl{margin-top:22px;font:600 22px/33px var(--pf);text-transform:uppercase;color:var(--r)}
.gs{display:inline-block;font-family:var(--gv);font-weight:500;font-size:34px;line-height:51px;color:var(--r)}
.gs.u{padding:0 14px;border-bottom:1px solid rgba(139,30,30,.5)}
.qt{margin-top:18px;font:500 17px/26px var(--pf);text-transform:uppercase;color:var(--r)}
.ph{display:block;margin:20px 24px 0;height:436px;border-radius:8px;overflow:hidden;box-shadow:0 12px 30px rgba(60,10,10,.18)}
.ph img{width:100%;height:100%;object-fit:cover;display:block}
.two{height:592px;margin-top:32px}
.two>img{width:100%;height:100%;object-fit:cover;display:block}
.two::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(rgba(0,0,0,.46),rgba(0,0,0,.22) 42%,rgba(0,0,0,0) 70%)}
.two .h{position:absolute;left:23px;top:23px;z-index:2;font-family:var(--gv);font-weight:500;font-size:52px;line-height:52px;color:#fff;transform:rotate(-3deg)}
.two .s{position:absolute;right:24px;top:88px;z-index:2;font:700 14px/21px var(--pf);letter-spacing:2.8px;text-transform:uppercase;color:rgba(255,255,255,.92)}
.pc{position:absolute;z-index:2;width:172px;height:246px;padding:7px 9px 0;border-radius:8px;background:#fff;box-shadow:0 12px 32px rgba(60,10,10,.38),0 2px 6px rgba(0,0,0,.18);text-align:center}
.pc img{display:block;width:154px;height:165px;object-fit:cover;border-radius:4px}
.pc em{display:block;margin-top:2px;font-family:var(--gv);font-style:normal;font-weight:500;font-size:24px;line-height:34px;color:var(--r2)}
.pc b{display:block;font:700 15px/20.2px var(--pf);letter-spacing:.9px;text-transform:uppercase;color:var(--r)}
.fam{display:grid;grid-template-columns:1fr 1px 1fr;align-items:start;margin:31px 10px 0;text-align:center}
.fam>i{height:72px;background:rgba(139,30,30,.25)}
.fam h3{font:700 17px/25.5px var(--pf);letter-spacing:2.72px;text-transform:uppercase;color:var(--r);margin-bottom:10px}
.fam p{font:600 13.6px/22px var(--pf);color:var(--tx2)}
.k2{margin-top:26px;font:500 14.5px/27px var(--pf);letter-spacing:1.74px;text-transform:uppercase;color:var(--r2)}
.sw{display:flex;gap:4px;width:230px;height:48px;margin:18px auto 0;padding:4px;border-radius:30px;background:rgba(139,30,30,.08)}
.sw button{flex:1;border:0;border-radius:24px;background:none;font:600 13px/19.5px var(--pf);letter-spacing:1.56px;text-transform:uppercase;color:var(--r2);cursor:pointer}
.sw button[aria-selected=true]{background:var(--r);color:#fff;box-shadow:0 4px 10px rgba(110,18,18,.25)}
.ev{padding-top:22px;text-align:center}
.ev[hidden]{display:none}
.ev+.ev{padding-top:36px}
.ev h3{font:600 15px/20.6px var(--pf);letter-spacing:1.8px;text-transform:uppercase;color:var(--r2)}
.ev .tm{margin-top:8px;font:600 18px/27px var(--pf);color:var(--r)}
.ev .d{display:flex;align-items:center;justify-content:center;gap:14px;margin-top:6px;font:600 18px/27px var(--pf);color:var(--r2)}
.ev .d span{position:relative;padding-top:6px}
.ev .d span::before{content:"";position:absolute;left:-10px;right:-10px;top:0;height:1px;background:rgba(139,30,30,.35)}
.ev .d b{font-weight:700;font-size:38px;line-height:41px;color:var(--r);animation:g2Beat 1.5s ease-in-out infinite}
.ev h4{margin-top:4px;font:600 18px/25.2px var(--pf);color:#4b5563}
.ev .ad{margin:2px 48px 0;font:italic 500 15.5px/22.5px var(--pf);color:#4b5563}
.ev a,.cta{display:inline-flex;align-items:center;justify-content:center;gap:10px;height:44px;margin-top:16px;padding:0 30px;border-radius:11px;background:var(--grad);box-shadow:0 8px 18px rgba(110,18,18,.28);font:700 14.5px/21px var(--pf);letter-spacing:1.74px;text-transform:uppercase;color:#fff;text-decoration:none}
.ev a svg,.cta svg{width:16px;height:16px}
.dc{margin:52px 16px 0;height:142px;padding-top:20px;border:1px solid rgba(176,106,114,.36);background:rgba(255,250,243,.58);text-align:center;overflow:hidden}
.dc h3{font:600 15px/22.5px var(--pf);letter-spacing:1.8px;color:var(--r)}
.dc p{margin-top:4px;font:italic 500 14px/21px var(--pf);color:var(--tx)}
.dc div{display:flex;justify-content:center;gap:10px;margin-top:15px}
.dc i{width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,232,220,.55);box-shadow:0 3px 8px rgba(106,32,38,.14)}
.dc .lf{right:-20px;top:46px;width:188px;height:115px;opacity:.6}
.ph2{height:371px;margin-top:19px}
.cta{height:48px;width:286px;margin:28px 0 0 45px;border-radius:9999px;border:1px solid rgba(255,235,229,.75);box-shadow:0 10px 24px -10px rgba(110,18,18,.72);font-size:14px;letter-spacing:1.4px}
.cta svg:last-child{width:14px;height:14px}
.cl2{height:320px;margin-top:66px}
.cl2 .ev2{position:absolute;left:156px;top:0;width:206px;height:138px;border-radius:8px;background:linear-gradient(150deg,#8f2024,#651013);box-shadow:0 12px 26px rgba(90,16,18,.3);transform:rotate(3deg)}
.cl2 .ev2 svg{position:absolute;inset:0;width:100%;height:100%}
.cl2 .sl{position:absolute;left:82px;top:47px;width:64px;height:64px;filter:drop-shadow(0 4px 8px rgba(70,12,16,.4));transform:rotate(-3deg)}
.cl2 .sl svg{width:100%;height:100%}
.cl2 .pp{position:absolute;left:16px;top:79px;width:254px;height:222px;padding:13px 16px 0;border:1px solid #ece0cc;border-radius:3px;background:#f8f4ea;box-shadow:0 10px 24px rgba(80,40,30,.18);text-align:center;clip-path:polygon(0 1%,6% 0,14% 1%,22% 0,31% 1%,40% 0,49% 1%,58% 0,67% 1%,76% 0,85% 1%,93% 0,100% 1%,100% 100%,0 100%)}
.cl2 h3{font-family:var(--gv);font-weight:500;font-size:28px;line-height:32px;color:var(--r)}
.cl2 table{width:100%;margin-top:8px;border-collapse:collapse}
.cl2 th{font:600 13px/24px var(--pf);letter-spacing:.26px;text-transform:uppercase;color:var(--r2);padding:0}
.cl2 td{position:relative;height:24px;font:500 14px/21px var(--cg);color:var(--tx);padding:0}
.cl2 .is-day i{position:absolute;left:50%;top:50%;width:28px;height:28px;margin:-14px 0 0 -14px;color:var(--r);opacity:.9;animation:g2Beat 1.4s ease-in-out infinite}
.cl2 .is-day i svg{width:100%;height:100%}
.cl2 .is-day b{position:relative;font-size:13px;color:#fff}
.cl2 .lf{left:-18px;top:-69px;width:200px;height:142px;opacity:.6}
.dk{height:360px;margin:20px 16px 0;padding:20px 16px 0;overflow:hidden}
.dk>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.dk::before{content:"";position:absolute;inset:0;z-index:1;background:rgba(10,10,10,.68)}
.dk>*:not(img){position:relative;z-index:2}
.dk h2{font:600 24px/27.6px var(--pf);color:#fff}
.dk .m{display:block;font-family:var(--gv);font-weight:500;font-size:28px;line-height:32px;color:#fbeef0}
.dk .cd{margin-top:18px}
.cd{display:flex;gap:8px}
.cd-cell{display:flex;flex-direction:column;align-items:center;justify-content:center;width:58px;height:58px;border-radius:8px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#fff}
.cd-cell b{font:700 20px/24px var(--pf)}
.cd-cell span{font:500 11px/14px var(--cg);text-transform:uppercase;letter-spacing:.6px;opacity:.85}
.tlx{display:flex;margin:28px -16px 0;padding:0 0 12px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;list-style:none}
.tlx::-webkit-scrollbar{display:none}
.tlx li{position:relative;flex:none;width:158px;text-align:center;color:#fff;scroll-snap-align:start}
.tlx li::before{content:"";position:absolute;left:0;right:0;top:43px;height:1px;background:rgba(255,255,255,.55)}
.tlx .ic{display:block;width:20px;height:20px;margin:0 auto}
.tlx .ic svg{width:100%;height:100%}
.tlx .dt{position:relative;display:block;width:14px;height:14px;margin:9px auto 0;border-radius:50%;background:#fff}
.tlx time{display:block;margin-top:8px;font:600 15.5px/23px var(--pf)}
.tlx span:last-child{display:block;margin-top:4px;font:600 13px/18px var(--pf);letter-spacing:.52px;text-transform:uppercase;white-space:nowrap}
.alh{display:flex;align-items:baseline;justify-content:center;gap:10px;margin-top:27px;color:var(--r)}
.alh b{font:800 40px/60px var(--pf);letter-spacing:1.6px;text-transform:uppercase}
.alh i{font-family:var(--gv);font-style:normal;font-weight:500;font-size:41px;line-height:61px}
.car{position:relative;height:436px;margin:20px 24px 0}
.car .tr{display:flex;height:100%;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;border-radius:8px;scroll-behavior:smooth}
.car .tr::-webkit-scrollbar{display:none}
.car .tr span{flex:none;width:100%;height:100%;scroll-snap-align:start}
.car .tr img{width:100%;height:100%;object-fit:cover;display:block}
.car>button{position:absolute;top:200px;z-index:2;display:grid;place-items:center;width:36px;height:36px;border:0;border-radius:50%;background:rgba(255,255,255,.8);box-shadow:0 4px 12px rgba(80,20,20,.25);color:var(--r);cursor:pointer}
.car>button svg{width:16px;height:16px}
.th{display:flex;gap:8px;margin:16px 0 0;padding:0 28px 4px;overflow-x:auto;scrollbar-width:none}
.th::-webkit-scrollbar{display:none}
.th button{flex:none;width:64px;height:80px;padding:0;border:2px solid transparent;border-radius:6px;overflow:hidden;background:none;opacity:.7;cursor:pointer}
.th button[aria-current=true]{border-color:var(--r);opacity:1}
.th img{width:100%;height:100%;object-fit:cover;display:block}
.sh{margin-top:80px;font-family:var(--gv);font-weight:500;font-size:49px;line-height:49px;color:var(--r);text-align:center}
.ss{margin-top:4px;font:italic 600 15px/22.5px var(--pf);letter-spacing:1.8px;color:var(--r2);text-align:center}
.gb{margin:24px 21px 0;border:1px solid rgba(139,30,30,.15);border-radius:8px;overflow:hidden;text-align:center}
.gb .pi{position:relative;height:500px}
.gb .pi img{width:100%;height:100%;object-fit:cover;display:block}
.gb .pi::after{content:"";position:absolute;inset:0;background:rgba(0,0,0,.15)}
.gb .pi p{position:absolute;left:50%;top:230px;z-index:1;transform:translateX(-50%);white-space:nowrap;padding:9px 16px;border-radius:9999px;background:rgba(0,0,0,.4);font:italic 600 16.5px/23px var(--cg);color:rgba(255,250,246,.96)}
.gb .pn{padding:24px 0 22px;background:rgba(244,240,235,.5)}
.gb .note{display:inline-block;margin-bottom:12px;padding:4px 12px;border-radius:9999px;border:1px solid rgba(139,30,30,.2);background:rgba(163,59,59,.08);font:italic 600 14px/21px var(--cg);color:var(--r)}
.gb .bw{position:relative;display:inline-block}
.gb .bw::after{content:"";position:absolute;inset:0;border-radius:9999px;background:rgba(139,30,30,.15);animation:g2Ping 1.2s cubic-bezier(0,0,.2,1) infinite}
.gb .bw button{position:relative;z-index:1;display:inline-flex;align-items:center;gap:10px;height:43px;padding:0 28px;border:0;border-radius:9999px;background:var(--grad);box-shadow:0 4px 16px rgba(139,30,30,.28);font:600 15px/22.5px var(--pf);letter-spacing:.9px;color:#f4f0eb;cursor:pointer}
.gb .bw svg{width:16px;height:16px}
.gb ol{display:flex;justify-content:center;gap:16px;margin-top:12px;list-style:none;font:600 14px/21px var(--cg);color:var(--tx2)}
.gb ol li{display:flex;align-items:center;gap:6px}
.gb ol b{display:grid;place-items:center;width:20px;height:20px;border-radius:50%;background:rgba(139,30,30,.1);font-size:13px;color:var(--r)}
.gb .em{border-top:1px solid rgba(139,30,30,.1);padding:56px 20px 54px;font:italic 600 16px/24px var(--cg);color:var(--tx2);opacity:.92}
.gb .em svg{display:block;width:26px;height:26px;margin:0 auto 18px;color:rgba(139,30,30,.45)}
.rs .lf{left:-78px;top:-32px;width:206px;height:292px}
.rsvp{text-align:left;gap:12px;margin:26px 24px 0;color:var(--tx2)}
.rsvp h3{display:none}
.rsvp fieldset:nth-of-type(2){order:-1;display:grid;grid-template-columns:158px 158px;justify-content:space-between}
.rsvp fieldset:nth-of-type(2) legend{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.rsvp fieldset:nth-of-type(2) label.opt{position:relative;display:flex;flex-direction:column;align-items:center;height:148px;padding:69px 6px 0;border-radius:12px;border:1px solid rgba(176,106,114,.3);background:rgba(255,255,255,.52);font:600 15px/20.6px var(--pf);color:var(--r2);text-align:center;cursor:pointer}
.rsvp fieldset:nth-of-type(2) label.opt:first-of-type{border-color:rgba(139,30,30,.25);color:var(--r)}
.rsvp fieldset:nth-of-type(2) label.opt::before{content:"";position:absolute;left:50%;top:25px;width:44px;height:44px;margin-left:-22px;border-radius:50%;background:rgba(176,106,114,.1) var(--ico) center/18px no-repeat}
.rsvp fieldset:nth-of-type(2) label.opt:first-of-type{--ico:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%238b1e1e' d='M12 21 3.6 12.8A5 5 0 0 1 12 6a5 5 0 0 1 8.4 6.8z'/%3E%3C/svg%3E")}
.rsvp fieldset:nth-of-type(2) label.opt:first-of-type::before{background-color:rgba(139,30,30,.08)}
.rsvp fieldset:nth-of-type(2) label.opt:last-of-type{--ico:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='none' stroke='%23a33b3b' stroke-width='1.8' d='M12 20.5 3.6 12.3A4.9 4.9 0 0 1 12 6.1a4.9 4.9 0 0 1 8.4 6.2z'/%3E%3C/svg%3E")}
.rsvp fieldset:nth-of-type(2) label.opt:has(input:checked){border-color:var(--r);background:rgba(255,255,255,.85);box-shadow:0 6px 16px rgba(139,30,30,.12)}
.rsvp fieldset:nth-of-type(2) label.opt span{display:block;font-weight:500;font-size:14px;line-height:19.25px;letter-spacing:1.12px;color:var(--tx)}
.rsvp label.opt input{position:absolute;opacity:0;pointer-events:none}
.rsvp fieldset:nth-of-type(1){display:flex;flex-wrap:wrap;gap:8px}
.rsvp fieldset:nth-of-type(1) legend{width:100%;margin-bottom:4px}
.rsvp fieldset:nth-of-type(1) label.opt{flex:1;display:grid;place-items:center;height:40px;border-radius:9999px;border:1px solid rgba(139,30,30,.3);background:rgba(255,255,255,.6);font-size:13px;cursor:pointer}
.rsvp fieldset:nth-of-type(1) label.opt:has(input:checked){background:var(--r);border-color:var(--r);color:#fff}
.rsvp:not(.pick)>:not(fieldset:nth-of-type(2)){display:none}
.rsvp label,.rsvp legend{font:600 15px var(--cg);color:var(--tx2)}
.rsvp input[type=text],.rsvp select,.rsvp textarea{border:1px solid rgba(139,30,30,.2);border-radius:10px;padding:10px 12px;font:500 16px var(--cg);background:rgba(255,255,255,.7);color:var(--tx2)}
.rsvp button[type=submit]{height:46px;border-radius:9999px;background:var(--grad);color:#fff;font:600 14px var(--pf);letter-spacing:1.4px;text-transform:uppercase}
.gf .lf{right:-60px;top:250px;width:214px;height:264px;transform:rotate(-73deg)}
.lx{position:relative;display:block;width:160px;height:195px;margin:70px auto 0;border:0;background:none;cursor:pointer}
.lx>svg{width:100%;height:100%;display:block;animation:g2Shake 3s ease-in-out infinite;filter:drop-shadow(0 20px 13px rgba(0,0,0,.03)) drop-shadow(0 8px 5px rgba(0,0,0,.08))}
.lx i{position:absolute;border-radius:50%;background:radial-gradient(circle at 35% 35%,#f1d58a,#c99a3a);box-shadow:inset 0 0 0 1px rgba(140,90,20,.4);animation:g2Coin 2.5s ease-out infinite}
.gf .tx{margin:26px 24px 0;font:italic 600 18px/29.7px var(--cg);color:var(--tx2);text-align:center}
.gift-list{padding:0 24px}
.gift-card{margin-top:12px;padding:14px;border:1px solid rgba(139,30,30,.15);border-radius:12px;background:rgba(255,255,255,.7);color:var(--tx2);text-align:center}
.gift-qr{width:150px;height:150px;margin:8px auto}
.ft{height:500px;margin-top:41px;text-align:center}
.ft>img{width:100%;height:100%;object-fit:cover;display:block}
.ft::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(rgba(60,10,14,.28) 24%,rgba(50,8,12,.86))}
.ft>*:not(img){position:absolute;left:32px;right:32px;z-index:2}
.ft h2{top:268px;font-family:var(--gv);font-weight:500;font-size:41px;line-height:41px;color:#fbeef0}
.ft p{top:315px;font:italic 500 17px/27.2px var(--cg);color:#fbeef0}
.ft b{top:438px;font:600 15px/21px var(--pf);letter-spacing:1.2px;text-transform:uppercase;color:#fff}
`;

/** Hoa hồng nét mảnh đỏ nhạt (trang trí mờ). */
function lineRose(w: number, h: number): string {
  const rose = (x: number, y: number, r: number) =>
    `<g transform="translate(${x} ${y})"><path d="M${-r} 0C${-r} ${-r * 0.9} ${r} ${-r * 0.9} ${r} 0S${-r * 0.2} ${r} ${-r * 0.6} ${r * 0.5}"/><path d="M${-r * 0.5} ${-r * 0.1}C${-r * 0.4} ${-r * 0.6} ${r * 0.5} ${-r * 0.6} ${r * 0.5} 0S0 ${r * 0.5} ${-r * 0.3} ${r * 0.2}"/><path d="M${-r * 0.15} ${-r * 0.1}c0-${r * 0.25} ${r * 0.3}-${r * 0.25} ${r * 0.3} 0"/><path d="M${-r * 1.1} ${r * 0.2}C${-r * 1.3} ${r * 1.1} ${r * 0.9} ${r * 1.3} ${r * 1.1} ${r * 0.3}"/></g>`;
  const leaf = (x: number, y: number, a: number) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0C6-8 18-8 26 0C18 8 6 8 0 0ZM0 0H22"/>`;
  return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><g fill="none" stroke="#c9868c" stroke-width="1" stroke-linecap="round">${rose(w * 0.45, h * 0.3, Math.min(w, h) * 0.16)}${rose(w * 0.7, h * 0.58, Math.min(w, h) * 0.11)}<path d="M${w * 0.45} ${h * 0.42}C${w * 0.42} ${h * 0.6} ${w * 0.3} ${h * 0.8} ${w * 0.18} ${h * 0.98}M${w * 0.7} ${h * 0.66}C${w * 0.66} ${h * 0.8} ${w * 0.5} ${h * 0.9} ${w * 0.4} ${h}"/>${leaf(w * 0.36, h * 0.62, 200)}${leaf(w * 0.3, h * 0.78, 150)}${leaf(w * 0.6, h * 0.82, 20)}${leaf(w * 0.22, h * 0.36, 230)}</g></svg>`;
}

/** Hoa hồng nổi trên dấu sáp (toạ độ quanh tâm). */
const SEAL_ROSE =
  '<path d="M-5.5-1.5C-5.5-6 5.5-6 5.5-1.5S1 4 -2 2.6" fill="none" stroke-width="1.2"/><path d="M-3-1.6C-3-4 3-4 3-1.4S0 1.6-1.5.6" fill="none" stroke-width="1"/><path d="M-6.2-.5C-7 4 6.5 5.2 6.2-.2" fill="none" stroke-width="1"/><path d="M0 4.6C.4 7 -.4 9-1.6 10.6M-.6 7.2C-3 6.4-4.4 7.4-5 8.8C-3 9-1.6 8.4-.6 7.2Z" stroke-width=".9"/>';

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const ico = (d: string, sw = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const PIN = ico('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>');
const PEN = ico('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>');
const T_ICONS = [
  ico('<path d="M3 15v-3l2-5h14l2 5v3z"/><circle cx="7" cy="16" r="2"/><circle cx="17" cy="16" r="2"/>', 1.6),
  ico('<path d="M3 11L12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>', 1.6),
  ico('<path d="M3 15v-3l2-5h14l2 5v3z"/><circle cx="7" cy="16" r="2"/><circle cx="17" cy="16" r="2"/>', 1.6),
  ico('<circle cx="9" cy="14" r="5"/><circle cx="15" cy="14" r="5"/><path d="M10 6l2-3 2 3"/>', 1.6),
  ico('<rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 7l2-3h4l2 3"/>', 1.6),
  ico('<path d="M8 3v8a4 4 0 0 0 8 0V3M12 15v6M8 21h8"/>', 1.6),
];
const ENV = `<svg viewBox="0 0 206 138" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0L103 74L206 0" fill="none" stroke="#5a0d10" stroke-opacity=".6" stroke-width="1.2"/><path d="M0 138L84 62M206 138L122 62" stroke="#5a0d10" stroke-opacity=".35"/></svg>`;
const LIXI = `<svg viewBox="0 0 160 195" aria-hidden="true"><rect x="10" y="6" width="140" height="183" rx="8" fill="#7d1a20"/><path d="M10 14Q10 6 18 6H142Q150 6 150 14V62L80 92L10 62Z" fill="#9b2a2f"/><path d="M10 62L80 92L150 62" fill="none" stroke="#5e1015" stroke-width="1.2"/><path d="M80 60l7 7-7 7-7-7z" fill="#d4ad5a"/><circle cx="80" cy="118" r="26" fill="#7d1a20" stroke="#d4ad5a" stroke-width="3"/><text x="80" y="129" text-anchor="middle" font-family="serif" font-weight="700" font-size="28" fill="#d4ad5a">囍</text><rect x="20" y="16" width="120" height="163" rx="4" fill="none" stroke="#d4ad5a" stroke-opacity=".55"/><g fill="#d4ad5a"><circle cx="26" cy="22" r="2"/><circle cx="134" cy="22" r="2"/><circle cx="26" cy="172" r="2"/><circle cx="134" cy="172" r="2"/></g></svg>`;

const JS = `<script>(function(){
document.querySelectorAll('[data-side]').forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-side');document.querySelectorAll('[data-side]').forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false')});document.querySelectorAll('[data-for]').forEach(function(p){p.hidden=p.getAttribute('data-for')!==k&&p.getAttribute('data-for')!=='all'})})});
document.querySelectorAll('.rsvp fieldset:nth-of-type(2) .opt').forEach(function(o){o.addEventListener('click',function(){o.closest('form').classList.add('pick')})});
var s=document.querySelector('[data-sign]');if(s)s.addEventListener('click',function(){var f=document.querySelector('.rsvp textarea');if(f){f.closest('form').classList.add('pick');f.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(function(){f.focus()},500)}});
var tr=document.querySelector('.car .tr');if(tr){var th=[].slice.call(document.querySelectorAll('.th button'));var n=tr.children.length;function idx(){return Math.round(tr.scrollLeft/tr.clientWidth)}function go(i){i=(i+n)%n;tr.scrollTo({left:i*tr.clientWidth})}
document.querySelector('[data-prev]').addEventListener('click',function(){go(idx()-1)});document.querySelector('[data-next]').addEventListener('click',function(){go(idx()+1)});
th.forEach(function(b,i){b.addEventListener('click',function(){go(i)})});
var t;tr.addEventListener('scroll',function(){clearTimeout(t);t=setTimeout(function(){var i=idx();th.forEach(function(b,k){b.setAttribute('aria-current',k===i?'true':'false')});var a=th[i];if(a)a.parentNode.scrollTo({left:a.offsetLeft-a.parentNode.clientWidth/2+32,behavior:'smooth'})},80)})}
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

export function renderDuyenDang02Html(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const hero = v.photos.hero || q.next();
  const p1 = q.next() || hero;
  const twoP = q.next() || hero;
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const p2 = q.next() || hero;
  const dkP = q.next() || hero;
  const alb = q.take(10);
  const gbP = q.next() || hero;
  const endP = q.next() || hero;
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const guest = v.guest === 'Quý Khách' || v.guest === 'bạn' ? 'Quý vị &amp; Gia đình' : v.guest;
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const par = (x: typeof g) => `${x.father ? `<p>Ông ${x.father}</p>` : ''}${x.mother ? `<p>Bà ${x.mother}</p>` : ''}`;
  const ev = (title: string, t: string, side: string, place: string, addr: string) =>
    `<div class="ev" data-for="${side}"${side === 'trai' ? ' hidden' : ''} data-anim="fadeInUp"><h3>${title}</h3>${
      v.hasDate ? `<p class="tm">${t}, ${v.weekday}</p><p class="d"><span>Tháng ${Number(v.month)}</span><b>${v.day}</b><span>Năm ${v.yearStr}</span></p>` : ''
    }${place ? `<h4>${place}</h4>` : ''}${addr ? `<p class="ad">${addr}</p>` : ''}${v.mapUrl ? `<a href="${v.mapUrl}" target="_blank" rel="noopener">${PIN}Chỉ đường</a>` : ''}</div>`;
  const coins = [
    [120, 8, 0.5],
    [183, 9, 0],
    [241, 16, 1],
    [158, 13, 1.5],
  ]
    .map(([x, s, d]) => `<i style="left:${x - 108}px;top:-30px;width:${s}px;height:${s}px;animation-delay:${d}s"></i>`)
    .join('');
  const seal = (id: string) => waxSeal('#b5525b', '#7c2630', '#e7a2a8', SEAL_ROSE, id);

  const body = `
<div class="intro g2-cv" data-cover aria-label="Bìa thiệp">
  <div class="cd0">
    <span class="n">${g.name}</span><span class="a">&amp;</span><span class="n">${b.name}</span>
    <p class="dv" aria-hidden="true">${HEART}</p>
    <p class="k">Thân mời</p>
    <p class="g">${guest}</p>
    <p class="t">Thân mời đến chung vui trong ngày trọng đại của chúng tôi</p>
    <span class="sl">${seal('g2-s0')}</span>
    <button type="button" data-open aria-label="Mở thiệp mời của ${g.name} và ${b.name}">${HEART}Mở thiệp mời</button>
  </div>
</div>
${heartFallHtml('#e58a9a', 12)}
<div class="page">
  <header class="hero c">${hero ? img(hero, alt, '', true) : ''}<h1>${g.name}<i>&amp;</i>${b.name}</h1>${v.hasDate ? `<p>${v.day}.${v.month}.${v.yearStr}</p>` : ''}</header>
  <section class="c">
    <span class="lf" style="right:-82px;top:-12px;width:206px;height:292px">${lineRose(206, 292)}</span>
    <h2 class="ttl" data-anim="fadeInUp">Thư mời tham dự lễ cưới</h2>
    <p class="gs u" data-anim="fadeInUp">${guest}</p>
    <p class="qt" data-anim="fadeInUp">Một tình yêu được khắc trên tim</p>
    ${p1 ? `<span class="ph" data-anim="zoomIn">${img(p1, alt)}</span>` : ''}
  </section>
  <section class="two">${twoP ? img(twoP, alt) : ''}<p class="h" data-anim="fadeInLeft">Two hearts</p><p class="s" data-anim="fadeInRight">One soul</p>
    <div class="pc" style="left:16px;top:322px;rotate:-3deg" data-anim="fadeInLeft">${groomP ? img(groomP, `Chú rể ${g.name}`) : ''}<em>Chú rể</em><b>${g.name}</b></div>
    <div class="pc" style="left:187px;top:328px;rotate:3deg" data-anim="fadeInRight">${brideP ? img(brideP, `Cô dâu ${b.name}`) : ''}<em>Cô dâu</em><b>${b.name}</b></div>
  </section>
  <section class="fam"><div data-anim="fadeInUp"><h3>Nhà trai</h3>${par(g)}</div><i></i><div data-anim="fadeInUp"><h3>Nhà gái</h3>${par(b)}</div></section>
  <section class="c">
    <p class="k2">Thân mời</p>
    <p class="gs" style="line-height:48px">${guest}</p>
    <p class="k2" style="margin-top:2px">Tham dự tiệc chung vui<br/>cùng gia đình chúng tôi</p>
    ${ceremony ? `<div class="sw" role="tablist" aria-label="Xem lễ của nhà gái hoặc nhà trai"><button type="button" role="tab" data-side="gai" aria-selected="true">Nhà gái</button><button type="button" role="tab" data-side="trai" aria-selected="false">Nhà trai</button></div>` : ''}
    ${ceremony ? `${ev('Lễ Vu Quy', ceremony.time, 'gai', 'Tư gia nhà gái', '')}${ev('Lễ Thành Hôn', ceremony.time, 'trai', 'Tư gia nhà trai', '')}` : ''}
    ${ev('Tiệc Cưới', v.time, 'all', v.venue, v.address)}
  </section>
  <div class="dc" data-anim="fadeInUp"><span class="lf">${lineRose(188, 115)}</span><h3>DRESS CODE</h3><p>Màu sắc trang phục gợi ý</p><div aria-label="Gợi ý màu trang phục: trắng, be, đỏ rượu"><i style="background:#fff;border-color:rgba(139,30,30,.3)"></i><i style="background:#d9c7b8"></i><i style="background:#8f1d2c"></i></div></div>
  ${p2 ? `<span class="ph ph2" data-anim="fadeInUp">${img(p2, alt)}</span>` : ''}
  <a class="cta" href="#tham-du">${ico('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.6 2.6L16 9.5"/>')}Xác nhận tham dự${ico('<path d="M6 9l6 6 6-6"/>')}</a>
  ${v.hasDate ? `<section class="cl2"><span class="lf">${lineRose(200, 142)}</span><div class="ev2">${ENV}<span class="sl">${seal('g2-s1')}</span></div><div class="pp" data-anim="fadeInUp"><h3>${MONTHS_EN[v.monthIndex]}</h3>${calTable(v)}</div></section>` : ''}
  <section class="dk">${dkP ? img(dkP, '') : ''}<h2 data-anim="fadeInUp">Love fills each</h2><span class="m" data-anim="fadeInUp">Moment we share</span>${v.hasDate ? countdownHtml(v) : ''}
    ${v.schedule.length ? `<ol class="tlx" aria-label="Lịch trình">${v.schedule.map((s, i) => `<li><span class="ic">${T_ICONS[i % T_ICONS.length]}</span><span class="dt"></span><time>${s.time}</time><span>${s.title}</span></li>`).join('')}</ol>` : ''}
  </section>
  ${alb.length ? `<h2 class="alh" data-anim="fadeInUp"><b>Album</b><i>Of love</i></h2>
  <div class="car" aria-roledescription="băng chuyền" aria-label="Album ảnh cưới"><div class="tr">${alb.map((x, i) => `<span>${img(x, `${alt} ${i + 1}`)}</span>`).join('')}</div>
    <button type="button" data-prev style="left:10px" aria-label="Ảnh trước">${ico('<path d="M15 18l-6-6 6-6"/>')}</button><button type="button" data-next style="right:10px" aria-label="Ảnh sau">${ico('<path d="M9 18l6-6-6-6"/>')}</button></div>
  <div class="th">${alb.map((x, i) => `<button type="button" aria-label="Xem ảnh ${i + 1}" aria-current="${i === 0}">${img(x, '')}</button>`).join('')}</div>` : ''}
  <section>
    <span class="lf" style="right:-82px;top:-44px;width:206px;height:292px">${lineRose(206, 292)}</span>
    <h2 class="sh" data-anim="fadeIn">Sổ Lưu Bút</h2><p class="ss">Ký tên &amp; gửi lời chúc</p>
    <div class="gb" data-anim="fadeInUp">
      <div class="pi">${gbP ? img(gbP, alt) : ''}<p>Hãy là người đầu tiên ký tên</p></div>
      <div class="pn">${v.real ? '' : '<p class="note">Chế độ xem thử — lời chúc sẽ không được lưu</p><br/>'}<span class="bw"><button type="button" data-sign>${PEN}Thử ký tên</button></span>
      <ol aria-label="Các bước"><li><b>1</b>Ký tên</li><li><b>2</b>Chọn vị trí</li><li><b>3</b>Lời chúc</li></ol></div>
      <div class="em">${HEART}Chưa có lời chúc nào. Hãy là người đầu tiên!</div>
    </div>
  </section>
  <section class="rs" id="tham-du"><span class="lf">${lineRose(206, 292)}</span><h2 class="sh" style="margin-top:118px" data-anim="fadeIn">Tham Dự</h2><p class="ss">RSVP · Xác nhận tham dự</p>${rsvpHtml(v).replace('/> Có, tôi sẽ tham dự', '/><span>Có, tôi sẽ</span>tham dự').replace('/> Tôi bận, rất tiếc không thể tham dự', '/><span>Rất tiếc,</span>chưa sắp xếp được')}</section>
  ${v.gifts.length ? `<section class="gf"><span class="lf">${lineRose(214, 264)}</span><h2 class="sh" style="margin-top:72px" data-anim="fadeIn">Hộp Mừng Cưới</h2><p class="ss">Wedding Gift</p><button type="button" class="lx" data-gift-toggle aria-expanded="false" aria-controls="gift-list" aria-label="Mở hộp mừng cưới">${coins}${LIXI}</button><p class="tx">Sự hiện diện của bạn là món quà quý giá nhất đối với chúng tôi</p><div class="gift-list" id="gift-list">${giftsHtml(v, undefined, false)}</div></section>` : ''}
  <footer class="ft">${endP ? img(endP, alt) : ''}<h2 data-anim="fadeInUp">Thank you</h2><p data-anim="fadeInUp">Cảm ơn bạn đã dành tình cảm cho chúng mình! Sự hiện diện của bạn là món quà quý giá nhất, khiến ngày trọng đại của chúng mình thêm trọn vẹn.</p><b>${g.name} &amp; ${b.name}</b></footer>
</div>
${JS}`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: DUYEN_DANG_02_ID });
}
