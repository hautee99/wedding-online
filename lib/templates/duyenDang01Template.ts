import type { WeddingConfig } from '../types';
import { buildView, countdownHtml, documentHtml, giftsHtml, img, photoQueue, rsvpHtml, SEAL_DAISY, waxSeal } from './shared';
import { FALL_CSS, heartFallHtml } from './motdoiKit';

/**
 * Mẫu Duyên Dáng 01, dựng lại 1:1 theo mẫu "Duyên dáng 01" của motdoi.com.vn (đo ở khổ 375px, cao 7370px):
 * nền trắng, đỏ mận #690101. Bìa là chính phần đầu trang: "Thiệp Mời Cưới" chữ viết tay, phong bì đỏ dán dấu sáp
 * vàng, chạm vào thì nắp phong bì lật lên, ảnh cưới trồi ra; tên đôi có tim đỏ, ngày cưới kẹp giữa hai chữ Hỷ
 * hồng nhạt. Thẻ treo đỏ đung đưa chữ Hỷ trắng cạnh hai họ và chữ dọc "Thiệp Mời Cưới"; tên đôi chữ viết tay so
 * le; ảnh lớn, câu "Một tình yêu được khắc trên tim", ba ảnh nhỏ; thân mời và nút Nhà gái / Nhà trai đổi lễ trong
 * thẻ sự kiện (ngày đỏ, âm lịch, Xem bản đồ); dress code; lịch tháng trên nền ảnh mờ, ngày cưới khoanh tròn nhịp
 * đập; đếm ngược bốn ô; Timeline dọc có biểu tượng; Sổ lưu bút "Gửi Lời Chúc" với ảnh và nút "Thử ký tên" toả
 * sóng; album ghép khung; Xác Nhận Tham Dự hai thẻ chọn; Hộp Mừng Cưới bao lì xì lắc lư, xu vàng rơi; ảnh chân
 * trang "Rất hân hạnh được đón tiếp".
 * Font: Montserrat, Inter giữ đúng bản gốc; Quarzo (chữ viết tay) → Great Vibes.
 * Phong bì, góc hoa, bao lì xì, khung góc và biểu tượng lịch trình tự vẽ bằng SVG.
 */
export const DUYEN_DANG_01_ID = 'duyen-dang-01';

const FONTS = 'family=Montserrat:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400&family=Inter:wght@400;500;600&family=Great+Vibes';

const R = '#690101';

const CSS = `
:root{--r:${R};--mo:'Montserrat',sans-serif;--in:'Inter',sans-serif;--sc:'Great Vibes',cursive}
body{background:#fcfcfc;font-family:var(--mo);color:#000}
.page{background:#fff}
.c{text-align:center}
${FALL_CSS}
@keyframes d1Wig{0%,82%,100%{transform:rotate(0)}84%{transform:rotate(-3deg)}87%{transform:rotate(3deg)}90%{transform:rotate(-2deg)}93%{transform:rotate(1.5deg)}96%{transform:rotate(-.5deg)}}
@keyframes d1Ping{75%,100%{opacity:0;transform:scale(2)}}
@keyframes d1Pulse{50%{opacity:.4}}
@keyframes d1Shake{0%,100%{transform:rotate(6deg)}50%{transform:rotate(-2deg) translateY(-6px)}}
@keyframes d1Coin{0%{opacity:0;transform:translateY(-100px) scale(.3)}20%{opacity:1}100%{opacity:0;transform:translateY(40px) scale(1)}}
.cv{position:relative;height:715px;overflow:hidden}
.cv .co{position:absolute;top:8px;width:80px;height:79px}
.cv .co svg{width:100%;height:100%;display:block}
.cv .k{position:absolute;left:21px;right:21px;top:48px;font-weight:500;font-size:13px;line-height:19.5px;letter-spacing:2.86px;text-transform:uppercase;text-align:center}
.cv h1{position:absolute;left:21px;right:21px;top:70px;font-family:var(--sc);font-weight:400;font-size:42px;line-height:44px;text-align:center}
.cv .ev{position:absolute;left:49px;top:322px;width:277px;height:208px;transition:transform 1.4s cubic-bezier(.5,.1,.3,1);transform:translateY(-72px)}
.is-open .cv .ev{transform:none}
.cv .ev>span,.cv .ev svg{position:absolute;display:block}
.cv .ev svg{width:100%;height:100%}
.cv .bk{inset:0;z-index:1}
.cv .ph{left:31px;top:-190px;width:216px;height:288px;z-index:2;border-radius:10px;overflow:hidden;box-shadow:0 6px 18px rgba(0,0,0,.18);opacity:0;transform:translateY(150px);transition:transform 1.3s cubic-bezier(.3,.7,.3,1) .7s,opacity .6s ease .7s}
.cv .ph img{width:100%;height:100%;object-fit:cover;display:block}
.is-open .cv .ph{opacity:1;transform:none}
.cv .fr{inset:0;z-index:3}
.cv .fl{left:0;right:0;top:0;height:128px;z-index:4;transform-origin:50% 0;transition:transform .8s ease,z-index 0s linear .4s}
.is-open .cv .fl{transform:rotateX(180deg);z-index:0}
.cv .sl{left:calc(50% - 25px);top:105px;width:50px;height:50px;z-index:5;filter:drop-shadow(0 3px 4px rgba(0,0,0,.3))}
.cv .tap{position:absolute;inset:0;z-index:6;border:0;background:none;cursor:pointer}
.is-open .cv .tap{display:none}
.cv .hint{position:absolute;left:0;right:0;top:483px;font-weight:600;font-size:14px;line-height:20px;letter-spacing:2px;text-transform:uppercase;text-align:center;color:var(--r);animation:d1Pulse 2s ease-in-out infinite;transition:opacity .4s}
.is-open .cv .hint{opacity:0;animation:none}
.cv .nm,.cv .dt{position:absolute;left:0;right:0;text-align:center;transition:transform 1.4s cubic-bezier(.5,.1,.3,1);transform:translateY(-48px)}
.is-open .cv .nm,.is-open .cv .dt{transform:none}
.cv .nm{top:576px;font-family:var(--sc);font-size:27px;line-height:34px;letter-spacing:.56px;white-space:nowrap}
.cv .nm i{font-style:normal;color:var(--r);font-size:22px;margin:0 6px}
.cv .dt{top:631px;height:56px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:24px;line-height:32px;letter-spacing:2.4px}
.cv .dt .hy{position:absolute;top:0;width:56px;height:56px;font:700 46px/56px serif;color:var(--r);opacity:.18;text-align:center;letter-spacing:0}
.fam{position:relative;height:387px}
.tag{position:absolute;left:9px;top:32px;width:72px;height:260px;border-radius:6px;background:var(--r);transform-origin:50% 30px;animation:d1Wig 5s ease-in-out infinite;box-shadow:0 4px 10px rgba(105,1,1,.25)}
.tag::before{content:"";position:absolute;left:26px;top:20px;width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#fff,#e6e6e6);box-shadow:inset 0 1px 2px rgba(0,0,0,.25)}
.tag b{position:absolute;left:0;right:0;bottom:24px;font:700 46px/50px serif;color:#fff;opacity:.9;text-align:center}
.vt{position:absolute;left:307px;top:50px;width:50px;bottom:48px;display:flex;flex-direction:column;align-items:center;color:rgba(0,0,0,.58);font-size:17.6px;line-height:30px}
.vt::before,.vt::after{content:"";width:1px;background:rgba(0,0,0,.3)}
.vt::before{height:22px;margin-bottom:8px}
.vt::after{flex:1;margin-top:10px}
.par{position:absolute;left:101px;width:197px;top:192px;text-align:right}
.par h3{font-weight:700;font-size:12px;line-height:18px;letter-spacing:1.2px;text-transform:uppercase}
.par p{font-size:11.7px;line-height:17px;letter-spacing:.47px;text-transform:uppercase;color:rgba(0,0,0,.82)}
.par h3+p{margin-top:4px}
.par hr{border:0;border-top:1px solid rgba(0,0,0,.18);width:148px;margin:18px 0 16px auto}
.nms{padding:44px 25px 0}
.nms p{font-family:var(--sc);font-size:38px;line-height:40px;color:#1a1a1a}
.nms .a{font-family:var(--mo);font-size:22.4px;line-height:34px;letter-spacing:2.24px;color:#444;text-align:center;margin:8px 0 6px}
.nms .r{text-align:right}
.big{display:block;width:100%;height:497px;margin-top:30px;object-fit:cover}
.cap{font-style:italic;font-size:13.6px;line-height:22px;color:#444;margin-top:32px}
.tri{position:relative;height:190px;margin-top:20px}
.tri span{position:absolute;width:111px;border-radius:10px;overflow:hidden}
.tri img{width:100%;height:100%;object-fit:cover;display:block}
.inv h2{font-weight:700;font-size:16px;line-height:24px;letter-spacing:3.2px;text-transform:uppercase;margin-top:80px}
.inv p{font-size:14px;line-height:22.75px;color:rgba(0,0,0,.72);margin-top:12px}
.sw{display:flex;justify-content:center;gap:8px;margin-top:14px}
.sw button{height:42px;padding:0 20px;border-radius:9999px;border:1px solid rgba(105,1,1,.55);background:#fff;color:var(--r);font:500 13px/19.5px var(--in);cursor:pointer}
.sw button[aria-selected=true]{background:var(--r);border-color:var(--r);color:#fff}
.card{margin:18px 17px 0;padding:8px 16px 26px;border:1px solid rgba(0,0,0,.09);border-radius:12px}
.evt{text-align:center;padding-top:16px}
.evt[hidden]{display:none}
.evt+.evt{margin-top:30px}
.evt h3{font-weight:700;font-size:16px;line-height:24px;letter-spacing:2.4px;text-transform:uppercase;color:var(--r)}
.evt .tm{display:flex;align-items:center;justify-content:center;gap:14px;margin-top:10px;font-weight:600;font-size:13.5px;line-height:20px;letter-spacing:2.16px;text-transform:uppercase;color:rgba(0,0,0,.75)}
.evt .tm::before,.evt .tm::after{content:"";width:30px;height:1px;background:rgba(0,0,0,.25)}
.evt .tm i{font-style:normal;color:var(--r)}
.evt .d{margin-top:6px;font-weight:600;font-size:20px;line-height:24px;letter-spacing:1.2px;color:rgba(0,0,0,.85)}
.evt .d b{color:var(--r);font-weight:700}
.evt .d s{text-decoration:none;color:rgba(0,0,0,.3);font-weight:500;margin:0 4px}
.evt .lu{font-style:italic;font-size:13px;line-height:19.5px;color:rgba(0,0,0,.68);margin-top:6px}
.evt .ad{font-weight:500;font-size:13px;line-height:21.1px;color:rgba(0,0,0,.9);margin-top:12px}
.evt a{display:inline-flex;align-items:center;gap:8px;height:44px;font:600 15px/22.5px var(--in);color:var(--r);text-decoration:underline;text-underline-offset:4px}
.evt a svg{width:18px;height:18px}
.hr{border:0;border-top:1px solid rgba(0,0,0,.18);margin:22px 17px 0}
.dcw{padding:22px 0 20px}
.dcw h3{font-weight:700;font-size:15px;line-height:22.5px;letter-spacing:.6px}
.dcw small{display:block;font-size:11px;line-height:16.5px;letter-spacing:1.54px;text-transform:uppercase;color:rgba(0,0,0,.55);margin-top:2px}
.dcw div{display:flex;justify-content:center;gap:8px;margin-top:10px}
.dcw span{width:32px;height:32px;border:1px solid rgba(105,1,1,.45)}
.calh{display:flex;justify-content:space-between;align-items:baseline;margin:66px 21px 0}
.calh em{font-family:var(--sc);font-style:normal;font-size:30px;line-height:31px}
.calh b{font-weight:800;font-size:20.8px;line-height:31px;color:var(--r)}
.mc{position:relative;margin:8px 21px 0;border-radius:12px;overflow:hidden;border:1px solid rgba(0,0,0,.12)}
.mc>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.mc::before{content:"";position:absolute;inset:0;z-index:1;background:rgba(255,255,255,.8)}
.mc table{z-index:2}
.mc table{position:relative;width:100%;border-collapse:collapse;text-align:center}
.mc th{height:34px;font-weight:600;font-size:12px;letter-spacing:.24px;color:rgba(0,0,0,.62);border-bottom:1px solid rgba(0,0,0,.08)}
.mc th:nth-child(n+6),.mc td:nth-child(n+6){color:var(--r)}
.mc td{position:relative;height:45.6px;font-size:12px;color:rgba(0,0,0,.8)}
.mc tr:first-child td{padding-top:8px}
.mc .is-day i{position:absolute;left:50%;top:50%;width:42px;height:42px;margin:-21px 0 0 -21px;border:2px solid var(--r);border-radius:50%;animation:d1Pulse 2s cubic-bezier(.4,0,.6,1) infinite}
.mc .is-day b{position:relative;display:block;font-weight:700;line-height:12px;color:var(--r)}
.mc .is-day b::after{content:"";display:block;width:9px;height:8px;margin:2px auto 0;background:var(--r);clip-path:path("M4.5 8 0.6 4.1A2.2 2.2 0 0 1 4.5 1.2 2.2 2.2 0 0 1 8.4 4.1Z")}
.cdh{font-style:italic;font-size:14px;line-height:21px;color:rgba(0,0,0,.68);margin-top:52px}
.cd{display:flex;justify-content:center;margin-top:16px}
.cd-cell{display:flex;flex-direction:column;align-items:center;justify-content:center;width:64px;height:62px;border:1px solid rgba(0,0,0,.18)}
.cd-cell+.cd-cell{border-left:0}
.cd-cell:first-child{border-radius:4px 0 0 4px}.cd-cell:last-child{border-radius:0 4px 4px 0}
.cd-cell b{font-weight:700;font-size:21.6px;line-height:23.8px}
.cd-cell span{font-weight:500;font-size:12px;line-height:18px;color:rgba(0,0,0,.68);text-transform:capitalize}
.tlh{font-family:var(--sc);font-weight:400;font-size:46px;line-height:40px;letter-spacing:1.8px;color:var(--r);margin-top:62px;filter:drop-shadow(0 1px 1px rgba(0,0,0,.05))}
.tl{position:relative;margin:28px 0 0;padding:0;list-style:none}
.tl::before{content:"";position:absolute;left:137px;top:20px;bottom:20px;width:1px;background:rgba(105,1,1,.2)}
.tl li{position:relative;display:flex;align-items:center;height:48px}
.tl time{width:105px;text-align:right;font-weight:600;font-size:14px;color:var(--r)}
.tl .ic{position:relative;display:grid;place-items:center;width:40px;height:40px;margin:0 12px 0 12px;border-radius:50%;background:#fff}
.tl .ic::before{content:"";position:absolute;inset:6px;border-radius:50%;background:rgba(105,1,1,.08);border:1px solid rgba(105,1,1,.3)}
.tl .ic svg{position:relative;width:14px;height:14px}
.tl span{font-size:14px;line-height:19.25px;color:rgba(0,0,0,.85)}
.gk{font-weight:500;font-size:13px;line-height:19.5px;letter-spacing:2.86px;text-transform:uppercase;margin-top:110px}
.gh{font-family:var(--sc);font-weight:400;font-size:40px;line-height:40px;color:var(--r);margin-top:2px}
.dv{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:10px;color:var(--r)}
.dv::before,.dv::after{content:"";width:50px;height:1px;background:linear-gradient(90deg,transparent,rgba(105,1,1,.5))}
.dv::after{transform:scaleX(-1)}
.dv svg{width:9px;height:9px}
.gs{font-style:italic;font-size:13.5px;line-height:20.25px;color:rgba(0,0,0,.68);margin-top:6px}
.gbk{margin:24px 21px 0;border:1px solid rgba(106,1,1,.15);border-radius:12px;background:rgba(255,255,255,.6);overflow:hidden;text-align:center}
.gbk .pi{position:relative;height:497px}
.gbk .pi img{width:100%;height:100%;object-fit:cover;display:block}
.gbk .pi::after{content:"";position:absolute;inset:0;background:rgba(0,0,0,.2)}
.gbk .pi p{position:absolute;left:50%;top:232px;z-index:1;transform:translateX(-50%);white-space:nowrap;padding:8px 14px;border-radius:9999px;background:rgba(0,0,0,.3);font:500 14px/20px var(--in);color:rgba(255,255,255,.7)}
.gbk .note{display:inline-block;margin-top:20px;padding:4px 12px;border-radius:9999px;border:1px solid #fde68a;background:#fffbeb;font:400 12px/16px var(--in);color:#d97706}
.gbk .bw{position:relative;display:inline-block;margin-top:10px}
.gbk .bw::before{content:"";position:absolute;inset:-18px -40px;border-radius:9999px;background:rgba(106,1,1,.08)}
.gbk .bw::after{content:"";position:absolute;inset:0;border-radius:9999px;background:rgba(106,1,1,.2);animation:d1Ping 1.6s cubic-bezier(0,0,.2,1) infinite}
.gbk .bw button{position:relative;z-index:1;display:inline-flex;align-items:center;gap:8px;height:41px;padding:0 36px;border:0;border-radius:9999px;background:#6a0101;color:#fff;font:500 14px/20px var(--mo);cursor:pointer;box-shadow:0 4px 10px rgba(106,1,1,.3)}
.gbk .bw svg{width:16px;height:16px}
.gbk ol{display:flex;justify-content:center;gap:8px;margin-top:18px;padding:0 0 16px;list-style:none;font:400 12px/16px var(--in);color:rgba(147,113,108,.7)}
.gbk ol li{display:flex;align-items:center;gap:4px}
.gbk ol b{display:grid;place-items:center;width:16px;height:16px;border-radius:50%;background:rgba(106,1,1,.12);font-size:10px;font-weight:600;color:#6a0101}
.gbk .em{border-top:1px solid rgba(0,0,0,.08);padding:62px 20px 56px;font:400 14px/20px var(--in);color:rgba(59,45,43,.65)}
.gbk .em svg{display:block;width:32px;height:32px;margin:0 auto 14px}
.alb{position:relative;height:1373px;margin-top:46px}
.alb>span{position:absolute;overflow:hidden}
.alb>span img{width:100%;height:100%;object-fit:cover;display:block}
.alb .t{display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fff}
.alb .t em{font-family:var(--sc);font-style:normal;font-size:31px;line-height:33px;color:var(--r)}
.alb .t i{display:block;width:40px;height:1px;background:rgba(105,1,1,.3);margin:4px 0}
.alb .t b{font-style:italic;font-weight:400;font-size:16.9px;line-height:25px;letter-spacing:1.69px;color:rgba(105,1,1,.85)}
.frm{position:relative;margin:0 0 0;padding:28px 16px 26px;text-align:center}
.frm .cn{position:absolute;width:56px;height:56px}
.frm .cn svg{width:100%;height:100%;display:block}
.frm h2{font-weight:400;font-size:27px;line-height:40.5px;color:#3b2d2b}
.rs{background:linear-gradient(rgba(105,1,1,0),rgba(105,1,1,.05),rgba(105,1,1,0));margin-top:10px}
.rsvp{text-align:left;gap:12px;margin-top:18px;color:#3b2d2b}
.rsvp h3{display:none}
.rsvp fieldset:nth-of-type(2){order:-1;display:grid;grid-template-columns:1fr 1fr;gap:13px}
.rsvp fieldset:nth-of-type(2) legend{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.rsvp fieldset:nth-of-type(2) label.opt{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;height:153px;padding:20px 8px 0;border-radius:16px;border:1px solid rgba(220,220,220,.6);background:rgba(255,255,255,.4);font:500 14px/20px var(--mo);color:#3b2d2b;text-align:center;cursor:pointer}
.rsvp fieldset:nth-of-type(2) label.opt::before{content:"";width:44px;height:44px;border-radius:50%;margin-bottom:12px;background:rgba(248,248,248,.8) var(--ico) center/18px no-repeat}
.rsvp fieldset:nth-of-type(2) label.opt:first-of-type{--ico:${'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%23690101%27 stroke-width=%271.6%27%3E%3Ccircle cx=%2712%27 cy=%2712%27 r=%2710%27/%3E%3Cpath d=%27M8 12.5l2.6 2.6L16 9.5%27/%3E%3C/svg%3E")'}}
.rsvp fieldset:nth-of-type(2) label.opt:last-of-type{--ico:${'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%233b2d2b%27 stroke-width=%271.6%27%3E%3Ccircle cx=%2712%27 cy=%2712%27 r=%2710%27/%3E%3Cpath d=%27M9 9l6 6M15 9l-6 6%27/%3E%3C/svg%3E")'}}
.rsvp fieldset:nth-of-type(2) label.opt:has(input:checked){background:rgba(255,247,247,.5);border-color:rgba(245,190,190,.7)}
.rsvp fieldset:nth-of-type(2) label.opt:has(input:checked)::before{background-color:rgba(255,228,228,.8)}
.rsvp fieldset:nth-of-type(2) label.opt span{display:block;font-size:11px;line-height:15px;letter-spacing:.28px;color:#93716c}
.rsvp label.opt input{position:absolute;opacity:0;pointer-events:none}
.rsvp fieldset:nth-of-type(1){display:flex;flex-wrap:wrap;gap:8px}
.rsvp fieldset:nth-of-type(1) legend{width:100%;margin-bottom:4px}
.rsvp fieldset:nth-of-type(1) label.opt{flex:1;display:grid;place-items:center;height:40px;border-radius:9999px;border:1px solid rgba(105,1,1,.3);background:#fff;font-size:13px;cursor:pointer}
.rsvp fieldset:nth-of-type(1) label.opt:has(input:checked){background:var(--r);border-color:var(--r);color:#fff}
.rsvp:not(.pick)>:not(fieldset:nth-of-type(2)){display:none}
.rsvp label,.rsvp legend{font-size:13px;color:#93716c}
.rsvp input[type=text],.rsvp select,.rsvp textarea{border:1px solid rgba(105,1,1,.2);border-radius:10px;padding:10px 12px;font-size:14px;background:#fff;color:#3b2d2b}
.rsvp button[type=submit]{height:44px;border-radius:9999px;background:var(--r);color:#fff;font:500 14px var(--mo)}
.gfx{margin-top:24px}
.gfx p{font-size:12px;line-height:16px;color:#93716c;margin:14px 10px 0}
.lx{position:relative;display:block;width:170px;height:203px;margin:56px auto 0;border:0;background:none;cursor:pointer}
.lx>svg{width:100%;height:100%;display:block;animation:d1Shake 3s ease-in-out infinite;filter:drop-shadow(0 20px 13px rgba(0,0,0,.08))}
.lx i{position:absolute;top:-40px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fde68a,#e0a82e);box-shadow:inset 0 0 0 1px rgba(160,110,20,.4);animation:d1Coin 2.5s ease-out infinite}
.gift-list{padding:0 4px}
.gift-card{margin-top:12px;padding:14px;border:1px solid rgba(105,1,1,.15);border-radius:12px;background:#fff;color:#3b2d2b;text-align:center}
.gift-qr{width:150px;height:150px;margin:8px auto}
.ft{position:relative;height:249px;margin-top:26px}
.ft>img{width:100%;height:100%;object-fit:cover;display:block}
.ft::after{content:"";position:absolute;left:0;right:0;bottom:0;height:77px;background:linear-gradient(to top,rgba(0,0,0,.72),rgba(0,0,0,0))}
.ft p{position:absolute;left:0;right:0;bottom:24px;z-index:1;font-family:var(--sc);font-size:21px;line-height:25px;letter-spacing:.42px;color:#fff;text-align:center}
`;

/** Góc hoa nhành vàng có hoa trắng nhỏ, đặt hai góc trên. */
const CORNER = `<svg viewBox="0 0 80 79" aria-hidden="true"><g fill="none" stroke="#b8975a" stroke-width="1.1" stroke-linecap="round"><path d="M4 76C6 50 14 26 34 12C46 4 60 3 76 6"/><path d="M10 50c-6-4-8-10-6-16M16 34c-2-7 1-13 6-16M30 16c0-6 4-10 10-11M50 7c3-4 8-5 12-4"/><path d="M8 60c5-1 9-5 10-10M22 28c5 0 9-3 11-8M44 10c4 1 8 0 10-3"/></g><g fill="#c9ab6e"><path d="M6 42c-4-3-4-8 0-10 3 3 3 7 0 10z"/><path d="M20 24c-1-5 2-9 6-9 0 4-2 8-6 9z"/><path d="M38 9c1-4 5-6 9-5-1 4-5 6-9 5z"/><path d="M60 4c3-3 7-3 10-1-3 2-7 3-10 1z"/></g><g fill="#fff" stroke="#c9c2b4" stroke-width=".6">${[[14, 46], [26, 22], [44, 12], [66, 8], [8, 64]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="1.7" ry="3" transform="rotate(${a}) translate(0 -2.6)"/>`).join('')}<circle r="1" fill="#e2c37a" stroke="none"/></g>`).join('')}</g></svg>`;

/** Phong bì đỏ: thân sau có lớp lót kem, túi trước gấp chéo và nắp tam giác. */
const ENV_BACK = `<svg viewBox="0 0 277 208" preserveAspectRatio="none" aria-hidden="true"><rect width="277" height="208" rx="2" fill="#8c1222"/><path d="M6 4H271L138.5 100Z" fill="#efe6d8"/><path d="M6 4H40L22 22Z M271 4H237L255 22Z" fill="#dccfbc"/></svg>`;
const ENV_FRONT = `<svg viewBox="0 0 277 208" preserveAspectRatio="none" aria-hidden="true"><path d="M0 22L138.5 128L277 22V208H0Z" fill="#a8182c"/><path d="M0 22L124 124L0 208Z" fill="#b21d31"/><path d="M277 22L153 124L277 208Z" fill="#b21d31"/><path d="M0 208L138.5 112L277 208Z" fill="#9e1528"/><path d="M0 22L138.5 128L277 22" fill="none" stroke="#7d0f1e" stroke-opacity=".35"/></svg>`;
const ENV_FLAP = `<svg viewBox="0 0 277 128" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H277L146 122Q138.5 128 131 122Z" fill="#ad1a2f"/><path d="M0 0L131 122Q138.5 128 146 122L277 0" fill="none" stroke="#7d0f1e" stroke-opacity=".3"/></svg>`;

/** Bao lì xì đỏ viền vàng, chữ Hỷ trong vòng tròn. */
const LIXI = `<svg viewBox="0 0 170 203" aria-hidden="true"><rect x="16" y="8" width="138" height="187" rx="8" fill="#d9232e"/><rect x="24" y="16" width="122" height="171" rx="5" fill="none" stroke="#f5b642" stroke-width="1.6"/><path d="M16 16Q16 8 24 8H146Q154 8 154 16V56L85 92L16 56Z" fill="#e8434b"/><path d="M16 56L85 92L154 56" fill="none" stroke="#b81a25" stroke-width="1.2"/><circle cx="85" cy="104" r="27" fill="#d9232e" stroke="#f5b642" stroke-width="5"/><text x="85" y="116" text-anchor="middle" font-family="serif" font-weight="700" font-size="30" fill="#f5b642">囍</text><g fill="#f5b642"><circle cx="34" cy="70" r="2.4"/><circle cx="136" cy="70" r="2.4"/><circle cx="34" cy="176" r="2.4"/><circle cx="136" cy="176" r="2.4"/></g></svg>`;

/** Khung góc nét mảnh cho hai hộp Xác nhận / Mừng cưới. */
const FCORNER = `<svg viewBox="0 0 56 56" fill="none" stroke="#c9b9b4" stroke-width="1" stroke-linecap="round" aria-hidden="true"><path d="M4 54V22C4 12 12 4 22 4H54"/><path d="M10 54V26C10 17 17 10 26 10H54" stroke-opacity=".6"/><path d="M4 22c6 0 10-4 10-10M20 4c0 5 3 8 8 8"/><circle cx="4" cy="54" r="1.6" fill="#c9b9b4"/><circle cx="54" cy="4" r="1.6" fill="#c9b9b4"/></svg>`;
const corners = () =>
  [
    'left:-4px;top:-6px',
    'right:-4px;top:-6px;transform:scaleX(-1)',
    'left:-4px;bottom:-6px;transform:scaleY(-1)',
    'right:-4px;bottom:-6px;transform:scale(-1)',
  ]
    .map((s) => `<span class="cn" style="${s}">${FCORNER}</span>`)
    .join('');

const ic = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="${R}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
/** Biểu tượng lịch trình: xe, nhà, xe, nhẫn, máy ảnh, bánh cưới. */
const T_ICONS = [
  ic('<path d="M3 15v-3l2-5h14l2 5v3z"/><circle cx="7" cy="16" r="2"/><circle cx="17" cy="16" r="2"/>'),
  ic('<path d="M3 11L12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
  ic('<rect x="4" y="6" width="16" height="12" rx="2"/><path d="M4 12h16M8 18v2M16 18v2"/>'),
  ic('<path d="M6 3h12l3 5-9 13L3 8z"/><path d="M3 8h18M9 3l3 5 3-5M12 8v13"/>'),
  ic('<rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 7l2-3h4l2 3"/>'),
  ic('<path d="M4 20h16M6 20v-6h12v6M8 14v-4h8v4M12 10V6"/><path d="M12 4v.01"/>'),
];

const PIN = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>`;
const HEART_O = `<svg viewBox="0 0 24 24" fill="none" stroke="${R}" stroke-opacity=".6" stroke-width="1.4" aria-hidden="true"><path d="M12 20.5 3.6 12.3A4.9 4.9 0 0 1 12 6.1a4.9 4.9 0 0 1 8.4 6.2z"/></svg>`;
const PEN = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>`;

const JS = `<script>(function(){
document.querySelectorAll('[data-side]').forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-side');document.querySelectorAll('[data-side]').forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false')});document.querySelectorAll('[data-for]').forEach(function(p){p.hidden=p.getAttribute('data-for')!==k&&p.getAttribute('data-for')!=='all'})})});
document.querySelectorAll('.rsvp fieldset:nth-of-type(2) .opt').forEach(function(o){o.addEventListener('click',function(){o.closest('form').classList.add('pick')})});
var s=document.querySelector('[data-sign]');if(s)s.addEventListener('click',function(){var f=document.querySelector('.rsvp textarea');if(f){f.closest('form').classList.add('pick');f.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(function(){f.focus()},500)}});
})();</script>`;

/** Lịch tháng: tuần bắt đầu thứ Hai, ngày có số 0 đứng trước, ngày cưới khoanh tròn. */
function calTable(v: ReturnType<typeof buildView>): string {
  const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
  const n = new Date(v.year, v.monthIndex + 1, 0).getDate();
  const cells: string[] = [];
  for (let i = 0; i < lead; i++) cells.push('<td></td>');
  for (let d = 1; d <= n; d++) cells.push(d === v.dayNum ? `<td class="is-day" aria-label="Ngày cưới ${d}"><i aria-hidden="true"></i><b>${d}</b></td>` : `<td>${String(d).padStart(2, '0')}</td>`);
  while (cells.length % 7) cells.push('<td></td>');
  const rows = Array.from({ length: cells.length / 7 }, (_, i) => `<tr>${cells.slice(i * 7, i * 7 + 7).join('')}</tr>`).join('');
  return `<table aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}"><thead><tr>${['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
}

export function renderDuyenDang01Html(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero]);
  const hero = v.photos.hero || q.next();
  const big = q.next() || hero;
  const tri = q.take(3);
  const calP = q.next() || hero;
  const gbP = q.next() || hero;
  const alb = q.take(10);
  const endP = q.next() || hero;
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const m = /(\d+) tháng (\d+)( nhuận)? năm (.+)\)$/.exec(v.lunar);
  const lun = m ? `( Nhằm Ngày ${m[1].padStart(2, '0')} Tháng ${m[2].padStart(2, '0')}${m[3] ? ' Nhuận' : ''} Năm ${m[4]} )` : '';
  const par = (x: typeof g) => `${x.father ? `<p>Ông: ${x.father}</p>` : ''}${x.mother ? `<p>Bà: ${x.mother}</p>` : ''}`;
  const evt = (title: string, t: string, side: string, place: string) =>
    `<div class="evt" data-for="${side}"${side === 'trai' ? ' hidden' : ''}><h3>${title}</h3>${v.hasDate ? `<p class="tm">${t} <i>·</i> ${v.weekday}</p><p class="d"><b>${v.day}</b><s>.</s>${v.month}<s>.</s>${v.yearStr}</p>${lun ? `<p class="lu">${lun}</p>` : ''}` : ''}${place ? `<p class="ad">${place}</p>` : ''}${v.mapUrl ? `<a href="${v.mapUrl}" target="_blank" rel="noopener">${PIN}Xem bản đồ</a>` : ''}</div>`;
  const venue = [v.venue, v.address].filter(Boolean).join('<br/>');
  // Ô album theo đúng khung ghép của bản gốc (toạ độ trong khối album).
  const albBox: [number, number, number, number][] = [
    [13, 12, 349, 230],
    [13, 250, 112, 150],
    [250, 250, 112, 216],
    [13, 406, 231, 256],
    [250, 474, 112, 190],
    [13, 674, 170, 225],
    [191, 674, 171, 225],
    [13, 907, 170, 227],
    [191, 907, 171, 227],
    [13, 1140, 349, 232],
  ];
  const coins = [
    [120, 7, 0.5],
    [182, 11, 0],
    [242, 16, 1],
    [158, 13, 1.5],
  ]
    .map(([x, s, d]) => `<i style="left:${x - 102}px;width:${s}px;height:${s}px;animation-delay:${d}s"></i>`)
    .join('');

  const body = `
${heartFallHtml('#ef8fa3')}
<div class="page">
  <section class="cv" aria-label="Bìa thiệp">
    <span class="co" style="left:1px">${CORNER}</span><span class="co" style="right:1px;transform:scaleX(-1)">${CORNER}</span>
    <p class="k">Thiệp</p>
    <h1>Mời Cưới</h1>
    <div class="ev">
      <span class="bk">${ENV_BACK}</span>
      ${hero ? `<span class="ph">${img(hero, alt, '', true)}</span>` : ''}
      <span class="fr">${ENV_FRONT}</span>
      <span class="fl">${ENV_FLAP}</span>
      <span class="sl">${waxSeal('#d4a640', '#94701f', '#f6dd94', SEAL_DAISY, 'd1-seal')}</span>
    </div>
    <p class="hint" aria-hidden="true">Chạm vào thiệp để mở</p>
    <p class="nm">${g.name}<i aria-label="và">❤</i>${b.name}</p>
    ${v.hasDate ? `<p class="dt"><span class="hy" style="left:30px" aria-hidden="true">囍</span>${v.day}.${v.month}.${v.yearStr}<span class="hy" style="right:30px" aria-hidden="true">囍</span></p>` : ''}
    <button type="button" class="tap" data-open aria-label="Chạm để mở thiệp của ${g.name} và ${b.name}"></button>
  </section>
  <section class="fam">
    <span class="tag" aria-hidden="true"><b>囍</b></span>
    <p class="vt" aria-label="Thiệp mời cưới"><span>Thiệp</span><span>Mời</span><span>Cưới</span></p>
    <div class="par" data-anim="fadeInUp"><h3>Nhà trai:</h3>${par(g)}<hr/><h3>Nhà gái:</h3>${par(b)}</div>
  </section>
  <section class="nms">
    <p data-anim="fadeInLeft">${g.name}</p>
    <p class="a" data-anim="zoomIn">&amp;</p>
    <p class="r" data-anim="fadeInRight">${b.name}</p>
  </section>
  ${big ? img(big, alt, 'big') : ''}
  <p class="cap c" data-anim="fadeInUp">Một tình yêu được khắc trên tim</p>
  ${tri.length ? `<div class="tri">${tri.map((x, i) => `<span style="left:${[13, 132, 251][i]}px;top:${i === 1 ? 0 : 37}px;height:${i === 1 ? 185 : 148}px" data-anim="fadeInUp">${img(x, alt)}</span>`).join('')}</div>` : ''}
  <section class="inv c">
    <h2 data-anim="fadeInUp">Thân mời</h2>
    <p data-anim="fadeInUp">tham dự tiệc chung vui<br/>cùng gia đình chúng tôi</p>
    ${ceremony ? `<div class="sw" role="tablist" aria-label="Xem lễ của nhà gái hoặc nhà trai"><button type="button" role="tab" data-side="gai" aria-selected="true">Nhà gái</button><button type="button" role="tab" data-side="trai" aria-selected="false">Nhà trai</button></div>` : ''}
    <div class="card" data-anim="fadeInUp">
      ${ceremony ? `${evt('Lễ Vu Quy', ceremony.time, 'gai', 'Tư gia nhà gái')}${evt('Lễ Thành Hôn', ceremony.time, 'trai', 'Tư gia nhà trai')}` : ''}
      ${evt('Tiệc Cưới', v.time, 'all', venue)}
    </div>
    <hr class="hr"/>
    <div class="dcw"><h3>Dress code</h3><small>Màu sắc trang phục gợi ý</small><div aria-label="Gợi ý màu trang phục: trắng, be, đỏ rượu"><span style="background:#fff;border-color:rgba(0,0,0,.3)"></span><span style="background:#d9c7b8"></span><span style="background:#8f1d2c"></span></div></div>
    <hr class="hr" style="margin-top:0"/>
  </section>
  ${v.hasDate ? `<div class="calh" data-anim="fadeInUp"><em>Tháng ${v.month}</em><b>${v.yearStr}</b></div><div class="mc" data-anim="fadeInUp">${calP ? img(calP, '') : ''}${calTable(v)}</div><p class="cdh c">Cùng đếm ngược thời gian với chúng tôi nha!</p>${countdownHtml(v)}` : ''}
  ${v.schedule.length ? `<h2 class="tlh c" data-anim="fadeIn">Timeline</h2><ol class="tl">${v.schedule.map((s, i) => `<li data-anim="fadeInUp"><time>${s.time}</time><span class="ic">${T_ICONS[i % T_ICONS.length]}</span><span>${s.title}</span></li>`).join('')}</ol>` : ''}
  <p class="gk c">Sổ lưu bút</p>
  <h2 class="gh c" data-anim="fadeIn">Gửi Lời Chúc</h2>
  <p class="dv" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 21 3.6 12.8A5 5 0 0 1 12 6a5 5 0 0 1 8.4 6.8z" fill="currentColor"/></svg></p>
  <p class="gs c">Những lời chúc mừng hạnh phúc</p>
  <div class="gbk" data-anim="fadeInUp">
    <div class="pi">${gbP ? img(gbP, alt) : ''}<p>Hãy là người đầu tiên ký tên!</p></div>
    ${v.real ? '' : '<p class="note">Chế độ xem thử — lời chúc sẽ không được lưu</p><br/>'}
    <span class="bw"><button type="button" data-sign>${PEN}Thử ký tên</button></span>
    <ol aria-label="Các bước"><li><b>1</b>Ký tên</li><li>·</li><li><b>2</b>Chọn vị trí</li><li>·</li><li><b>3</b>Viết lời chúc &amp; gửi</li></ol>
    <div class="em">${HEART_O}Chưa có lời chúc nào. Hãy là người đầu tiên!</div>
  </div>
  ${alb.length ? `<section class="alb">${albBox
    .slice(0, alb.length)
    .map(([x, y, w, h], i) => `<span style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" data-anim="${i % 2 ? 'fadeInRight' : 'fadeInLeft'}">${img(alb[i], alt)}</span>`)
    .join('')}<span class="t" style="left:131px;top:250px;width:112px;height:150px" data-anim="zoomIn"><em>Album</em><i></i><b>Ảnh cưới</b></span></section>` : ''}
  <section class="frm rs">${corners()}<h2 data-anim="fadeInUp">Xác Nhận Tham Dự</h2>${rsvpHtml(v).replace('/> Có, tôi sẽ tham dự', '/><span>Có, tôi sẽ</span>tham dự').replace('/> Tôi bận, rất tiếc không thể tham dự', '/><span>Rất tiếc,</span>chưa sắp xếp được')}</section>
  ${v.gifts.length ? `<section class="frm gfx">${corners()}<h2 data-anim="fadeInUp">Hộp Mừng Cưới</h2><button type="button" class="lx" data-gift-toggle aria-expanded="false" aria-controls="gift-list" aria-label="Mở hộp mừng cưới">${coins}${LIXI}</button><p>Sự hiện diện của bạn là món quà quý giá nhất đối với chúng tôi</p><div class="gift-list" id="gift-list">${giftsHtml(v, undefined, false)}</div></section>` : ''}
  <footer class="ft">${endP ? img(endP, alt) : ''}<p>Rất hân hạnh được đón tiếp</p></footer>
</div>
${JS}`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: DUYEN_DANG_01_ID });
}
