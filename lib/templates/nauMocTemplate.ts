import type { WeddingConfig } from '../types';
import { buildView, documentHtml, HEART_PATH, img, photoQueue, rsvpHtml, SEAL_HEART, waxSeal } from './shared';
import type { InviteView } from './shared';
import { FALL_CSS, heartFallHtml, monthTable, PAPER } from './motdoiKit';

/**
 * Mẫu Nâu Mộc, dựng lại 1:1 theo mẫu "Tối giản nâu" (toi-gian-nau) của motdoi.com.vn (đo ở khổ 375px, cao 5655px):
 * giấy hồng phấn #fff7f3, nâu mộc #7c6a60, thẻ giấy kem #f6eadd.
 * Bìa: nền chuyển kem - be, lá khô rơi; thẻ giấy kem có nút tim nâu đập nhịp, tên đôi, hoa văn ❦, ngày, "Thân mời
 * Quý vị & Gia đình", nút "Mở thiệp" có vệt sáng chạy qua; bấm mở thì bìa mờ đi.
 * Trang: "The Wedding Of" và tên đôi nghiêng; ảnh polaroid nghiêng có băng dính giấy và dấu sáp vàng, nhành cát tường;
 * thẻ "Thông tin lễ cưới" (hai họ, tên chú rể / cô dâu, nút Nhà gái / Nhà trai đổi lễ, thân mời, Lễ Vu Quy / Thành Hôn,
 * Tiệc Cưới, nút "Xác nhận tham dự" mở hộp thoại); Dress code; Album ảnh xoay vòng 3D có số trang; thẻ "Lịch trình
 * ngày cưới" (lịch tháng nền nâu, ngày cưới trong tim đập, "Thêm vào lịch", các mốc giờ có hình vẽ); Sổ lưu bút (ảnh
 * dán băng dính, nút ký tên, lời chúc mẫu); Hộp quà mừng nhấp nhô, bấm để mở hộp thoại mã QR; "Thank you".
 * Font: EB Garamond, Cormorant Garamond, Lora, Ms Madi, The Nautigal giữ đúng bản gốc; Baskerville → Crimson Text,
 * Times New Roman → Tinos (hai font gốc không có bản Google Fonts hỗ trợ tiếng Việt).
 * Hoa cát tường, bạch đàn, vườn cây, băng dính, khung ảnh, hộp quà và các hình vẽ lịch trình đều tự vẽ bằng SVG.
 */
export const NAU_MOC_ID = 'nau-moc';

const FONTS =
  'family=EB+Garamond:ital,wght@0,400;0,500;1,400&family=Crimson+Text:ital,wght@0,400;0,600;1,400&family=Tinos:ital,wght@0,400;0,700;1,400&family=Cormorant+Garamond:wght@600&family=Lora:wght@400;600&family=Ms+Madi&family=The+Nautigal';

const B = '#7c6a60';

const CSS = `
:root{--b:${B};--b2:#85736a;--t:#827771;--pl:#ded9d7;--eb:'EB Garamond',serif;--bk:'Crimson Text',serif;--tn:'Tinos',serif;--cg:'Cormorant Garamond',serif;--na:'The Nautigal',cursive;--md:'Ms Madi',cursive;--lo:'Lora',serif}
body{background:#fcfcfc;font-family:var(--tn);color:var(--b)}
.page{max-width:430px;background:#fff7f3;box-shadow:0 0 40px rgba(124,106,96,.16)}
.page::before{content:"";position:absolute;inset:0;background:${PAPER};pointer-events:none}
${FALL_CSS}
.md-fall i{opacity:.55}
@keyframes nmFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
@keyframes nmBeat{0%,60%,100%{transform:scale(1)}15%{transform:scale(1.14)}30%{transform:scale(1.02)}45%{transform:scale(1.1)}}
@keyframes nmTwinkle{0%,100%{opacity:.25;transform:scale(.7) rotate(0)}50%{opacity:1;transform:scale(1.15) rotate(20deg)}}
@keyframes nmBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes nmBobSh{0%,100%{opacity:.9;transform:translateY(0) scale(1)}50%{opacity:.55;transform:translateY(8px) scale(.85)}}
@keyframes nmMini{0%,100%{transform:rotate(var(--r)) translateY(0)}50%{transform:rotate(var(--r)) translateY(-4px)}}
@keyframes nmHint{0%,100%{opacity:.55}50%{opacity:1}}
@keyframes nmLeaf{0%{opacity:0;transform:translate(0,0) rotate(0)}8%{opacity:.85}50%{transform:translate3d(var(--sw),55vh,0) rotate(160deg)}92%{opacity:.75}100%{opacity:0;transform:translate3d(calc(var(--sw)*-1),110vh,0) rotate(320deg)}}
@keyframes nmSeal{0%,100%{transform:scale(1);box-shadow:0 4px 20px rgba(124,106,96,.5),inset 0 2px 4px rgba(255,255,255,.3)}50%{transform:scale(1.08);box-shadow:0 4px 28px rgba(124,106,96,.7),0 0 0 8px rgba(124,106,96,.1),inset 0 2px 4px rgba(255,255,255,.3)}}
@keyframes nmShine{0%{left:-40px}45%,100%{left:calc(100% + 40px)}}
.nm-fl{position:absolute;pointer-events:none;z-index:2}
.nm-fl svg{display:block;width:100%;height:100%;overflow:visible}
.nm-fl.f{animation:nmFloat 5s ease-in-out infinite}
.nm-fl.sh svg{filter:drop-shadow(4px 4px 2px rgba(0,0,0,.25))}
.nm-in{position:relative;width:375px;margin:0 auto}
.nm-h2{font:700 20px/25px var(--tn);letter-spacing:.6px;text-transform:uppercase;text-align:center;color:var(--b)}
.nm-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:999px;background:var(--b);color:var(--pl);font:400 14px/19.6px var(--bk);text-transform:uppercase;cursor:pointer;text-decoration:none}
.nm-btn svg{width:16px;height:16px}
.nm-ppr{position:relative;background:#f6eadd;box-shadow:4px 4px 8px rgba(0,0,0,.18)}
.nm-ppr::before{content:"";position:absolute;inset:0;border-radius:inherit;background:${PAPER};pointer-events:none}
.nm-ppr>*:not(.nm-fl){position:relative}

/* Bìa */
.nm-cv{position:fixed;inset:0;z-index:70;display:grid;place-items:center;overflow:hidden;background:linear-gradient(to right bottom,#f3e6da,#e8d5c4,#dcc6b2);transition:opacity .8s ease,visibility 0s linear .8s}
.is-open .nm-cv{opacity:0;visibility:hidden;pointer-events:none}
.nm-cv .lf{position:absolute;top:-30px;display:block;animation:nmLeaf linear infinite}
.nm-cv .lf svg{display:block;width:100%;height:100%}
.nm-cv>button.all{position:absolute;inset:0;border:0;background:none;cursor:pointer}
.nm-cd{position:relative;z-index:1;width:310px;height:485px;border-radius:8px;border:1px solid rgba(124,106,96,.15);background:rgba(255,250,245,.96);box-shadow:0 25px 60px -12px rgba(0,0,0,.45),0 8px 24px rgba(0,0,0,.2);text-align:center;overflow:hidden}
.nm-cd .sp{position:absolute;width:117px;height:157px;opacity:.7;pointer-events:none}
.nm-cd .sp svg{width:100%;height:100%;display:block}
.nm-cd .sl{position:absolute;left:125px;top:20px;width:59px;height:59px;display:grid;place-items:center;border-radius:999px;background:radial-gradient(circle at 30% 30%,#7c6a60,#5e4c42);animation:nmSeal 2s ease-in-out infinite}
.nm-cd .sl svg{width:24px;height:24px;display:block}
.nm-cd .n{font:400 30px/37.5px var(--eb);padding:0 12px}
.nm-cd .n1{margin-top:112px}
.nm-cd .am{display:block;font:400 18px/18px var(--bk)}
.nm-cd .orn{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:8px;font:14px/21px serif;opacity:.7}
.nm-cd .orn::before,.nm-cd .orn::after{content:"";width:40px;height:1px;background:currentColor;opacity:.7}
.nm-cd .dt{margin-top:8px;font:400 18px/27px var(--lo);color:rgba(124,106,96,.72)}
.nm-cd .k{margin-top:20px;font:400 18px/27px var(--lo);color:rgba(124,106,96,.72)}
.nm-cd .g{margin-top:4px;font:400 24px/36px var(--eb);padding:0 16px}
.nm-cd .go{position:relative;display:inline-block;margin-top:24px;width:141px;height:47px;border:0;border-radius:999px;background:var(--b);box-shadow:0 4px 14px rgba(124,106,96,.35);color:#fff;font:600 18px/27px var(--lo);overflow:hidden;cursor:pointer}
.nm-cd .go i{position:absolute;top:0;left:-40px;width:32px;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.4),transparent);animation:nmShine 3s ease-in-out infinite}

/* Mở đầu */
.nm-hero{position:relative;height:651px;z-index:1}
.nm-hero .ttl{position:absolute;left:0;right:0;top:60px;font:600 13px/19.5px var(--cg);letter-spacing:2.08px;text-transform:uppercase;text-align:center;color:var(--t)}
.nm-hero .nms{position:absolute;left:8px;right:8px;top:86px;display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;column-gap:6px;color:var(--t)}
.nm-hero .nms span{font:italic 400 29px/35px var(--tn);white-space:nowrap}
.nm-hero .nms b{font:400 39px/39px var(--na);color:var(--b2)}
.nm-pol{position:absolute;left:62px;top:168px;width:246px;height:384px;rotate:-4.8deg;background:linear-gradient(160deg,#fbfaf6,#f1eee6);box-shadow:4px 4px 4px rgba(0,0,0,.2),inset 0 0 0 1px rgba(0,0,0,.04)}
.nm-pol img,.nm-pol .ph0{position:absolute;left:14px;top:12px;width:217px;height:330px;object-fit:cover;background:#ece1d6}
.nm-tape{position:absolute;display:block;width:97px;height:31px;background:rgba(214,190,156,.78) linear-gradient(90deg,rgba(255,255,255,.25),transparent 30%,transparent 70%,rgba(255,255,255,.25));box-shadow:0 1px 3px rgba(0,0,0,.12)}
.nm-pol .nm-tape{left:74px;top:-14px;rotate:-1deg}
.nm-pol .wx{position:absolute;right:-12px;bottom:46px;width:50px;height:50px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.25))}

/* Thông tin lễ cưới */
.nm-info{width:330px;margin:0 auto;padding:36px 0 40px;border-radius:13px;text-align:center;z-index:1}
.nm-fam{display:grid;grid-template-columns:1fr 1fr;margin:24px 20px 0}
.nm-fam>div+div{border-left:1px solid rgba(124,106,96,.4)}
.nm-fam h3{font:400 13px/19.5px var(--bk);color:var(--b2);margin-bottom:3px}
.nm-fam p{font:600 10.7px/16px var(--bk);margin-top:3px}
.nm-cp{margin-top:30px}
.nm-cp .n{font:400 31px/52px var(--eb);padding:0 10px}
.nm-cp .r{margin-top:12px;font:600 12px/18px var(--cg);letter-spacing:1.68px;text-transform:uppercase;color:var(--b2)}
.nm-cp .a{margin:12px 0 18px;font:400 35px/35px var(--md)}
.nm-sw{display:inline-flex;gap:3px;margin-top:24px;padding:4px;border-radius:999px;border:1px solid rgba(124,106,96,.333);background:rgba(255,247,243,.6)}
.nm-sw button{height:33px;padding:0 22px;border:0;border-radius:999px;background:none;font:400 14px/21px var(--bk);letter-spacing:.84px;text-transform:uppercase;color:var(--b2);cursor:pointer;transition:background .3s,color .3s}
.nm-sw button[aria-selected=true]{background:var(--b);color:var(--pl)}
.nm-iv{margin-top:32px}
.nm-iv .k{font:400 13px/19.5px var(--bk);letter-spacing:2.08px;text-transform:uppercase;color:var(--b2)}
.nm-iv .g{margin-top:7px;padding:0 20px;font:500 30px/39px var(--eb)}
.nm-iv .t{width:180px;margin:14px auto 0;font:italic 400 20px/31px var(--bk)}
.nm-ev{margin-top:32px}
.nm-ev[hidden]{display:none}
.nm-ev h3{font:400 17px/23.8px var(--bk);letter-spacing:.68px;text-transform:uppercase}
.nm-ev .vl{margin-top:16px;font:400 14px/21px var(--bk);letter-spacing:2.24px;text-transform:uppercase;color:var(--b2)}
.nm-ev .tm{margin-top:10px;font:400 26px/31.2px var(--bk)}
.nm-ev .dr{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;margin:16px 20px 0}
.nm-ev .dr span{font:400 14px/21px var(--bk);text-transform:uppercase}
.nm-ev .dr span:first-child{text-align:right;padding-right:16px}
.nm-ev .dr span:last-child{text-align:left;padding-left:16px}
.nm-ev .dr b{font:400 36px/36px var(--bk);padding:0 20px;border-left:1px solid rgba(124,106,96,.55);border-right:1px solid rgba(124,106,96,.55)}
.nm-ev .yr{margin-top:14px;font:400 20px/20px var(--bk)}
.nm-ev .lu{margin:14px 50px 0;font:400 13px/20.8px var(--bk);letter-spacing:.78px;text-transform:uppercase;color:var(--b2)}
.nm-ev .tai{margin-top:16px;font:600 13px/19.5px var(--cg);letter-spacing:3.12px;text-transform:uppercase;color:var(--b2)}
.nm-ev .pl{margin:5px 20px 0;font:700 16px/22.4px var(--tn);letter-spacing:.48px;text-transform:uppercase}
.nm-ev .ad{margin:7px 24px 0;font:400 14px/23.1px var(--bk);color:var(--b2)}
.nm-ev .mp{display:inline-flex;align-items:center;justify-content:center;gap:8px;width:169px;height:41px;margin-top:16px;border:1px solid rgba(124,106,96,.55);border-radius:999px;background:rgba(255,247,243,.55);font:700 14px/21px var(--tn);letter-spacing:.84px;text-transform:uppercase;color:var(--b);text-decoration:none}
.nm-ev .mp svg{width:15px;height:15px}
.nm-orn{display:block;margin:20px 0 -12px;font:14px/24px serif;opacity:.7}
.nm-info>.nm-btn{width:205px;height:36px;margin-top:28px;letter-spacing:.56px}

/* Dress code, album */
.nm-dc{position:relative;padding-top:40px;text-align:center;z-index:1}
.nm-dc p{margin-top:4px;font:400 15px/22.5px var(--tn);color:var(--b2)}
.nm-dc div{display:flex;justify-content:center;gap:16px;margin-top:19px}
.nm-dc i{width:40px;height:40px;border-radius:999px;box-shadow:0 4px 6px -1px rgba(0,0,0,.1),0 2px 4px -2px rgba(0,0,0,.1)}
.nm-alb{position:relative;padding-top:80px;z-index:1}
.nm-cf{position:relative;height:313px;margin-top:34px;perspective:1000px;touch-action:pan-y;user-select:none}
.nm-cf button{position:absolute;left:calc(50% - 110.5px);top:0;width:221px;height:313px;padding:0;border:0;border-radius:16px;background:#ece1d6;overflow:hidden;cursor:pointer;transition:transform .6s cubic-bezier(.4,.1,.2,1),opacity .6s;box-shadow:0 20px 25px -5px rgba(0,0,0,.1),0 8px 10px -6px rgba(0,0,0,.1)}
.nm-cf button.on{box-shadow:0 0 0 2px rgba(255,255,255,.3),0 20px 25px -5px rgba(0,0,0,.12)}
.nm-cf img{width:100%;height:100%;object-fit:cover;pointer-events:none}
.nm-no{margin-top:15px;font:400 15px/22.5px var(--tn);text-align:center;opacity:.6}

/* Lịch trình */
.nm-sc{width:330px;margin:66px auto 0;padding:36px 24px;border-radius:10px;text-align:center;z-index:1}
.nm-mc{margin-top:24px;padding:8px 8px 20px;border-radius:10px;background:var(--b);color:var(--pl)}
.nm-mc .mh{padding:8px 0;font:400 24px/28.8px var(--na)}
.nm-mc table{width:235px;margin:0 auto;border-collapse:collapse;font-family:var(--tn)}
.nm-mc th{height:29px;font-weight:500;font-size:11px;opacity:.6;border-bottom:1px solid rgba(222,217,215,.8)}
.nm-mc td{position:relative;height:32px;font-size:14px;vertical-align:middle}
.nm-mc tbody tr:first-child td{padding-top:12px;height:44px}
.nm-mc td.is-day .hb{position:absolute;left:50%;top:50%;width:27px;height:25px;margin:-12.5px 0 0 -13.5px;animation:nmBeat 2.4s ease-in-out infinite}
.nm-mc tbody tr:first-child td.is-day .hb{margin-top:-6.5px}
.nm-mc td.is-day .hb svg{width:100%;height:100%;display:block}
.nm-mc td.is-day b{position:relative;font-size:12px;color:#333}
.nm-add{display:inline-block;margin-top:14px;font:400 15px/22.5px var(--tn);color:var(--b);text-decoration:underline;text-underline-offset:4px}
.nm-tl{list-style:none;margin-top:24px;text-align:left}
.nm-tl li{display:flex;align-items:center;height:64px;margin-top:10px}
.nm-tl li:first-child{margin-top:0}
.nm-tl i{flex:none;width:64px;height:64px;margin-left:3px}
.nm-tl i svg{width:100%;height:100%;display:block}
.nm-tl time{flex:none;width:64px;margin-left:14px;font:400 22px/26.4px var(--eb);letter-spacing:.44px}
.nm-tl span{font:400 16px/21.6px var(--tn)}

/* Sổ lưu bút */
.nm-gb{position:relative;padding-top:64px;text-align:center;z-index:1}
.nm-gb>p{margin:8px 24px 0;font:400 15px/24px var(--tn);color:var(--b2)}
.nm-gbc{position:relative;width:327px;margin:30px auto 0;padding:10px 10px 30px;border-radius:4px;background:#fffcf8;box-shadow:4px 4px 8px rgba(0,0,0,.18)}
.nm-gbc::before{content:"";position:absolute;inset:0;border-radius:4px;background:${PAPER};pointer-events:none}
.nm-gbc>.nm-tape{left:115px;top:-16px;z-index:2;rotate:-3deg}
.nm-gbc .ph{position:relative;height:461px;background:#ece1d6;overflow:hidden}
.nm-gbc .ph img{width:100%;height:100%;object-fit:cover}
.nm-gbc .ph::after{content:"";position:absolute;inset:0;background:rgba(0,0,0,.15)}
.nm-gbc .ph small{position:absolute;right:10px;top:8px;z-index:1;padding:3px 10px;border-radius:999px;background:rgba(255,247,243,.88);font:400 12px/18px var(--tn)}
.nm-gbc .ph .sg{position:absolute;z-index:1;width:26px;height:9px;filter:drop-shadow(0 1px 2px rgba(40,30,24,.35))}
.nm-gbc .ph .sg svg{width:100%;height:100%;display:block}
.nm-gbc>p{position:relative;margin:21px 12px 0;font:400 15px/24px var(--tn);color:var(--b2)}
.nm-gbc>.nm-btn{position:relative;width:237px;height:38px;margin-top:16px;letter-spacing:.28px}
.nm-wc{position:relative;display:flex;align-items:center;gap:12px;margin:20px 12px 0;font:600 13px/19.5px var(--cg);letter-spacing:2.6px;text-transform:uppercase;color:var(--b2)}
.nm-wc::before,.nm-wc::after{content:"";flex:1;height:1px;background:rgba(124,106,96,.35)}
.nm-wi{position:relative;margin:17px 14px 0;padding-bottom:14px;text-align:left}
.nm-wi+.nm-wi{padding-top:14px;margin-top:0;border-top:1px dashed rgba(124,106,96,.35)}
.nm-wi:last-child{padding-bottom:0}
.nm-wi .h{display:flex;align-items:flex-start;gap:10px}
.nm-wi .h i{flex:none;display:grid;place-items:center;width:52px;height:30px;border-radius:6px;background:rgba(246,234,221,.8)}
.nm-wi .h i svg{width:44px;height:16px}
.nm-wi strong{flex:1;padding-top:4px;font:700 15px/22.5px var(--tn)}
.nm-wi time{font:400 12px/18px var(--tn);opacity:.7}
.nm-wi p{margin-top:8px;font:400 15px/24.75px var(--tn)}

/* Hộp quà */
.nm-gf{position:relative;padding-top:63px;text-align:center;z-index:1}
.nm-box{position:relative;display:block;width:240px;height:280px;margin:47px auto 0;padding:0;border:0;background:none;cursor:pointer}
.nm-box .bx{position:absolute;left:20px;top:0;width:200px;height:220px;animation:nmBob 3.2s ease-in-out infinite}
.nm-box .bx>svg{position:absolute;left:15px;top:42px;width:170px;height:179px;filter:drop-shadow(0 10px 18px rgba(0,0,0,.25))}
.nm-box .mi{position:absolute;display:block;animation:nmMini 4s ease-in-out infinite;filter:drop-shadow(0 2px 3px rgba(0,0,0,.25))}
.nm-box .mi svg{width:100%;height:100%;display:block}
.nm-box .so{position:absolute;left:48px;top:243px;width:144px;height:12px;border-radius:50%;background:rgba(0,0,0,.35);filter:blur(4px);animation:nmBobSh 3.2s ease-in-out infinite}
.nm-box .tw{position:absolute;font:22px/1 var(--bk);color:var(--b2);animation:nmTwinkle 2.4s ease-in-out infinite}
.nm-box .ht{position:absolute;left:0;right:0;top:254px;font:500 13px/19.5px var(--tn);color:var(--b);animation:nmHint 2.2s ease-in-out infinite}
.nm-ty{position:relative;padding:70px 40px 56px;text-align:center;z-index:1}
.nm-ty h2{font:400 64px/64px var(--na)}
.nm-ty p{margin-top:12px;font:400 15px/25.5px var(--tn);color:var(--b2)}

/* Hộp thoại */
.nm-dlg{width:min(343px,calc(100% - 32px));max-height:90dvh;margin:auto;padding:0;border:0;border-radius:16px;background:#fffaf6;color:var(--b);box-shadow:0 20px 50px rgba(0,0,0,.3);overflow:auto}
.nm-dlg::backdrop{background:rgba(40,30,24,.72)}
.nm-dlg[open]{animation:zZoomIn .3s ease both}
.nm-dlg .x{position:absolute;right:12px;top:12px;z-index:2;width:28px;height:28px;border:0;background:none;font:18px/1 var(--tn);color:inherit;opacity:.7;cursor:pointer}
.nm-rs{padding:26px 24px 24px}
.nm-rs>h3{font:700 22px/28px var(--tn)}
.nm-rs .lead{margin-top:6px;font:400 14px/21px var(--tn);color:var(--b2)}
.nm-rs .rsvp{margin-top:18px;gap:18px}
.nm-rs .rsvp>h3{display:none}
.nm-rs .rsvp label,.nm-rs .rsvp legend{font:700 14px/20px var(--tn);color:var(--b)}
.nm-rs .rsvp>label:first-of-type{order:1}
.nm-rs .rsvp fieldset:nth-of-type(2){order:2}
.nm-rs .rsvp fieldset:nth-of-type(1){order:3;grid-template-columns:1fr 1fr;gap:8px}
.nm-rs .rsvp fieldset:nth-of-type(1) legend{grid-column:1/-1;float:left;width:100%}
.nm-rs .rsvp [data-guests]{order:4}
.nm-rs .rsvp>label:has(textarea){order:5}
.nm-rs .rsvp>button{order:6}
.nm-rs .rsvp-status{order:7}
.nm-rs .rsvp input[type=text],.nm-rs .rsvp select,.nm-rs .rsvp textarea{height:46px;padding:0 14px;border:1px solid rgba(124,106,96,.5);border-radius:8px;background:#fff;font:400 15px var(--tn);color:var(--b)}
.nm-rs .rsvp textarea{height:76px;padding:10px 14px;resize:none}
.nm-rs .rsvp label.opt{position:relative;display:flex;align-items:center;gap:12px;height:54px;padding:0 14px;border:1px solid rgba(124,106,96,.15);border-radius:10px;background:#f6eadd;font:400 15px/20px var(--tn);cursor:pointer}
.nm-rs .rsvp fieldset:nth-of-type(1) label.opt{justify-content:center;height:42px;border-radius:999px;background:#fff;border-color:rgba(124,106,96,.35)}
.nm-rs .rsvp label.opt input{position:absolute;opacity:0;pointer-events:none}
.nm-rs .rsvp fieldset:nth-of-type(2) label.opt::before{content:"✓";display:grid;place-items:center;flex:none;width:28px;height:28px;border-radius:50%;background:rgba(124,106,96,.12);font-size:14px}
.nm-rs .rsvp fieldset:nth-of-type(2) label.opt:nth-of-type(2)::before{content:"✕";font-size:12px}
.nm-rs .rsvp label.opt:has(input:checked){border-color:var(--b);background:#efe0d2;box-shadow:inset 0 0 0 1px var(--b)}
.nm-rs .rsvp fieldset:nth-of-type(1) label.opt:has(input:checked){background:var(--b);color:#fff}
.nm-rs .rsvp button[type=submit]{height:44px;border-radius:999px;background:var(--b);color:var(--pl);font:400 15px/20px var(--bk);text-transform:uppercase;letter-spacing:.56px}
.nm-gd header{padding:28px 24px 22px;background:var(--b);color:#fff;text-align:center}
.nm-gd header h3{font:700 20px/25px var(--tn);letter-spacing:.6px;text-transform:uppercase}
.nm-gd header p{margin-top:8px;font:400 14px/21px var(--tn);opacity:.9}
.nm-gd .x{color:#fff}
.nm-gl{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:16px;padding:22px 18px 24px;text-align:center}
.nm-gl .r{font:600 12px/18px var(--cg);letter-spacing:1.68px;text-transform:uppercase;color:var(--b2)}
.nm-gl .o{margin-top:4px;font:400 15px/21px var(--tn)}
.nm-gl .q{display:grid;place-items:center;aspect-ratio:1;margin-top:10px;padding:6px;border-radius:10px;background:#fff;box-shadow:0 4px 14px rgba(124,106,96,.2)}
.nm-gl .q img{width:100%;height:100%;object-fit:contain}
.nm-gl .q b{font:700 14px/20px var(--tn);word-break:break-all}
.nm-gl .bk{margin-top:8px;font:400 12.5px/18px var(--tn);color:var(--b2)}
.nm-gl a,.nm-gl button{display:inline-flex;align-items:center;gap:6px;margin-top:10px;padding:6px 14px;border:1px solid rgba(124,106,96,.4);border-radius:999px;background:#fff;font:400 13px/18px var(--tn);color:var(--b);text-decoration:none;cursor:pointer}
.nm-gl svg{width:13px;height:13px}
@media (prefers-reduced-motion:reduce){.nm-cv .lf{display:none}}
`;

const svg = (vb: string, inner: string) => `<svg viewBox="${vb}" aria-hidden="true" focusable="false">${inner}</svg>`;

/** Hoa cát tường kem: chén cánh xếp lớp, lòng hồng phấn. */
const lis = (x: number, y: number, r: number, rot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${r / 10})"><path d="M-9 1C-10-6-5-10 0-9C5-10 10-6 9 1C6 7-6 7-9 1Z" fill="#f4ece0" stroke="#d6c4ab" stroke-width=".6"/><path d="M-6 0C-6-5-2-7 0-6C2-7 6-5 6 0C4 4-4 4-6 0Z" fill="#fbf6ee" stroke="#e1d2bd" stroke-width=".5"/><circle cy="-1" r="2.4" fill="#e9c6bd"/><circle cy="-1" r="1" fill="#b98f7c"/></g>`;
/** Nụ hoa thuôn. */
const bud = (x: number, y: number, s: number, rot: number) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0C-3-3-3-9 0-12C3-9 3-3 0 0Z" fill="#efe2cf" stroke="#cdb89a" stroke-width=".5"/><path d="M0 0C-2 1-3 3-2 5M0 0C2 1 3 3 2 5" fill="none" stroke="#8b9470" stroke-width=".8"/></g>`;
const leaf = (x: number, y: number, s: number, rot: number, c = '#8f9a73') =>
  `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" d="M0 0C4-5 4-14 0-20C-4-14-4-5 0 0Z" fill="${c}"/>`;
/** Nhành cát tường: cành mảnh, vài bông nở, nụ và lá thon. */
const LIS = svg(
  '0 0 100 240',
  `<g fill="none" stroke="#8a7a5c" stroke-width="1.3" stroke-linecap="round"><path d="M70 238C60 190 48 140 40 60"/><path d="M58 170C70 140 78 110 80 80"/><path d="M48 120C30 100 22 80 20 50"/><path d="M44 90C52 70 60 50 64 30"/><path d="M40 60C38 45 34 30 30 18"/></g>${leaf(62, 196, 1.1, -30)}${leaf(56, 160, 1, 35)}${leaf(46, 116, 0.9, -40)}${leaf(70, 120, 0.8, 30, '#a0a985')}${leaf(30, 90, 0.8, -20, '#a0a985')}${lis(40, 58, 13, -8)}${lis(80, 80, 11, 12)}${lis(20, 50, 11, -18)}${lis(64, 30, 9, 8)}${lis(54, 138, 10, 4)}${bud(30, 18, 1, -10)}${bud(48, 104, 0.9, 20)}${bud(86, 64, 0.8, 25)}${bud(24, 72, 0.8, -30)}`
);
/** Nhành bạch đàn: lá tròn xanh bạc từng cặp. */
const EUC = svg(
  '0 0 140 280',
  `<path d="M70 278C66 220 74 150 70 4" fill="none" stroke="#8b8a74" stroke-width="1.5" stroke-linecap="round"/>${Array.from({ length: 11 }, (_, i) => {
    const y = 260 - i * 24;
    const s = 1 - i * 0.05;
    const lx = (70 - 17 * s).toFixed(1);
    const rx = (70 + 17 * s).toFixed(1);
    return `<ellipse cx="${lx}" cy="${y}" rx="${(16 * s).toFixed(1)}" ry="${(11 * s).toFixed(1)}" transform="rotate(-22 ${lx} ${y})" fill="${i % 2 ? '#a7b29b' : '#93a08a'}" stroke="#7f8c77" stroke-width=".5"/><ellipse cx="${rx}" cy="${y - 10}" rx="${(16 * s).toFixed(1)}" ry="${(11 * s).toFixed(1)}" transform="rotate(22 ${rx} ${y - 10})" fill="${i % 2 ? '#93a08a' : '#b2bca6'}" stroke="#7f8c77" stroke-width=".5"/>`;
  }).join('')}`
);
/** Bạch đàn nhạt in chìm trên nền giấy. */
const EUC_FAINT = svg(
  '0 0 200 560',
  `<path d="M100 560C90 420 110 260 96 0" fill="none" stroke="#9c9183" stroke-width="2"/>${Array.from({ length: 12 }, (_, i) => {
    const y = 520 - i * 44;
    return `<ellipse cx="66" cy="${y}" rx="34" ry="20" transform="rotate(-25 66 ${y})" fill="#b9b0a2"/><ellipse cx="134" cy="${y - 20}" rx="34" ry="20" transform="rotate(25 134 ${y - 20})" fill="#c4bcaf"/>`;
  }).join('')}`
);
/** Vườn cây mờ: hàng bách và tán cây. */
const GARDEN = svg(
  '0 0 490 480',
  `<g fill="#b8a898">${[30, 70, 400, 450].map((x, i) => `<path d="M${x} 470C${x - 18} 400 ${x - 14} 300 ${x} ${200 + i * 20}C${x + 14} 300 ${x + 18} 400 ${x} 470Z"/>`).join('')}<ellipse cx="130" cy="430" rx="70" ry="50"/><ellipse cx="360" cy="430" rx="80" ry="55"/><rect y="440" width="490" height="40"/></g>`
);
/** Lá khô rơi trên bìa. */
const LEAF = (c: string) => svg('0 0 20 20', `<path d="M10 1C16 5 17 13 10 19C3 13 4 5 10 1Z" fill="${c}"/><path d="M10 3V18" stroke="#fff" stroke-opacity=".35" stroke-width=".7"/>`);

const HEART = (c = 'currentColor') => svg('0 0 24 24', `<path d="${HEART_PATH}" fill="${c}"/>`);
const PIN = svg('0 0 24 24', '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="9.5" r="2.4" fill="none" stroke="currentColor" stroke-width="2"/>');
const PEN = svg('0 0 24 24', '<path d="M4 20l4-1L19 8a2.1 2.1 0 0 0-3-3L5 16z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>');
const DL = svg('0 0 24 24', '<path d="M12 3v12M7 10l5 5 5-5M5 21h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>');
const sig = (k: number) => svg('0 0 44 16', `<path d="M2 ${9 + (k % 3)}C6 3 9 13 13 7S19 4 23 9s6 3 9-2 5-2 7 1 3 1 4-2" fill="none" stroke="#2c211b" stroke-width="1.2" stroke-linecap="round"/>`);

/** Hình vẽ các mốc lịch trình (nét nâu, tô kem). */
const IC: Record<string, string> = {
  car: svg('0 0 64 64', '<path d="M8 40h48v-6l-6-2-6-9H22l-7 9-7 2z" fill="#efe3cf" stroke="#8a6f57" stroke-width="1.5" stroke-linejoin="round"/><path d="M24 25h8v7H18zM35 25h7l5 7H35z" fill="#d9e2e6" stroke="#8a6f57" stroke-width="1"/><circle cx="19" cy="41" r="5" fill="#6f5a49"/><circle cx="45" cy="41" r="5" fill="#6f5a49"/><circle cx="19" cy="41" r="2" fill="#e9dcc8"/><circle cx="45" cy="41" r="2" fill="#e9dcc8"/><circle cx="12" cy="30" r="3" fill="#f3e7e2"/><circle cx="10" cy="33" r="2.4" fill="#e9c6bd"/><path d="M8 33c2-3 4-3 6-2" stroke="#8f9a73" fill="none"/>'),
  home: svg('0 0 64 64', '<path d="M10 28L32 10l22 18" fill="#b98a68" stroke="#7a5a44" stroke-width="1.5" stroke-linejoin="round"/><rect x="15" y="27" width="34" height="27" fill="#f2e7d5" stroke="#8a6f57" stroke-width="1.4"/><rect x="27" y="36" width="10" height="18" fill="#a8775a"/><rect x="18" y="32" width="7" height="7" fill="#d9e2e6" stroke="#8a6f57"/><rect x="39" y="32" width="7" height="7" fill="#d9e2e6" stroke="#8a6f57"/><circle cx="14" cy="52" r="4" fill="#9fae8a"/><circle cx="50" cy="52" r="4" fill="#9fae8a"/><circle cx="15" cy="50" r="1.6" fill="#f3e7e2"/><circle cx="49" cy="50" r="1.6" fill="#e9c6bd"/>'),
  carf: svg('0 0 64 64', '<path d="M12 42V30l5-10h30l5 10v12z" fill="#efe3cf" stroke="#8a6f57" stroke-width="1.5" stroke-linejoin="round"/><path d="M18 29l4-7h20l4 7z" fill="#d9e2e6" stroke="#8a6f57"/><rect x="26" y="33" width="12" height="5" rx="1" fill="#c9b79c"/><circle cx="18" cy="35" r="3" fill="#fff" stroke="#8a6f57"/><circle cx="46" cy="35" r="3" fill="#fff" stroke="#8a6f57"/><rect x="13" y="42" width="7" height="6" rx="1" fill="#6f5a49"/><rect x="44" y="42" width="7" height="6" rx="1" fill="#6f5a49"/><circle cx="32" cy="18" r="3" fill="#f3e7e2"/><circle cx="28" cy="19" r="2.2" fill="#e9c6bd"/><circle cx="36" cy="19" r="2.2" fill="#e9c6bd"/>'),
  rings: svg('0 0 64 64', '<circle cx="26" cy="36" r="10" fill="none" stroke="#c9a96a" stroke-width="3.4"/><circle cx="38" cy="33" r="10" fill="none" stroke="#d8bd84" stroke-width="3.4"/><path d="M36 22l2-4 2 4-2 2z" fill="#eef3f5" stroke="#8a6f57" stroke-width=".8"/><path d="M8 48c6-6 12-6 18-2M38 50c6-4 12-4 18 0" fill="none" stroke="#8f9a73" stroke-width="1.4"/><circle cx="12" cy="46" r="3.4" fill="#f3e7e2" stroke="#d6c4ab" stroke-width=".6"/><circle cx="52" cy="48" r="3.4" fill="#f3e7e2" stroke="#d6c4ab" stroke-width=".6"/>'),
  cam: svg('0 0 64 64', '<rect x="10" y="22" width="44" height="28" rx="4" fill="#c9a47e" stroke="#7a5a44" stroke-width="1.5"/><rect x="10" y="30" width="44" height="12" fill="#efe3cf"/><path d="M24 22l3-5h10l3 5z" fill="#a8825f" stroke="#7a5a44"/><circle cx="32" cy="36" r="9" fill="#5e4c42" stroke="#efe3cf" stroke-width="2"/><circle cx="32" cy="36" r="4" fill="#8aa0aa"/><circle cx="12" cy="20" r="3.2" fill="#f3e7e2" stroke="#d6c4ab" stroke-width=".6"/><circle cx="16" cy="17" r="2.4" fill="#e9c6bd"/>'),
  cake: svg('0 0 64 64', '<rect x="18" y="40" width="28" height="14" rx="2" fill="#f6efe4" stroke="#b49a7c" stroke-width="1.2"/><rect x="22" y="28" width="20" height="12" rx="2" fill="#f6efe4" stroke="#b49a7c" stroke-width="1.2"/><rect x="26" y="18" width="12" height="10" rx="2" fill="#f6efe4" stroke="#b49a7c" stroke-width="1.2"/><path d="M18 46c4 2 8 2 14 0s10-2 14 0M22 34c4 2 8 2 10 0s6-2 10 0" fill="none" stroke="#d6c4ab"/><circle cx="32" cy="15" r="3.4" fill="#f3e7e2" stroke="#d6c4ab" stroke-width=".6"/><circle cx="29" cy="16" r="2" fill="#e9c6bd"/><path d="M36 14l4-3" stroke="#8f9a73" stroke-width="1.4"/><rect x="14" y="54" width="36" height="2" rx="1" fill="#b49a7c"/>'),
};
const ICON_ORDER = ['car', 'home', 'carf', 'rings', 'cam', 'cake'];
function iconFor(title: string, i: number): string {
  const t = title.toLowerCase();
  if (/xuất phát|rước|đi đón/.test(t)) return IC.car;
  if (/về nhà|trở về|bắt đầu về/.test(t)) return IC.carf;
  if (/đến nhà|nhà cô dâu|nhà gái|đón khách|tư gia/.test(t)) return IC.home;
  if (/ảnh|chụp/.test(t)) return IC.cam;
  if (/tiệc|khai|dự|bánh/.test(t)) return IC.cake;
  if (/lễ|hôn|nhẫn|vu quy/.test(t)) return IC.rings;
  return IC[ICON_ORDER[i % ICON_ORDER.length]];
}

/** Hộp quà kem buộc nơ vải nâu nhạt, có nhành lá in bên hông. */
const BOX = svg(
  '0 0 170 179',
  `<path d="M22 70L85 92V176L22 152Z" fill="#efe6d8" stroke="#cbbba3" stroke-width=".8"/><path d="M148 70L85 92V176L148 152Z" fill="#e2d6c4" stroke="#cbbba3" stroke-width=".8"/><path d="M14 58L85 82L156 58L85 36Z" fill="#f7f1e7" stroke="#cbbba3" stroke-width=".8"/><path d="M14 58V70L85 94V82Z" fill="#ece2d3" stroke="#cbbba3" stroke-width=".6"/><path d="M156 58V70L85 94V82Z" fill="#ddd0bd" stroke="#cbbba3" stroke-width=".6"/><path d="M44 46L115 70V86L44 62Z" fill="#c8ab8c"/><path d="M126 46L55 70V86L126 62Z" fill="#b8997a" opacity=".9"/><path d="M50 66V150l10 4V70Z" fill="#c8ab8c"/><path d="M120 66V150l-10 4V70Z" fill="#b8997a"/><path d="M85 58C66 34 44 34 50 48C54 58 74 60 85 58ZM85 58C104 34 126 34 120 48C116 58 96 60 85 58Z" fill="#c8ab8c" stroke="#a88c6e" stroke-width=".8"/><circle cx="85" cy="58" r="5" fill="#b8997a"/><path d="M82 62L74 82M88 62L98 80" stroke="#c8ab8c" stroke-width="5" stroke-linecap="round"/><g transform="translate(124 140) rotate(-20)" opacity=".75"><path d="M0 0V-44" stroke="#8f9a73" stroke-width="1"/>${leaf(0, -10, 0.6, -45, '#a7b29b')}${leaf(0, -20, 0.6, 45, '#a7b29b')}${leaf(0, -30, 0.55, -45, '#a7b29b')}${leaf(0, -40, 0.5, 40, '#a7b29b')}</g>`
);
const mini = (c: string, rb: string) =>
  svg('0 0 40 40', `<rect x="6" y="14" width="28" height="22" rx="2" fill="${c}" stroke="#000" stroke-opacity=".1"/><rect x="4" y="10" width="32" height="7" rx="2" fill="${c}" stroke="#000" stroke-opacity=".12"/><rect x="18" y="10" width="5" height="26" fill="${rb}"/><path d="M20 10C14 2 8 4 11 8S18 10 20 10ZM20 10C26 2 32 4 29 8S22 10 20 10Z" fill="${rb}"/>`);
/** Các hộp quà nhỏ quanh hộp lớn: màu hộp, màu nơ, trái, trên, cỡ, góc nghiêng. */
const MINIS: [string, string, number, number, number, number][] = [
  ['#c7cfbd', '#f3efe8', 2, 4, 45, -22],
  ['#e6d4b0', '#fff', 190, 0, 50, 20],
  ['#bfc2c0', '#ede7df', 9, 118, 33, -18],
  ['#f4efe4', '#cdb89a', 208, 112, 30, 14],
  ['#b9c6c9', '#f2d8d6', 17, 168, 50, 8],
  ['#f0d4cc', '#fff', 51, 180, 30, -10],
  ['#8f6b55', '#eadbc6', 140, 172, 49, -14],
];

const JS = `<script>(function(){
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('[data-side]').forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-side');document.querySelectorAll('[data-side]').forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false')});document.querySelectorAll('[data-for]').forEach(function(p){p.hidden=p.getAttribute('data-for')!==k})})});
function dlg(id){var d=document.getElementById(id);if(d&&!d.open){if(d.showModal)d.showModal();else d.setAttribute('open','')}return d}
document.querySelectorAll('[data-dlg]').forEach(function(b){b.addEventListener('click',function(){dlg(b.getAttribute('data-dlg'))})});
document.querySelectorAll('.nm-dlg').forEach(function(d){d.addEventListener('click',function(e){if(e.target===d)d.close()});d.querySelectorAll('.x').forEach(function(x){x.addEventListener('click',function(){if(d.close)d.close();else d.removeAttribute('open')})})});
var s=document.querySelector('[data-sign]');if(s)s.addEventListener('click',function(){var d=dlg('nm-rsvp');var f=d&&d.querySelector('textarea');if(f)setTimeout(function(){f.scrollIntoView({block:'center'});f.focus()},250)});
document.querySelectorAll('[data-cf]').forEach(function(cf){
  var cards=[].slice.call(cf.querySelectorAll('button')),n=cards.length,cur=0,no=document.querySelector('[data-cf-no]');
  function lay(){cards.forEach(function(c,i){var o=i-cur;if(o>n/2)o-=n;if(o<-n/2)o+=n;var a=Math.abs(o),sg=o<0?-1:1,t,op;
    if(a===0){t='none';op=1}else if(a===1){t='translateX('+(sg*113)+'px) rotateY('+(-sg*56)+'deg) scale(.85)';op=.75}else if(a===2){t='translateX('+(sg*160)+'px) rotateY('+(-sg*80)+'deg) scale(.7)';op=.5}else{t='translateX('+(sg*230)+'px) rotateY('+(-sg*100)+'deg) scale(.6)';op=0}
    c.style.transform=t;c.style.opacity=op;c.style.zIndex=10-a;c.classList.toggle('on',a===0);c.tabIndex=a===0?0:-1});if(no)no.textContent=(cur+1)+' / '+n}
  function go(k){cur=(k+n)%n;lay()}
  cards.forEach(function(c,i){c.addEventListener('click',function(){if(i!==cur)go(i)})});
  var x0=null;cf.addEventListener('pointerdown',function(e){x0=e.clientX});cf.addEventListener('pointerup',function(e){if(x0===null)return;var dx=e.clientX-x0;x0=null;if(Math.abs(dx)>30)go(cur+(dx<0?1:-1))});
  cf.addEventListener('keydown',function(e){if(e.key==='ArrowRight')go(cur+1);if(e.key==='ArrowLeft')go(cur-1)});
  var hold=0;cf.addEventListener('pointerenter',function(){hold=1});cf.addEventListener('pointerleave',function(){hold=0});
  lay();if(n>1&&!reduce)setInterval(function(){if(!hold&&!document.hidden)go(cur+1)},4000);
});
})();</script>`;

/** Bỏ thoát ký tự để đưa chữ vào đường dẫn (rồi encodeURIComponent lại). */
const plain = (s: string) =>
  s.replace(/&#(\d+);/g, (_, n: string) => String.fromCharCode(Number(n))).replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/** Đường dẫn "Thêm vào lịch" Google Calendar, giờ Việt Nam, kéo dài 3 tiếng. */
function calLink(v: InviteView): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(v.iso);
  if (!m) return '';
  const p2 = (n: number) => String(n).padStart(2, '0');
  const end = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]) + 3, Number(m[5]));
  const start = `${m[1]}${m[2]}${m[3]}T${m[4]}${m[5]}00`;
  const endS = `${end.getFullYear()}${p2(end.getMonth() + 1)}${p2(end.getDate())}T${p2(end.getHours())}${p2(end.getMinutes())}00`;
  const text = encodeURIComponent(plain(`Đám cưới ${v.groom.name} & ${v.bride.name}`));
  const loc = encodeURIComponent(plain([v.venue, v.address].filter(Boolean).join(', ')));
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&amp;text=${text}&amp;dates=${start}/${endS}&amp;ctz=Asia/Ho_Chi_Minh${loc ? `&amp;location=${loc}` : ''}`;
}

/** Lời chúc mẫu đúng như bản gốc; chỉ hiện trên thiệp xem thử. */
const WISHES: [string, string, string][] = [
  ['Gia đình chú Tư', '09:00 12/9/2026', 'Chúc hai cháu bách niên giai lão, mãi yêu thương và nhường nhịn nhau.'],
  ['Nhóm bạn đại học', '20:30 11/9/2026', 'Hạnh phúc thật nhiều nhé! Hẹn gặp hai bạn ở tiệc cưới.'],
];

export function renderNauMocHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const g = v.groom;
  const b = v.bride;
  const q = photoQueue(v, [v.photos.hero]);
  const hero = v.photos.hero || q.next();
  const alb = q.take(10);
  const gbP = q.next() || hero;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const guest = v.guest === 'Quý Khách' || v.guest === 'bạn' ? 'Quý vị &amp; Gia đình' : v.guest;
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const lun = v.lunar ? `( ${v.lunar.replace(/^\(tức /, 'Nhằm ').replace(/\)$/, '')} )` : '';
  const par = (x: typeof g) => `${x.father ? `<p>Ông ${x.father}</p>` : ''}${x.mother ? `<p>Bà ${x.mother}</p>` : ''}`;
  const hasPar = !!(g.father || g.mother || b.father || b.mother);
  const ev = (title: string, t: string, side: string, place: string, addr: string, map: boolean) =>
    `<div class="nm-ev" data-anim="fadeInUp"${side ? ` data-for="${side}"` : ''}${side === 'trai' ? ' hidden' : ''}><h3>${title}</h3>${
      v.hasDate
        ? `${t ? `<p class="vl">Vào lúc</p><p class="tm">${t}</p>` : ''}<p class="dr"><span>${v.weekday}</span><b>${v.day}</b><span>Tháng ${v.month}</span></p><p class="yr">${v.yearStr}</p>${lun ? `<p class="lu">${lun}</p>` : ''}`
        : ''
    }${place ? `<p class="tai">Tại</p><p class="pl">${place}</p>` : ''}${addr ? `<p class="ad">${addr}</p>` : ''}${map && v.mapUrl ? `<a class="mp" href="${v.mapUrl}" target="_blank" rel="noopener">${PIN}Xem bản đồ</a>` : ''}</div>`;

  const rsvp = rsvpHtml(v)
    .replace('Họ và tên<input', 'Tên của bạn<input')
    .replace('<legend>Bạn là khách của</legend>', '<legend>Bạn là khách mời của</legend>')
    .replace('<legend>Bạn sẽ tham dự chứ?</legend>', '<legend>Bạn sẽ đến chứ?</legend>')
    .replace('/> Có, tôi sẽ tham dự', '/>Tôi sẽ đến')
    .replace('/> Tôi bận, rất tiếc không thể tham dự', '/>Rất tiếc, tôi không thể đến')
    .replace('/> Nhà trai', '/>Nhà trai')
    .replace('/> Nhà gái', '/>Nhà gái')
    .replace('<label>Lời chúc<textarea', '<label>Lời chúc gửi cô dâu chú rể<textarea')
    .replace('placeholder="Gửi lời chúc tới hai bạn"', 'placeholder="Để lại đôi lời chúc phúc"');

  const giftCards = v.gifts
    .map(
      (x) => `<div><p class="r">${x.label}</p>${x.owner ? `<p class="o">${x.owner}</p>` : ''}<span class="q">${x.qr ? `<img src="${x.qr}" alt="Mã QR chuyển khoản ${x.bank}" loading="lazy" />` : `<b>${x.number}</b>`}</span>${
        x.bank || x.number ? `<p class="bk">${x.bank}${x.bank ? ' · ' : ''}${x.number}</p>` : ''
      }${x.qr ? `<a href="${x.qr}" download target="_blank" rel="noopener">${DL}Lưu QR</a>` : `<button type="button" data-copy="${x.number}">Sao chép</button>`}</div>`
    )
    .join('');

  const leaves = Array.from({ length: 14 }, (_, i) => {
    const size = 18 + ((i * 5) % 13);
    const dur = 20 + ((i * 7) % 5);
    const c = ['#c9a77c', '#a8927f', '#d8c2a6', '#8e7b6d'][i % 4];
    return `<i class="lf" style="left:${(i * 37 + 3) % 96}%;width:${size}px;height:${size}px;animation-duration:${dur}s;animation-delay:${(-((i * 3.1) % dur)).toFixed(1)}s;--sw:${((i % 5) - 2) * 18}px">${LEAF(c)}</i>`;
  }).join('');

  const cal = monthTable(v, HEART('#f3efec'));
  const add = calLink(v);
  const schedule = v.schedule.length
    ? `<ol class="nm-tl">${v.schedule.map((s, i) => `<li data-anim="fadeInUp"><i>${iconFor(s.title, i)}</i><time>${s.time}</time><span>${s.title}</span></li>`).join('')}</ol>`
    : '';

  const body = `
<div class="intro nm-cv" data-cover aria-label="Bìa thiệp">
  ${leaves}
  <button type="button" class="all" data-open tabindex="-1" aria-hidden="true"></button>
  <div class="nm-cd">
    <span class="sp" style="left:-18px;top:-20px;rotate:25deg">${LIS}</span>
    <span class="sp" style="right:-18px;bottom:-20px;rotate:205deg">${LIS}</span>
    <span class="sl" aria-hidden="true">${HEART('#fff')}</span>
    <p class="n n1">${g.name}</p><span class="am">&amp;</span><p class="n">${b.name}</p>
    <p class="orn" aria-hidden="true">❦</p>
    ${v.hasDate ? `<p class="dt">${v.dayNum} tháng ${v.monthIndex + 1}, ${v.yearStr}</p>` : ''}
    <p class="k">Thân mời</p>
    <p class="g">${guest}</p>
    <button type="button" class="go" data-open aria-label="Mở thiệp của ${g.name} và ${b.name}">Mở thiệp<i aria-hidden="true"></i></button>
  </div>
</div>
${heartFallHtml('#a08676', 12)}
<div class="page">
  <section class="nm-hero"><div class="nm-in" style="height:100%">
    <span class="nm-fl" style="left:13px;top:-90px;width:195px;height:555px;opacity:.12;z-index:0">${EUC_FAINT}</span>
    <span class="nm-fl" style="left:-56px;top:195px;width:488px;height:481px;opacity:.04;z-index:0">${GARDEN}</span>
    <p class="ttl" data-anim="fadeInUp">The Wedding Of</p>
    <p class="nms" data-anim="fadeInUp"><span>${g.name}</span><b>&amp;</b><span>${b.name}</span></p>
    <div class="nm-pol" data-anim="zoomIn">${hero ? img(hero, alt, '', true) : '<span class="ph0"></span>'}<i class="nm-tape" aria-hidden="true"></i><span class="wx">${waxSeal('#d1b47f', '#9c7f4e', '#f1e3c2', SEAL_HEART, 'nmwx')}</span></div>
    <span class="nm-fl f sh" style="left:22px;top:349px;width:103px;height:238px">${LIS}</span>
  </div></section>
  <section class="nm-info nm-ppr">
    <span class="nm-fl f sh" style="left:-77px;top:528px;width:139px;height:275px;rotate:10.6deg;animation-duration:6s;animation-delay:.3s">${EUC}</span>
    <span class="nm-fl f sh" style="right:-49px;top:1482px;width:106px;height:245px;scale:-1 1;animation-duration:5.5s;animation-delay:.6s">${LIS}</span>
    <h2 class="nm-h2" data-anim="fadeInUp">Thông tin lễ cưới</h2>
    ${hasPar ? `<div class="nm-fam" data-anim="fadeInUp"><div><h3>Nhà trai</h3>${par(g)}</div><div><h3>Nhà gái</h3>${par(b)}</div></div>` : ''}
    <div class="nm-cp"><p class="n" data-anim="fadeInLeft">${g.name}</p><p class="r">${g.role}</p><p class="a" aria-hidden="true">&amp;</p><p class="n" data-anim="fadeInRight">${b.name}</p><p class="r">${b.role}</p></div>
    ${ceremony ? `<div class="nm-sw" role="tablist" aria-label="Xem lễ của nhà gái hoặc nhà trai"><button type="button" role="tab" data-side="gai" aria-selected="true">Nhà gái</button><button type="button" role="tab" data-side="trai" aria-selected="false">Nhà trai</button></div>` : ''}
    <div class="nm-iv" data-anim="zoomIn"><p class="k">Thân mời</p><p class="g">${guest}</p><p class="t">tham dự tiệc chung vui cùng gia đình chúng tôi</p></div>
    ${ceremony ? `${ev('Lễ Vu Quy', ceremony.time, 'gai', 'Tư gia nhà gái', '', false)}${ev('Lễ Thành Hôn', ceremony.time, 'trai', 'Tư gia nhà trai', '', false)}<span class="nm-orn" aria-hidden="true">❦</span>` : ''}
    ${ev('Tiệc Cưới', v.time, '', v.venue, v.address, true)}
    <button type="button" class="nm-btn" data-dlg="nm-rsvp">Xác nhận tham dự</button>
  </section>
  <section class="nm-dc">
    <h2 class="nm-h2" data-anim="fadeInUp">Dress code</h2><p>Trang phục dự tiệc</p>
    <div data-anim="fadeInUp" aria-label="Gợi ý màu trang phục: trắng, be, đỏ rượu"><i style="background:#fff;border:1px solid rgba(124,106,96,.19)"></i><i style="background:#d9c7b8"></i><i style="background:#8f1d2c"></i></div>
  </section>
  ${alb.length ? `<section class="nm-alb">
    <span class="nm-fl" style="left:137px;top:-45px;width:300px;height:493px;rotate:38deg;opacity:.1;z-index:0">${EUC_FAINT}</span>
    <h2 class="nm-h2" data-anim="fadeInUp">Album ảnh</h2>
    <div class="nm-cf" data-cf tabindex="0" role="region" aria-label="Album ảnh cưới, vuốt để xem">${alb.map((x, i) => `<button type="button" aria-label="Ảnh ${i + 1}">${img(x, `${alt} ${i + 1}`)}</button>`).join('')}</div>
    <p class="nm-no" data-cf-no>1 / ${alb.length}</p>
  </section>` : ''}
  ${cal || schedule ? `<section class="nm-sc nm-ppr">
    <span class="nm-fl f sh" style="left:267px;top:116px;width:139px;height:275px;rotate:-10.6deg;scale:-1 1;animation-duration:5.5s;animation-delay:.9s">${EUC}</span>
    <span class="nm-fl f sh" style="left:-70px;top:681px;width:106px;height:245px;animation-duration:6s;animation-delay:.2s">${LIS}</span>
    <h2 class="nm-h2" data-anim="fadeInUp">Lịch trình ngày cưới</h2>
    ${cal ? `<div class="nm-mc" data-anim="fadeInUp"><p class="mh">Tháng ${v.monthIndex + 1} / ${v.yearStr}</p>${cal}</div>${add ? `<a class="nm-add" href="${add}" target="_blank" rel="noopener">Thêm vào lịch</a>` : ''}` : ''}
    ${schedule}
  </section>` : ''}
  <section class="nm-gb">
    <span class="nm-fl" style="left:-179px;top:-71px;width:300px;height:471px;rotate:38deg;opacity:.07;z-index:0">${EUC_FAINT}</span>
    <h2 class="nm-h2" data-anim="fadeInUp">Sổ lưu bút</h2>
    <p>Ký tên và gửi lời chúc đến chúng tôi — chữ ký của bạn sẽ ở lại trên tấm ảnh này.</p>
    <div class="nm-gbc" data-anim="fadeInUp">
      <i class="nm-tape" aria-hidden="true"></i>
      <div class="ph">${gbP ? img(gbP, alt) : ''}${v.real ? '' : `<small>${WISHES.length} chữ ký</small><span class="sg" style="left:73px;top:151px">${sig(0)}</span><span class="sg" style="left:203px;top:318px">${sig(1)}</span>`}</div>
      <p>Để lại một nét chữ ký và đôi lời chúc phúc — mỗi chữ ký sẽ là một kỷ niệm trên tấm ảnh cưới.</p>
      <button type="button" class="nm-btn" data-sign>${PEN}Ký tên &amp; gửi lời chúc</button>
      ${v.real ? '' : `<p class="nm-wc">${WISHES.length} lời chúc</p>${WISHES.map(([n, d, m], i) => `<article class="nm-wi"><p class="h"><i>${sig(i + 1)}</i><strong>${n}</strong><time>${d}</time></p><p>${m}</p></article>`).join('')}`}
    </div>
    <span class="nm-fl f sh" style="left:278px;top:113px;width:92px;height:213px;animation-duration:6s;animation-delay:.4s">${LIS}</span>
  </section>
  ${v.gifts.length ? `<section class="nm-gf">
    <span class="nm-fl" style="left:-75px;top:0;width:525px;height:518px;opacity:.04;z-index:0">${GARDEN}</span>
    <h2 class="nm-h2" data-anim="fadeInUp">Hộp quà mừng</h2>
    <button type="button" class="nm-box" data-dlg="nm-gift" aria-label="Mở hộp quà mừng cưới">
      <span class="so" aria-hidden="true"></span>
      <span class="bx" aria-hidden="true">${BOX}</span>
      ${MINIS.map(([c, rb, l, t, s, r], i) => `<span class="mi" aria-hidden="true" style="left:${l}px;top:${t}px;width:${s}px;height:${s}px;--r:${r}deg;animation-delay:${(i * 0.35).toFixed(2)}s">${mini(c, rb)}</span>`).join('')}
      <span class="tw" aria-hidden="true" style="left:22px;top:12px">✦</span><span class="tw" aria-hidden="true" style="left:212px;top:45px;font-size:16px;animation-delay:.6s">✦</span><span class="tw" aria-hidden="true" style="left:4px;top:85px;font-size:14px;animation-delay:1.1s">✦</span><span class="tw" aria-hidden="true" style="left:224px;top:64px;font-size:14px;animation-delay:1.7s">✦</span>
      <span class="ht">Nhấn để mở</span>
    </button>
  </section>` : ''}
  <footer class="nm-ty">
    <span class="nm-fl" style="left:228px;top:21px;width:200px;height:333px;rotate:150deg;opacity:.08;z-index:0">${EUC_FAINT}</span>
    <h2 data-anim="fadeIn">Thank you</h2>
    <p data-anim="fadeInUp">Cảm ơn bạn đã dành tình cảm cho chúng mình! Sự hiện diện của bạn là món quà quý giá nhất, khiến ngày trọng đại của chúng mình thêm trọn vẹn và đáng nhớ.</p>
  </footer>
</div>
<dialog class="nm-dlg" id="nm-rsvp" aria-labelledby="nm-rsvp-t"><button type="button" class="x" aria-label="Đóng">✕</button><div class="nm-rs"><h3 id="nm-rsvp-t">Xác nhận tham dự</h3><p class="lead">Sự có mặt của bạn là niềm vui lớn của chúng tôi. Bạn vui lòng cho biết để chúng tôi chuẩn bị đón tiếp thật chu đáo.</p>${rsvp}</div></dialog>
${v.gifts.length ? `<dialog class="nm-dlg nm-gd" id="nm-gift" aria-labelledby="nm-gift-t"><button type="button" class="x" aria-label="Đóng">✕</button><header><h3 id="nm-gift-t">Hộp quà mừng</h3><p>Sự hiện diện của bạn là món quà quý giá nhất đối với chúng tôi</p></header><div class="nm-gl">${giftCards}</div></dialog>` : ''}
${JS}`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: NAU_MOC_ID });
}
