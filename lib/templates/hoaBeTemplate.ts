import type { WeddingConfig } from '../types';
import type { InviteView } from './shared';
import { buildView, documentHtml, HEART_PATH, img, photoQueue, rsvpHtml } from './shared';
import { FALL_CSS, heartFallHtml, PAPER, SAMPLE_WISHES } from './motdoiKit';

/**
 * Mẫu Hoa Be, dựng lại 1:1 theo mẫu "Hoa be" của motdoi.com.vn (đo ở khổ 375px, cao 8307px):
 * giấy ngà, đỏ rượu #8a2733 và nâu mận #69373d, hoa bìm bìm trắng ngà vẽ màu nước.
 * Bìa: hai cánh cổng giấy viền chỉ đôi, nhành hoa ở góc trên trái và góc dưới phải, hoa văn gấm ở giữa; thiệp tự mở
 * (hai cánh trượt sang hai bên). Trang: ảnh lớn có tên đôi và ngày; "Thư mời tham dự lễ cưới", tên khách, đếm ngược
 * bốn cột, "Một tình yêu được khắc trên tim", ảnh đứng; lịch tháng nền mận, ngày cưới trong tim trắng; thân mời, tên
 * đôi và "&" lớn, hai ảnh polaroid; hai họ; nút Nhà gái / Nhà trai đổi thẻ lễ (ngày lớn ở giữa, nhẫn cưới, "Chỉ
 * đường"); ảnh ngang "Timeline" và lịch trình có hình vẽ; sóng biển, thuyền, chim; Dresscode; "Our memories" nền
 * mận; Sổ Lưu Bút có khung ảnh chữ ký; lời chúc; "Will you attend?"; thẻ mã QR mừng cưới; ảnh cuối "Thank you".
 * Font: Playfair Display, Literata, Yeseva One, Inter giữ đúng bản gốc; FZ Manstein → Great Vibes.
 * Hoa, cổng, nhẫn, xe hoa, máy ảnh, bánh cưới, sóng biển và chữ ký mẫu đều tự vẽ bằng SVG.
 */
export const HOA_BE_ID = 'hoa-be';

const FONTS =
  'family=Playfair+Display:wght@400;500;600;700&family=Literata:ital,wght@0,400;0,600;1,400&family=Great+Vibes&family=Yeseva+One&family=Inter:wght@700';

const R = '#8a2733';

const CSS = `
:root{--r:${R};--rd:#6f2a31;--m:#69373d;--pf:'Playfair Display',serif;--li:'Literata',serif;--gv:'Great Vibes',cursive;--ye:'Yeseva One',serif;--g:rgba(155,107,47,.2)}
body{background:#fcfcfc;font-family:var(--li);color:var(--r)}
.page{max-width:430px;background:#fffdf8;box-shadow:0 0 42px rgba(59,20,24,.18)}
.hb-in{position:relative;width:375px;margin:0 auto}
.hb-ppr{background:#f7efe5 ${PAPER}}
.hb-fl{position:absolute;pointer-events:none}
.hb-fl svg{display:block;width:100%;height:100%;overflow:visible}
${FALL_CSS}
@keyframes hbPulse{0%{transform:scale(1)}12%{transform:scale(1.24)}24%{transform:scale(1.04)}36%{transform:scale(1.17)}52%,100%{transform:scale(1)}}
@keyframes hbMap{0%,100%{transform:scale(1);box-shadow:0 4.5px 10.7px rgba(155,107,47,.2)}50%{transform:scale(1.035);box-shadow:0 7px 19px rgba(138,39,51,.34)}}

/* Bìa: hai cánh cổng giấy */
.hb-gate{position:fixed;inset:0;z-index:70;transition:visibility 0s linear 3.3s}
.is-open .hb-gate{visibility:hidden;pointer-events:none}
.hb-gate .hb-h{position:absolute;top:0;bottom:0;width:50%;overflow:hidden;background:#fbf6ee ${PAPER};transition:transform 2.8s cubic-bezier(.45,0,.15,1) .35s}
.hb-gate .hb-l{left:0}
.hb-gate .hb-r{right:0}
.is-open .hb-gate .hb-l{transform:translateX(-100%)}
.is-open .hb-gate .hb-r{transform:translateX(100%)}
.hb-gate .hb-art{position:absolute;top:0;bottom:0;width:min(100vw,480px)}
.hb-gate .hb-l .hb-art{right:calc(min(100vw,480px)/-2)}
.hb-gate .hb-r .hb-art{left:calc(min(100vw,480px)/-2)}
.hb-art .f1,.hb-art .f2{position:absolute;border:1px solid rgba(139,104,66,.75)}
.hb-art .f1{inset:7px}
.hb-art .f2{inset:11px}
.hb-art .dt{position:absolute;width:4px;height:4px;border-radius:50%;background:#a8814f}
.hb-art .ln{position:absolute;left:50%;top:11px;bottom:11px;width:1px;margin-left:-.5px;background:rgba(122,88,52,.8)}
.hb-art .orn{position:absolute;left:50%;top:50%;width:52px;height:56px;margin:-28px 0 0 -26px;background:#faf4ea;border-radius:50%}
.hb-art .orn svg{width:100%;height:100%;display:block}
.hb-art .vt{position:absolute;left:4px;top:2px;width:138px;height:232px}
.hb-art .vb{position:absolute;right:4px;bottom:2px;width:138px;height:232px;transform:rotate(180deg)}
.hb-gate .hb-go{position:absolute;inset:0;z-index:2;border:0;background:none;cursor:pointer}

/* Ảnh lớn và thư mời */
.hb-hero{position:relative;height:1277px;background:#fffdf9;overflow:hidden}
.hb-hero .ph{position:absolute;left:0;right:0;top:0;height:563px;background:#f3eadf}
.hb-hero .ph img{width:100%;height:100%;object-fit:cover;display:block}
.hb-hero .ph::after{content:"";position:absolute;left:0;right:0;top:355px;height:213px;background:linear-gradient(rgba(0,0,0,0) 4%,rgba(0,0,0,.78))}
.hb-hero .pp{position:absolute;left:0;right:0;top:563px;bottom:9px}
.hb-hero .nm{position:absolute;z-index:2;left:0;right:0;top:405px;font-family:var(--pf);font-size:41px;line-height:41px;color:#fffdf9;white-space:nowrap}
.hb-hero .nm span{display:block;overflow:hidden;text-overflow:ellipsis}
.hb-hero .nm .g{padding-left:30px}
.hb-hero .nm .b{margin-top:6px;padding-left:47px}
.hb-hero .nm .b i{font-style:normal;font-weight:700;font-size:30.5px;margin-right:11px}
.hb-hero .dd{position:absolute;z-index:2;left:40px;top:522px;font-style:italic;font-size:17.9px;line-height:18px;color:#fffdf9}
.hb-hero .tx{position:absolute;z-index:2;left:0;right:0;top:588px;text-align:center}
.hb-hero h1{font-family:var(--pf);font-weight:500;font-size:19.6px;line-height:21.6px}
.hb-hero .gu{margin-top:18px;word-spacing:4px;font-family:var(--gv);font-size:25px;line-height:25px;padding:0 20px}
.hb-hero .ul{display:block;width:142px;height:2px;margin:13px auto 0;background:var(--r)}
.hb-hero .st{width:280px;margin:29px auto 0;font-family:var(--pf);font-size:15.2px;line-height:23.07px;text-transform:uppercase}
.hb-cd{display:grid;grid-template-columns:repeat(4,80px);justify-content:center;margin-top:19px}
.hb-cd>div{height:53px;padding-top:2px;border-left:1px solid rgba(138,39,51,.55)}
.hb-cd>div:first-child{border-left:0}
.hb-cd b{display:block;font-family:var(--pf);font-weight:400;font-size:26.8px;line-height:27px}
.hb-cd span{display:block;margin-top:6px;font-size:10px;line-height:10px;letter-spacing:1.4px;text-transform:uppercase;color:var(--rd)}
.hb-hero .qt{margin-top:15px;font-style:italic;font-size:12px;line-height:17.4px}
.hb-hero .fr{position:absolute;z-index:2;left:50%;top:896px;width:261px;height:325px;margin-left:-130px;background:#fffdf9;box-shadow:0 3.6px 3.6px rgba(0,0,0,.25)}
.hb-hero .fr img{width:100%;height:100%;object-fit:cover;display:block}

/* Lịch tháng */
.hb-cl{position:relative;height:330px;background:var(--m);color:#fffdf9;overflow:hidden}
.hb-cl h2{position:relative;padding-top:30px;font-family:var(--gv);font-weight:400;font-size:33.9px;line-height:42.9px;text-align:center}
.hb-mc{position:relative;width:346px;margin:16px auto 0}
.hb-mc .hd{display:grid;grid-template-columns:repeat(7,1fr);height:27px;background:#fffdf9}
.hb-mc .hd span{font-size:12px;line-height:27px;text-align:center;color:var(--r)}
.hb-mc .gd{display:grid;grid-template-columns:repeat(7,1fr);row-gap:13px;margin-top:13px}
.hb-mc .gd span{position:relative;height:23px;font-size:15.2px;line-height:23px;text-align:center}
.hb-mc .gd .on i{position:absolute;left:50%;top:50%;width:39px;height:39px;margin:-21px 0 0 -19.5px;color:#fffdf9;animation:hbPulse 1.4s ease-in-out infinite}
.hb-mc .gd .on i svg{width:100%;height:100%;display:block}
.hb-mc .gd .on b{position:relative;font-weight:400;color:var(--r)}

/* Thân mời */
.hb-iv{position:relative;height:604px;overflow:hidden}
.hb-iv .tx{position:relative;z-index:1;padding-top:35px;text-align:center;font-family:var(--pf)}
.hb-iv .k{font-size:17px;line-height:21px;text-transform:uppercase;padding:0 31px}
.hb-iv .k b{display:block;font-weight:700;font-size:24.1px;line-height:28.9px;margin:2px 0 2px}
.hb-iv .n{font-size:42.9px;line-height:43px;padding:0 9px;margin-top:3px}
.hb-iv .a{display:block;height:43px;font-size:73.2px;line-height:43px;color:rgba(138,39,51,.24)}
.hb-iv .pl{position:absolute;z-index:2;background:#fffdf9;box-shadow:0 3.6px 3.6px rgba(0,0,0,.24)}
.hb-iv .pl img{position:absolute;object-fit:cover;display:block;background:#e9dccd}
.hb-fam{position:relative;display:grid;grid-template-columns:169px 170px;justify-content:center;gap:8px;padding:0 0 77px;text-align:center}
.hb-fam>div+div{border-left:1px solid rgba(138,39,51,.6)}
.hb-fam h3{font-family:Inter,sans-serif;font-weight:700;font-size:17px;line-height:24.8px;margin-bottom:10px}
.hb-fam p{font-family:var(--pf);font-weight:500;font-size:13.4px;line-height:20px}

/* Thẻ lễ */
.hb-ev{position:relative;padding:15px 16px 50px;overflow:hidden}
.hb-sw{display:flex;width:176px;height:49px;margin:0 auto;padding:4px 5px;border-radius:88px;background:rgba(255,253,249,.7);border:1px solid var(--g)}
.hb-sw button{flex:1;height:40px;padding:0;white-space:nowrap;border:0;border-radius:88px;background:none;font:600 14px/16.8px var(--li);color:var(--r);cursor:pointer}
.hb-sw button[aria-selected=true]{background:var(--r);color:#fffdf9}
.hb-ev .cls{position:relative;display:block;width:166px;height:100px;margin:4px auto 1px}
.hb-ev .cls svg{width:100%;height:100%;display:block}
.hb-card{position:relative;z-index:1;margin-top:7px;padding:14px 10px 18px;border-radius:14.3px;border:1px solid var(--g);background:rgba(255,253,249,.18);box-shadow:0 8.9px 25px rgba(155,107,47,.08);text-align:center}
.hb-card[hidden]{display:none}
.hb-card h3{font-family:var(--ye);font-weight:400;font-size:19.6px;line-height:24.5px;text-transform:uppercase}
.hb-card .at{margin-top:4px;font-family:var(--ye);font-size:13px;line-height:19.5px}
.hb-card .dr{display:grid;grid-template-columns:111px 80px 111px;align-items:center;justify-content:center;margin-top:19px;font-family:var(--ye)}
.hb-card .dr span{font-size:12px;line-height:15px}
.hb-card .dr strong{display:block;margin-top:2px;font-weight:400;font-size:15.2px;line-height:19px}
.hb-card .dr p{height:53px;font-size:56.3px;line-height:53px;border-left:1px solid rgba(138,39,51,.6);border-right:1px solid rgba(138,39,51,.6)}
.hb-card .lu{margin-top:7px;font-style:italic;font-size:12px;line-height:16.2px}
.hb-card .rg{display:block;width:85px;height:85px;margin:7px auto 0}
.hb-card .rg svg{width:100%;height:100%;display:block}
.hb-card .ad{margin:6px 6px 0;font-style:italic;font-size:12px;line-height:16.2px}
.hb-card .ad b{font-weight:600;font-style:normal}
.hb-card a{display:flex;align-items:center;justify-content:center;gap:8px;width:168px;height:36px;margin:17px auto 0;border-radius:12.5px;background:var(--r);font:700 13px/19.5px var(--pf);color:#fffdf9;text-decoration:none;box-shadow:0 4.5px 10.7px rgba(155,107,47,.2);animation:hbMap 1.35s ease-in-out 3}
.hb-card a svg{width:14px;height:14px}

/* Lịch trình */
.hb-tl{position:relative;overflow:hidden;background:#fffdf9}
.hb-tl .bn{position:relative;z-index:1;height:338px;background:#e6d8c7}
.hb-tl .bn img{width:100%;height:100%;object-fit:cover;display:block}
.hb-tl .bn::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(rgba(45,17,20,.03),rgba(45,17,20,.1))}
.hb-tl .bd{position:absolute;z-index:2;left:0;right:0;bottom:0;height:90px;background:rgba(235,232,226,.42);-webkit-backdrop-filter:blur(1.5px);backdrop-filter:blur(1.5px)}
.hb-tl .bd h2{padding-top:18px;font-family:var(--gv);font-weight:400;font-size:38.4px;line-height:38.4px;color:#fffdf9;text-align:center}
.hb-tl .pp{position:absolute;left:0;right:0;bottom:0}
.hb-tl ol{position:relative;z-index:1;list-style:none;width:375px;margin:0 auto;padding:42px 0 0}
.hb-tl li{position:relative;display:grid;grid-template-columns:150px 1fr;align-items:center;height:65px;margin-bottom:8.3px}
.hb-tl li i{position:absolute;left:24px;top:0;width:67px;height:65px}
.hb-tl li i svg{width:100%;height:100%;display:block}
.hb-tl time{padding-right:9px;text-align:right;font-size:16.1px;line-height:16px}
.hb-tl li span{padding:0 10px 0 8px;font-family:var(--pf);font-weight:700;font-size:14.3px;line-height:17px;text-transform:uppercase}
.hb-tl .wv{position:relative;display:block;height:188px;margin-top:-41px;opacity:.95}
.hb-tl .wv svg{width:100%;height:100%;display:block}
.hb-dc{position:relative;padding:0 0 61px;text-align:center}
.hb-dc h3{font-family:var(--gv);font-weight:400;font-size:33px;line-height:33px}
.hb-dc div{display:flex;justify-content:center;gap:11px;margin-top:19px}
.hb-dc i{width:56px;height:56px;border-radius:50%;border:1px solid rgba(255,255,255,.42);box-shadow:0 3.6px 3.6px rgba(0,0,0,.25)}
.hb-dc i:first-child{border-color:rgba(24,24,27,.28)}

/* Album */
.hb-al{position:relative;padding:16px 0 59px;background:var(--m);color:#fffdf9}
.hb-al h2{display:flex;align-items:center;gap:22px;padding:0 30px 0 12px;font-family:var(--gv);font-weight:400;font-size:33px;line-height:33px;white-space:nowrap}
.hb-al h2::after{content:"";flex:1;height:1px;background:rgba(255,253,249,.85)}
.hb-al .ds{width:320px;margin:41px auto 0;font-size:12px;line-height:19.44px;letter-spacing:.89px;text-align:center}
.hb-al .gr{display:grid;grid-template-columns:171px 165px;gap:14px;justify-content:center;margin-top:65px}
.hb-al .gr span{display:block;height:213px;background:#fffdf9;box-shadow:0 3px 8px rgba(0,0,0,.18)}
.hb-al .gr img{width:100%;height:100%;object-fit:cover;display:block}
.hb-al .gr .w{grid-column:1/-1;height:221px;margin-bottom:4px}
.hb-al .gr .t{display:grid;grid-template-columns:215px 122px;grid-column:1/-1;gap:14px 13px;margin-bottom:-6px}
.hb-al .gr .t span{height:203px}
.hb-al .gr .t span:first-child{grid-row:span 2;height:420px}
.hb-al .gr .o{grid-column:1/-1;height:260px}

/* Sổ lưu bút */
.hb-gb{position:relative;padding:34px 17px 48px;overflow:hidden}
.hb-gb .k{position:relative;font-family:var(--pf);font-weight:700;font-size:10px;line-height:15px;letter-spacing:2px;text-transform:uppercase;text-align:center}
.hb-gb h2{position:relative;margin-top:7px;font-family:var(--gv);font-weight:400;font-size:45.5px;line-height:45.5px;text-align:center}
.hb-gb .ds{position:relative;margin:15px 12px 0;font-style:italic;font-size:12px;line-height:18.6px;text-align:center}
.hb-bx{position:relative;margin-top:21px;border-radius:16px;border:1px solid rgba(155,107,47,.22);background:rgba(255,253,249,.58);box-shadow:0 12.5px 37.5px rgba(111,42,49,.14);overflow:hidden}
.hb-bx .hd{display:flex;align-items:center;justify-content:space-between;height:41px;padding:0 13px 0 14px;background:rgba(255,253,249,.64);border-bottom:1px solid rgba(155,107,47,.14)}
.hb-bx .hd strong{display:flex;align-items:center;gap:7px;font-family:var(--pf);font-weight:700;font-size:12px;line-height:18px;color:var(--rd)}
.hb-bx .hd strong svg{width:14px;height:14px}
.hb-bx .hd strong.s{font-family:var(--gv);font-weight:400;font-size:21.4px;line-height:32px}
.hb-bx .hd small{font-family:var(--pf);font-style:italic;font-size:10px;color:rgba(111,42,49,.75)}
.hb-bx .pic{position:relative;height:509px;background:#f7eee4;border-bottom:1px solid rgba(155,107,47,.16)}
.hb-bx .pic>img{width:100%;height:100%;object-fit:cover;display:block}
.hb-bx .pic::after{content:"";position:absolute;inset:9px;border:1px solid rgba(255,253,249,.85);pointer-events:none}
.hb-bx .pic .sg{position:absolute;width:29px;height:17px;filter:drop-shadow(0 1px 1px rgba(15,31,52,.42))}
.hb-bx .pic .sg svg{width:100%;height:100%;display:block}
.hb-bx .pic a{position:absolute;z-index:1;right:13px;bottom:13px;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;border:1px solid rgba(155,107,47,.24);background:rgba(255,253,249,.9);box-shadow:0 2.7px 7.1px rgba(111,42,49,.16);color:var(--rd)}
.hb-bx .pic a svg{width:13px;height:13px}
.hb-bx .bt{padding:12px 13px 15px}
.hb-bt{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;height:40px;border:0;border-radius:8.9px;background:var(--r);box-shadow:0 5.4px 12.5px rgba(111,42,49,.18);font:400 16px/24px var(--li);letter-spacing:.96px;color:#fffdf9;cursor:pointer}
.hb-bt svg{width:16px;height:16px}
.hb-bx.wl{margin-top:19px;background:rgba(255,253,249,.52);box-shadow:0 8.9px 26.8px rgba(111,42,49,.1);padding-bottom:12px}
.hb-bx.wl .hd{height:56px;padding:0 13px 0 15px}
.hb-wi{margin:12px 11px 0;padding:12px 13px 10px 14px;border-radius:8.9px;border:1px solid rgba(155,107,47,.16);border-left:3px solid rgba(190,150,96,.55);background:rgba(255,253,249,.67);box-shadow:0 4.5px 12.5px rgba(111,42,49,.06)}
.hb-wi .h{display:flex;align-items:center;gap:10px;height:34px}
.hb-wi .h i{width:58px;height:34px}
.hb-wi .h i svg{width:100%;height:100%;display:block}
.hb-wi .h strong{flex:1;font-family:var(--pf);font-weight:500;font-size:12px}
.hb-wi .h time{align-self:flex-start;font-style:italic;font-size:10px;color:rgba(111,42,49,.72)}
.hb-wi p{margin-top:8px;padding-top:8px;border-top:1px dashed var(--g);font-family:var(--pf);font-weight:500;font-size:13px;line-height:20.8px;color:var(--rd)}

/* Hồi âm */
.hb-rs{position:relative;padding:43px 40px 60px;background:linear-gradient(rgba(255,253,249,.52),rgba(247,239,229,.9));overflow:hidden}
.hb-rs h2{position:relative;font-family:var(--gv);font-weight:400;font-size:38.4px;line-height:38.4px;text-align:center}
.hb-rs .ds{position:relative;margin-top:15px;font-style:italic;font-size:12px;line-height:18.6px;text-align:center}
.hb-rs .rsvp{position:relative;gap:19px;max-width:295px;margin:20px auto 0}
.hb-rs .rsvp h3{display:none}
.hb-rs .rsvp label{font-size:0;gap:0}
.hb-rs .rsvp input[type=text],.hb-rs .rsvp textarea{height:41px;padding:0 13px;border-radius:7.1px;border:1px solid rgba(155,107,47,.28);background:rgba(255,253,249,.78);font:400 16px var(--li);color:var(--r)}
.hb-rs .rsvp textarea{height:64px;padding:9px 13px;resize:none;font-size:14px}
.hb-rs .rsvp input::placeholder,.hb-rs .rsvp textarea::placeholder{color:rgba(138,39,51,.6)}
.hb-rs [data-guests]{display:flex;align-items:center;justify-content:space-between;height:46px;padding:0 9px 0 12px;border-radius:8.9px;border:1px solid rgba(155,107,47,.18);background:rgba(255,253,249,.62);font-size:12px}
.hb-rs [data-guests][hidden]{display:none}
.hb-stp{display:flex;align-items:center;gap:9px}
.hb-stp button{display:grid;place-items:center;width:26px;height:26px;border:0;border-radius:50%;background:var(--r);color:#fffdf9;font-size:17px;line-height:1;cursor:pointer}
.hb-stp button:first-child{opacity:.4}
.hb-stp output{min-width:12px;text-align:center;font-weight:700;font-size:12px}
.hb-ab{display:grid;grid-template-columns:1fr 1fr;gap:11px}
.hb-rs .rsvp .hb-ab button{display:flex;align-items:center;justify-content:center;gap:8px;height:43px;padding:0;border-radius:8.9px;border:1px solid rgba(155,107,47,.35);background:rgba(255,253,249,.82);font:700 12px/18px var(--pf);color:var(--r);cursor:pointer}
.hb-rs .rsvp .hb-ab button svg{width:14px;height:14px}
.hb-rs .rsvp-status{margin-top:-8px}

/* Mừng cưới */
.hb-gq{position:relative;padding:28px 14px 56px;background:linear-gradient(rgba(255,253,249,.08),rgba(240,230,215,.5)) #f7efe5}
.hb-gc{display:flex;align-items:center;gap:8px;min-height:147px;margin:0 auto 14px;max-width:347px;padding:9px;border-radius:16px;border:1px solid rgba(138,39,51,.18);background:rgba(255,253,249,.12);box-shadow:0 6.25px 19.6px rgba(78,32,37,.16)}
.hb-gc .qr{flex:none;display:grid;place-items:center;width:129px;height:129px;border-radius:11.6px;background:rgba(255,253,249,.66);overflow:hidden}
.hb-gc .qr img{width:100%;height:100%;object-fit:cover;display:block}
.hb-gc .qr b{padding:8px;font-family:var(--pf);font-size:14px;line-height:1.4;word-break:break-all;text-align:center}
.hb-gc .in{flex:1;text-align:center}
.hb-gc strong{display:block;padding-bottom:8px;margin:0 2px;border-bottom:1px solid rgba(138,39,51,.35);font-family:var(--pf);font-weight:400;font-size:17px;line-height:20px}
.hb-gc p{margin-top:9px;font-size:12px;line-height:14.4px;letter-spacing:.24px}
.hb-gc a,.hb-gc button{display:inline-flex;align-items:center;justify-content:center;gap:7px;width:104px;height:36px;margin-top:9px;border-radius:999px;border:1px solid rgba(138,39,51,.35);background:rgba(255,253,249,.78);font:600 12px/12px var(--pf);color:var(--r);text-decoration:none;cursor:pointer}
.hb-gc a svg,.hb-gc button svg{width:13px;height:13px}
.hb-gq .nt{margin:12px 8px 0;font-style:italic;font-size:12px;line-height:17.4px;color:rgba(138,39,51,.82);text-align:center}

/* Lời cảm ơn */
.hb-ft{position:relative;height:385px;background:#e1d3c3;overflow:hidden}
.hb-ft>img{width:100%;height:100%;object-fit:cover;display:block}
.hb-ft::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(rgba(0,0,0,0) 52%,rgba(0,0,0,.08))}
.hb-ft .bd{position:absolute;z-index:2;left:0;right:0;bottom:0;height:128px;padding:7px 25px 0;background:rgba(0,0,0,.45);color:#fffdf9;text-align:center}
.hb-ft h2{font-family:var(--gv);font-weight:400;font-size:33.9px;line-height:34px}
.hb-ft p{margin-top:7px;font-style:italic;font-size:12px;line-height:16.56px}
.hb-ft small{display:block;margin-top:4px;font-family:var(--pf);font-size:11px;line-height:16.5px;letter-spacing:.88px}
`;

/* ------------------------------------------------------------------ */
/* Hình vẽ hoa bìm bìm (hoa be) trắng ngà, lá xanh xám, tua cuốn vàng   */
/* ------------------------------------------------------------------ */

const ST = '#b8955a';
/** Hoa loa kèn nở: tràng hoa xoè mép lượn, họng vàng, đài xanh. */
const flower = (x: number, y: number, rot: number, s: number) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0C-3-3-9-6-13-13C-15.5-17-13.4-21.6-9.4-21C-7.6-24.4-3.4-24.8-1-22.4C1.8-25.4 6.6-24.6 8-21.2C12-21.6 15.2-17.6 13.4-13.2C10.6-7.2 4.4-3 0 0Z" fill="#fcf7ee" stroke="#c4a57c" stroke-width=".7"/><path d="M0 0C-2-5-5-10-9-15M0 0C-.6-6-1-13-1.2-20M0 0C1.8-5 4.2-10 7.6-16.6" fill="none" stroke="#dcc39c" stroke-width=".5"/><path d="M0 0C-2.6-4-3.6-8.6-2-13C.4-10.6 2.4-7 2.2-2.6Z" fill="#ecc566" opacity=".8"/><path d="M-6.6-17.6C-3.4-19 .8-19.4 4.6-18" fill="none" stroke="#e7d7bb" stroke-width=".8"/><path d="M-2.4 1.6C-1.6 4.2 1.6 4.2 2.4 1.6L0-1.6Z" fill="#9aa072"/></g>`;
/** Nụ hoa thuôn. */
const bud = (x: number, y: number, rot: number, s: number) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0C-3.4-4-3.6-10 0-15C3.6-10 3.4-4 0 0Z" fill="#f6eedf" stroke="#c4a57c" stroke-width=".6"/><path d="M0 0C-2.6-2-3-5-2.4-7C-.8-5 .8-5 2.4-7C3-5 2.6-2 0 0Z" fill="#a3a77c"/></g>`;
/** Lá tim nhọn, gân giữa. */
const leaf = (x: number, y: number, rot: number, s: number) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0C4.4-2 8.4-8 6.4-15C5.2-18.4 2.2-20.4 0-22.6C-2.2-20.4-5.2-18.4-6.4-15C-8.4-8-4.4-2 0 0Z" fill="#b9ba96" stroke="#8b8e64" stroke-width=".6"/><path d="M0-.5V-19.5M0-7L3.6-10.6M0-12L-3.4-15" fill="none" stroke="#8b8e64" stroke-width=".45"/></g>`;
/** Tua cuốn vàng. */
const curl = (x: number, y: number, rot: number, s: number) =>
  `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" d="M0 0C4-3 9-1 9 3S4 8 2 5 4 1 6 2.6" fill="none" stroke="${ST}" stroke-width=".9" stroke-linecap="round"/>`;
const stem = (d: string, w = 1.2) => `<path d="${d}" fill="none" stroke="${ST}" stroke-width="${w}" stroke-linecap="round"/>`;
const svg = (vb: string, inner: string) => `<svg viewBox="${vb}" aria-hidden="true" focusable="false">${inner}</svg>`;

/** Nhành hoa dài chéo góc (dùng cho các góc trang). */
const SPRAY = svg(
  '0 0 200 200',
  stem('M12 192C38 172 48 140 76 118S132 86 146 56 172 20 190 10') +
    stem('M76 118C70 104 72 92 82 84', 0.8) +
    stem('M146 56C156 54 164 58 168 66', 0.8) +
    [
      leaf(28, 176, -130, 1), leaf(40, 160, 60, 0.9), leaf(54, 140, -120, 1.1), leaf(66, 128, 70, 0.8), leaf(98, 104, -110, 1),
      leaf(118, 92, 60, 1.1), leaf(140, 70, -100, 0.9), leaf(160, 36, 70, 0.8), leaf(176, 20, -80, 0.7),
    ].join('') +
    curl(20, 186, 200, 1) + curl(84, 84, -30, 1) + curl(168, 66, 30, 0.9) + curl(186, 12, -40, 0.8) +
    flower(76, 118, -40, 1.5) + flower(146, 56, 20, 1.25) + flower(108, 98, 40, 1.1) + bud(190, 10, 40, 0.9) + bud(44, 156, -60, 0.9) + bud(124, 76, 70, 0.8),
);
/** Bó hoa tròn: năm bông và lá. */
const CLUSTER = svg(
  '0 0 166 100',
  stem('M83 96C80 80 72 64 60 52M83 96C88 78 100 62 114 52M83 96C84 78 84 60 82 40', 1) +
    leaf(52, 70, -70, 1.1) + leaf(116, 72, 70, 1.1) + leaf(40, 50, -100, 0.9) + leaf(128, 50, 100, 0.9) + leaf(70, 86, -40, 0.8) + leaf(98, 86, 40, 0.8) +
    curl(30, 40, 180, 1) + curl(136, 38, 0, 1) +
    flower(60, 54, -45, 1.4) + flower(110, 54, 45, 1.4) + flower(84, 44, 0, 1.6) + flower(72, 72, -100, 1.1) + flower(98, 72, 100, 1.1) +
    bud(46, 30, -40, 0.9) + bud(122, 28, 40, 0.9),
);
/** Nhành hoa dọc của bìa: từ mép trên chạy xuống dọc mép trái. */
const GATE_VINE = svg(
  '0 0 138 232',
  stem('M126 6C110 16 98 18 84 30S60 56 46 70 22 92 20 120 26 160 18 190 10 220 14 228') +
    stem('M84 30C92 34 98 30 100 22', 0.8) +
    [leaf(118, 10, -60, 0.9), leaf(104, 18, 100, 1), leaf(70, 40, -150, 1), leaf(58, 56, 40, 0.9), leaf(36, 84, -130, 1.1), leaf(24, 108, 60, 0.9), leaf(26, 140, -120, 1), leaf(20, 168, 70, 0.9), leaf(16, 196, -110, 0.8)].join('') +
    curl(100, 22, -60, 1) + curl(14, 226, 120, 1.1) + curl(30, 76, 160, 0.9) +
    flower(84, 30, 30, 1.6) + flower(46, 70, -30, 1.4) + flower(22, 130, -70, 1.5) + flower(28, 178, 60, 1.1) + bud(128, 6, 60, 0.9) + bud(12, 156, -80, 0.8),
);
/** Hoa văn gấm ở giữa bìa: bốn cánh và móc cuộn đối xứng. */
const ORNAMENT = svg(
  '-26 -28 52 56',
  `<g fill="#9c6d3c">${[0, 90, 180, 270]
    .map(
      (a) =>
        `<g transform="rotate(${a})"><path d="M0-4C3.2-8 2.6-15 0-20C-2.6-15-3.2-8 0-4Z"/><path d="M1.6-6C7-8.6 12-6 11.6-1.6C11.4 1.2 8.6 2 7.4 0C9 .2 9.6-1.6 8.6-2.8C7-4.4 3.6-4 1.6-6Z"/><path d="M-1.6-6C-7-8.6-12-6-11.6-1.6C-11.4 1.2-8.6 2-7.4 0C-9 .2-9.6-1.6-8.6-2.8C-7-4.4-3.6-4-1.6-6Z"/></g>`,
    )
    .join('')}<circle r="2.6"/><circle cy="-23.5" r="1.6"/><circle cy="23.5" r="1.6"/><circle cx="-23" r="1.3"/><circle cx="23" r="1.3"/></g>`,
);

/** Hai nhẫn cưới vàng chạm hoa văn. */
const RINGS = svg(
  '0 0 85 85',
  `<defs><linearGradient id="hb-au" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3dfa6"/><stop offset=".45" stop-color="#c9a056"/><stop offset=".7" stop-color="#e9cf8c"/><stop offset="1" stop-color="#9c7535"/></linearGradient></defs><g fill="none" stroke-linecap="round"><ellipse cx="33" cy="44" rx="22" ry="25" transform="rotate(-24 33 44)" stroke="url(#hb-au)" stroke-width="7"/><ellipse cx="33" cy="44" rx="22" ry="25" transform="rotate(-24 33 44)" stroke="#8d6a2e" stroke-width=".6" opacity=".6"/><ellipse cx="53" cy="49" rx="21" ry="23" transform="rotate(18 53 49)" stroke="url(#hb-au)" stroke-width="7"/><ellipse cx="53" cy="49" rx="21" ry="23" transform="rotate(18 53 49)" stroke="#8d6a2e" stroke-width=".6" opacity=".6"/><path d="M40 70C44 72 50 72 56 70M24 24C28 20 34 19 38 20" stroke="#fff6dc" stroke-width="1.2" opacity=".8"/><path d="M62 30c2 2 2 5 0 7M68 44c2 1 3 4 2 6" stroke="#8d6a2e" stroke-width=".8"/></g>`,
);

/** Biểu tượng lịch trình: nét nâu vàng trên nền kem như tranh khắc. */
const IC = (inner: string) => svg('0 0 67 65', `<g fill="#f8f0e2" stroke="#a7834f" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round">${inner}</g>`);
const ROSES = (x: number, y: number) =>
  `<g fill="#efd9b8" stroke="#b48a52" stroke-width=".7"><circle cx="${x}" cy="${y}" r="3"/><circle cx="${x + 5}" cy="${y + 1}" r="2.6"/><circle cx="${x - 5}" cy="${y + 1}" r="2.6"/></g><path d="M${x - 9} ${y + 3}l4-1M${x + 9} ${y + 3}l-4-1" stroke="#8e936b"/>`;
const TL_ICONS = [
  // Xe hoa nhìn ngang
  IC(`<path d="M6 42V35C6 32 9 31 13 30L19 22C21 20 23 19 27 19H42C46 19 49 21 51 24L55 30C60 31 62 33 62 36V42Z"/><path d="M21 29L25 23H33V29ZM36 23H43C45 23 47 25 48 29H36Z" fill="#fff"/><circle cx="17" cy="43" r="5.5"/><circle cx="51" cy="43" r="5.5"/><circle cx="17" cy="43" r="2"/><circle cx="51" cy="43" r="2"/><path d="M6 36H62"/>${ROSES(34, 34)}`),
  // Cổng nhà cô dâu
  IC(`<path d="M6 20L33 8L61 20Z"/><path d="M8 20H59V24H8Z"/><path d="M11 24V56M56 24V56M18 24V56M49 24V56"/><path d="M22 56V34C22 30 27 28 33.5 28S45 30 45 34V56Z" fill="#fff"/><path d="M33.5 28V56M26 40H31M36 40H41"/><path d="M4 56H63"/><path d="M10 14L4 16M57 14L63 16"/>${ROSES(33.5, 22)}`),
  // Xe hoa nhìn thẳng
  IC(`<path d="M12 48V34L17 22C18 19 21 18 24 18H43C46 18 49 19 50 22L55 34V48Z"/><path d="M19 32L22 24H45L48 32Z" fill="#fff"/><path d="M12 40H55"/><circle cx="18" cy="38" r="3"/><circle cx="49" cy="38" r="3"/><path d="M26 42H41"/><rect x="13" y="48" width="8" height="7" rx="2"/><rect x="46" y="48" width="8" height="7" rx="2"/>${ROSES(33.5, 14)}`),
  // Nhẫn
  RINGS,
  // Máy ảnh có hoa
  IC(`<rect x="8" y="22" width="50" height="32" rx="4"/><path d="M22 22L26 15H40L44 22"/><circle cx="33" cy="38" r="10" fill="#fff"/><circle cx="33" cy="38" r="6"/><circle cx="31" cy="36" r="1.6" fill="#a7834f"/><rect x="12" y="25" width="7" height="4" rx="1"/>${ROSES(52, 18)}`),
  // Bánh cưới ba tầng
  IC(`<rect x="24" y="20" width="19" height="10" rx="1.5"/><rect x="19" y="30" width="29" height="11" rx="1.5"/><rect x="14" y="41" width="39" height="12" rx="1.5"/><path d="M10 54H57"/><path d="M19 35C23 37 27 37 33.5 35S44 33 48 35M14 46C20 48 27 48 33.5 46S46 44 53 46" fill="none"/><path d="M33.5 20V12"/>${ROSES(33.5, 11)}`),
];

/** Sóng biển màu sepia, thuyền buồm và đàn chim (cuối lịch trình). */
const WAVES = svg(
  '0 0 375 188',
  `<g fill="none" stroke="#8e7a5e" stroke-width="1.2" stroke-linecap="round"><path d="M318 32c4-5 9-6 13-3 4-4 10-5 14-1"/><path d="M300 58c3-3 6-3 8-1 2-2 5-2 7 0M276 74c2-2 5-2 6 0 2-2 4-2 6 0M256 86c2-2 4-2 5 0 1-2 3-2 5 0M240 96c2-2 4-2 5 0 1-2 3-2 4 0M290 90c2-2 4-2 5 0 1-2 3-2 4 0"/></g>
<path d="M48 112V82L66 110Z" fill="#efe4d2" stroke="#8e7a5e" stroke-width=".9"/><path d="M46 112V86L34 110Z" fill="#e5d6bd" stroke="#8e7a5e" stroke-width=".8"/><path d="M28 113H72L66 120H34Z" fill="#9b7a52"/>
<path d="M0 132C30 124 52 118 86 124S140 140 178 132 236 112 268 118 324 136 375 124V188H0Z" fill="#e8dcc6"/>
<path d="M0 140C22 136 40 128 60 132S92 150 120 146 160 126 192 128 230 146 262 142 300 124 330 128 360 140 375 138V188H0Z" fill="#d8c3a0"/>
<path d="M0 150C26 146 44 152 66 158S110 156 140 150 196 160 228 162 280 150 310 152 352 162 375 158V188H0Z" fill="#c4a77c"/>
<path d="M0 164C30 160 60 170 96 170S160 160 196 166 270 176 310 170 360 166 375 168V188H0Z" fill="#a98a5e"/>
<g fill="none" stroke="#fffaf0" stroke-width="1.4" stroke-linecap="round" opacity=".9"><path d="M10 138c10-6 22-8 30-2M70 134c12-8 30-8 40 2c-6-2-12 0-14 4M150 132c12-8 26-8 36 0M210 140c10-8 26-10 36-2c-6-1-10 2-12 5M290 130c12-7 28-6 36 2M336 140c8-6 20-6 28 0"/><path d="M30 156c8-4 18-4 24 2M120 154c10-6 22-6 30 0M250 160c10-5 22-4 28 2"/></g>
<path d="M0 182C60 176 130 186 200 180S320 178 375 182V188H0Z" fill="#8e7250"/>`,
);

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const ico = (d: string, sw = 2) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const PEN = ico('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>', 1.8);
const PIN = ico('<path d="M12 22s7-7.2 7-12.4A7 7 0 0 0 5 9.6C5 14.8 12 22 12 22z"/><circle cx="12" cy="9.6" r="2.6"/>');
const DL = ico('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>');
const CHECK = ico('<path d="M5 12.5l4.5 4.5L19 7.5"/>');
const CROSS = ico('<path d="M6 6l12 12M18 6L6 18"/>');
/** Chữ ký mẫu nguệch ngoạc. */
const sig = (k: number) =>
  svg('0 0 58 34', `<path d="M3 ${18 + k}C8 10 11 24 16 16S23 12 27 18s7 4 10-2 6-3 8 1 4 1 9-4" fill="none" stroke="#1f2a37" stroke-width="1.3" stroke-linecap="round"/>`);

const JS = `<script>(function(){
var root=document.documentElement;
setTimeout(function(){var b=document.querySelector('.hb-gate [data-open]');if(b&&!root.classList.contains('is-open'))b.click()},700);
document.querySelectorAll('[data-side]').forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-side');document.querySelectorAll('[data-side]').forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false')});document.querySelectorAll('[data-for]').forEach(function(p){p.hidden=p.getAttribute('data-for')!==k})})});
document.querySelectorAll('.hb-stp').forEach(function(s){var o=s.querySelector('output'),h=s.querySelector('input');function set(n){n=Math.max(1,Math.min(10,n));o.textContent=n;h.value=n}s.querySelector('[data-dec]').addEventListener('click',function(){set(+h.value-1)});s.querySelector('[data-inc]').addEventListener('click',function(){set(+h.value+1)});var f=s.closest('form');if(f)f.addEventListener('reset',function(){setTimeout(function(){set(1)})})});
document.querySelectorAll('[data-att]').forEach(function(b){b.addEventListener('click',function(){var f=b.closest('form');if(f)f.elements.namedItem('attending').value=b.getAttribute('data-att')})});
var s=document.querySelector('[data-sign]');if(s)s.addEventListener('click',function(){var f=document.querySelector('.rsvp textarea');if(f){f.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(function(){f.focus()},500)}});
})();</script>`;

/** Lịch tháng: hàng thứ trên dải trắng, ngày cưới trong tim trắng nhịp đập. */
function monthGrid(v: InviteView): string {
  const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
  const n = new Date(v.year, v.monthIndex + 1, 0).getDate();
  const cells: string[] = [];
  for (let i = 0; i < lead; i++) cells.push('<span aria-hidden="true"></span>');
  for (let d = 1; d <= n; d++) cells.push(d === v.dayNum ? `<span class="on" aria-label="Ngày cưới ${d}"><i aria-hidden="true">${HEART}</i><b>${d}</b></span>` : `<span>${d}</span>`);
  const head = ['MON', 'TUE', 'WED', 'THUR', 'FRI', 'SAT', 'SUN'].map((h) => `<span>${h}</span>`).join('');
  return `<div class="hb-mc" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}"><div class="hd" aria-hidden="true">${head}</div><div class="gd">${cells.join('')}</div></div>`;
}

export function renderHoaBeHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const hero = v.photos.hero || q.next();
  const midP = q.next() || hero;
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const tlP = q.next() || hero;
  const alb = q.take(10);
  const gbP = q.next() || hero;
  const endP = q.next() || hero;
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const guest = v.guest === 'Quý Khách' || v.guest === 'bạn' ? 'Quý vị &amp; Gia đình' : v.guest;
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const lun = v.lunar ? `( ${v.lunar.replace(/^\(tức /, 'Nhằm ').replace(/\)$/, '')} )` : '';
  const at = (t: string) => {
    const m = /^(\d{1,2}):(\d{2})/.exec(t);
    return m ? `VÀO LÚC ${m[1].padStart(2, '0')} GIỜ ${m[2]} PHÚT` : t ? `VÀO LÚC ${t}` : '';
  };
  const par = (x: typeof g) => `${x.father ? `<p>Ông: ${x.father}</p>` : ''}${x.mother ? `<p>Bà: ${x.mother}</p>` : ''}`;

  const card = (title: string, t: string, side: string, place: string, addr: string, rings: boolean, map: boolean) =>
    `<article class="hb-card" data-anim="fadeInUp"${side ? ` data-for="${side}"${side === 'trai' ? ' hidden' : ''}` : ''}><h3>${title}</h3>${
      v.hasDate
        ? `${t ? `<p class="at">${at(t)}</p>` : ''}<div class="dr"><div><span>THÁNG</span><strong>${v.month}</strong></div><p>${v.day}</p><div><span>NĂM</span><strong>${v.yearStr}</strong></div></div>${lun ? `<p class="lu">${lun}</p>` : ''}`
        : ''
    }${rings ? `<span class="rg">${RINGS}</span>` : ''}${place || addr ? `<p class="ad">${place ? `<b>${place}</b>` : ''}${place && addr ? '<br/>' : ''}${addr}</p>` : ''}${
      map && v.mapUrl ? `<a href="${v.mapUrl}" target="_blank" rel="noopener">${PIN}CHỈ ĐƯỜNG</a>` : ''
    }</article>`;

  const rsvp = rsvpHtml(v)
    .replace('placeholder="Nhập tên của bạn"', 'placeholder="Tên của bạn"')
    .replace(/<fieldset><legend>Bạn là khách của<\/legend>[\s\S]*?<\/fieldset>/, '<input type="hidden" name="side" value="Nhà Trai" />')
    .replace(/<fieldset><legend>Bạn sẽ tham dự chứ\?<\/legend>[\s\S]*?<\/fieldset>/, '<input type="hidden" name="attending" value="yes" />')
    .replace(
      /<label data-guests>Số lượng người tham dự<select name="guestsCount">[\s\S]*?<\/select><\/label>/,
      '<div data-guests><span>Số người tham dự</span><span class="hb-stp"><button type="button" data-dec aria-label="Bớt một người">−</button><output aria-live="polite">1</output><input type="hidden" name="guestsCount" value="1" /><button type="button" data-inc aria-label="Thêm một người">+</button></span></div>',
    )
    .replace('placeholder="Gửi lời chúc tới hai bạn"', 'placeholder="Lời chúc gửi cô dâu chú rể"')
    .replace(
      '<button type="submit">Gửi xác nhận</button>',
      `<div class="hb-ab"><button type="submit" data-att="yes">${CHECK}SẼ THAM DỰ</button><button type="submit" data-att="no">${CROSS}RẤT TIẾC</button></div>`,
    );

  const role = (label: string) => (label === 'Chú rể' ? 'Nhà trai · Chú rể' : label === 'Cô dâu' ? 'Nhà gái · Cô dâu' : label);
  const gifts = v.gifts
    .map(
      (x) =>
        `<div class="hb-gc" data-anim="fadeInUp"><span class="qr">${x.qr ? `<img src="${x.qr}" alt="Mã QR chuyển khoản ${x.bank}" loading="lazy" />` : `<b>${x.number}</b>`}</span><div class="in"><strong>${x.owner || x.label}</strong><p>${role(x.label)}</p>${
          x.bank ? `<p>${x.bank} · ${x.number}</p>` : ''
        }${x.qr ? `<a href="${x.qr}" download target="_blank" rel="noopener">${DL}Tải mã QR</a>` : `<button type="button" data-copy="${x.number}">Sao chép</button>`}</div></div>`,
    )
    .join('');

  // Album: một ảnh ngang, khối ảnh đứng lớn + hai ảnh nhỏ, rồi từng cặp ảnh (ảnh lẻ cuối trải hết hàng).
  const cell = (s: string, cls = '') => `<span${cls ? ` class="${cls}"` : ''} data-anim="fadeInUp">${img(s, alt)}</span>`;
  const albumHtml = (() => {
    if (!alb.length) return '';
    const out: string[] = [cell(alb[0], 'w')];
    let k = 1;
    if (alb.length - k >= 3) {
      out.push(`<div class="t">${alb.slice(k, k + 3).map((s) => cell(s)).join('')}</div>`);
      k += 3;
    }
    const rest = alb.slice(k);
    rest.forEach((s, i) => out.push(cell(s, rest.length % 2 && i === rest.length - 1 ? 'o' : '')));
    return out.join('');
  })();

  const gate = `<div class="hb-art" aria-hidden="true"><i class="f1"></i><i class="f2"></i><i class="dt" style="left:2px;top:2px"></i><i class="dt" style="right:2px;top:2px"></i><i class="dt" style="left:2px;bottom:2px"></i><i class="dt" style="right:2px;bottom:2px"></i><i class="ln"></i><span class="vt">${GATE_VINE}</span><span class="vb">${GATE_VINE}</span><span class="orn">${ORNAMENT}</span></div>`;

  const body = `
<div class="intro hb-gate" data-cover aria-label="Bìa thiệp">
  <div class="hb-h hb-l">${gate}</div>
  <div class="hb-h hb-r">${gate}</div>
  <button type="button" class="hb-go" data-open aria-label="Mở thiệp của ${g.name} và ${b.name}"></button>
</div>
${heartFallHtml('#b48a64', 12)}
<div class="page">
  <section class="hb-hero">
    <div class="ph">${hero ? img(hero, alt, '', true) : ''}</div>
    <div class="pp hb-ppr"></div>
    <div class="hb-in">
      <span class="hb-fl" style="left:262px;top:548px;width:170px;height:250px;opacity:.3;rotate:-62deg">${SPRAY}</span>
      <span class="hb-fl" style="left:-60px;top:960px;width:200px;height:300px;opacity:.3;rotate:-78deg">${SPRAY}</span>
    </div>
    <p class="nm"><span class="g">${g.name}</span><span class="b"><i>&amp;</i>${b.name}</span></p>
    ${v.hasDate ? `<p class="dd">${v.day}.${v.month}.${v.yearStr}</p>` : ''}
    <div class="tx">
      <h1 data-anim="fadeInUp">THƯ MỜI THAM DỰ LỄ CƯỚI</h1>
      <p class="gu" data-anim="fadeInUp">${guest}</p>
      <i class="ul" aria-hidden="true"></i>
      ${
        v.iso
          ? `<p class="st" data-anim="fadeInUp">We've been writing our love story for years... and the next chapter begins in</p>
      <div class="hb-cd" data-countdown="${v.iso}" role="timer" aria-label="Thời gian đến ngày cưới"><div><b data-cd="d">00</b><span>Ngày</span></div><div><b data-cd="h">00</b><span>Giờ</span></div><div><b data-cd="m">00</b><span>Phút</span></div><div><b data-cd="s">00</b><span>Giây</span></div></div>`
          : ''
      }
      <p class="qt" data-anim="fadeInUp"${v.iso ? '' : ' style="margin-top:40px"'}>Một tình yêu được khắc trên tim</p>
    </div>
    ${midP ? `<div class="fr" data-anim="fadeInUp">${img(midP, alt)}</div>` : ''}
  </section>
  ${
    v.hasDate
      ? `<section class="hb-cl"><span class="hb-fl" style="left:0;top:0;width:188px;height:188px;opacity:.25;transform:scaleY(-1)">${SPRAY}</span><span class="hb-fl" style="right:0;bottom:-10px;width:188px;height:188px;opacity:.25;transform:scaleX(-1)">${SPRAY}</span><h2 data-anim="fadeInUp">Tháng ${Number(v.month)}</h2>${monthGrid(v)}</section>`
      : ''
  }
  <div class="hb-ppr">
  <section class="hb-iv">
    <div class="hb-in" style="height:100%">
      <span class="hb-fl" style="left:145px;top:346px;width:85px;height:85px;opacity:.26">${CLUSTER}</span>
      <div class="tx">
        <div data-anim="fadeInUp"><p class="k">Thân mời<b>${guest}</b>Tham dự tiệc chung vui<br/>cùng gia đình chúng tôi</p></div>
        <p class="n" data-anim="fadeInUp">${g.name}</p><span class="a" aria-hidden="true">&amp;</span><p class="n" data-anim="fadeInUp">${b.name}</p>
      </div>
      ${brideP ? `<span class="pl" style="left:166px;top:262px;width:207px;height:254px;rotate:8deg" data-anim="fadeInRight"><img src="${brideP}" alt="Cô dâu ${b.name}" loading="lazy" style="left:7px;top:8px;width:193px;height:217px" /></span>` : ''}
      ${groomP ? `<span class="pl" style="left:4px;top:318px;width:211px;height:257px;rotate:-9deg" data-anim="fadeInLeft"><img src="${groomP}" alt="Chú rể ${g.name}" loading="lazy" style="left:7px;top:7px;width:196px;height:219px" /></span>` : ''}
    </div>
  </section>
  <section class="hb-fam" data-anim="fadeInUp"><div><h3>NHÀ TRAI</h3>${par(g)}</div><div><h3>NHÀ GÁI</h3>${par(b)}</div></section>
  <section class="hb-ev">
    <span class="hb-fl" style="left:-109px;top:667px;width:289px;height:289px;opacity:.24;rotate:40deg">${SPRAY}</span>
    ${ceremony ? `<div class="hb-sw" role="tablist" aria-label="Xem lễ của nhà gái hoặc nhà trai"><button type="button" role="tab" data-side="gai" aria-selected="true">Nhà gái</button><button type="button" role="tab" data-side="trai" aria-selected="false">Nhà trai</button></div>` : ''}
    <span class="cls">${CLUSTER}</span>
    ${ceremony ? card('Lễ Vu Quy', ceremony.time, 'gai', 'Tư gia nhà gái', '', true, false) + card('Lễ Thành Hôn', ceremony.time, 'trai', 'Tư gia nhà trai', '', true, false) : ''}
    ${card('Tiệc Cưới', v.time, '', v.venue, v.address, !ceremony, true)}
  </section>
  </div>
  <section class="hb-tl">
    <div class="bn">${tlP ? img(tlP, alt) : ''}<div class="bd"><h2 data-anim="fadeInUp">Timeline</h2></div></div>
    <div class="pp hb-ppr" style="top:338px"></div>
    <span class="hb-fl" style="left:215px;top:257px;width:213px;height:213px;opacity:.3;transform:rotate(168deg)">${SPRAY}</span>
    ${v.schedule.length ? `<ol>${v.schedule.map((s, i) => `<li data-anim="fadeInUp"><i aria-hidden="true">${TL_ICONS[i % TL_ICONS.length]}</i><time>${s.time}</time><span>${s.title}</span></li>`).join('')}</ol>` : '<div style="height:60px"></div>'}
    <span class="wv" aria-hidden="true">${WAVES}</span>
    <div class="hb-dc"><h3 data-anim="fadeInUp">Dresscode</h3><div aria-label="Gợi ý màu trang phục: trắng, be, đỏ rượu"><i style="background:#fff"></i><i style="background:#d9c7b8"></i><i style="background:#8f1d2c"></i></div></div>
  </section>
  ${
    alb.length
      ? `<section class="hb-al"><h2 data-anim="fadeInLeft">Our memories</h2><p class="ds" data-anim="fadeInUp">Những khoảnh khắc đẹp nhất trên hành trình yêu thương, được lưu giữ để cùng nhau nhớ mãi.</p><div class="gr">${albumHtml}</div></section>`
      : ''
  }
  <section class="hb-gb hb-ppr">
    <span class="hb-fl" style="left:-91px;top:-44px;width:332px;height:332px;opacity:.3;rotate:-26deg">${SPRAY}</span>
    <span class="hb-fl" style="left:156px;top:305px;width:408px;height:250px;opacity:.3;rotate:-33deg">${CLUSTER}</span>
    <p class="k">Sổ lưu giữ những dấu yêu</p>
    <h2>Sổ Lưu Bút</h2>
    <p class="ds">Ký tên và gửi những lời chúc tốt đẹp nhất đến cô dâu chú rể trong ngày trọng đại.</p>
    <div class="hb-bx" data-anim="fadeInUp">
      <div class="hd"><strong>${PEN}Những chữ ký thân thương</strong>${v.real ? '' : '<small>2 chữ ký</small>'}</div>
      ${gbP ? `<div class="pic">${img(gbP, alt)}${v.real ? '' : `<i class="sg" style="left:105px;top:207px">${sig(0)}</i><i class="sg" style="left:214px;top:294px">${sig(2)}</i>`}<a href="${gbP}" download target="_blank" rel="noopener" aria-label="Tải ảnh">${DL}</a></div>` : ''}
      <div class="bt"><button type="button" class="hb-bt" data-sign>${PEN}Ký tên &amp; gửi lời chúc</button></div>
    </div>
    ${
      v.real
        ? ''
        : `<div class="hb-bx wl" data-anim="fadeInUp"><div class="hd"><strong class="s">Lời chúc từ những người thương</strong><small>${SAMPLE_WISHES.length} lời chúc</small></div>${SAMPLE_WISHES.map(
            ([n, d, m], i) => `<article class="hb-wi"><div class="h"><i>${sig(i)}</i><strong>${n}</strong><time>${d}</time></div><p>${m}</p></article>`,
          ).join('')}</div>`
    }
  </section>
  <section class="hb-rs">
    <span class="hb-fl" style="left:-113px;top:-79px;width:298px;height:298px;opacity:.17;rotate:20deg">${SPRAY}</span>
    <h2 data-anim="fadeInUp">Will you attend?</h2>
    <p class="ds">Vui lòng xác nhận để chúng mình chuẩn bị đón tiếp bạn chu đáo nhất.</p>
    ${rsvp}
  </section>
  ${v.gifts.length ? `<section class="hb-gq" aria-label="Mừng cưới">${gifts}<p class="nt">Sự hiện diện của bạn là món quà quý giá nhất đối với chúng tôi</p></section>` : ''}
  <footer class="hb-ft">${endP ? img(endP, alt) : ''}<div class="bd" data-anim="fadeInUp"><h2>Thank you</h2><p>Cảm ơn bạn đã dành tình cảm cho chúng mình! Sự hiện diện của bạn là món quà quý giá nhất, khiến ngày trọng đại của chúng mình thêm trọn vẹn và đáng nhớ.</p><small>${g.name} &amp; ${b.name}${v.hasDate ? ` · ${v.day}.${v.month}.${v.yearStr}` : ''}</small></div></footer>
</div>
${JS}`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: HOA_BE_ID });
}
