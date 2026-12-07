import type { WeddingConfig } from '../types';
import { buildView, documentHtml, img, photoQueue, rsvpHtml, sprockets } from './shared';
import { FALL_CSS, heartFallHtml, initials, PAPER, SAMPLE_WISHES } from './motdoiKit';

/**
 * Mẫu Ngọc Lan, dựng lại 1:1 theo mẫu "Lan trắng" (lan-trang) của motdoi.com.vn (đo ở khổ 375px, cao 7272px):
 * giấy trắng ngà vân sợi, lan hồ điệp trắng, chuỗi ngọc trai; chữ hồng đất #9e5a64, chữ xám nâu #595353.
 * Bìa: "Thân mời Quý vị & Gia đình" chữ viết tay, phong bì xám ngọc đóng dấu ngọc trai khung vàng nhịp đập, chuỗi
 * ngọc vắt chéo, cành lan và ngọc rải; chạm để mở thì cả bìa mờ dần lộ ảnh bìa. Trang: ảnh bìa tên đôi chữ in hoa
 * và chữ "and" viết tay; chữ lồng trong khung hoa văn dập nổi; thẻ mời viền nổi (thân mời, tên đôi "&" dập nổi,
 * nút Nhà gái / Nhà trai đổi lễ, ngày giờ trong khung chấm, âm lịch, địa điểm, "Xem chỉ đường", hai họ); ảnh
 * "Save the date" có cột tối và ngày xếp dọc; phong bì mở có dải hai ảnh, chuỗi ngọc và dấu ngọc; polaroid chú rể /
 * cô dâu; thẻ lịch tháng ngày cưới khoanh tròn có viên ngọc; Timeline uốn lượn qua các viên ngọc kèm biểu tượng;
 * Dresscode; album ảnh lớn chuyển mờ và dải phim ảnh nhỏ; Xác nhận tham dự hai nút; Sổ lưu bút; quà mừng mở mã QR;
 * ảnh cuối "Thank you!" có tên đôi và đồng hồ đếm ngược.
 * Font: Italianno, Dancing Script, Taviraj giữ đúng bản gốc; Arno → EB Garamond.
 * Phong bì, lan, ngọc trai, dấu, khung hoa văn và biểu tượng tự vẽ bằng SVG. Không có nút nhạc (cố ý).
 */
export const NGOC_LAN_ID = 'ngoc-lan';

const FONTS = 'family=EB+Garamond:ital,wght@0,400;0,700;1,400&family=Italianno&family=Dancing+Script&family=Taviraj';

const R = '#9e5a64';

const CSS = `
:root{--r:${R};--k:#595353;--kd:#4e4848;--t:#8f8173;--ga:'EB Garamond',serif;--it:'Italianno',cursive;--tv:'Taviraj',serif}
body{background:#e9e4de;font-family:var(--ga);color:var(--k)}
.page{max-width:430px;background:#f3f2ef ${PAPER};box-shadow:0 0 40px rgba(89,83,83,.16)}
.nl-x{position:relative;width:375px;left:50%;margin-left:-187.5px}
${FALL_CSS}
.nl-a{position:absolute;pointer-events:none}
.nl-a>svg{display:block;width:100%;height:100%;overflow:visible}
.nl-em{opacity:.85;filter:drop-shadow(1px 1.5px 1.2px rgba(89,83,83,.32)) drop-shadow(-1px -1px 0 #fff)}
.nl-pl{position:absolute;pointer-events:none;filter:drop-shadow(0 2px 2px rgba(89,83,83,.3))}
.nl-pl svg{display:block;width:100%;height:100%}
@keyframes nlInL{from{opacity:0;transform:translateX(-20px)}to{opacity:1;transform:none}}
@keyframes nlInR{from{opacity:0;transform:translateX(40px)}to{opacity:1;transform:none}}
@keyframes nlIn{from{opacity:0}to{opacity:1}}
@keyframes nlBeat{0%,100%{transform:scale(1)}14%{transform:scale(1.08)}28%{transform:scale(1)}42%{transform:scale(1.06)}70%{transform:scale(1)}}
@keyframes nlRing{0%,100%{opacity:0;transform:scale(1)}6%{opacity:.9;transform:scale(1.05)}50%{opacity:0;transform:scale(2.1)}51%{opacity:0;transform:scale(1)}}
@keyframes nlPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}
@keyframes nlSlide{from{opacity:0;transform:translateX(26px)}to{opacity:1;transform:none}}
/* Bìa */
.nl-cv{position:fixed;inset:0;z-index:70;background:#f3f2ef ${PAPER};transition:opacity 1.2s ease,visibility 0s linear 1.2s}
.is-open .nl-cv{opacity:0;visibility:hidden;pointer-events:none}
.nl-cv .nl-x{height:100%;max-height:812px;overflow:hidden}
.nl-cv .k{position:absolute;left:0;right:0;top:139px;font-size:16.07px;line-height:25.7px;text-transform:uppercase;text-align:center;animation:nlInR 1s ease .2s both}
.nl-cv .g{position:absolute;left:0;right:0;top:178px;font-family:'Dancing Script',cursive;font-size:24.1px;line-height:38.6px;text-align:center;animation:nlInL 1s ease .2s both}
.nl-cv .f1{animation:nlIn 1s ease .2s both}
.nl-cv .f2{animation:nlIn 1s ease .3s both}
.nl-cv .seal{position:absolute;left:172px;top:381px;width:43px;height:55px;animation:nlIn 1s ease both,nlBeat 1.7s ease-in-out 1s infinite;filter:drop-shadow(0 2px 2px rgba(89,83,83,.35))}
.nl-cv .seal svg{display:block;width:100%;height:100%}
.nl-cv .ring{position:absolute;left:172px;top:381px;width:43px;height:55px;border-radius:50%;border:1px solid #c9a568;box-shadow:0 0 12.5px rgba(214,180,120,.8);opacity:0;animation:nlRing 1.7s ease-out 1.3s infinite}
.nl-cv button{position:absolute;inset:0;z-index:3;border:0;background:none;cursor:pointer}
/* Ảnh bìa */
.nl-hero{position:relative;height:679px;background:var(--t);overflow:hidden}
.nl-hero>img{width:100%;height:100%;object-fit:cover}
.nl-hero::after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,0) 34%,rgba(0,0,0,.16) 52%,rgba(0,0,0,.62) 100%)}
.nl-hero .nm{position:absolute;z-index:1;left:0;right:0;bottom:0;height:116px}
.nl-hero .nm .x{position:absolute;left:14px;right:15px;font-size:35.7px;line-height:36.6px;letter-spacing:.89px;text-transform:uppercase;color:#fff;opacity:0;white-space:nowrap}
.nl-hero .nm .a{top:0;text-align:left}
.nl-hero .nm .b{top:36px;text-align:right}
.nl-hero .nm .and{position:absolute;left:50%;top:12px;width:175px;margin-left:-69.5px;height:46px;font-family:var(--it);font-size:30px;line-height:46px;text-align:center;color:rgba(255,255,255,.6);opacity:0}
.is-open .nl-hero .a{animation:nlInL 1s ease .25s both}
.is-open .nl-hero .b{animation:nlInR 1s ease .25s both}
.is-open .nl-hero .and{animation:nlIn 1s ease .55s both}
/* Chữ lồng */
.nl-mono{height:273px}
.nl-mono .nl-x{height:100%}
.nl-mono .wr{position:absolute;left:116px;top:73px;width:153px;height:153px}
.nl-mono .wr>svg{width:100%;height:100%;display:block;filter:drop-shadow(1px 1.5px 1px rgba(89,83,83,.35)) drop-shadow(-.5px -.5px 0 #fff)}
.nl-mono .ini{position:absolute;left:0;right:0;top:48px;display:flex;justify-content:center;font-size:35.7px;line-height:57px;text-transform:uppercase;color:var(--k)}
.nl-mono .ini span{width:44px;text-align:center}
.nl-mono .ini i{width:1px;height:40px;margin-top:9px;background:var(--k)}
/* Thẻ mời */
.nl-cd{margin:0 10px 0 11px;padding:28px 21px 38px;background:#f8f8f6 ${PAPER};box-shadow:0 1px 3px rgba(89,83,83,.18),0 6px 16px rgba(89,83,83,.1)}
.nl-cd .fr{position:relative;padding:22px 13px 56px;border:1px solid #d8d4cf;box-shadow:inset 0 0 0 4px #f7f6f3,inset 0 0 0 5px rgba(216,212,207,.9),1px 1px 0 #fff,inset 1px 1px 2px rgba(89,83,83,.14);text-align:center}
.nl-cd .hd .s{font-size:12.5px;line-height:16.25px;text-transform:uppercase;color:#655f5f}
.nl-cd .hd .gst{margin-top:4px;font-size:19.64px;line-height:25.5px;text-transform:uppercase;color:var(--r)}
.nl-cd .hd .gst+.s{margin-top:3px;padding:0 44px}
.nl-cd .cp{display:grid;grid-template-columns:110px 54px 110px;justify-content:center;align-items:center;height:63px;margin-top:6px}
.nl-cd .cp span{font-family:var(--it);font-size:28.1px;line-height:45px;color:var(--r);white-space:nowrap}
.nl-cd .cp span:first-child{text-align:right}
.nl-cd .cp span:last-child{text-align:left}
.nl-cd .cp b{font-family:var(--it);font-weight:400;font-size:100px;line-height:63px;color:#f5f4f2;text-shadow:1px 1px 1px rgba(89,83,83,.35),-1px -1px 0 #fff;text-align:center}
.nl-sw{display:flex;justify-content:center;gap:7px;margin-top:15px}
.nl-sw button{height:30px;padding:0 17px;border-radius:100px;border:1px dotted rgba(158,90,100,.6);background:none;font:400 14.29px/21.4px var(--ga);letter-spacing:1.14px;text-transform:uppercase;color:var(--r);cursor:pointer}
.nl-sw button[aria-selected=true]{background:var(--r);border:1px solid var(--r);color:#fff}
.nl-ev{margin-top:22px}
.nl-ev[hidden]{display:none}
.nl-ev h3{font-weight:700;font-size:16.96px;line-height:27.1px;text-transform:uppercase;color:var(--r)}
.nl-ev .dr{display:flex;justify-content:center;align-items:center;height:37px;margin:6px -2px 0;border:1px dotted rgba(78,72,72,.35);border-radius:6px;font-size:17.86px;line-height:28.6px;text-transform:uppercase;color:var(--kd);white-space:nowrap}
.nl-ev .dr span{padding:0 9px}
.nl-ev .dr i{width:1px;height:16px;background:var(--kd)}
.nl-ev .lu{margin-top:1px;font-style:italic;font-size:14.29px;line-height:21.4px;color:var(--kd)}
.nl-ev .tl{margin-top:6px;font-size:12.5px;line-height:20px;text-transform:uppercase;color:var(--kd)}
.nl-ev .pl{margin-top:2px;font-size:19.64px;line-height:27.5px;text-transform:uppercase;color:var(--kd)}
.nl-ev .ad{margin-top:5px;font-style:italic;font-size:14.29px;line-height:20px;color:var(--kd)}
.nl-ev a{display:inline-flex;flex-direction:column;align-items:center;min-width:104px;white-space:nowrap;margin-top:13px;color:var(--r);text-decoration:none;font-size:14.29px;line-height:22.9px;text-transform:uppercase;animation:nlPulse 1s ease infinite}
.nl-ev a svg{width:15px;height:19px}
.nl-ev a span{opacity:.78}
.nl-fm{display:grid;grid-template-columns:1fr 1fr;margin-top:27px;font-size:13.85px;line-height:18px;color:var(--kd)}
.nl-fm div{padding:0 6px}
.nl-fm div:first-child{text-align:right;border-right:1px solid var(--kd)}
.nl-fm div:last-child{text-align:left}
.nl-fm h3{font-weight:400;font-size:14.29px;line-height:18.6px;text-transform:uppercase}
.nl-cdw{position:relative}
.nl-cdw>.nl-x{position:absolute;top:0;bottom:0}
/* Save the date */
.nl-std{position:relative;height:561px;margin-top:73px;background:var(--t);overflow:hidden}
.nl-std>img{width:100%;height:100%;object-fit:cover}
.nl-std .col{position:absolute;left:50%;top:0;bottom:0;width:167px;margin-left:-83.5px;background:rgba(3,3,3,.18);color:#fff;text-align:center}
.nl-std .t1{margin-top:26px;font-size:15.18px;line-height:24.3px;text-transform:uppercase}
.nl-std .t2{font-family:var(--it);font-size:28.57px;line-height:45.7px;white-space:nowrap}
.nl-std .ln{position:absolute;left:83px;width:1px;background:#fff}
.nl-std .d{position:absolute;left:0;right:0;font-size:46.43px;line-height:74.3px}
.nl-std .q{position:absolute;left:4px;right:4px;top:486px;font-size:14.29px;line-height:22.9px;text-transform:uppercase}
/* Phong bì mở + polaroid */
.nl-env{position:relative;height:688px}
.nl-env .nl-x{height:100%}
.nl-env .strip{position:absolute;left:167.5px;top:12px;width:120px;height:294px;padding:5px;background:#fff;box-shadow:11.6px 13.4px 14.3px -15.2px #666;rotate:17deg;display:grid;gap:14px;align-content:start}
.nl-env .strip img{width:110px;height:135px;object-fit:cover;background:#ddd6cc}
.nl-env .dt{position:absolute;left:126px;top:305px;width:118px;font-size:16.96px;line-height:27.1px;text-align:center;color:var(--k);white-space:nowrap}
.nl-po{position:absolute;width:170px;height:250px;padding:8px 8px 0;background:#fff;box-shadow:0 4.46px 12.5px rgba(89,83,83,.28);text-align:center}
.nl-po img{width:154px;height:188px;object-fit:cover;background:#ddd6cc}
.nl-po em{display:block;margin-top:2px;font-family:var(--it);font-style:normal;font-size:23.2px;line-height:26.7px}
.nl-po b{display:block;font-weight:400;font-size:14.78px;line-height:22.2px;letter-spacing:1.48px;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* Lịch */
.nl-cal{width:299px;margin:44px auto 0;padding:18px 17px;background:#f8f8f6 ${PAPER};box-shadow:0 1px 3px rgba(89,83,83,.18),0 6px 16px rgba(89,83,83,.1)}
.nl-cal .fr{padding:12px 9px 16px;border:1px solid #d8d4cf;box-shadow:inset 0 0 0 3px #f7f6f3,inset 0 0 0 4px rgba(216,212,207,.9),1px 1px 0 #fff;text-align:center}
.nl-cal .y{display:flex;align-items:center;justify-content:center;gap:12px;font-size:12.5px;line-height:17.5px;letter-spacing:5.25px;color:var(--t)}
.nl-cal .y::before,.nl-cal .y::after{content:"";width:30px;height:1px;background:rgba(143,129,115,.5)}
.nl-cal h2{font-family:var(--it);font-weight:400;font-size:42.86px;line-height:47px;letter-spacing:1.79px;color:var(--kd)}
.nl-cal table{width:248px;margin:10px auto 0;border-collapse:collapse;table-layout:fixed}
.nl-cal th{padding-bottom:12px;border-bottom:1px dotted rgba(143,129,115,.6);font-weight:400;font-size:12.5px;line-height:17.5px;letter-spacing:.5px;color:var(--t)}
.nl-cal abbr{text-decoration:none}
.nl-cal td{position:relative;height:35px;font-size:15.18px;color:var(--kd)}
.nl-cal tbody tr:first-child td{height:41px;padding-top:6px}
.nl-cal tbody tr:last-child td{height:44px;padding-bottom:9px;border-bottom:1px dotted rgba(143,129,115,.6)}
.nl-cal td.is-day b{position:relative;font-weight:700;color:var(--r)}
.nl-cal td.is-day i{position:absolute;left:50%;top:50%;width:30px;height:30px;margin:-15px 0 0 -15px}
.nl-cal tbody tr:first-child td.is-day i{margin-top:-12px}
.nl-cal tbody tr:last-child td.is-day i{margin-top:-19.5px}
.nl-cal td.is-day i svg{display:block;width:100%;height:100%;overflow:visible}
.nl-cal time{display:block;margin-top:11px;font-size:13.39px;line-height:18.75px;letter-spacing:1.875px;text-transform:uppercase;color:var(--kd)}
/* Tiêu đề */
.nl-h{font-family:var(--it);font-weight:400;font-size:44.64px;line-height:51.3px;letter-spacing:1.79px;text-align:center;color:var(--k)}
.nl-p{padding:0 30px;margin-top:13px;font-size:15.6px;letter-spacing:-.15px;line-height:25.7px;text-align:center;color:var(--k)}
/* Timeline */
.nl-tl{position:relative;margin-top:25px}
.nl-tl .w{position:absolute;left:0;top:0;width:375px;pointer-events:none}
.nl-tl li{position:relative;display:block;height:77px;list-style:none}
.nl-tl .tx{position:absolute;top:50%;width:121px;margin-top:-37px}
.nl-tl strong{display:block;font-weight:700;font-size:19.64px;line-height:29.5px;letter-spacing:1.79px;text-transform:uppercase;color:var(--r)}
.nl-tl .tx span{display:block;font-size:16.07px;line-height:22.5px;text-transform:uppercase;color:var(--k)}
.nl-tl .pe{top:26px;width:25px;height:25px}
.nl-tl .ic{position:absolute;top:16px;width:45px;height:45px;color:#5d5858}
.nl-tl .ic svg{display:block;width:100%;height:100%}
.nl-tl li:nth-of-type(odd) .tx{left:21px;text-align:right}
.nl-tl li:nth-of-type(odd) .pe{left:154px}
.nl-tl li:nth-of-type(odd) .ic{left:266px}
.nl-tl li:nth-of-type(even) .tx{left:232px;text-align:left}
.nl-tl li:nth-of-type(even) .pe{left:196px}
.nl-tl li:nth-of-type(even) .ic{left:64px}
.nl-dc{position:relative;height:241px;margin-top:4px}
.nl-dc .nl-x{height:100%}
.nl-dc .nl-h{position:absolute;left:0;right:0;top:52px}
.nl-dc .sw{position:absolute;left:0;right:0;top:119px;display:flex;justify-content:center;gap:11px}
.nl-dc .sw i{width:47px;height:47px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(89,83,83,.25)}
/* Album */
.nl-al{position:relative;height:420px;background:#d6cbbf;overflow:hidden}
.nl-al img{position:absolute;left:-26px;top:0;width:calc(100% + 52px);max-width:none;height:100%;object-fit:cover;opacity:0;transition:opacity .8s ease}
.nl-al img.on{opacity:1;z-index:1;animation:nlSlide 1.8s cubic-bezier(.22,.7,.2,1) both}
.nl-fs{position:relative;height:93px;background:#979089;box-shadow:0 -5.4px 14.3px -7.1px rgba(0,0,0,.35);overflow:hidden}
.nl-fs::before,.nl-fs::after{content:"";position:absolute;left:0;right:0;height:9px;z-index:2;background:${sprockets('#e9e4de')} 0 50%/18px 9px repeat-x;opacity:.7}
.nl-fs::before{top:0}
.nl-fs::after{bottom:0}
.nl-fs .tr{position:absolute;left:0;top:9px;display:flex;transition:transform .8s cubic-bezier(.22,.7,.2,1)}
.nl-fs button{flex:none;width:74px;height:75px;margin:0 2px;padding:0;border:1px solid #fff;border-radius:5.36px;background:#a99b8d;overflow:hidden;opacity:.72;transform:scale(.94);transition:transform .5s,opacity .5s,box-shadow .5s;cursor:pointer}
.nl-fs button.on{opacity:1;transform:scale(1.05);box-shadow:0 0 12.5px rgba(255,244,224,.55)}
.nl-fs button img{width:100%;height:100%;object-fit:cover}
/* Hồi âm */
.nl-rs{padding:51px 22px 0}
.nl-rs .nl-p{padding:0 4px}
.nl-rs .rsvp{margin-top:22px;gap:10px}
.rsvp h3{display:none}
.rsvp>*{order:2}
.rsvp>fieldset:nth-of-type(2){order:1;display:grid;gap:10px}
.rsvp>fieldset:nth-of-type(2) legend{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.rsvp label.opt{position:relative;display:flex;align-items:center;justify-content:center;height:36px;border:1px solid var(--k);border-radius:100px;background:#fff;font:400 16.96px/21.2px var(--ga);text-transform:uppercase;color:var(--k);cursor:pointer}
.rsvp label.opt:has(input:checked){background:var(--r);border-color:var(--r);color:#fff;font-family:var(--tv)}
.rsvp label.opt input{position:absolute;opacity:0;pointer-events:none}
.rsvp:not(.on)>:not(fieldset:nth-of-type(2)):not(.rsvp-status){display:none}
.rsvp.on>*{animation:nlIn .6s ease both}
.rsvp label,.rsvp legend{font-size:14.29px;text-transform:uppercase;letter-spacing:.5px;color:var(--k)}
.rsvp fieldset:first-of-type{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.rsvp fieldset:first-of-type legend{grid-column:1/-1;margin-bottom:0}
.rsvp fieldset:first-of-type label.opt{height:32px;font-size:14.29px}
.rsvp input[type=text],.rsvp select,.rsvp textarea{border:1px solid rgba(89,83,83,.45);border-radius:10px;background:rgba(255,255,255,.7);font:400 16px var(--ga);color:var(--kd)}
.rsvp textarea{resize:none}
.rsvp button[type=submit],.nl-bt{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:36px;border:1px solid var(--r);border-radius:100px;background:var(--r);font:400 16.96px/21.2px var(--tv);text-transform:uppercase;color:#fff;cursor:pointer}
.nl-bt.o{border-color:var(--k);background:#fff;color:var(--k);font-family:var(--ga)}
.nl-bt svg{width:17px;height:17px}
.rsvp-status{color:var(--r)}
.nl-band{display:block;width:237px;height:104px;margin:30px auto 0}
.nl-band svg{display:block;width:100%;height:100%;overflow:visible}
/* Sổ lưu bút */
.nl-gb{padding:52px 22px 0}
.nl-gb .nl-p{padding:0 4px}
.nl-gb .bx{margin-top:22px;padding:12px 13px 13px;border:1px dotted rgba(89,83,83,.35);border-radius:8.93px;background:rgba(255,255,255,.35)}
.nl-gb .bh{display:flex;justify-content:space-between;align-items:center;padding:0 1px}
.nl-gb .bh span{font-size:14.29px;line-height:21.4px;letter-spacing:1.43px;text-transform:uppercase}
.nl-gb .bh small{font-size:13.39px;letter-spacing:.54px;opacity:.92}
.nl-gb .ph{position:relative;height:455px;margin-top:9px;background:#fbfaf8;box-shadow:0 5.36px 16.07px -8.93px rgba(89,83,83,.6);overflow:hidden}
.nl-gb .ph img{width:100%;height:100%;object-fit:cover}
.nl-gb .ph p{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);font-size:15px;line-height:22.5px;text-align:center;opacity:.85}
.nl-gb .bx .nl-bt{margin-top:12px}
.nl-wi{margin-top:20px;padding:13px 15px 12px;border:1px solid rgba(89,83,83,.3);border-radius:12.5px;background:rgba(255,255,255,.5)}
.nl-wi+.nl-wi{margin-top:10px}
.nl-wi .h{display:flex;justify-content:space-between;align-items:baseline}
.nl-wi strong{font-size:16.07px;line-height:24.1px;color:var(--r)}
.nl-wi time{font-size:13.39px;opacity:.85}
.nl-wi p{margin-top:4px;font-size:16.07px;line-height:24.1px}
/* Quà mừng */
.nl-gf{padding:40px 22px 53px}
.nl-gf .nl-p{margin-top:0;padding:0 4px}
.nl-gf .nl-bt{margin-top:20px}
.nl-gl{margin-top:14px}
.nl-qr{display:flex;gap:12px;margin-top:10px;padding:12px;border:1px solid rgba(89,83,83,.3);border-radius:12.5px;background:rgba(255,255,255,.6)}
.nl-qr .q{flex:none;display:grid;place-items:center;width:120px;height:120px;background:#fff;border:1px solid rgba(89,83,83,.2)}
.nl-qr .q img{width:116px;height:116px;object-fit:contain}
.nl-qr .q b{padding:6px;font-size:15px;word-break:break-all;text-align:center;color:var(--kd)}
.nl-qr .in{flex:1;min-width:0;font-size:14.5px;line-height:21px}
.nl-qr .in strong{display:block;font-size:16px;color:var(--r)}
.nl-qr .in p{margin-top:4px;word-break:break-word}
.nl-qr .in button{margin-top:8px;padding:4px 14px;border:1px solid var(--k);border-radius:100px;background:#fff;font:400 13px var(--ga);text-transform:uppercase;color:var(--k);cursor:pointer}
/* Lời cảm ơn */
.nl-ft{position:relative;height:536px;background:var(--t);overflow:hidden;color:#fff;text-align:center}
.nl-ft>img{width:100%;height:100%;object-fit:cover;filter:brightness(.85)}
.nl-ft::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(rgba(143,129,115,.18) 0%,rgba(80,70,62,.1) 30%,rgba(60,52,46,.5) 70%,rgba(50,44,40,.78) 100%)}
.nl-ft .bd{position:absolute;z-index:2;left:0;right:0;bottom:0;padding:0 21px 48px}
.nl-ft h2{font-family:var(--it);font-weight:400;font-size:57.14px;line-height:62.9px}
.nl-ft p{margin:12px 28px 0;font-size:16.07px;line-height:25.7px}
.nl-ft .nm{margin:33px -12px 0;font-size:17.5px;line-height:26.3px;letter-spacing:1.6px;text-transform:uppercase}
.nl-ft .cd{display:flex;justify-content:center;margin-top:8px;font-size:26.79px;line-height:40.2px}
.nl-ft .cd b{font-weight:400;min-width:24px}
.nl-ft .cd i{width:18px;font-style:normal;opacity:.85}
`;

/* ------------------------------------------------------------------ */
/* Hình vẽ tay: lan hồ điệp, ngọc trai, chuỗi ngọc, phong bì, dấu ngọc  */
/* ------------------------------------------------------------------ */

/** Gradient ngọc trai, xà cừ, vàng và giấy phong bì dùng chung cho mọi SVG trong trang. */
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<radialGradient id="nl-pg" cx=".36" cy=".32" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#f6f3ee"/><stop offset=".75" stop-color="#d9d2c8"/><stop offset="1" stop-color="#aaa196"/></radialGradient>
<radialGradient id="nl-nc" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#eef0f4"/><stop offset=".8" stop-color="#d7d2df"/><stop offset="1" stop-color="#b9b3c4"/></radialGradient>
<linearGradient id="nl-au" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0d9a0"/><stop offset=".5" stop-color="#c9a568"/><stop offset="1" stop-color="#9a7638"/></linearGradient>
<linearGradient id="nl-ev" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f0ee"/><stop offset="1" stop-color="#e3e1dd"/></linearGradient>
</defs></svg>`;

const svg = (vb: string, inner: string) => `<svg viewBox="${vb}" aria-hidden="true" focusable="false">${inner}</svg>`;
const n1 = (x: number) => x.toFixed(1);

/** Một viên ngọc trai đứng riêng. */
const PEARL = svg('0 0 20 20', '<circle cx="10" cy="10" r="9.4" fill="url(#nl-pg)"/><ellipse cx="7" cy="6.4" rx="2.6" ry="1.8" fill="#fff" opacity=".85"/>');
const pearl = (pos: string, s: number, cls = '') => `<span class="nl-pl${cls ? ` ${cls}` : ''}" style="${pos}width:${s}px;height:${s}px">${PEARL}</span>`;
const pearlXY = (x: number, y: number, s: number) => pearl(`left:${x}px;top:${y}px;`, s);
const pearlAt = (x: number, y: number, r: number) =>
  `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="url(#nl-pg)"/><circle cx="${n1(x - r * 0.35)}" cy="${n1(y - r * 0.38)}" r="${n1(r * 0.3)}" fill="#fff" opacity=".8"/>`;

/** Lan hồ điệp trắng: ba đài thuôn, hai cánh tròn lớn, môi hồng và nhuỵ vàng. */
function orchid(x: number, y: number, s: number, rot = 0, emboss = false): string {
  const fill = emboss ? '#f6f4f0' : '#fdfcfa';
  const st = emboss ? '#ffffff' : '#d9d3ca';
  const sepal = 'M0 -3C-8 -12 -9 -30 0 -37C9 -30 8 -12 0 -3Z';
  const petal = 'M-1 -1C-6 -16 -26 -28 -37 -16C-45 -6 -36 10 -18 9C-10 8 -4 5 -1 -1Z';
  return `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${rot}) scale(${(s / 40).toFixed(3)})" stroke="${st}" stroke-width="1" stroke-linejoin="round">
<path d="${sepal}" fill="${fill}"/><path d="${sepal}" fill="${fill}" transform="rotate(128)"/><path d="${sepal}" fill="${fill}" transform="rotate(-128)"/>
<path d="${petal}" fill="${fill}"/><path d="${petal}" fill="${fill}" transform="scale(-1 1)"/>
<path d="M-10 -16C-18 -18 -26 -16 -30 -12M10 -16C18 -18 26 -16 30 -12" fill="none" stroke="${emboss ? '#e9e5de' : '#ece7df'}" stroke-width=".8"/>
${emboss ? '' : '<path d="M-6 3C-9 11 -5 18 0 17C5 18 9 11 6 3C3 6 -3 6 -6 3Z" fill="#f3dcd8" stroke="#dcbfb8"/><ellipse cx="0" cy="1" rx="3.2" ry="4.2" fill="#e8c77c" stroke="#c9a04e" stroke-width=".6"/>'}</g>`;
}
/** Nụ lan trên cuống cong. */
function buds(x: number, y: number, rot: number, s: number, emboss = false): string {
  const f = emboss ? '#f6f4f0' : '#fbfaf6';
  const st = emboss ? '#fff' : '#d4cdc2';
  const stem = emboss ? '#efece6' : '#9bab7c';
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0C6 -14 6 -28 14 -40" fill="none" stroke="${stem}" stroke-width="1.6" stroke-linecap="round"/>
<ellipse cx="5" cy="-18" rx="4" ry="5.4" fill="${f}" stroke="${st}" transform="rotate(30 5 -18)"/><ellipse cx="11" cy="-32" rx="3.4" ry="4.6" fill="${f}" stroke="${st}" transform="rotate(30 11 -32)"/><ellipse cx="15.5" cy="-43" rx="2.6" ry="3.4" fill="${f}" stroke="${st}" transform="rotate(30 15.5 -43)"/></g>`;
}

/** Chùm lan lớn (ba bông, nụ, ngọc) trong khung 176×194. */
const CLUSTER = svg('0 0 176 194', `${buds(40, 120, -30, 1.4)}${buds(70, 90, 10, 1.2)}<path d="M40 120C60 112 80 110 100 112M100 112C120 104 132 92 140 78" fill="none" stroke="#9bab7c" stroke-width="1.8" stroke-linecap="round"/>${orchid(118, 70, 40, 18)}${orchid(70, 128, 44, -8)}${orchid(128, 140, 34, 40)}${pearlAt(96, 104, 9)}${pearlAt(150, 110, 7)}`);
/** Một bông lan đơn (69×76). */
const SINGLE = svg('0 0 69 76', orchid(34, 40, 30, 6));
/** Lan dập nổi trên giấy. */
const EMB_CORNER = svg('0 0 278 250', `<path d="M70 0C66 40 70 80 60 120C50 160 40 200 30 250" fill="none" stroke="#fff" stroke-width="3"/>${buds(66, 40, -10, 1.8, true)}${orchid(60, 120, 58, -14, true)}${orchid(84, 200, 50, 16, true)}${orchid(150, 230, 36, 30, true)}`);
const EMB_SPRIG = svg('0 0 157 85', `<path d="M4 70C40 60 80 40 150 30" fill="none" stroke="#fff" stroke-width="2.4"/>${buds(40, 62, 40, 1.2, true)}${buds(90, 46, 60, 1, true)}${orchid(120, 40, 34, -10, true)}`);
const EMB_MARK = svg('0 0 238 269', `<path d="M30 260C50 200 70 150 120 100C150 70 180 50 220 30" fill="none" stroke="#fff" stroke-width="3"/>${orchid(120, 60, 52, 10, true)}${orchid(60, 120, 46, -20, true)}${buds(150, 100, 70, 1.6, true)}${buds(50, 210, -10, 1.6, true)}`);
const EMB_BAND = svg('0 0 237 104', `<path d="M6 62C60 58 100 52 118 50C136 52 176 58 230 62" fill="none" stroke="#fff" stroke-width="2.4"/>${buds(60, 62, 70, 1.3, true)}<g transform="translate(237 0) scale(-1 1)">${buds(60, 62, 70, 1.3, true)}</g>${orchid(118, 50, 44, 0, true)}${orchid(80, 56, 22, -30, true)}${orchid(156, 56, 22, 30, true)}`);

/** Chuỗi ngọc dọc theo đường cong bậc ba. */
function strand(p: number[], n: number, r: number): string {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = p;
  let out = '';
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    const x = u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3;
    const y = u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3;
    out += pearlAt(x, y, r * (0.75 + 0.35 * Math.sin(t * Math.PI)));
  }
  return out;
}

/** Dấu ngọc trai baroque trong khung dây vàng (43×55). */
const SEAL = svg('0 0 43 55', `<path d="M21.5 2.5C30 2 38.5 8 40 17C41.5 25 39 30 40.5 37C42 46 33 53 22 52.6C11 53 2 46.5 2.8 37C3.4 31 1.4 25 2.6 17.6C4 8 12.6 3 21.5 2.5Z" fill="none" stroke="url(#nl-au)" stroke-width="3.2"/>
<path d="M21.5 6.5C28 6.4 35 11 35.6 18.6C36.4 25 34.2 30 35.6 36C36.6 44 30 48.8 21.8 48.6C13.6 48.8 7 44.4 7.6 36.4C8 31 6.4 25.4 7.6 19C8.6 11.4 14.6 6.8 21.5 6.5Z" fill="url(#nl-nc)" stroke="#c9a568" stroke-width=".8"/>
<path d="M14 15C18 12 26 12 29 17M13 27C17 24 22 30 28 26M15 38C20 35 24 41 29 37" fill="none" stroke="#c7c0d4" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>
<ellipse cx="16" cy="14" rx="3.4" ry="2.2" fill="#fff" opacity=".9"/><path d="M5 9C3 14 2 20 3.4 25M38 9C40.4 15 40 20 39 26" fill="none" stroke="#f3dfae" stroke-width=".8"/>`);

/** Phong bì đóng (bìa) 283×205. */
const ENV_CLOSED = svg('0 0 283 205', `<rect x="1" y="1" width="281" height="203" rx="6" fill="url(#nl-ev)" stroke="#d6d3ce"/>
<path d="M3 200L120 112M280 200L163 112" stroke="#d2cfca" stroke-width="1.2" fill="none"/>
<path d="M3 200L120 112Q141 98 163 112L280 200" fill="#e6e4e0" opacity=".55"/>
<path d="M2 4Q2 1 6 1H277Q281 1 281 4L156 120Q141 132 127 120Z" fill="#f3f2f0" stroke="#d4d1cc" stroke-width="1"/>
<path d="M10 6L136 114" stroke="#fff" stroke-width="1.2" opacity=".8"/>`);

/** Phong bì mở: thân sau có nắp lật lên (262×330) và túi trước gấp chữ V (262×190). */
const ENV_BACK = svg('0 0 262 330', `<path d="M4 142L118 22Q131 9 144 22L258 142Z" fill="#ecebe8" stroke="#d6d3ce"/><path d="M20 140L128 30" stroke="#fff" stroke-width="1.4" opacity=".8"/><rect x="2" y="138" width="258" height="190" rx="5" fill="#e4e2de" stroke="#d6d3ce"/>`);
const ENV_FRONT = svg('0 0 262 190', `<path d="M2 2L120 104Q131 113 142 104L260 2V184Q260 188 255 188H7Q2 188 2 184Z" fill="url(#nl-ev)" stroke="#d6d3ce"/>
<path d="M3 186L112 96M259 186L150 96" stroke="#d2cfca" stroke-width="1.1" fill="none"/><path d="M4 4L120 102" stroke="#fff" stroke-width="1.2" opacity=".8"/>`);

/** Khung hoa văn dập nổi quanh chữ lồng (153×153): tám nhánh cuộn đối xứng, chóp lá trên và dưới. */
const WREATH = (() => {
  const q = `<path d="M0 -60C8 -52 18 -46 30 -45C33 -36 38 -28 44 -22M44 -22C38 -16 34 -12 30 -10M0 -52C10 -44 20 -40 26 -38C28 -30 32 -24 38 -18" fill="none" stroke="#fbfaf8" stroke-width="2.4" stroke-linecap="round"/>
<path d="M18 -52C22 -62 36 -62 36 -52C36 -46 28 -45 27 -50M46 -36C56 -36 60 -24 52 -20C47 -18 44 -24 48 -26M40 -42C46 -48 52 -46 52 -40" fill="none" stroke="#fbfaf8" stroke-width="2" stroke-linecap="round"/>
<path d="M30 -45C34 -50 40 -50 42 -46C40 -42 34 -42 30 -45ZM44 -22C50 -24 56 -20 56 -14C50 -14 46 -17 44 -22Z" fill="#fbfaf8"/>`;
  const t = ['', 'scale(-1 1)', 'scale(1 -1)', 'scale(-1 -1)'];
  return svg('-76.5 -76.5 153 153', `${t.map((x) => `<g transform="${x}">${q}</g>`).join('')}
<path d="M0 -76C-6 -70 -6 -64 0 -60C6 -64 6 -70 0 -76ZM0 76C-6 70 -6 64 0 60C6 64 6 70 0 76Z" fill="#fbfaf8"/><path d="M-12 -70C-14 -64 -10 -60 -4 -60M12 -70C14 -64 10 -60 4 -60M-12 70C-14 64 -10 60 -4 60M12 70C14 64 10 60 4 60" fill="none" stroke="#fbfaf8" stroke-width="1.6" stroke-linecap="round"/>`);
})();

const PIN = svg('0 0 16 20', '<path d="M8 0a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.6A2.6 2.6 0 1 1 8 4.4a2.6 2.6 0 0 1 0 5.2z" fill="currentColor"/>');
const ico = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const PEN = ico('<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>');
const GIFT = ico('<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>');

/** Biểu tượng nét mảnh cho Timeline: xe cưới nghiêng, nhà, xe hoa, nhẫn, máy ảnh, bánh cưới. */
const lineIco = (d: string) => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const TL_ICONS = [
  lineIco('<path d="M4 31h40v-5l-6-3-6-7H17l-6 7-6 2z"/><circle cx="13" cy="32" r="4"/><circle cx="35" cy="32" r="4"/><path d="M18 17v6M24 17v6M11 23h27"/><path d="M28 14c-2-4-7-3-5 0 1 1 4 1 5 0zm0 0c2-4 7-3 5 0-1 1-4 1-5 0z"/>'),
  lineIco('<path d="M6 22L24 8l18 14"/><path d="M10 19v20h28V19"/><path d="M20 39V29h8v10"/><path d="M14 24h4v4h-4zM30 24h4v4h-4z"/><path d="M24 17c-1.6-2.2-4.4-.8-3 1.2L24 21l3-2.8c1.4-2-1.4-3.4-3-1.2z"/>'),
  lineIco('<path d="M10 26l3-9h22l3 9"/><rect x="7" y="26" width="34" height="9" rx="3"/><path d="M10 35v4h5v-4M33 35v4h5v-4"/><circle cx="14" cy="30.5" r="2"/><circle cx="34" cy="30.5" r="2"/><path d="M20 31h8"/><path d="M24 12c-2-3-6-1-4 1l4 3 4-3c2-2-2-4-4-1z"/>'),
  lineIco('<circle cx="18" cy="28" r="9"/><circle cx="30" cy="28" r="9"/><path d="M27 14l3-4 3 4-3 3z"/><path d="M36 10l2-2M38 16h3"/>'),
  lineIco('<rect x="5" y="15" width="38" height="24" rx="3"/><path d="M16 15l3-5h10l3 5"/><circle cx="24" cy="27" r="7"/><circle cx="24" cy="27" r="3"/><path d="M36 20h2"/>'),
  lineIco('<path d="M12 40h24M14 40V30h20v10M17 30v-7h14v7M20 23v-5h8v5"/><path d="M14 34c3 2 5-2 8 0s5-2 8 0 4-1 4-1M17 26c2 1.6 4-1.4 7 0s5-1.4 7 0"/><path d="M24 14c-1.4-2-4.4-.6-3 1.2L24 18l3-2.8c1.4-1.8-1.6-3.2-3-1.2z"/>'),
];

/** Vòng tròn hồng khoanh ngày cưới, một viên ngọc đậu trên vành. */
const DAY_MARK = svg('0 0 30 30', `<circle cx="15" cy="15" r="13.5" fill="none" stroke="${R}" stroke-width="1.2"/>${pearlAt(25, 5.4, 5)}`);

/** Đổi lễ nhà gái / nhà trai; mở biểu mẫu hồi âm khi chọn; album ảnh lớn đồng bộ với dải phim. */
const JS = `<script>(function(){
document.querySelectorAll('[data-side]').forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-side');document.querySelectorAll('[data-side]').forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false')});document.querySelectorAll('[data-for]').forEach(function(p){p.hidden=p.getAttribute('data-for')!==k&&p.getAttribute('data-for')!=='all'})})});
var form=document.querySelector('form.rsvp');
function openForm(){if(form)form.classList.add('on')}
if(form)form.querySelectorAll('input[name=attending]').forEach(function(r){r.addEventListener('click',openForm)});
var s=document.querySelector('[data-sign]');if(s)s.addEventListener('click',function(){openForm();var f=form&&form.querySelector('textarea');if(f){setTimeout(function(){f.scrollIntoView({behavior:'smooth',block:'center'})},50);setTimeout(function(){f.focus({preventScroll:true})},600)}});
var al=document.querySelector('[data-nl-album]');
if(al){var big=al.querySelectorAll('img'),fs=document.querySelector('.nl-fs'),tr=fs?fs.querySelector('.tr'):null,th=tr?tr.querySelectorAll('button'):[],n=big.length,i=0,pos=n,P=78,timer;
function place(p,anim){if(!tr)return;if(!anim)tr.style.transition='none';tr.style.transform='translateX('+(fs.clientWidth/2-p*P-P/2)+'px)';th.forEach(function(b,k){b.classList.toggle('on',k===p)});if(!anim){void tr.offsetWidth;tr.style.transition=''}}
function show(k,p){big.forEach(function(im,j){im.classList.toggle('on',j===k)});i=k;pos=p;place(p,true);if(p>=2*n||p<n){setTimeout(function(){pos=n+i;place(pos,false)},850)}}
th.forEach(function(b,k){b.addEventListener('click',function(){show(k%n,k);restart()})});
function restart(){clearInterval(timer);if(n>1)timer=setInterval(function(){if(!document.hidden)show((i+1)%n,pos+1)},3800)}
place(pos,false);restart();window.addEventListener('resize',function(){place(pos,false)})}
})();</script>`;

function calTable(v: ReturnType<typeof buildView>): string {
  const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
  const n = new Date(v.year, v.monthIndex + 1, 0).getDate();
  const cells: string[] = [];
  for (let i = 0; i < lead; i++) cells.push('<td></td>');
  for (let d = 1; d <= n; d++) cells.push(d === v.dayNum ? `<td class="is-day" aria-label="Ngày cưới ${d}"><i aria-hidden="true">${DAY_MARK}</i><b>${d}</b></td>` : `<td>${d}</td>`);
  while (cells.length % 7) cells.push('<td></td>');
  const rows = Array.from({ length: cells.length / 7 }, (_, i) => `<tr>${cells.slice(i * 7, i * 7 + 7).join('')}</tr>`).join('');
  return `<table aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}"><thead><tr>${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((h) => `<th scope="col"><abbr>${h}</abbr></th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
}

export function renderNgocLanHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const hero = v.photos.hero || q.next();
  const stdP = q.next() || hero;
  const s1 = q.next();
  const s2 = q.next();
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
  const last = (n: string) => n.trim().split(/\s+/).pop() || n;
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const lun = v.lunar ? `( ${v.lunar.replace(/^\(tức /, 'Nhằm ').replace(/\)$/, '')} )` : '';
  const wd = v.weekday === 'Chủ Nhật' ? 'Chủ nhật' : v.weekday.replace(/^Thứ (\S+)$/, (_, x: string) => `Thứ ${x.toLowerCase()}`);
  const par = (x: typeof g) => `${x.father ? `<p>Ông: ${x.father}</p>` : ''}${x.mother ? `<p>Bà: ${x.mother}</p>` : ''}`;
  const ev = (title: string, t: string, side: string, place: string, addr: string) =>
    `<div class="nl-ev" data-for="${side}"${side === 'trai' ? ' hidden' : ''}><h3 data-anim="fadeInUp">${title}</h3>${
      v.hasDate ? `<p class="dr"><span>${wd}</span><i></i><span>${v.day}. ${v.month}. ${v.yearStr}</span>${t ? `<i></i><span>${t}</span>` : ''}</p>${lun ? `<p class="lu" data-anim="fadeIn">${lun}</p>` : ''}` : ''
    }${place ? `<p class="tl">Tại địa điểm</p><p class="pl">${place}</p>` : ''}${addr ? `<p class="ad">${addr}</p>` : ''}${
      v.mapUrl ? `<a href="${v.mapUrl}" target="_blank" rel="noopener">${PIN}<span>Xem chỉ đường</span></a>` : ''
    }</div>`;
  const hasFam = !!(g.father || g.mother || b.father || b.mother);

  const rsvp = rsvpHtml(v)
    .replace('placeholder="Nhập tên của bạn"', 'placeholder="Tên của bạn"')
    .replace('<legend>Bạn là khách của</legend>', '<legend>Bạn là khách mời của</legend>')
    .replace('/> Có, tôi sẽ tham dự', '/>Tôi sẽ tham dự')
    .replace('/> Tôi bận, rất tiếc không thể tham dự', '/>Xin lỗi, tôi không thể tham dự')
    .replace('placeholder="Gửi lời chúc tới hai bạn"', 'placeholder="Lời chúc gửi cô dâu chú rể"');

  const gifts = v.gifts
    .map(
      (x) => `<div class="nl-qr"><span class="q">${x.qr ? `<img src="${x.qr}" alt="Mã QR chuyển khoản ${x.bank}" loading="lazy" />` : `<b>${x.number}</b>`}</span><div class="in"><strong>${x.label}</strong>${x.owner ? `<p>${x.owner}</p>` : ''}<p>${x.bank}${x.bank ? ': ' : ''}${x.number}</p><button type="button" data-copy="${x.number}">Sao chép số tài khoản</button></div></div>`,
    )
    .join('');

  const tl = v.schedule;
  const tlH = tl.length * 77;
  const wave =
    tl.length > 1
      ? `<svg class="w" viewBox="0 0 375 ${tlH}" style="height:${tlH}px" aria-hidden="true"><path d="${tl
          .slice(1)
          .map((_, k) => {
            const x0 = k % 2 ? 208.5 : 166.5;
            const x1 = k % 2 ? 166.5 : 208.5;
            const y0 = k * 77 + 38.5;
            return `${k ? '' : `M${x0} ${y0}`}C${x0} ${y0 + 40} ${x1} ${y0 + 37} ${x1} ${y0 + 77}`;
          })
          .join('')}" fill="none" stroke="#6e6868" stroke-width="1.2"/></svg>`
      : '';
  const fs =
    alb.length > 1
      ? [...alb, ...alb, ...alb]
          .map((x, k) => `<button type="button" aria-label="Xem ảnh ${(k % alb.length) + 1}"${k < alb.length || k >= alb.length * 2 ? ' tabindex="-1"' : ''}><img src="${x}" alt="" loading="lazy" decoding="async" /></button>`)
          .join('')
      : '';
  const cdCell = (k: string) => `<b data-cd="${k}">00</b>`;

  const body = `${DEFS}
<div class="intro nl-cv" data-cover aria-label="Bìa thiệp">
  <div class="nl-x">
    <p class="k">Thân mời</p>
    <p class="g">${guest}</p>
    <span class="nl-a f1" style="left:49px;top:278px;width:283px;height:205px;filter:drop-shadow(0 3px 5px rgba(89,83,83,.18))">${ENV_CLOSED}</span>
    <span class="nl-a f2" style="left:0;top:0;width:375px;height:812px">${svg('0 0 375 812', `${strand([312, 312, 322, 470, 230, 560, 100, 500], 50, 3.3)}${strand([318, 318, 342, 560, 200, 650, 96, 512], 66, 3)}`)}</span>
    <span class="nl-a f2" style="left:292px;top:264px;width:69px;height:76px;rotate:6deg">${SINGLE}</span>
    ${pearlXY(314, 294, 30)}
    <span class="nl-a f2" style="left:-44px;top:361px;width:176px;height:194px;transform:scaleX(-1) rotate(34deg)">${CLUSTER}</span>
    ${pearlXY(77, 466, 35)}${pearlXY(36, 463, 35)}${pearlXY(48, 415, 27)}
    <span class="ring" aria-hidden="true"></span>
    <span class="seal" aria-hidden="true">${SEAL}</span>
    <button type="button" data-open aria-label="Mở thiệp của ${g.name} và ${b.name}"></button>
  </div>
</div>
${heartFallHtml('#e58a9a', 12)}
<div class="page">
  <section class="nl-hero">${hero ? img(hero, alt, '', true) : ''}
    <div class="nm"><p class="x a">${g.name}</p><span class="and" aria-hidden="true">and</span><p class="x b">${b.name}</p></div>
  </section>
  <section class="nl-mono"><div class="nl-x">
    <span class="nl-a nl-em" style="left:0;top:50px;width:278px;height:250px">${EMB_CORNER}</span>
    <span class="nl-a nl-em" style="left:229px;top:0;width:157px;height:85px;transform:scaleX(-1)">${EMB_SPRIG}</span>
    ${pearlXY(23, 211, 40)}${pearlXY(14, 155, 31)}${pearlXY(328, 37, 31)}
    <div class="wr" data-anim="fadeInDown">${WREATH}<p class="ini" aria-label="${i1} và ${i2}"><span>${i1}</span><i></i><span>${i2}</span></p></div>
  </div></section>
  <section class="nl-cdw">
    <div class="nl-cd"><div class="fr">
      <div class="hd" data-anim="fadeInDown"><p class="s">Thân mời</p><p class="gst">${guest}</p><p class="s">Tham dự tiệc chung vui cùng gia đình chúng tôi</p></div>
      <p class="cp"><span data-anim="fadeInLeft">${g.name}</span><b data-anim="fadeIn" aria-label="và">&amp;</b><span data-anim="fadeInRight">${b.name}</span></p>
      ${ceremony ? `<div class="nl-sw" role="tablist" aria-label="Xem lễ của nhà gái hoặc nhà trai"><button type="button" role="tab" data-side="gai" aria-selected="true">Nhà gái</button><button type="button" role="tab" data-side="trai" aria-selected="false">Nhà trai</button></div>
      ${ev('Lễ Vu Quy', ceremony.time, 'gai', 'Tư gia nhà gái', '')}${ev('Lễ Thành Hôn', ceremony.time, 'trai', 'Tư gia nhà trai', '')}` : ''}
      ${ev('Tiệc Cưới', v.time, 'all', v.venue, v.address)}
      ${hasFam ? `<div class="nl-fm"><div><h3>Nhà trai</h3>${par(g)}</div><div><h3>Nhà gái</h3>${par(b)}</div></div>` : ''}
    </div></div>
    <div class="nl-x" aria-hidden="true"><span class="nl-a" style="left:215px;bottom:-80px;width:188px;height:200px;transform:rotate(38deg)">${CLUSTER}</span>${pearl('left:201px;bottom:-6px;', 35)}${pearl('left:334px;bottom:28px;', 27)}</div>
  </section>
  <section class="nl-std">${stdP ? img(stdP, alt) : ''}
    <div class="col"><p class="t1" data-anim="fadeInDown">Save the date</p><p class="t2">${last(g.name)} &amp; ${last(b.name)}</p>
      ${v.hasDate ? `<i class="ln" style="top:102px;height:88px"></i><p class="d" data-anim="fadeInUp" style="top:191px">${v.day}</p><p class="d" data-anim="fadeInUp" style="top:252px">${v.month}</p><p class="d" data-anim="fadeInUp" style="top:313px">${v.yearStr.slice(-2)}</p><i class="ln" style="top:378px;height:90px"></i>` : '<i class="ln" style="top:102px;height:366px"></i>'}
      <p class="q" data-anim="fadeInUp">Một tình yêu được khắc trên tim</p></div>
  </section>
  <section class="nl-env"><div class="nl-x">
    <span class="nl-a nl-em" style="left:-16px;top:-90px;width:238px;height:269px">${EMB_MARK}</span>
    <span class="nl-a" style="left:52px;top:12px;width:262px;height:330px">${ENV_BACK}</span>
    <span class="nl-a" style="left:66px;top:40px;width:120px;height:150px;transform:rotate(-12deg)">${CLUSTER}</span>
    ${s1 || s2 ? `<div class="strip" data-anim="fadeInUp">${s1 ? img(s1, alt) : ''}${s2 ? img(s2, alt) : ''}</div>` : ''}
    <span class="nl-a" style="left:52px;top:152px;width:262px;height:190px">${ENV_FRONT}</span>
    <span class="nl-a" style="left:0;top:0;width:375px;height:400px">${svg('0 0 375 400', `${strand([300, 160, 296, 280, 236, 382, 104, 334], 46, 3.2)}${strand([306, 166, 312, 330, 220, 418, 94, 340], 58, 2.9)}`)}</span>
    <span class="nl-a" style="left:161px;top:228px;width:49px;height:63px;filter:drop-shadow(0 2px 2px rgba(89,83,83,.35))">${SEAL}</span>
    <span class="nl-a" style="left:265px;top:114px;width:80px;height:88px;rotate:6deg">${SINGLE}</span>${pearlXY(290, 149, 35)}
    <span class="nl-a" style="left:-37px;top:208px;width:175px;height:191px;transform:scaleX(-1) rotate(34deg)">${CLUSTER}</span>
    ${pearlXY(90, 317, 35)}${pearlXY(49, 313, 35)}${pearlXY(62, 263, 27)}
    ${v.hasDate ? `<p class="dt">${v.day} . ${v.month} . ${v.yearStr}</p>` : ''}
    ${groomP ? `<figure class="nl-po" style="left:19.5px;top:413px;rotate:-5deg" data-anim="fadeInLeft">${img(groomP, `Chú rể ${g.name}`)}<em>${g.role}</em><b>${g.name}</b></figure>` : ''}
    ${brideP ? `<figure class="nl-po" style="left:185.5px;top:400px;rotate:5deg" data-anim="fadeInRight">${img(brideP, `Cô dâu ${b.name}`)}<em>${b.role}</em><b>${b.name}</b></figure>` : ''}
  </div></section>
  ${v.hasDate ? `<section class="nl-cal" data-anim="fadeInUp"><div class="fr"><p class="y">${v.yearStr}</p><h2>Tháng ${Number(v.month)}</h2>${calTable(v)}<time datetime="${v.iso.slice(0, 10)}">${wd} · ${v.day}.${v.month}.${v.yearStr}</time></div></section>` : ''}
  ${tl.length ? `<section style="padding-top:50px"><h2 class="nl-h" data-anim="fadeInUp">Timeline</h2><div class="nl-x"><ol class="nl-tl">${wave}${tl
    .map((s, k) => `<li><div class="tx" data-anim="${k % 2 ? 'fadeInRight' : 'fadeInLeft'}"><strong>${s.time.replace(/:/, 'h')}</strong><span>${s.title}</span></div>${pearl('', 25, 'pe')}<span class="ic" data-anim="fadeIn">${TL_ICONS[k % TL_ICONS.length]}</span></li>`)
    .join('')}</ol></div></section>` : ''}
  <section class="nl-dc"><div class="nl-x"><span class="nl-a nl-em" style="left:0;top:0;width:200px;height:241px">${EMB_CORNER}</span><h2 class="nl-h" data-anim="fadeInUp">Dresscode</h2><div class="sw" aria-label="Gợi ý màu trang phục: trắng, be, đỏ rượu"><i style="background:#fff"></i><i style="background:#d9c7b8"></i><i style="background:#8f1d2c"></i></div></div></section>
  ${alb.length ? `<section aria-label="Album ảnh cưới"><div class="nl-al" data-nl-album>${alb.map((x, k) => `<img src="${x}" alt="${alt} ${k + 1}"${k ? ' loading="lazy"' : ' class="on"'} decoding="async" />`).join('')}</div>${fs ? `<div class="nl-fs"><div class="tr">${fs}</div></div>` : ''}</section>` : ''}
  <section class="nl-rs"><h2 class="nl-h" data-anim="fadeInUp">Xác nhận tham dự</h2><p class="nl-p" data-anim="fadeIn">Vui lòng xác nhận sự tham dự của quý khách để chúng tôi chuẩn bị đón tiếp một cách chu đáo nhất.<br/>Trân trọng cảm ơn!</p>${rsvp}<span class="nl-band nl-em">${EMB_BAND}</span></section>
  <section class="nl-gb"><h2 class="nl-h" data-anim="fadeInUp">Sổ lưu bút</h2><p class="nl-p" data-anim="fadeIn">Hãy để lại chữ ký và lời chúc của bạn — mỗi nét bút là một lời chúc phúc gửi đến đôi trẻ.</p>
    <div class="bx" data-anim="fadeInUp"><p class="bh"><span>Chữ ký lưu niệm</span>${v.real ? '' : '<small>0 chữ ký</small>'}</p><div class="ph">${gbP ? img(gbP, alt) : ''}${v.real ? '' : '<p>Hãy là người đầu tiên ký tên</p>'}</div><button type="button" class="nl-bt" data-sign>${PEN}Ký tên &amp; gửi lời chúc</button></div>
    ${v.real ? '' : SAMPLE_WISHES.map(([n, d, m]) => `<article class="nl-wi" data-anim="fadeInUp"><p class="h"><strong>${n}</strong><time>${d}</time></p><p>${m}${/[.!?]$/.test(m) ? '' : '!'}</p></article>`).join('')}
    <span class="nl-band nl-em">${EMB_BAND}</span>
  </section>
  ${v.gifts.length ? `<section class="nl-gf"><p class="nl-p" data-anim="fadeIn">Sự hiện diện của bạn là niềm vui lớn nhất. Nếu muốn gửi thêm lời chúc phúc bằng quà mừng, bạn có thể dùng mã QR bên dưới.</p><button type="button" class="nl-bt o" data-gift-toggle aria-controls="nl-gifts" aria-expanded="false">${GIFT}Gửi quà mừng cưới</button><div class="gift-list nl-gl" id="nl-gifts">${gifts}</div></section>` : '<div style="height:53px"></div>'}
  <footer class="nl-ft">${endP ? img(endP, alt) : ''}<div class="bd"><h2 data-anim="fadeInUp">Thank you!</h2><p data-anim="fadeIn">Cảm ơn bạn đã dành tình cảm cho chúng mình! Sự hiện diện của bạn là món quà quý giá nhất, khiến ngày trọng đại của chúng mình thêm trọn vẹn.</p><p class="nm">${g.name} &amp; ${b.name}</p>${
    v.iso ? `<div class="cd" data-countdown="${v.iso}" role="timer" aria-label="Thời gian đến ngày cưới">${cdCell('d')}<i>:</i>${cdCell('h')}<i>:</i>${cdCell('m')}<i>:</i>${cdCell('s')}</div>` : ''
  }</div></footer>
</div>
${JS}`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: NGOC_LAN_ID });
}
