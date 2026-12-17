import type { WeddingConfig } from '../types';
import { buildView, countdownHtml, documentHtml, giftsHtml, HEART_PATH, img, photoQueue, rsvpHtml, waxSeal } from './shared';
import { FALL_CSS, giftBoxSvg, heartFallHtml, initials, MONTHS_EN, monthTable, PAPER, SEAL_RINGS } from './motdoiKit';

/**
 * Mẫu Mộc Lan Xanh, dựng lại 1:1 theo mẫu "Duyên dáng Blue" (graceful-blue) của motdoi.com.vn (đo ở khổ 375px,
 * cao 8823px). Cùng bố cục với Duyên dáng 04 / Pastel nhưng đổi sang xanh lam #2f628c trên giấy trắng ngà, hoa
 * mộc lan vẽ nét xanh nhạt điểm khắp trang.
 * Bìa: hai tấm rèm giấy xanh nhạt có hoa nét mảnh, mép chỉ xanh đậm và dấu sáp xanh hai nhẫn; chạm để hai tấm rèm
 * trượt ra hai bên, tim xanh rơi suốt trang. Trang: ảnh bìa "We're getting married" chữ viết tay trắng, tên đôi và
 * ngày; vòng chữ lồng; "We will become husband and wife in" đếm ngược 92 : 7 : 11 : 13; phong bì xanh nhạt có hai
 * ảnh polaroid nghiêng, cành hoa nét lớn và dấu sáp; ảnh "SAVE THE DATE"; hai họ; nút Nhà gái / Nhà trai đổi lễ;
 * thân mời, tên đôi "and"; Lễ vu quy / Tiệc cưới có nút chỉ đường nhịp đập; dress code ba chấm màu; mép giấy xé
 * xanh; The story of love với ảnh polaroid chú rể / cô dâu; dải phim xanh đậm chạy ngang; The Album Of Love; lưới
 * ảnh hai cột; lịch "2027" chồng chữ tháng viết tay, tim xanh ngày cưới nhịp đập; Timeline trên ảnh, trượt ngang;
 * Sổ lưu bút có ảnh trong khung chữ ký; Trân trọng đón tiếp! (hồi âm); Hộp mừng cưới hộp quà nơ xanh nhịp đập;
 * chân trang ảnh phủ xanh đêm "Thank you".
 * Font: Lora, Inter giữ đúng bản gốc; High Spirited → Ms Madi, Ergisa → Cormorant Garamond.
 * Rèm bìa, hoa, phong bì, dấu sáp, hộp quà, dải phim và biểu tượng lịch trình tự vẽ bằng SVG / CSS.
 */
export const DUYEN_DANG_BLUE_ID = 'duyen-dang-blue';

const FONTS = 'family=Lora:ital,wght@0,400;0,500;0,700;1,400;1,500&family=Inter:wght@400;500;600&family=Ms+Madi&family=Cormorant+Garamond:wght@400;500';

const B = '#2f628c';
const BR = '47,98,140';

/** Mép giấy xé răng cưa hai bờ. */
const TORN = `url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 375 18%27 preserveAspectRatio=%27none%27%3E%3Cpath d=%27M0 6L12 3L22 7L35 2L48 6L60 4L74 8L88 3L101 6L115 2L128 7L141 4L155 8L168 3L182 6L195 2L208 7L222 3L236 7L249 2L262 6L276 3L290 8L303 4L317 7L330 2L344 6L358 3L375 6V13L362 15L349 11L336 16L322 12L309 15L296 11L282 16L268 12L255 15L241 11L228 16L214 13L200 16L187 11L173 15L160 12L146 16L132 11L118 15L105 12L91 16L77 11L64 15L50 12L36 16L22 11L10 15L0 12Z%27/%3E%3C/svg%3E") 0 0/100% 100%`;

const CSS = `
:root{--gr:${BR};--g:${B};--gd:#315675;--lo:'Lora',serif;--in:'Inter',sans-serif;--hs:'Ms Madi',cursive;--er:'Cormorant Garamond',serif}
body{background:#e3ecf1;font-family:var(--lo);color:var(--g)}
.page{position:relative;background:#fcfcfa ${PAPER};overflow:hidden}
.page>*{position:relative}
.c{text-align:center}
${FALL_CSS}
@keyframes gZoom{from{opacity:0;transform:scale(.88)}to{opacity:1;transform:none}}
@keyframes gRise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
@keyframes gPulse{0%,100%{box-shadow:0 4px 8px rgba(55,46,30,.17)}50%{box-shadow:0 4px 8px rgba(55,46,30,.17),0 0 0 5px rgba(var(--gr),.13)}}
@keyframes gBeat{0%,28%,70%,100%{transform:scale(1)}14%,42%{transform:scale(1.08)}}
@keyframes gGift{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}
@keyframes gFilm{to{transform:translateX(-50%)}}
@keyframes blRing{0%{box-shadow:0 0 0 0 rgba(var(--gr),.35)}100%{box-shadow:0 0 0 18px rgba(var(--gr),0)}}
.bl-cv{position:fixed;inset:0;z-index:70;transition:visibility 0s linear 3s}
.is-open .bl-cv{visibility:hidden;pointer-events:none}
.bl-cv .l,.bl-cv .r{position:absolute;top:0;bottom:0;overflow:hidden;transition:transform 3s cubic-bezier(.3,.1,.25,1)}
.bl-cv .l{left:0;width:68%;z-index:1;background:#d9f0f5;box-shadow:6px 0 18px rgba(16,45,70,.16)}
.bl-cv .r{right:0;width:50%;background:#f7fcfd}
.bl-cv .l::before,.bl-cv .r::before{content:"";position:absolute;inset:0;background:${PAPER}}
.bl-cv .l::after{content:"";position:absolute;top:0;bottom:0;right:0;width:22px;background:linear-gradient(90deg,rgba(255,255,255,0),#f4fbfd 70%);border-right:1px solid var(--g)}
.bl-cv .r::after{content:"";position:absolute;top:0;bottom:0;left:0;border-left:1px solid var(--g)}
.bl-cv .fw{position:absolute;width:300px;height:160px;opacity:.85}
.bl-cv .fw svg{width:100%;height:100%;display:block}
/* Ảnh bìa và tên cô dâu chú rể giữa cánh rèm trái: khung vòm viền trắng chỉ xanh, tên serif nghiêng, ngày in hoa giãn chữ */
.bl-cv .cvn{position:absolute;z-index:1;left:0;right:22px;top:12%;display:flex;flex-direction:column;align-items:center;text-align:center;padding:0 16px}
.bl-cv .ph{width:min(80%,270px);aspect-ratio:3/4.2;margin:0;padding:6px;background:#fff;border-radius:999px 999px 6px 6px;box-shadow:0 0 0 1px var(--g),0 14px 30px -12px rgba(16,45,70,.45)}
.bl-cv .nm{margin:22px 0 0;font-family:var(--er);font-style:italic;font-weight:500;font-size:clamp(26px,8vw,34px);line-height:1.15;color:var(--gd);text-transform:none;letter-spacing:0;overflow-wrap:anywhere}
.bl-cv .nm i{display:block;font-size:.7em;line-height:1.3;color:var(--g)}
.bl-cv .dd{margin:12px 0 0;padding-top:10px;border-top:1px solid rgba(var(--gr),.5);font-family:var(--lo);font-size:13px;letter-spacing:.32em;text-indent:.32em;color:var(--gd)}
.bl-cv .ph img{display:block;width:100%;height:100%;object-fit:cover;border-radius:999px 999px 3px 3px}
.is-open .bl-cv .l{transform:translateX(-102%)}
.is-open .bl-cv .r{transform:translateX(102%)}
.bl-cv button{position:absolute;inset:0;z-index:2;border:0;background:none;cursor:pointer}
.bl-cv .sl{position:absolute;z-index:1;left:calc(68% - 40px);top:calc(57% - 40px);width:80px;height:80px;border-radius:50%;animation:blRing 2s ease-out infinite;transition:transform 3s cubic-bezier(.3,.1,.25,1),opacity .8s ease 1.6s}
.bl-cv .sl svg{width:100%;height:100%;display:block;filter:drop-shadow(0 4px 6px rgba(0,0,0,.25))}
.is-open .bl-cv .sl{transform:translateX(-80vw);opacity:0;animation:none}
.bfl{position:absolute;pointer-events:none;z-index:0}
.bfl svg{width:100%;height:100%;display:block}
.hero{position:relative;height:582px;color:#fff}
.hero>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.hero::after{content:"";position:absolute;left:0;right:0;bottom:0;height:260px;background:linear-gradient(rgba(253,251,251,0),rgba(1,1,1,.5))}
.hero h1{position:absolute;top:20px;left:0;right:0;z-index:1;font-family:var(--hs);font-weight:400;font-size:44px;line-height:60px;text-align:center;white-space:nowrap}
.is-open .hero h1{animation:gZoom 1.3s ease both}
.hero .tx{position:absolute;left:12px;right:12px;top:435px;z-index:1;text-align:center}
.is-open .hero .tx{animation:gRise 1.4s ease .2s both}
.hero .tx em{display:block;font-weight:500;font-size:18px;line-height:27px}
.hero .tx b{display:block;font-weight:400;font-size:18.75px;line-height:30px;letter-spacing:1px;text-transform:uppercase;margin-top:10px}
.hero .tx span{display:block;font-size:19px;line-height:30px;letter-spacing:3px}
.mono{display:flex;justify-content:center;align-items:center;width:120px;height:120px;margin:80px auto 0;border:1px solid rgba(var(--gr),.55);border-radius:50%;font-family:var(--hs);font-weight:600;font-size:56px;line-height:1;white-space:nowrap;color:var(--g)}
.mono i{font-style:normal;display:inline-block}
.mono i+i{margin-left:-12px;rotate:-5deg}
.wb{font-family:var(--in);font-size:21px;line-height:31.5px;letter-spacing:1px;text-transform:uppercase;margin-top:40px;padding:0 16px}
.cd{display:flex;justify-content:center;margin-top:18px;font-family:var(--er);font-size:33px;line-height:50px}
.cd-cell{display:block;width:45px}
.cd-cell span{display:none}
.cd-cell b{font-weight:400}
.cd-cell+.cd-cell::before{content:":";display:inline-block;width:30px;margin-left:-30px;position:absolute}
.cd-cell+.cd-cell{margin-left:30px;position:relative}
.env{height:515px;margin:24px 16px 0}
.env .fl{position:absolute;left:-16px;top:0;width:375px;height:250px}
.env .bk{position:absolute;left:0;right:0;bottom:0;height:250px}
.env .bk svg,.env .fl svg,.env .fr svg{width:100%;height:100%;display:block}
.env .pol{position:absolute;background:#fff;border:4px solid #fff;box-shadow:0 3px 8px rgba(0,0,0,.16)}
.env .pol img{width:100%;height:100%;object-fit:cover;display:block}
.env .fr{position:absolute;left:0;right:0;bottom:0;height:150px;z-index:2}
.env .sl{position:absolute;left:calc(50% - 30px);bottom:62px;width:60px;height:60px;z-index:3;filter:drop-shadow(0 3px 4px rgba(0,0,0,.25))}
.env .sl svg{width:100%;height:100%}
.std{height:330px;margin-top:79px;color:#fff}
.std>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.std::after{content:"";position:absolute;inset:0;background:rgba(1,1,1,.3)}
.std h2{position:absolute;left:24px;right:90px;bottom:12px;z-index:1;font-family:var(--er);font-weight:400;font-size:46px;line-height:46px;letter-spacing:1px;text-transform:uppercase}
.fam{display:grid;grid-template-columns:1fr 1fr;gap:0 32px;margin:100px 12px 0}
.fam::after{content:"";position:absolute;left:50%;top:0;width:2px;height:104px;background:var(--g)}
.fam h3{font-family:var(--er);font-weight:400;font-size:23px;line-height:28px;letter-spacing:3px;text-transform:uppercase}
.fam h3::after{content:"";display:block;width:46px;height:1px;margin:10px auto 0;background:var(--g)}
.fam p{font-size:12.2px;line-height:24px}
.fam h3+p{margin-top:2px}
.sw{display:flex;width:209px;margin:36px auto 0;padding:1px;border:1px solid rgba(var(--gr),.5);background:rgba(255,255,255,.5)}
.sw button{flex:1;height:39px;border:0;background:none;font-family:var(--lo);font-size:14px;letter-spacing:.84px;text-transform:uppercase;color:#3b607d;cursor:pointer}
.sw button[aria-selected=true]{background:var(--g);color:#fff}
.inv{font-size:14px;line-height:22px;margin-top:24px}
.qv{display:block;width:310px;margin:8px auto 0;padding-bottom:4px;border-bottom:1px solid var(--g);font-family:var(--er);font-size:28px;line-height:36px;letter-spacing:.56px;color:var(--gd)}
.nm{font-family:var(--er);font-size:36px;line-height:47px;letter-spacing:1px;text-transform:uppercase}
.and{font-family:var(--hs);font-size:42px;line-height:38px}
.ev{margin:46px 12px 0;text-align:center}
.ev[hidden]{display:none}
.ev h4{display:flex;align-items:center;gap:14px;justify-content:center;font-family:var(--er);font-weight:400;font-size:23px;line-height:31px;letter-spacing:2.2px;text-transform:uppercase}
.ev h4::before,.ev h4::after{content:"";width:52px;height:1px;background:var(--g)}
.ev .tm{display:inline-block;margin-top:20px;padding:0 6px;border-top:2px solid var(--g);font-size:24px;line-height:31px;text-transform:uppercase}
.ev .dt{font-size:28px;line-height:36px;letter-spacing:1px;padding:0 4px 4px;border-bottom:2px solid var(--g);display:inline-block}
.ev .lu{font-size:14px;line-height:24px;margin-top:18px}
.ev .lb{font-size:14px;line-height:21px;margin-top:18px}
.ev .pl{font-size:18px;line-height:27px;letter-spacing:.36px;text-transform:uppercase;margin-top:8px}
.ev .ad{font-style:italic;font-size:14px;line-height:24px;margin-top:4px}
.go{display:inline-flex;align-items:center;gap:8px;margin-top:16px;padding:0 10px;line-height:21px;border-radius:2px;background:#fff;color:var(--g);font-weight:500;font-size:14px;text-transform:uppercase;text-decoration:none;animation:gPulse 2s ease-in-out infinite}
.go svg{width:11px;height:14px}
.sep{height:1px;margin:46px 12px 0;background:rgba(var(--gr),.3)}
.dc{display:flex;justify-content:center;gap:8px;margin-top:12px}
.dc span{width:36px;height:36px;border-radius:50%;box-shadow:0 1px 4px rgba(15,23,42,.12)}
.torn{display:block;height:18px;margin-top:20px;background:linear-gradient(#d4e3ec,#b9cfdd);-webkit-mask:${TORN};mask:${TORN}}
.sh{font-family:var(--in);font-weight:500;font-size:27px;line-height:32px;text-transform:uppercase;text-align:center;margin-top:84px;color:var(--g)}
.sto{height:500px;margin-top:40px}
.pp{position:absolute;padding:12px;background:#fff;border-radius:2px;box-shadow:1px 3px 1px #b6b6b6}
.pp img{width:100%;height:100%;object-fit:cover;display:block}
.sto .lb{position:absolute;width:170px;text-align:center}
.sto .lb em{display:block;font-family:var(--hs);font-style:normal;font-size:43px;line-height:43px}
.sto .lb b{display:block;font-weight:400;font-size:18px;line-height:24px;text-transform:uppercase}
.film{height:100px;margin-top:40px;background:#2c4c68;overflow:hidden}
.film::before,.film::after{content:"";position:absolute;left:0;right:0;height:7px;z-index:1;background:repeating-linear-gradient(90deg,#f4f8fb 0 7px,transparent 7px 12px);border-radius:1px}
.film::before{top:4px}.film::after{bottom:4px}
.film .tr{position:absolute;top:15px;left:0;display:flex;gap:2px;height:70px;animation:gFilm 19s linear infinite}
.film .tr span{flex:0 0 101px;height:70px;background:rgba(52,84,108,.14)}
.film .tr img{width:100%;height:100%;object-fit:cover;display:block}
.alb{height:580px;margin-top:10px}
.alb .t1{position:absolute;left:10px;top:47px;width:108px;text-align:center;z-index:1}
.alb .t1 em{display:block;font-family:var(--hs);font-style:normal;font-weight:500;font-size:62px;line-height:70px}
.alb .t1 b,.alb .t2{font-weight:400;font-size:24px;line-height:36px;text-transform:uppercase}
.alb .t2{position:absolute;left:204px;top:314px;width:151px;text-align:center}
.alb .fo{left:0;right:0;top:284px;height:300px;opacity:.7}
.grid{display:grid;grid-template-columns:185px 185px;justify-content:space-between;row-gap:5px}
.grid span{height:231px}
.grid img{width:100%;height:100%;object-fit:cover;display:block}
.calw{margin:36px 16px 0}
.calw .y{font-size:74px;line-height:74px;text-align:center}
.calw .m{position:absolute;left:0;right:0;top:29px;font-family:var(--hs);font-size:58px;line-height:63px;text-align:center;rotate:-4deg}
.mt{width:100%;margin-top:30px;border-collapse:collapse;text-align:center}
.mt th{font-weight:400;font-size:14px;line-height:38px;text-transform:uppercase}
.mt td{position:relative;height:35px;font-size:16px}
.mt .hb{position:absolute;left:50%;top:50%;width:41px;height:41px;margin:-20px 0 0 -20px;color:var(--g);animation:gBeat 1.35s ease-in-out infinite}
.mt .hb svg{width:100%;height:100%;display:block}
.mt .is-day b{position:relative;color:#fff;font-weight:700}
.tline{height:320px;margin-top:52px;color:#fff;overflow:hidden;border-top:2px solid var(--g)}
.tline>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.tline::after{content:"";position:absolute;inset:0;background:rgba(1,1,1,.4)}
.tline h2{position:relative;z-index:1;font-weight:400;font-size:40px;line-height:44px;text-transform:uppercase;text-align:center;padding-top:64px}
.tline .trk{position:relative;z-index:1;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin-top:24px;padding:0 6px}
.tline .trk::-webkit-scrollbar{display:none}
.tline .trk::before{content:"";position:absolute;left:16px;top:54px;height:1px;width:var(--w,100%);background:rgba(255,255,255,.85)}
.tline .it{position:relative;flex:0 0 33.33%;scroll-snap-align:start;text-align:center;padding:0 4px}
.tline .it svg{display:block;width:36px;height:36px;margin:0 auto}
.tline .it i{display:block;width:9px;height:9px;margin:2px auto 6px;border-radius:50%;background:#fff}
.tline .it b{display:block;font-weight:400;font-size:17px;line-height:19px}
.tline .it p{font-size:14px;line-height:19.6px;text-transform:uppercase;margin-top:4px}
.big{font-family:var(--hs);font-weight:500;font-size:56px;line-height:72px;text-align:center}
.gp{font-size:16px;line-height:24px;padding:0 20px;text-align:center}
.gbk{margin:28px 20px 0;padding:16px 14px;background:rgba(255,255,255,.76);border:1px solid rgba(var(--gr),.34);box-shadow:0 14px 34px rgba(36,77,115,.1)}
.gbk .hd{display:flex;justify-content:space-between;font-size:14px;line-height:21px;letter-spacing:1.68px;text-transform:uppercase}
.gbk .hd small{font-size:12px;letter-spacing:.96px;color:#63839a}
.gbk .pad{position:relative;display:grid;place-items:center;height:460px;margin-top:12px;background:#eef8fa;border:1px solid rgba(var(--gr),.28);box-shadow:inset 0 0 26px rgba(36,77,115,.08);overflow:hidden}
.gbk .pad>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.gbk .pad::after{content:"";position:absolute;inset:0;background:rgba(247,252,253,.12)}
.gbk .pad span{position:relative;z-index:1;display:flex;align-items:center;gap:6px;font-style:italic;font-size:14px;color:rgba(71,118,154,.68)}
.gbk .pad span svg{width:16px;height:16px}
.btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:12px;height:45px;border:1px solid var(--g);background:var(--g);color:#fff;font-family:var(--lo);font-size:16px;letter-spacing:1.76px;text-transform:uppercase;cursor:pointer}
.btn svg{width:16px;height:16px}
.wish{margin:18px 20px 0;padding:14px 15px;background:rgba(255,255,255,.76);border:1px solid rgba(var(--gr),.2);box-shadow:0 5px 15px rgba(36,77,115,.05)}
.wish+.wish{margin-top:9px}
.wish .hd{display:flex;justify-content:space-between}
.wish strong{font-size:14px;line-height:21px}
.wish time{font-size:12px;color:#6b8799}
.wish p{font-size:14px;line-height:23.1px;color:var(--gd);margin-top:6px}
.lab{font-size:13px;line-height:19.5px;letter-spacing:2.21px;text-transform:uppercase;color:var(--gd);text-align:center;margin-top:100px}
.rsvp-box{margin:28px 20px 0;padding:20px 17px;background:rgba(255,255,255,.76);border:1px solid rgba(var(--gr),.42);box-shadow:0 10px 24px rgba(23,55,84,.1)}
.rsvp{gap:10px;color:var(--gd)}
.rsvp h3{display:none}
.rsvp label,.rsvp fieldset,.rsvp legend{font-size:14px}
.rsvp fieldset{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.rsvp fieldset legend{grid-column:1/-1;margin-bottom:6px}
.rsvp label.opt{display:flex;align-items:center;justify-content:center;gap:6px;height:48px;padding:0 6px;text-align:center;border:1px solid rgba(var(--gr),.38);background:#fff;color:var(--gd);cursor:pointer}
.rsvp label.opt:has(input:checked){background:var(--g);border-color:var(--g);color:#fff}
.rsvp label.opt input{position:absolute;opacity:0;pointer-events:none}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:9px 10px;font-size:14px;border:1px solid rgba(var(--gr),.38);border-radius:0;background:#fff}
.rsvp button[type=submit]{height:43px;background:var(--g);color:#fff;border-radius:1px;font-size:16px;font-weight:400;letter-spacing:1.92px;text-transform:uppercase}
.gbx{display:block;width:236px;height:236px;margin:34px auto 0;padding:14px;border:2px solid var(--g);border-radius:8px;background:#fff;cursor:pointer;animation:gGift 1.7s ease-in-out infinite}
.gbx svg{width:100%;height:100%}
.gift-list{padding:0 20px}
.gift-card{background:#fff;padding:14px;margin-top:12px;text-align:center;color:var(--gd);border:1px solid rgba(var(--gr),.3)}
.gift-qr{width:150px;height:150px;margin:8px auto}
.ft{margin-top:52px;height:500px;background:#173754;color:#f7fcfd;overflow:hidden;border-top:2px solid var(--g)}
.ft>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.ft::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(rgba(17,37,55,.12) 28%,rgba(11,31,48,.86))}
.ft .tx{position:absolute;left:32px;right:32px;bottom:40px;z-index:2;text-align:center}
.ft h2{font-family:var(--hs);font-weight:400;font-size:54px;line-height:54px;color:#d9f3f7}
.ft p{font-style:italic;font-size:16px;line-height:24.8px;margin-top:8px}
.ft small{display:block;font-weight:500;font-size:11px;line-height:16.5px;letter-spacing:1.1px;text-transform:uppercase;color:#fff;margin-top:16px}
`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
const ico = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const PEN = ico('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>');
const PIN = '<svg viewBox="0 0 11 14" aria-hidden="true"><path d="M5.5 0A5.5 5.5 0 0 0 0 5.5C0 9.6 5.5 14 5.5 14S11 9.6 11 5.5A5.5 5.5 0 0 0 5.5 0Z" fill="currentColor"/></svg>';

/** Một bông mộc lan nở năm cánh, nét xanh và lớp màu nước nhạt; (x, y) tâm hoa, r bán kính, a góc xoay. */
const blossom = (x: number, y: number, r: number, a: number, st: string, wash: string) => {
  const petals = [0, 72, 144, 216, 288].map((d) => `<path transform="rotate(${d})" d="M0 0C${-r * 0.42} ${-r * 0.25} ${-r * 0.5} ${-r * 0.86} 0 ${-r}C${r * 0.5} ${-r * 0.86} ${r * 0.42} ${-r * 0.25} 0 0Z"/>`).join('');
  const veins = [0, 72, 144, 216, 288].map((d) => `<path transform="rotate(${d})" d="M0 ${-r * 0.2}V${-r * 0.7}"/>`).join('');
  const stamen = [20, 70, 120, 170, 220, 270, 320].map((d) => `<path transform="rotate(${d})" d="M0 0V${-r * 0.32}"/><circle transform="rotate(${d})" cx="0" cy="${-r * 0.34}" r="${(r * 0.035).toFixed(1)}"/>`).join('');
  return `<g transform="translate(${x} ${y}) rotate(${a})"><g fill="${wash}" stroke="${st}" stroke-width="1">${petals}</g><g fill="none" stroke="${st}" stroke-width=".6" stroke-opacity=".7">${veins}</g><g fill="${st}" stroke="${st}" stroke-width=".6">${stamen}</g></g>`;
};
/** Chiếc lá thon dài có gân giữa. */
const leaf = (x: number, y: number, l: number, a: number, st: string, wash: string) =>
  `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0C${l * 0.3} ${-l * 0.18} ${l * 0.7} ${-l * 0.18} ${l} 0C${l * 0.7} ${l * 0.18} ${l * 0.3} ${l * 0.18} 0 0Z" fill="${wash}" stroke="${st}" stroke-width=".9"/><path d="M0 0H${l * 0.9}" stroke="${st}" stroke-width=".6" fill="none"/></g>`;
/** Nụ hoa nhỏ trên cuống. */
const bud = (x: number, y: number, a: number, st: string, wash: string) =>
  `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0V-14" stroke="${st}" fill="none"/><path d="M0 -12C-5 -16 -4 -24 0 -27C4 -24 5 -16 0 -12Z" fill="${wash}" stroke="${st}" stroke-width=".9"/></g>`;

/** Cành mộc lan xanh nhạt (dải ngang), điểm khắp trang như hoạ tiết màu nước của bản gốc. */
function flora(w: number, h: number, st = '#9dbbd2', wash = 'rgba(205,224,237,.55)'): string {
  return `<svg viewBox="0 0 375 200" width="${w}" height="${h}" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="${st}" stroke-width="1" stroke-linecap="round"><path d="M-6 150C50 120 96 128 150 96S260 40 384 52"/><path d="M60 132C70 106 92 92 112 88M190 74C200 50 222 36 246 34M300 50C316 30 340 22 362 22"/><path d="M110 112C128 126 150 130 168 124M250 60C268 74 288 78 304 72"/></g>
${leaf(36, 140, 40, -150, st, wash)}${leaf(80, 126, 36, -60, st, wash)}${leaf(130, 104, 44, 20, st, wash)}${leaf(168, 124, 30, -20, st, wash)}${leaf(220, 66, 40, -140, st, wash)}${leaf(284, 74, 36, 30, st, wash)}${leaf(330, 44, 34, -160, st, wash)}
${bud(112, 88, 20, st, wash)}${bud(246, 34, 40, st, wash)}${bud(362, 22, 60, st, wash)}
${blossom(86, 74, 34, 12, st, wash)}${blossom(198, 112, 26, -18, st, wash)}${blossom(312, 106, 30, 30, st, wash)}${blossom(16, 60, 20, 40, st, wash)}</svg>`;
}

/** Cành hoa nét lớn cài sau ảnh trong phong bì. */
const EF = ['#7fa2bf', 'rgba(226,236,244,.9)', 'rgba(232,240,247,.92)'] as const;
const ENV_FLORA = `<svg viewBox="0 0 375 250" aria-hidden="true"><g fill="none" stroke="${EF[0]}" stroke-width="1.1" stroke-linecap="round"><path d="M40 250C70 200 110 170 150 150M150 150C170 110 200 80 250 60M150 150C200 140 240 110 270 80"/><path d="M90 200C80 180 82 160 92 146M120 172C140 168 156 156 164 140M210 90C204 70 210 50 224 38"/></g>
${leaf(92, 146, 34, -110, EF[0], EF[1])}${leaf(164, 140, 30, -50, EF[0], EF[1])}${leaf(224, 38, 30, -70, EF[0], EF[1])}${leaf(60, 214, 36, -160, EF[0], EF[1])}
${bud(270, 80, 50, EF[0], EF[1])}${bud(30, 120, -30, EF[0], EF[1])}
${blossom(110, 120, 46, -10, EF[0], EF[2])}${blossom(256, 60, 52, 18, EF[0], EF[2])}${blossom(54, 190, 28, 30, EF[0], EF[2])}</svg>`;

/** Phong bì giấy xanh nhạt: thân sau và túi trước có nếp gấp bo tròn. */
const ENV_BACK = `<svg viewBox="0 0 343 250" preserveAspectRatio="none" aria-hidden="true"><path d="M8 2H335Q341 2 341 8V248H2V8Q2 2 8 2Z" fill="#d3e2ec"/><path d="M4 4L171.5 120L339 4" fill="#c4d7e5"/></svg>`;
const ENV_FRONT = `<svg viewBox="0 0 343 150" preserveAspectRatio="none" aria-hidden="true"><path d="M2 0L171.5 86L341 0V140Q341 148 333 148H10Q2 148 2 140Z" fill="#e2ecf3"/><path d="M2 148L165 70Q171.5 66 178 70L341 148Z" fill="#edf3f8"/><path d="M2 1L170 85M341 1L173 85M4 146L165 70Q171.5 66 178 70L339 146" fill="none" stroke="#b6cbdb" stroke-width="1.2"/></svg>`;

/** Biểu tượng lịch trình: nét trắng, tô xanh nhạt như tranh màu nước. */
const tIcon = (d: string) => `<svg viewBox="0 0 36 36" fill="rgba(164,201,228,.75)" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const T_ICONS = [
  tIcon('<path d="M6 23v-5l3-6h16l4 6v5z"/><path d="M9 18h20" fill="none"/><circle cx="11" cy="24" r="2.4"/><circle cx="25" cy="24" r="2.4"/><path d="M15 12v6M21 12v6" fill="none"/>'),
  tIcon('<path d="M6 17L18 7l12 10"/><path d="M9 15v13h18V15"/><path d="M15 28v-7h6v7" fill="#fff"/>'),
  tIcon('<rect x="8" y="10" width="20" height="16" rx="3"/><path d="M8 18h20M12 26v3M24 26v3" fill="none"/><circle cx="12.5" cy="22" r="1.4" fill="#fff"/><circle cx="23.5" cy="22" r="1.4" fill="#fff"/><path d="M11 10l2-4h10l2 4"/>'),
  tIcon('<circle cx="14" cy="21" r="7" fill="none"/><circle cx="22" cy="21" r="7" fill="none"/><path d="M15 8l3-3 3 3-3 3z"/>'),
  tIcon('<rect x="6" y="11" width="24" height="16" rx="2.4"/><circle cx="18" cy="19" r="5" fill="#fff"/><path d="M12 11l2-4h8l2 4"/>'),
  tIcon('<path d="M11 5h5l-1 9a2 2 0 0 1-3 0zM13.5 15v14M10 29h7M20 5h5l-1 9a2 2 0 0 1-3 0zM22.5 15v14M19 29h7"/>'),
];

const SEAL = (id: string) => waxSeal('#2b5079', '#132b46', '#7ea6cc', SEAL_RINGS, id);

const JS = `<script>(function(){
document.querySelectorAll('[data-side]').forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-side');document.querySelectorAll('[data-side]').forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false')});document.querySelectorAll('[data-for]').forEach(function(p){p.hidden=p.getAttribute('data-for')!==k&&p.getAttribute('data-for')!=='all'})})});
var s=document.querySelector('[data-sign]');if(s)s.addEventListener('click',function(){var f=document.querySelector('.rsvp textarea');if(f){f.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(function(){f.focus()},500)}});
var t=document.querySelector('.trk');if(t)t.style.setProperty('--w',(t.scrollWidth-32)+'px');
})();</script>`;

export function renderDuyenDangBlueHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const hero = v.photos.hero || q.next();
  const env = q.take(2);
  const std = q.next();
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const film = q.take(5);
  const albP = q.take(2);
  const grid = q.take(8);
  const tl = q.next() || std || hero;
  const padP = q.next();
  const endP = q.next() || hero;
  const coverP = std || hero;
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const [i1, i2] = initials(v);
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const lun = v.lunar ? `(Nhằm ${v.lunar.replace(/^\(tức |\)$/g, '')})` : '';
  const par = (x: typeof g) => `${x.father ? `<p>Ông: ${x.father}</p>` : ''}${x.mother ? `<p>Bà: ${x.mother}</p>` : ''}`;
  const ev = (title: string, t: string, place: string, side: string) =>
    v.hasDate
      ? `<div class="ev" data-for="${side}"${side === 'trai' ? ' hidden' : ''}><h4 data-anim="fadeIn">${title}</h4><div data-anim="zoomIn"><p class="tm">${t}&nbsp; - ${v.weekday}</p><br/><p class="dt">${v.day}.${v.month}.${v.yearStr}</p></div><div data-anim="fadeInUp">${lun ? `<p class="lu">${lun}</p>` : ''}${place || v.address ? `<p class="lb">Địa điểm :</p>${place ? `<p class="pl">${place}</p>` : ''}${v.address ? `<p class="ad">${v.address}</p>` : ''}` : ''}</div>${v.mapUrl ? `<a class="go" href="${v.mapUrl}" target="_blank" rel="noopener">${PIN}Chỉ đường</a>` : ''}</div>`
      : '';
  const filmItems = film.length ? [...film, ...film].map((x) => `<span>${img(x, alt)}</span>`).join('') : '';
  const fl = (style: string, w = 375, h = 200, flip = false) => `<span class="bfl" style="${style}${flip ? ';scale:-1 1' : ''}" aria-hidden="true">${flora(w, h)}</span>`;

  const body = `
<div class="intro bl-cv" data-cover aria-label="Bìa thiệp">
  <div class="l"><span class="fw" style="left:-40px;top:-10px">${flora(300, 160)}</span><span class="fw" style="left:-60px;bottom:30px;rotate:180deg">${flora(300, 160)}</span><div class="cvn">${coverP ? `<figure class="ph">${img(coverP, alt, '', true)}</figure>` : ''}<p class="nm">${g.name}<i>&amp;</i>${b.name}</p>${v.hasDate ? `<p class="dd">${v.day} · ${v.month} · ${v.yearStr}</p>` : ''}</div></div>
  <div class="r"><span class="fw" style="right:-90px;top:150px;scale:-1 1">${flora(300, 160)}</span><span class="fw" style="right:-60px;bottom:-20px">${flora(300, 160)}</span></div>
  <span class="sl">${SEAL('bl-cv')}</span>
  <button type="button" data-open aria-label="Chạm để mở thiệp của ${g.name} và ${b.name}"></button>
</div>
${heartFallHtml('#6f9cc6')}
<div class="page">
  <section class="hero" data-after-open>
    ${hero ? img(hero, alt, '', true) : ''}
    <h1>We're getting married</h1>
    <div class="tx"><em>Một tình yêu được khắc trên tim</em><b>${g.name} &amp; ${b.name}</b>${v.hasDate ? `<span>${v.day}.${v.month}.${v.yearStr}</span>` : ''}</div>
  </section>
  ${fl('left:0;top:582px;width:375px;height:130px;opacity:.8', 375, 130)}
  <span class="mono" role="img" aria-label="Logo tên viết tắt ${i1}${i2}" data-anim="zoomIn"><i>${i1}</i><i>${i2}</i></span>
  <h3 class="wb c" style="font-weight:400" data-anim="fadeInUp">We will become<br/>Husband and wife in</h3>
  ${countdownHtml(v)}
  <div class="env" data-anim="fadeInUp">
    <span class="fl">${ENV_FLORA}</span>
    <span class="bk">${ENV_BACK}</span>
    ${env[0] ? `<span class="pol" style="left:126px;top:126px;width:217px;height:217px;rotate:10.3deg">${img(env[0], alt)}</span>` : ''}
    ${env[1] ? `<span class="pol" style="left:24px;top:227px;width:163px;height:163px;rotate:-1.8deg">${img(env[1], alt)}</span>` : ''}
    <span class="fr">${ENV_FRONT}</span>
    <span class="sl">${SEAL('bl-env')}</span>
  </div>
  ${std ? `<section class="std" data-anim="fadeIn">${img(std, alt)}<h2>Save the Date</h2></section>` : ''}
  ${fl('left:-60px;width:300px;height:150px;opacity:.75;rotate:-28deg', 300, 150, true)}
  <div class="fam c" data-anim="fadeInUp"><div><h3>Nhà trai</h3>${par(g)}</div><div><h3>Nhà gái</h3>${par(b)}</div></div>
  ${ceremony ? `<div class="sw" role="tablist" aria-label="Xem lễ của nhà gái hoặc nhà trai"><button type="button" role="tab" data-side="gai" aria-selected="true">Nhà gái</button><button type="button" role="tab" data-side="trai" aria-selected="false">Nhà trai</button></div>` : ''}
  <p class="inv c" data-anim="fadeInUp">Thân mời</p>
  <p class="qv c" data-anim="fadeInUp">${v.guest === 'Quý Khách' || v.guest === 'bạn' ? 'Quý vị &amp; Gia đình' : v.guest}</p>
  <p class="inv c" style="margin-top:6px" data-anim="fadeInUp">tham dự tiệc chung vui<br/>cùng gia đình chúng tôi</p>
  <p class="nm c" style="margin-top:22px" data-anim="fadeInLeft">${g.name}</p>
  <p class="and c" data-anim="zoomIn">and</p>
  <p class="nm c" data-anim="fadeInRight">${b.name}</p>
  ${ceremony ? `${ev('Lễ Vu Quy', ceremony.time, 'Tư gia nhà gái', 'gai')}${ev('Lễ Thành Hôn', ceremony.time, 'Tư gia nhà trai', 'trai')}<div class="sep" aria-hidden="true"></div>` : ''}
  ${ev('Tiệc Cưới', v.time, v.venue, 'all').replace(' hidden', '')}
  <p class="inv c" style="margin-top:34px">Dress code</p>
  <div class="dc" aria-label="Gợi ý màu trang phục"><span style="background:#fff;border:1px solid rgba(24,24,27,.28)"></span><span style="background:#d9c7b8"></span><span style="background:#8f1d2c"></span></div>
  <span class="torn" aria-hidden="true"></span>
  <h2 class="sh" data-anim="fadeInUp">The story of love</h2>
  <section class="sto">
    ${groomP ? `<span class="pp" style="left:2px;top:37px;width:209px;height:246px;rotate:-15deg" data-anim="fadeInLeft">${img(groomP, `Chú rể ${g.name}`)}</span>` : ''}
    <p class="lb" style="left:179px;top:54px" data-anim="fadeInRight"><em>Chú rể</em><b>${g.name}</b></p>
    ${brideP ? `<span class="pp" style="left:171px;top:216px;width:194px;height:237px;rotate:10deg" data-anim="fadeInRight">${img(brideP, `Cô dâu ${b.name}`)}</span>` : ''}
    <p class="lb" style="left:10px;top:312px" data-anim="fadeInLeft"><em>Cô dâu</em><b>${b.name}</b></p>
  </section>
  ${filmItems ? `<div class="film" aria-hidden="true"><div class="tr">${filmItems}</div></div>` : ''}
  ${grid.length ? `<section class="alb">
    ${albP[0] ? `<span class="pp" style="left:99px;top:12px;width:251px;height:303px;rotate:-5deg" data-anim="fadeInRight">${img(albP[0], alt)}</span>` : ''}
    <p class="t1" data-anim="fadeInLeft"><em>The</em><b>Album</b></p>
    <span class="bfl fo" aria-hidden="true">${flora(375, 300, '#a9c2d6', 'rgba(214,229,239,.5)')}</span>
    ${albP[1] ? `<span class="pp" style="left:5px;top:214px;width:215px;height:254px;rotate:-8deg;z-index:1" data-anim="fadeInLeft">${img(albP[1], alt)}</span>` : ''}
    <p class="t2" data-anim="fadeInRight">Of Love</p>
  </section>
  <div class="grid">${grid.map((x, i) => `<span data-anim="${i % 2 ? 'fadeInRight' : 'fadeInLeft'}">${img(x, alt)}</span>`).join('')}</div>` : ''}
  ${v.hasDate ? `<div class="calw" data-anim="fadeInUp">${fl('left:-46px;top:-50px;width:300px;height:150px;opacity:.55', 300, 150, true)}<p class="y" aria-hidden="true">${v.yearStr}</p><p class="m" aria-hidden="true">${MONTHS_EN[v.monthIndex]}</p>${monthTable(v, HEART)}</div>` : ''}
  ${v.schedule.length ? `<section class="tline">${tl ? img(tl, alt) : ''}<h2 data-anim="fadeIn">Timeline</h2><div class="trk" tabindex="0" aria-label="Lịch trình ngày cưới, vuốt ngang để xem thêm">${v.schedule.map((s, i) => `<div class="it">${T_ICONS[i % T_ICONS.length]}<i></i><b>${s.time}</b><p>${s.title}</p></div>`).join('')}</div></section>` : ''}
  <h2 class="big" style="margin-top:56px" data-anim="fadeIn">Sổ lưu bút</h2>
  <p class="gp" data-anim="fadeInUp">Ký tên và gửi những lời chúc tốt đẹp nhất đến cô dâu chú rể trong ngày trọng đại.</p>
  <div class="gbk" data-anim="fadeInUp"><p class="hd"><span>Những dấu yêu ở lại</span><small>${v.real ? '' : '0 chữ ký'}</small></p><div class="pad">${padP ? img(padP, alt) : ''}<span>${PEN}Chữ ký đầu tiên đang chờ bạn</span></div><button type="button" class="btn" data-sign>${PEN}Ký tên &amp; gửi lời chúc</button></div>
  ${fl('left:0;width:375px;height:150px;margin-top:-110px;opacity:.6', 375, 150)}
  <p class="lab">Xác nhận tham dự</p>
  <h2 class="big" style="margin-top:12px" data-anim="fadeIn">Trân trọng đón tiếp!</h2>
  <div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div>
  ${v.gifts.length ? `<h2 class="big" style="margin-top:96px" data-anim="fadeIn">Hộp mừng cưới</h2><p class="gp" data-anim="fadeInUp">Sự hiện diện của bạn là món quà quý giá nhất đối với chúng tôi</p><button type="button" class="gbx" data-gift-toggle aria-expanded="false" aria-controls="gift-list" aria-label="Mở hộp mừng cưới">${giftBoxSvg('#f8fafc', '#eef3f7', '#5f95c4')}</button><div class="gift-list" id="gift-list">${giftsHtml(v, undefined, false)}</div>` : ''}
  <footer class="ft">${endP ? img(endP, alt) : ''}<div class="tx"><h2 data-anim="fadeIn">Thank you</h2><p>Cảm ơn bạn đã dành tình cảm cho chúng mình! Sự hiện diện của bạn là món quà quý giá nhất, khiến ngày trọng đại của chúng mình thêm trọn vẹn và đáng nhớ.</p><small>${g.name} &amp; ${b.name}${v.hasDate ? ` · ${v.day}.${v.month}.${v.yearStr}` : ''}</small></div></footer>
</div>
${JS}`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: DUYEN_DANG_BLUE_ID });
}
