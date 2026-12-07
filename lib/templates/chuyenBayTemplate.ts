import type { WeddingConfig } from '../types';
import { buildView, documentHtml, img, photoQueue, rsvpHtml, svgUrl } from './shared';
import { FALL_CSS, heartFallHtml, SAMPLE_WISHES } from './motdoiKit';

/**
 * Mẫu Chuyến Bay, dựng lại 1:1 theo mẫu "Chuyến bay" của motdoi.com.vn (đo ở khổ 375px, cao 6806px):
 * nền be #ded1c0, nâu hồng #ad988e, giấy vé #fff4e8, mây hồng đào trôi chậm. Bìa: tên đôi, "Trân trọng kính mời",
 * phong bì giấy kem lót vải xanh xám cắm hoa mao lương hồng, tulip trắng và tấm thiệp ghi ngày; "Chạm vào thiệp để
 * mở" có bàn tay chỉ; chạm thì thiệp và hoa nhô lên, bìa mờ dần. Trang: "Wedding day", tên đôi viết tay trên nền
 * mây, đường bay hình trái tim, máy bay trôi lơ lửng, câu "Một tình yêu được khắc trên tim"; thẻ lên máy bay
 * "Trân trọng kính mời" (Class LUXURY, Date, cuống vé chữ ngày chạy dọc, máy bay nhỏ chạy qua đường xé); "Hai gia
 * đình" có đường bay chấm giữa; nút Nhà gái / Nhà trai đổi lễ; Tiệc cưới, Lễ Vu Quy; ảnh lớn bo góc; "Cô dâu & Chú
 * rể" so le; dải "Đến ngày chung đôi" đếm ngược; ảnh tràn viền và lịch tháng kính mờ, ngày cưới tròn hồng nhịp
 * đập; "Album ảnh" xoay vòng 3D có mũi tên và số trang; "Hộp mừng cưới" bấm mở hai mã QR; thẻ R.S.V.P; "Sổ lưu
 * bút" ảnh lớn; lời chúc; lời cảm ơn và ảnh cuối; chân trang mây "With Love".
 * Font: Montserrat và Ephesis giữ đúng bản gốc (đều có trên Google Fonts, hỗ trợ tiếng Việt).
 * Mây, máy bay, phong bì, hoa tulip, mao lương và mọi biểu tượng tự vẽ bằng SVG.
 */
export const CHUYEN_BAY_ID = 'chuyen-bay';

const FONTS = 'family=Ephesis&family=Montserrat:ital,wght@0,300;0,400;0,500;0,600;1,300';

const A = '#ad988e';

/** Mây hồng đào: nhiễu fractal ghép liền mép, tô trắng ngà theo độ dày, lát được vô hạn theo chiều dọc. */
const CLOUD = svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600'><filter id='c' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='.0058' numOctaves='5' seed='11' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 .88  0 0 0 0 .8  3 0 0 0 -1.35'/></filter><filter id='s' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='.0065' numOctaves='4' seed='4' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .66  0 0 0 0 .5  0 0 0 0 .47  0 2.6 0 0 -1.15'/></filter><rect width='600' height='600' filter='url(#s)'/><rect width='600' height='600' filter='url(#c)'/></svg>`);

const CSS = `
:root{--a:${A};--bg:#ded1c0;--pp:#fff4e8;--ink:#171717;--ep:'Ephesis',cursive;--mo:'Montserrat',sans-serif}
body{background:#fcfcfc;font-family:var(--mo);color:var(--ink)}
.page{max-width:430px;background:var(--bg);box-shadow:0 0 40px rgba(122,102,92,.18)}
${FALL_CSS}
.md-fall{z-index:45}
.cb [data-anim].in{animation-duration:2s;animation-timing-function:ease-in-out}
.cb h2{font-family:var(--ep);font-weight:400;text-align:center}
.cb svg,.cb-cv svg{display:block}
.w375{position:relative;width:375px;margin:0 auto}
.cb-sky{background:${CLOUD} 0 0/600px 600px,linear-gradient(#d2a598,#e3b3a0 40%,#e3c0ad 75%,#ded1c0);animation:cbSky 49s linear infinite}
@keyframes cbSky{to{background-position:0 600px,0 0}}
.fl{position:absolute;pointer-events:none}
.fl svg{width:100%;height:100%;overflow:visible}
.cb-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:38px;padding:0 20px;border:0;border-radius:19.2px;background:var(--a);color:#fff;font:400 13.46px/16px var(--mo);text-transform:uppercase;text-decoration:none;cursor:pointer}
.cb-btn svg{width:15px;height:15px}

/* Bìa */
.cb-cv{position:fixed;inset:0;z-index:70;overflow:hidden;transition:opacity .9s ease 1.3s,visibility 0s linear 2.2s}
.cb-cv::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(rgba(140,122,116,.78),rgba(176,154,138,.72) 55%,rgba(198,184,168,.78))}
.cb-cv>.cb-sky{position:absolute;inset:-20px;filter:blur(8px)}
.is-open .cb-cv{opacity:0;visibility:hidden;pointer-events:none}
.cb-cv .w375{z-index:2;height:100%;max-height:812px;color:#fff}
.cb-cv .nm{position:absolute;left:0;right:0;top:54px;font:300 35.2px/38.8px var(--ep);text-align:center}
.cb-cv .k{position:absolute;left:0;right:0;top:100px;font-size:14.4px;font-weight:300;line-height:18.75px;text-align:center}
.cb-cv .g{position:absolute;left:0;right:0;top:121px;font-size:19.2px;line-height:25px;text-align:center}
.cb-env{position:absolute;left:62px;top:220px;width:251px;height:336px}
.cb-env>span{position:absolute;left:0;bottom:0;width:251px}
.cb-env .bk{height:301px}
.cb-env .ins{top:0;height:336px;transition:transform 1.4s cubic-bezier(.4,.1,.3,1)}
.is-open .cb-env .ins{transform:translateY(-46px)}
.cb-env .fr{height:169px;filter:drop-shadow(0 -1px 1px rgba(0,0,0,.08))}
.cb-env svg{width:100%;height:100%}
.cb-env .nt{position:absolute;left:134px;top:158px;width:96px;font:300 12.5px/13.1px var(--ep);color:#262620;rotate:22deg}
.cb-env .lb{position:absolute;left:56px;top:206px;width:136px;font:300 18.3px/19px var(--ep);color:#4c1d0a;text-align:center}
.cb-cv .tap{position:absolute;left:0;right:0;top:708px;font-size:15.4px;font-weight:300;line-height:20px;text-align:center;transition:opacity .4s}
.cb-cv .hand{position:absolute;left:174px;top:738px;width:28px;height:32px;animation:cbTap 1.4s ease-in-out infinite;transition:opacity .4s}
.cb-cv .hand svg{width:100%;height:100%}
.is-open .cb-cv .tap,.is-open .cb-cv .hand{opacity:0}
@keyframes cbTap{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
.cb-cv button{position:absolute;inset:0;z-index:3;border:0;background:none;cursor:pointer}
@media (max-height:700px){.cb-cv .w375{transform:scale(.86);transform-origin:50% 0}}

/* Đầu trang trên nền mây */
.hero{position:relative;height:690px;overflow:hidden}
.hero::after{content:"";position:absolute;left:0;right:0;bottom:0;height:170px;background:linear-gradient(rgba(222,209,192,0),var(--bg))}
.hero .w375{z-index:1;height:100%}
.hero .wd{position:absolute;left:0;right:0;top:68px;font-size:15.4px;line-height:18.5px;text-transform:uppercase;text-align:center}
.hero .n1,.hero .n2{position:absolute;font:400 57.7px/63.5px var(--ep);color:#fff;white-space:nowrap}
.hero .n1{left:0;right:0;padding-right:46px;top:176px;text-align:center}
.hero .n1 i{font-style:normal;font-size:46px;margin-left:4px;display:inline-block;rotate:-6deg}
.hero .n2{left:34px;right:0;top:232px;text-align:center}
.hero .fp{left:-38px;top:332px;width:317px;height:172px}
.hero .q{position:absolute;left:7px;top:485px;width:194px;font:300 30.8px/29.2px var(--ep);color:#fff;text-align:center;rotate:-7deg}
.hero .pl{left:172px;top:414px;width:246px;height:270px;filter:drop-shadow(15px 25px 17px rgba(74,52,44,.26));animation:cbDrift 9s ease-in-out infinite}
@keyframes cbDrift{0%,100%{translate:0}50%{translate:-7px -9px}}

/* Thẻ lên máy bay */
.tk{position:relative;height:378px}
.tk .card{position:absolute;left:38px;top:22px;width:298px;height:304px;display:flex;border-radius:19.2px;box-shadow:16px 24px 38px rgba(59,57,57,.2)}
.tk .l{position:relative;width:231px;border-radius:19.2px 0 0 19.2px;background:var(--pp);text-align:center}
.tk .l h2{position:absolute;left:15px;right:14px;top:27px;font-size:34.6px;line-height:31.8px}
.tk .l .gu{position:absolute;left:10px;right:10px;top:105px;font-size:14.4px;font-weight:500;line-height:18.75px;letter-spacing:.58px;text-transform:uppercase}
.tk .l .ds{position:absolute;left:15px;right:14px;top:135px;font-size:11.5px;font-weight:300;line-height:15px}
.tk .perf{position:absolute;left:0;right:0;top:179px;height:46px;overflow:hidden}
.tk .perf>svg{width:100%;height:100%}
.tk .perf i{position:absolute;top:10px;width:27px;height:25px;animation:cbPerf 7s linear infinite}
.tk .perf i svg{width:100%;height:100%;rotate:90deg}
@keyframes cbPerf{from{left:-60px}to{left:calc(100% + 60px)}}
.tk .cl{position:absolute;top:237px;text-align:left}
.tk .cl span{display:block;font-size:11.5px;font-weight:300;line-height:13.85px;text-transform:uppercase}
.tk .cl b{display:block;margin-top:10px;font-size:15.4px;font-weight:500;line-height:18.5px;text-transform:uppercase}
.tk .r{position:relative;flex:1;border-radius:0 19.2px 19.2px 0;background:var(--a);overflow:hidden;color:#fff}
.tk .r span{position:absolute;white-space:nowrap;writing-mode:vertical-rl;font-weight:300}
.tk .r .v1{left:24px;top:142px;font-size:19.2px;line-height:19.2px;animation:cbTick 10s linear infinite}
.tk .r .v2{left:-6px;top:156px;font-size:23px;line-height:23px;opacity:.55;filter:blur(1.9px);animation:cbTick 10.5s linear infinite}
@keyframes cbTick{0%,100%{translate:0 -70px}50%{translate:0 100px}}

/* Hai gia đình */
.fam{position:relative;padding:12px 0 0}
.fam h2{font-size:44.2px;line-height:44.2px;margin:0 38px}
.fam .cols{position:relative;display:grid;grid-template-columns:148px 148px;justify-content:space-between;width:329px;margin:26px auto 0;text-align:center}
.fam h3{font-size:11.5px;font-weight:400;line-height:13.85px;letter-spacing:1.38px;text-transform:uppercase;color:var(--a)}
.fam p{font-size:11.14px;line-height:17.8px}
.fam h3+p{margin-top:9px}
.fam p span{font-weight:300}
.fam .mid{position:absolute;left:50%;top:-3px;width:22px;height:62px;margin-left:-11px}
.fam .mid svg{width:100%;height:100%}
.evs{position:relative;padding-top:69px}
.evs .gh{right:-22px;top:20px;width:66px;height:96px;opacity:.3;filter:blur(2px)}
.sw{display:flex;justify-content:center;gap:8px}
.sw button{height:35px;padding:0 18px;border:0;border-radius:19.2px;background:rgba(255,255,255,.5);font:400 11.5px/17px var(--mo);text-transform:uppercase;color:var(--ink);cursor:pointer}
.sw button[aria-selected=true]{background:var(--a);color:#fff}
.ev{padding:32px 24px 0;text-align:center}
.ev[hidden]{display:none}
.ev h2{font-size:51.9px;line-height:51.9px}
.ev .pl{margin-top:15px;font-size:17.3px;font-weight:500;line-height:22.5px}
.ev .tm{margin-top:14px;font-size:17.3px;line-height:23.4px}
.ev .tm b{font-weight:600}
.ev .dt{font-size:15.4px;line-height:20.8px;letter-spacing:.3px}
.ev .lu{margin-top:3px;font-size:13.46px;font-weight:300;font-style:italic;line-height:18px;color:rgba(23,23,23,.78)}
.ev .ad{margin-top:4px;font-size:13px;font-weight:300;line-height:18px}
.ev .cb-btn{margin-top:20px;width:129px;padding:0}
.big{display:block;width:327px;height:221px;margin:56px auto 0;border-radius:28.8px;object-fit:cover;box-shadow:16px 24px 38px rgba(59,57,57,.2);background:#cdbfae}
.cp{position:relative;padding-top:64px}
.cp h2{font-size:50px;line-height:50px}
.cp .row{position:relative;width:375px;height:262px;margin:0 auto}
.cp h2+.row{margin-top:38px}
.cp .ph{position:absolute;top:0;width:144px;height:217px;border-radius:19.2px;overflow:hidden;box-shadow:16px 24px 38px rgba(59,57,57,.2);background:#cdbfae}
.cp .ph img{width:100%;height:100%;object-fit:cover}
.cp .tx{position:absolute;top:79px;width:150px;text-align:center}
.cp .tx p{font-size:11.5px;line-height:13.85px;letter-spacing:1.6px;text-transform:uppercase;color:var(--a)}
.cp .tx strong{display:block;margin-top:8px;font:400 32.7px/37.6px var(--ep)}

/* Đếm ngược và lịch */
.cdw{position:relative;height:174px;margin-top:63px;background:var(--a);color:#fff;overflow:hidden}
.cdw .gh{left:-14px;top:38px;width:80px;height:96px;opacity:.22;filter:blur(4px)}
.cdw h2{position:relative;padding-top:29px;font-size:38.5px;line-height:38.5px}
.cdw .cd{position:relative;display:flex;justify-content:center;width:298px;margin:19px auto 0}
.cdw .cd-cell{flex:1;text-align:center}
.cdw .cd-cell+.cd-cell{border-left:1px solid rgba(255,255,255,.5)}
.cdw .cd-cell b{display:block;font-size:32.7px;font-weight:400;line-height:33px}
.cdw .cd-cell span{display:block;margin-top:6px;font-size:11px;line-height:12px;letter-spacing:1.1px;text-transform:uppercase}
.mo{position:relative}
.mo>img{width:100%;height:350px;object-fit:cover;-webkit-mask-image:linear-gradient(#000 60%,transparent);mask-image:linear-gradient(#000 60%,transparent)}
.mo.np{padding-top:40px}
.mcw{position:relative;width:298px;height:342px;margin:-88px auto 0;padding:27px 18px 0;border-radius:19.2px;background:rgba(255,255,255,.66);box-shadow:inset 0 0 0 1px rgba(255,255,255,.7),16px 24px 38px rgba(59,57,57,.16);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.mo.np .mcw{margin-top:0}
.mcw h2{font-size:53.8px;line-height:53.8px}
.mcw .yr{margin-top:5px;font-size:13.46px;line-height:20.2px;letter-spacing:4.58px;color:#7a665c;text-align:center}
.mc{display:grid;grid-template-columns:repeat(7,37.6px);row-gap:3.5px;margin-top:18px;justify-items:center}
.mc span{display:grid;place-items:center;width:31px;height:31px;border-radius:50%;font-size:12.5px;line-height:18.75px}
.mc .h{height:20px;font-size:9.6px;line-height:14px;color:#7a665c;text-transform:uppercase}
.mc .on{background:#e96b96;color:#fff;font-weight:500;animation:cbPulse 2.4s ease-in-out infinite}
@keyframes cbPulse{0%,100%{box-shadow:0 0 0 0 rgba(233,107,150,.4)}50%{box-shadow:0 0 0 7px rgba(233,107,150,0)}}

/* Album xoay vòng */
.alb{padding-top:96px}
.alb h2{font-size:61.5px;line-height:61.5px}
.cf{position:relative;height:350px;margin-top:17px;perspective:900px;overflow:hidden;touch-action:pan-y}
.cf button.it{position:absolute;left:50%;top:18px;width:225px;height:322px;margin-left:-112.5px;padding:0;border:0;border-radius:19.2px;overflow:hidden;background:#e9dccb;box-shadow:7.7px 11.5px 21px rgba(59,57,57,.18);transition:transform .7s cubic-bezier(.3,.7,.3,1),opacity .7s;cursor:pointer}
.cf button.it.on{box-shadow:0 0 0 2.9px rgba(255,255,255,.72),12px 18px 30px rgba(59,57,57,.26)}
.cf img{width:100%;height:100%;object-fit:cover;pointer-events:none}
.cfn{display:flex;align-items:center;justify-content:center;gap:34px;margin-top:20px}
.cfn button{width:34px;height:24px;border:0;background:none;color:var(--ink);cursor:pointer}
.cfn button svg{width:28px;height:14px;margin:auto}
.cfn p{min-width:67px;font-size:12.5px;line-height:12.5px;letter-spacing:1.75px;color:rgba(23,23,23,.78)}
.cfn b{font-size:16.3px;font-weight:500;color:var(--ink)}

/* Hộp mừng cưới */
.gbw{position:relative;padding-top:96px}
.gbw>.fl{left:300px;top:200px;width:80px;height:72px;z-index:1}
.gbx{position:relative;width:298px;margin:0 auto;padding:29px 10px 30px;border-radius:19.2px;background:#fff;box-shadow:16px 24px 38px rgba(59,57,57,.2);text-align:center}
.gbx h2{font-size:51.9px;line-height:51.9px}
.gbx .ds{width:227px;margin:24px auto 0;font-size:11.5px;font-weight:300;line-height:15px}
.gbx .cb-btn{margin-top:25px;width:186px;padding:0}
.gbx .qs{display:none;grid-template-columns:repeat(auto-fit,131px);justify-content:center;gap:11px;margin-top:22px;outline:0}
.gbx.open .qs{display:grid;animation:zFadeIn .8s ease both}
.gbx.open .cb-btn{display:none}
.gbx .qs p{font-size:10.6px;line-height:13px;letter-spacing:1.27px;text-transform:uppercase;color:var(--a)}
.gbx .qs strong{display:block;margin-top:4px;font:300 28.1px/33.7px var(--ep);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gbx .qr{display:grid;place-items:center;width:131px;height:131px;margin-top:7px;padding:7px;border-radius:9.6px;background:#fff;border:1px solid rgba(173,152,142,.55)}
.gbx .qr img{width:115px;height:115px;border-radius:3.8px;object-fit:contain}
.gbx .qr b{font-size:13px;font-weight:500;line-height:18px;word-break:break-all}
.gbx .qr small{display:block;margin-top:4px;font-size:10px;font-weight:300}
.gbx .cp2{margin-top:8px;border:0;background:none;font:400 10.6px var(--mo);text-decoration:underline;text-underline-offset:3px;color:var(--a);cursor:pointer}
.gbx .hint{display:none;margin-top:14px;font-size:10.6px;font-weight:300;line-height:14px;color:rgba(23,23,23,.78)}
.gbx.open .hint{display:block}

/* R.S.V.P */
.rsw{padding-top:60px}
.rcd{position:relative;width:308px;margin:0 auto;filter:drop-shadow(9.6px 13.5px 15.4px rgba(59,57,57,.22))}
.rcd .hd{height:99px;padding-top:18px;border-radius:19.2px 19.2px 0 0;background:var(--a);color:#fff;text-align:center}
.rcd .hd p{display:flex;align-items:center;justify-content:center;gap:12px;font-size:10.6px;line-height:14px;letter-spacing:3.38px}
.rcd .hd p svg{width:16px;height:16px}
.rcd .hd h2{margin-top:8px;font-size:38.5px;line-height:40.4px}
.rcd .bd{position:relative;padding:19px 19px 21px;border-radius:0 0 19.2px 19.2px;background:var(--pp);-webkit-mask:radial-gradient(circle 7px at 0 0,#0000 98%,#000) left top/51% 100% no-repeat,radial-gradient(circle 7px at 100% 0,#0000 98%,#000) right top/51% 100% no-repeat;mask:radial-gradient(circle 7px at 0 0,#0000 98%,#000) left top/51% 100% no-repeat,radial-gradient(circle 7px at 100% 0,#0000 98%,#000) right top/51% 100% no-repeat}
.rcd .bd::before{content:"";position:absolute;left:10px;right:10px;top:0;border-top:2px dotted rgba(173,152,142,.8)}
.rcd .ds{width:250px;margin:0 auto;font-size:12px;line-height:16.8px;color:rgba(23,23,23,.78);text-align:center}
.rsvp{gap:12px;margin-top:14px}
.rsvp h3{display:none}
.rsvp>label{font-size:0;gap:0}
.rsvp input[type=text],.rsvp textarea{height:40px;padding:0 16px;border:0;border-radius:21px;background:#fff;box-shadow:inset 0 0 0 1px rgba(173,152,142,.8);font:400 13px var(--mo);color:var(--ink)}
.rsvp textarea{height:64px;padding:10px 16px;border-radius:16px;resize:none}
.rsvp input::placeholder,.rsvp textarea::placeholder{color:rgba(23,23,23,.55)}
.rsvp fieldset{display:flex;gap:8px;justify-content:space-between}
.rsvp legend{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.rsvp label.opt{position:relative;flex:auto;display:flex;align-items:center;justify-content:center;gap:9px;height:42px;padding:0 12px;border-radius:21px;background:#fff;box-shadow:inset 0 0 0 1px rgba(173,152,142,.8);font-size:12px;line-height:14.4px;cursor:pointer;white-space:nowrap}
.rsvp label.opt::before{content:"";flex:none;width:17px;height:17px;border-radius:50%;box-shadow:inset 0 0 0 1.3px currentColor}
.rsvp label.opt:has(input:checked){background:var(--a);box-shadow:none;color:#fff;font-weight:500}
.rsvp label.opt:has(input:checked)::before{background:#fff ${svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><path d='M4.4 8.3l2.4 2.4 4.9-5' fill='none' stroke='${A}' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/></svg>`)} center/100%;box-shadow:none}
.rsvp label.opt input{position:absolute;opacity:0;pointer-events:none}
.rsvp fieldset.sd label.opt{height:34px;font-size:11.5px}
.rsvp [data-guests]{display:flex;align-items:center;justify-content:space-between;height:36px;font-size:12.5px;line-height:18.75px}
.rsvp [data-guests][hidden]{display:none}
.stp{display:flex;align-items:center;gap:6px}
.stp button{width:33px;height:33px;border:0;border-radius:50%;background:#fff;box-shadow:inset 0 0 0 1px rgba(173,152,142,.8);font-size:17px;line-height:1;color:var(--ink);cursor:pointer}
.stp button:first-child{opacity:.5}
.stp output{min-width:23px;text-align:center;font-size:19.2px;line-height:28.8px}
.rsvp button[type=submit]{height:42px;border-radius:19.2px;background:var(--a);color:#fff;font:400 13.46px/16px var(--mo);letter-spacing:.8px;text-transform:uppercase}
.rsvp-status{font-size:12px}

/* Sổ lưu bút */
.gbk{padding-top:88px}
.gbk h2{font-size:53.8px;line-height:53.8px}
.gbk .ds{width:298px;margin:15px auto 0;font-size:11.5px;font-weight:300;line-height:14.4px;text-align:center}
.gbk .ph{position:relative;width:344px;height:516px;margin:25px auto 0;border-radius:19.2px;overflow:hidden;background:#fff;box-shadow:16px 24px 38px rgba(59,57,57,.2)}
.gbk .ph img{width:100%;height:100%;object-fit:cover}
.gbk .ph::after{content:"";position:absolute;inset:0;background:rgba(255,255,255,.16)}
.gbk .pill{position:absolute;left:50%;top:244px;z-index:1;display:flex;align-items:center;gap:7px;height:28px;padding:0 13px;border-radius:999px;background:rgba(255,255,255,.94);box-shadow:0 1.9px 7.7px rgba(23,23,23,.16);font-size:11px;line-height:16.6px;color:#7a665c;white-space:nowrap;transform:translateX(-50%)}
.gbk .pill svg{width:12px;height:12px}
.gbk .ct{margin-top:11px;font-size:10.6px;line-height:16px;letter-spacing:1.48px;text-transform:uppercase;color:rgba(23,23,23,.78);text-align:center}
.gbk .sg{display:flex;justify-content:center;margin-top:20px}
.gbk .sg .cb-btn{width:220px;padding:0}
.wl{list-style:none;width:344px;margin:23px auto 0}
.wl li{min-height:91px;padding:15px 18px 14px;border-radius:19.2px;background:#fff;box-shadow:7.7px 11.5px 23px rgba(59,57,57,.12)}
.wl li+li{margin-top:11px}
.wl .h{display:flex;justify-content:space-between;align-items:baseline}
.wl strong{font-size:11.5px;font-weight:500;line-height:16px;letter-spacing:.69px;text-transform:uppercase}
.wl time{font-size:10.6px;line-height:15.9px;color:var(--a)}
.wl p+p{margin-top:6px;font-size:12.5px;font-weight:300;line-height:18.75px}

/* Lời cảm ơn và chân trang */
.ty{padding:122px 0 0}
.ty p{width:258px;margin:0 auto;font-size:13.46px;line-height:19.5px;color:#8a766c;text-align:center}
.ty .ph{position:relative;z-index:1;display:block;width:298px;height:348px;margin:29px auto 0;border-radius:19.2px;object-fit:cover;box-shadow:16px 24px 38px rgba(59,57,57,.2);background:#cdbfae}
.ft{position:relative;height:360px;margin-top:-60px;overflow:hidden;color:#fff;text-align:center}
.ft .cb-sky{position:absolute;inset:0;-webkit-mask-image:linear-gradient(transparent,#000 30%);mask-image:linear-gradient(transparent,#000 30%)}
.ft h2{position:relative;padding-top:150px;font-size:61.5px;font-weight:300;line-height:58.5px;opacity:.9}
.ft .nm{position:relative;display:flex;align-items:center;justify-content:center;gap:16px;margin-top:6px;font:400 30.2px/30.2px var(--ep);opacity:.9}
.ft .nm i{font-style:normal;font-size:46px;line-height:44px}
`;

const svg = (vb: string, inner: string, extra = '') => `<svg viewBox="${vb}" aria-hidden="true"${extra}>${inner}</svg>`;

/** Máy bay nhỏ nhìn từ trên xuống (biểu tượng), mũi hướng lên. */
const PLANE_D = 'M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z';
const PLANE_S = (c: string) => svg('0 0 24 24', `<path d="${PLANE_D}" fill="${c}"/>`);

/** Máy bay chở khách nhìn từ trên xuống: thân trắng ngà, cánh xuôi, hai động cơ; mũi chếch lên trái. */
const PLANE = svg('0 0 200 220', `<defs><linearGradient id="cbF" x1="0" x2="1"><stop offset="0" stop-color="#d9d6d4"/><stop offset=".45" stop-color="#fbfaf9"/><stop offset="1" stop-color="#cfcbc8"/></linearGradient><linearGradient id="cbW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f4f2"/><stop offset="1" stop-color="#d4cfcc"/></linearGradient></defs>
<g transform="rotate(-32 100 110)"><path d="M100 104L10 146L8 156L100 134L192 156L190 146Z" fill="url(#cbW)" stroke="#c9c3bf" stroke-width=".6"/>
<path d="M100 192L72 204L72 209L100 202L128 209L128 204Z" fill="url(#cbW)" stroke="#c9c3bf" stroke-width=".6"/>
<rect x="52" y="112" width="12" height="26" rx="5.5" fill="#e9e6e3" stroke="#bdb6b1" stroke-width=".6"/><rect x="136" y="112" width="12" height="26" rx="5.5" fill="#e9e6e3" stroke="#bdb6b1" stroke-width=".6"/>
<ellipse cx="58" cy="113" rx="4.6" ry="1.7" fill="#7c7470"/><ellipse cx="142" cy="113" rx="4.6" ry="1.7" fill="#7c7470"/>
<path d="M100 4C107 4 111 18 111 36V188C111 201 105 211 100 213C95 211 89 201 89 188V36C89 18 93 4 100 4Z" fill="url(#cbF)" stroke="#c4bdb8" stroke-width=".6"/>
<path d="M95.5 15Q100 9 104.5 15L104 18.5Q100 16.5 96 18.5Z" fill="#6e6663"/></g>`);

/** Tulip hồng: ba cánh ôm thành chén, gân cánh nhạt. */
const tulip = (id: string, stem = true) => `<defs><linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8bccb"/><stop offset=".6" stop-color="#ec8fa9"/><stop offset="1" stop-color="#d9708f"/></linearGradient><linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbd0da"/><stop offset="1" stop-color="#e7839f"/></linearGradient></defs>
${stem ? '<path d="M50 92C50 110 47 126 44 140" fill="none" stroke="#7f9a6a" stroke-width="3.2" stroke-linecap="round"/><path d="M46 128C34 116 30 102 34 92C42 102 46 114 46 128Z" fill="#8aa676"/>' : ''}
<path d="M50 96C30 96 18 80 18 58C18 40 24 26 30 18C36 30 42 36 50 38C58 36 64 30 70 18C76 26 82 40 82 58C82 80 70 96 50 96Z" fill="url(#${id}a)"/>
<path d="M50 96C36 92 30 76 32 56C34 40 42 26 50 14C58 26 66 40 68 56C70 76 64 92 50 96Z" fill="url(#${id}b)"/>
<path d="M50 90C46 74 46 50 50 22M40 84C36 70 36 54 40 38M60 84C64 70 64 54 60 38" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1"/>`;
const TULIP_HEAD = svg('0 0 100 100', tulip('cbT', false));
const TULIP_PAIR = svg('0 0 180 170', `<g transform="translate(70 4) rotate(18 50 70) scale(.95)">${tulip('cbP')}</g><g transform="translate(6 30) rotate(-10 50 70) scale(.8)">${tulip('cbQ')}</g>`);

/** Đường bay hình trái tim, nét đứt, có máy bay nhỏ trong lòng tim. */
const FLIGHT = svg('0 0 317 172', `<path d="M0 132C30 128 70 132 98 124C108 121 117 116 117 116C100 104 78 86 80 64C82 48 100 42 112 54C116 58 118 62 118 66C121 54 132 44 146 48C162 54 158 80 140 98C132 106 124 112 117 116C140 126 196 116 260 66" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="5 4.5" stroke-linecap="round" opacity=".9"/><g transform="translate(103 66) rotate(-35 13 13) scale(1.15)"><path d="${PLANE_D}" fill="#fff"/></g>`);

/** Đường xé vé nét đứt. */
const PERF = svg('0 0 231 46', `<path d="M0 23H231" stroke="${A}" stroke-width="1.6" stroke-dasharray="6 5"/>`, ' preserveAspectRatio="none"');
/** Máy bay đen đứng đầu đường bay chấm giữa hai họ. */
const MID = svg('0 0 22 62', `<g transform="translate(-1 -1)"><path d="${PLANE_D}" fill="#171717"/></g><path d="M11 24V56" stroke="#171717" stroke-width="1.4" stroke-dasharray="2 3"/><circle cx="11" cy="58.5" r="3" fill="#171717"/>`);
const GHOST = PLANE_S('#fff');

/** Bàn tay chỉ của dòng "Chạm vào thiệp để mở". */
const HAND = svg('0 0 28 32', `<path d="M10 15V4.5a2 2 0 0 1 4 0V13l.4-1.6a2 2 0 0 1 3.9.4l-.1 1.6.5-1a1.9 1.9 0 0 1 3.5 1.2l-.2 1.4.4-.6a1.8 1.8 0 0 1 3.2 1.6l-1.4 6.6C23.6 26.6 21 30 16.6 30h-2.2c-3 0-5-1.4-6.6-3.8L4 20.4a1.9 1.9 0 0 1 3-2.4z" fill="none" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/>`);

/** Mao lương hồng: nhiều vòng cánh ôm nhau, đậm dần vào lòng. */
function ranun(x: number, y: number, r: number): string {
  const tones = ['#f2b2bd', '#ec9dab', '#f6c3cb', '#e58796', '#f0aab6', '#d96f82'];
  const rings = tones.map((t, i) => {
    const k = 1 - i * 0.15;
    return `<ellipse rx="${(r * k).toFixed(1)}" ry="${(r * k * 0.86).toFixed(1)}" cy="${(-i * r * 0.05).toFixed(1)}" fill="${t}" stroke="#c9677a" stroke-opacity=".35" stroke-width=".6"/>`;
  }).join('');
  return `<g transform="translate(${x} ${y})">${rings}<path d="M${-r * 0.5} ${-r * 0.2}C${-r * 0.2} ${-r * 0.55} ${r * 0.25} ${-r * 0.55} ${r * 0.5} ${-r * 0.2}" fill="none" stroke="#c9677a" stroke-opacity=".5" stroke-width=".8"/></g>`;
}
/** Tulip trắng nụ hé trên cuống dài. */
const wtulip = (x: number, y: number, s: number, rot: number) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0C-1 18 -2 36 0 60" stroke="#6f8a55" stroke-width="2" fill="none"/><path d="M0 2C-9 2-13-6-12-16C-11-22-8-26-6-28C-4-22-2-20 0-20C2-20 4-22 6-28C8-26 11-22 12-16C13-6 9 2 0 2Z" fill="#fbfaf4" stroke="#d6d4c4" stroke-width=".7"/><path d="M0 2C-5 0-7-10-4-20L0-26L4-20C7-10 5 0 0 2Z" fill="#ffffff" stroke="#dcdacb" stroke-width=".6"/></g>`;
/** Cành lá mảnh. */
const leafy = (x: number, y: number, rot: number, len: number, n = 5) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 0V${-len}" stroke="#6f8a55" stroke-width="1.4"/>${Array.from({ length: n }, (_, i) => {
    const t = (i + 1) / (n + 1);
    const side = i % 2 ? 1 : -1;
    return `<path transform="translate(0 ${(-len * t).toFixed(1)}) rotate(${side * 34})" d="M0 0C3-7 3-18 0-26C-3-18-3-7 0 0Z" fill="${i % 2 ? '#7f9a63' : '#93ad74'}"/>`;
  }).join('')}</g>`;
/** Nhành hoa nhỏ hồng nhạt. */
const buds = (x: number, y: number, rot: number) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 0C2-20 6-40 14-62M6-30C14-34 20-40 24-48M10-46C4-52 2-58 2-64" fill="none" stroke="#7f9a63" stroke-width="1.1"/>${[
    [14, -62], [24, -48], [2, -64], [18, -56], [8, -70], [28, -58],
  ].map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="${i % 2 ? 3.2 : 4}" fill="${i % 3 ? '#f1bfcb' : '#e9a1b3'}" stroke="#d0899c" stroke-width=".5"/>`).join('')}</g>`;

/** Phong bì kem mở nắp, lót vải xanh xám. */
const ENV_BACK = svg('0 0 251 301', `<defs><pattern id="cbL" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#7a8570"/><path d="M0 1H4M1 0V4" stroke="#6c7763" stroke-width=".6"/></pattern><linearGradient id="cbE" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9e1cf"/><stop offset="1" stop-color="#d8cfba"/></linearGradient></defs><path d="M2 136L120 4Q125.5-1 131 4L249 136Z" fill="url(#cbE)"/><path d="M12 136L121 14Q125.5 9 130 14L239 136Z" fill="url(#cbL)"/><rect x="0" y="133" width="251" height="168" rx="3" fill="#d6ccb6"/>`);
const ENV_FRONT = svg('0 0 251 169', `<defs><linearGradient id="cbE2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8e0cd"/><stop offset="1" stop-color="#d9cfba"/></linearGradient></defs><path d="M0 2L118 74Q125.5 79 133 74L251 2V166Q251 169 248 169H3Q0 169 0 166Z" fill="url(#cbE2)"/><path d="M1 167L108 84M250 167L143 84" stroke="#c9bea6" stroke-width="1.1"/><path d="M2 4L118 75Q125.5 80 133 75L249 4" fill="none" stroke="#f4efe3" stroke-width="1.2"/>`);
/** Thiệp ghi ngày, nhãn "Thiệp mời cưới" và bó hoa cắm trong phong bì. */
const ENV_INS = svg('0 0 251 336', `<g transform="rotate(22 175 190)"><rect x="124" y="140" width="104" height="92" fill="#fbf9f2" stroke="#e2ddcf"/><path d="M130 146H222" stroke="#ece6d6"/></g>
${leafy(70, 250, -16, 236, 7)}${leafy(84, 250, 10, 200, 6)}${leafy(128, 250, 30, 190, 5)}${buds(156, 200, 26)}${buds(182, 170, 40)}${buds(200, 190, 52)}
${wtulip(30, 120, 1.3, -24)}${wtulip(60, 64, 1.1, -10)}${wtulip(112, 170, 1.05, 12)}${wtulip(136, 160, .95, 28)}${wtulip(88, 150, 1, -2)}
${ranun(76, 192, 36)}
<path d="M62 202Q62 196 70 196H178Q186 196 186 202Q192 206 186 210V250H62V210Q56 206 62 202Z" fill="#f4ebd2" stroke="#b79b6b" stroke-width="1"/><path d="M68 203H180" stroke="#cdb688" stroke-width=".6"/>`);

/** Biểu tượng nét mảnh. */
const ico = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const PEN = ico('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>');
const ARROW_L = svg('0 0 28 14', '<path d="M27 7H2M8 1L2 7l6 6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>');
const ARROW_R = svg('0 0 28 14', '<path d="M1 7h25M20 1l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>');

const JS = `<script>(function(){
var R=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('[data-side]').forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-side');document.querySelectorAll('[data-side]').forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false')});document.querySelectorAll('[data-for]').forEach(function(p){p.hidden=p.getAttribute('data-for')!==k&&p.getAttribute('data-for')!=='all'})})});
document.querySelectorAll('.stp').forEach(function(s){var o=s.querySelector('output'),h=s.querySelector('input'),d=s.querySelector('[data-dec]');function set(n){n=Math.max(1,Math.min(10,n));o.textContent=n;h.value=n;d.style.opacity=n>1?1:.5}d.addEventListener('click',function(){set(+h.value-1)});s.querySelector('[data-inc]').addEventListener('click',function(){set(+h.value+1)});var f=s.closest('form');if(f)f.addEventListener('reset',function(){setTimeout(function(){set(1)})})});
var s=document.querySelector('[data-sign]');if(s)s.addEventListener('click',function(){var f=document.querySelector('.rsvp textarea');if(f){f.scrollIntoView({behavior:R?'auto':'smooth',block:'center'});setTimeout(function(){f.focus()},500)}});
document.querySelectorAll('[data-box]').forEach(function(b){b.addEventListener('click',function(){var c=b.closest('.gbx');c.classList.add('open');var q=c.querySelector('.qs');if(q){q.setAttribute('tabindex','-1');q.focus()}})});
document.querySelectorAll('[data-cf]').forEach(function(box){
  var its=[].slice.call(box.querySelectorAll('.it')),n=its.length,i=0,wrap=box.parentNode,cur=wrap.querySelector('[data-cur]');
  function draw(){its.forEach(function(el,k){var d=k-i;if(d>n/2)d-=n;if(d<-n/2)d+=n;var a=Math.abs(d);
    el.style.transform=a?'translateX('+(d*(a>1?100:112))+'px) translateZ('+(-a*130)+'px) rotateY('+(-Math.sign(d)*58)+'deg) scale('+(a>1?.7:.85)+')':'none';
    el.style.opacity=a===0?1:a===1?.75:a===2?.4:0;el.style.zIndex=10-a;el.classList.toggle('on',a===0);el.setAttribute('aria-hidden',a?'true':'false');el.tabIndex=a?-1:0});
    if(cur)cur.textContent=(i+1<10?'0':'')+(i+1)}
  function go(k){i=(k+n)%n;draw()}
  its.forEach(function(el,k){el.addEventListener('click',function(){if(k!==i)go(k)})});
  var p=wrap.querySelector('[data-prev]'),x=wrap.querySelector('[data-next]');if(p)p.addEventListener('click',function(){go(i-1)});if(x)x.addEventListener('click',function(){go(i+1)});
  var sx=null;box.addEventListener('pointerdown',function(e){sx=e.clientX});box.addEventListener('pointerup',function(e){if(sx===null)return;var dx=e.clientX-sx;sx=null;if(Math.abs(dx)>40)go(i+(dx<0?1:-1))});
  draw();
});
})();</script>`;

export function renderChuyenBayHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride, v.photos.walk]);
  const bigP = v.photos.hero || q.next();
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const moP = v.photos.walk || q.next();
  const alb = q.take(10);
  const gbP = q.next() || bigP;
  const endP = q.next() || moP || bigP;
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const guest = v.guest === 'Quý Khách' || v.guest === 'bạn' ? 'Quý vị &amp; Gia đình' : v.guest;
  const dateLong = `${Number(v.day)} Tháng ${Number(v.month)} ${v.yearStr}`;
  const lun = v.lunar ? `( ${v.lunar.replace(/^\(tức /, 'Tức ').replace(/\)$/, '')} )` : '';
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const par = (x: typeof g) => `${x.father ? `<p><span>Ông:</span> ${x.father}</p>` : ''}${x.mother ? `<p><span>Bà:</span> ${x.mother}</p>` : ''}`;
  const hasFam = !!(g.father || g.mother || b.father || b.mother);

  const ev = (title: string, t: string, side: string, place: string, addr: string, map: string) =>
    `<div class="ev" data-for="${side}"${side === 'trai' ? ' hidden' : ''}><h2 data-anim="fadeInDown">${title}</h2>${place ? `<p class="pl" data-anim="fadeInUp">${place}</p>` : ''}${
      v.hasDate
        ? `<div data-anim="fadeInUp"><p class="tm">${t ? `<b>${t}</b> · ` : ''}${v.weekday}</p><p class="dt">${Number(v.day)} tháng ${Number(v.month)}, ${v.yearStr}</p>${lun ? `<p class="lu">${lun}</p>` : ''}</div>`
        : ''
    }${addr ? `<p class="ad">${addr}</p>` : ''}${map ? `<a class="cb-btn" href="${map}" target="_blank" rel="noopener" data-anim="fadeInDown">Xem bản đồ</a>` : ''}</div>`;

  const rsvp = rsvpHtml(v)
    .replace('placeholder="Nhập tên của bạn"', 'placeholder="Tên của bạn"')
    .replace('<fieldset><legend>Bạn là khách của</legend>', '<fieldset class="sd"><legend>Bạn là khách của</legend>')
    .replace('/> Nhà trai', '/>Khách nhà trai')
    .replace('/> Nhà gái', '/>Khách nhà gái')
    .replace('/> Có, tôi sẽ tham dự', '/>Tôi sẽ đến')
    .replace('/> Tôi bận, rất tiếc không thể tham dự', '/>Rất tiếc, tôi bận')
    .replace('<label data-guests>', '<div data-guests>')
    .replace(
      /Số lượng người tham dự<select name="guestsCount">[\s\S]*?<\/select><\/label>/,
      '<span>Số người tham dự</span><span class="stp"><button type="button" data-dec aria-label="Bớt một người">−</button><output aria-live="polite">1</output><input type="hidden" name="guestsCount" value="1" /><button type="button" data-inc aria-label="Thêm một người">+</button></span></div>'
    )
    .replace('placeholder="Gửi lời chúc tới hai bạn"', 'placeholder="Lời chúc gửi cô dâu chú rể"');

  const gifts = v.gifts
    .map(
      (x) => `<div><p>${x.label}</p><strong>${x.owner || (x.label === 'Cô dâu' ? b.name : x.label === 'Chú rể' ? g.name : '&nbsp;')}</strong><span class="qr">${
        x.qr ? `<img src="${x.qr}" alt="Mã QR chuyển khoản ${x.bank}" loading="lazy" />` : `<span><b>${x.number}</b>${x.bank ? `<small>${x.bank}</small>` : ''}</span>`
      }</span>${x.qr ? '' : `<button type="button" class="cp2" data-copy="${x.number}">Sao chép số tài khoản</button>`}</div>`
    )
    .join('');

  const cal = () => {
    const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
    const n = new Date(v.year, v.monthIndex + 1, 0).getDate();
    const cells = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((h) => `<span class="h" aria-hidden="true">${h}</span>`);
    for (let i = 0; i < lead; i++) cells.push('<span aria-hidden="true"></span>');
    for (let d = 1; d <= n; d++) cells.push(d === v.dayNum ? `<span class="on" aria-label="Ngày cưới ${d}">${d}</span>` : `<span>${d}</span>`);
    return `<div class="mc" role="group" aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}" data-anim="fadeInUp">${cells.join('')}</div>`;
  };
  const cdCell = (k: string, l: string) => `<div class="cd-cell"><b data-cd="${k}">00</b><span>${l}</span></div>`;
  const two = (n: number) => (n < 10 ? `0${n}` : String(n));

  const body = `
<div class="intro cb-cv" data-cover aria-label="Bìa thiệp">
  <div class="cb-sky" aria-hidden="true"></div>
  <div class="w375">
    <p class="nm">${g.name} &amp; ${b.name}</p>
    <p class="k">Trân trọng kính mời</p>
    <p class="g">${guest}</p>
    <div class="cb-env" aria-hidden="true">
      <span class="bk">${ENV_BACK}</span>
      <span class="ins">${ENV_INS}${v.hasDate ? `<p class="nt">${Number(v.day)} tháng ${Number(v.month)} ${v.yearStr}<br/>${v.weekday.toLowerCase()}</p>` : ''}<p class="lb">Thiệp mời cưới</p></span>
      <span class="fr">${ENV_FRONT}</span>
    </div>
    <p class="tap">Chạm vào thiệp để mở</p>
    <span class="hand" aria-hidden="true">${HAND}</span>
    <button type="button" data-open aria-label="Mở thiệp của ${g.name} và ${b.name}"></button>
  </div>
</div>
${heartFallHtml('#e7839f', 10)}
<div class="page cb">
  <section class="hero cb-sky">
    <div class="w375">
      <p class="wd" data-anim="fadeInUp">Wedding day</p>
      <div data-anim="fadeInRight"><p class="n1">${g.name}<i aria-hidden="true">&amp;</i></p><p class="n2">${b.name}</p></div>
      <span class="fl fp" data-anim="fadeInLeft">${FLIGHT}</span>
      <p class="q" data-anim="fadeInUp">Một tình yêu<br/>được khắc trên tim</p>
      <span class="fl pl">${PLANE}</span>
    </div>
  </section>
  <section class="tk w375">
    <span class="fl" style="left:-52px;top:126px;width:130px;height:150px;rotate:-62deg" data-anim="fadeInRight">${TULIP_HEAD}</span>
    <div class="card">
      <div class="l">
        <h2 data-anim="fadeInUp">Trân trọng<br/>kính mời</h2>
        <p class="gu" data-anim="fadeInUp">${guest}</p>
        <p class="ds" data-anim="fadeInDown">Tới dự buổi tiệc thân mật chung vui cùng gia đình chúng tôi</p>
        <div class="perf">${PERF}<i>${PLANE_S(A)}</i></div>
        <div class="cl" style="left:15px" data-anim="fadeInLeft"><span>Class</span><b>Luxury</b></div>
        ${v.hasDate ? `<div class="cl" style="left:124px" data-anim="fadeInRight"><span>Date</span><b>${v.day}.${v.month}.${v.yearStr}</b></div>` : ''}
      </div>
      <div class="r" aria-hidden="true">${v.hasDate ? `<span class="v2">${dateLong}</span><span class="v1">${dateLong}</span>` : ''}</div>
    </div>
    <span class="fl" style="left:300px;top:318px;width:90px;height:90px;rotate:15deg" data-anim="fadeInRight">${TULIP_HEAD}</span>
  </section>
  ${hasFam ? `<section class="fam"><h2 data-anim="fadeInDown">Hai gia đình</h2><div class="cols"><div data-anim="fadeInLeft"><h3>Nhà trai</h3>${par(g)}</div><span class="mid">${MID}</span><div data-anim="fadeInRight"><h3>Nhà gái</h3>${par(b)}</div></div></section>` : ''}
  <section class="evs">
    <span class="fl gh">${GHOST}</span>
    ${ceremony ? `<div class="sw" role="tablist" aria-label="Xem lễ của nhà gái hoặc nhà trai"><button type="button" role="tab" data-side="gai" aria-selected="true">Nhà gái</button><button type="button" role="tab" data-side="trai" aria-selected="false">Nhà trai</button></div>` : ''}
    ${ev('Tiệc cưới', v.time, 'all', v.venue, v.address, v.mapUrl)}
    ${ceremony ? `${ev('Lễ Vu Quy', ceremony.time, 'gai', 'Tư gia nhà gái', '', '')}${ev('Lễ Thành Hôn', ceremony.time, 'trai', 'Tư gia nhà trai', '', '')}` : ''}
  </section>
  ${bigP ? `<img class="big" src="${bigP}" alt="${alt}" loading="lazy" decoding="async" data-anim="fadeInUp" />` : ''}
  ${groomP || brideP ? `<section class="cp"><h2 data-anim="fadeInDown">Cô dâu &amp; Chú rể</h2>
    <div class="row"><span class="ph" style="left:31px" data-anim="fadeInLeft">${img(groomP, `Chú rể ${g.name}`)}</span><div class="tx" style="left:194px" data-anim="fadeInRight"><p>Chú rể</p><strong>${g.name}</strong></div></div>
    <div class="row"><span class="ph" style="left:200px" data-anim="fadeInRight">${img(brideP, `Cô dâu ${b.name}`)}</span><span class="fl" style="left:290px;top:140px;width:100px;height:95px;z-index:2;rotate:-8deg">${TULIP_PAIR}</span><div class="tx" style="left:31px" data-anim="fadeInLeft"><p>Cô dâu</p><strong>${b.name}</strong></div></div>
  </section>` : ''}
  ${v.iso ? `<section class="cdw"><span class="fl gh">${GHOST}</span><h2 data-anim="fadeInLeft">Đến ngày chung đôi</h2><div class="cd" data-countdown="${v.iso}" role="timer" aria-label="Thời gian đến ngày cưới" data-anim="fadeInRight">${cdCell('d', 'Ngày')}${cdCell('h', 'Giờ')}${cdCell('m', 'Phút')}${cdCell('s', 'Giây')}</div></section>` : ''}
  ${v.hasDate ? `<section class="mo${moP ? '' : ' np'}">${moP ? img(moP, alt) : ''}<div class="mcw"><h2 data-anim="fadeInDown">Tháng ${Number(v.month)}</h2><p class="yr">${v.yearStr}</p>${cal()}</div></section>` : moP ? `<section class="mo">${img(moP, alt)}</section>` : ''}
  ${alb.length ? `<section class="alb"><h2 data-anim="fadeInDown">Album ảnh</h2><div data-anim="fadeInUp"><div class="cf" data-cf role="region" aria-label="Album ảnh cưới">${alb.map((x, i) => `<button type="button" class="it" aria-label="Ảnh ${i + 1}">${img(x, `${alt} ${i + 1}`)}</button>`).join('')}</div>${
    alb.length > 1 ? `<div class="cfn"><button type="button" data-prev aria-label="Ảnh trước">${ARROW_L}</button><p><b data-cur>01</b> / ${two(alb.length)}</p><button type="button" data-next aria-label="Ảnh sau">${ARROW_R}</button></div>` : ''
  }</div></section>` : ''}
  ${v.gifts.length ? `<section class="gbw w375"><span class="fl" data-anim="fadeInRight" style="rotate:-25deg">${TULIP_HEAD}</span><div class="gbx"><h2 data-anim="fadeInDown">Hộp mừng cưới</h2><p class="ds" data-anim="fadeInUp">Sự hiện diện của bạn là món quà quý giá nhất đối với chúng tôi</p><button type="button" class="cb-btn" data-box>Mở hộp mừng cưới</button><div class="qs">${gifts}</div><p class="hint">Mở ứng dụng ngân hàng để quét mã</p></div></section>` : ''}
  <section class="rsw"><div class="rcd" data-anim="fadeInUp"><div class="hd"><p>${PLANE_S('#fff')}R.S.V.P</p><h2>Xác nhận tham dự</h2></div><div class="bd"><p class="ds">Vui lòng hồi âm sớm để việc đón tiếp được chuẩn bị chu đáo nhất.</p>${rsvp}</div></div></section>
  <section class="gbk"><h2 data-anim="fadeInDown">Sổ lưu bút</h2><p class="ds" data-anim="fadeInUp">Ký tên và gửi những lời chúc tốt đẹp nhất đến cô dâu chú rể trong ngày trọng đại.</p>
    <div class="ph" data-anim="fadeInUp">${gbP ? img(gbP, alt) : ''}<span class="pill">${PEN}Chữ ký đầu tiên đang chờ bạn</span></div>
    ${v.real ? '' : '<p class="ct">0 chữ ký</p>'}
    <div class="sg"><button type="button" class="cb-btn" data-sign>${PEN}Ký tên &amp; gửi lời chúc</button></div>
    ${v.real ? '' : `<ul class="wl">${SAMPLE_WISHES.map(([n, d, m]) => `<li data-anim="fadeInUp"><p class="h"><strong>${n}</strong><time>${d.replace(/\//g, '.')}</time></p><p>${m}${/[.!?]$/.test(m) ? '' : '!'}</p></li>`).join('')}</ul>`}
  </section>
  <section class="ty"><p data-anim="fadeInRight">Cảm ơn Quý khách đã dành tình cảm và những lời chúc tốt đẹp cho chúng tôi. Mỗi sự yêu thương và sẻ chia đều là món quà quý giá, góp phần làm cho hành trình hạnh phúc của chúng tôi thêm ý nghĩa và đáng nhớ.</p>${endP ? `<img class="ph" src="${endP}" alt="${alt}" loading="lazy" decoding="async" data-anim="fadeInLeft" />` : ''}</section>
  <footer class="ft"><div class="cb-sky" aria-hidden="true"></div><h2 data-anim="fadeInUp">With Love</h2><p class="nm" data-anim="fadeInRight"><span>${g.name}</span><i aria-hidden="true">&amp;</i><span>${b.name}</span></p></footer>
</div>
${JS}`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: CHUYEN_BAY_ID });
}
