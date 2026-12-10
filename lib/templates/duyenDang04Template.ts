import type { WeddingConfig } from '../types';
import { buildView, countdownHtml, documentHtml, giftsHtml, HEART_PATH, img, photoQueue, rsvpHtml, waxSeal } from './shared';
import { FALL_CSS, GATE_CSS, gateHtml, giftBoxSvg, heartFallHtml, initials, MONTHS_EN, monthTable, PAPER, SEAL_RINGS } from './motdoiKit';

/**
 * Mẫu Duyên Dáng 04, dựng lại 1:1 theo mẫu "Duyên dáng 04" của motdoi.com.vn (đo ở khổ 375px, cao 8787px):
 * bìa gấp đôi giấy ngà có "Save THE DATE" và dấu sáp vàng hai nhẫn, chạm để hai cánh trượt ra; tim hồng rơi;
 * ảnh bìa "We're getting married" chữ viết tay trắng, tên đôi và ngày; vòng chữ lồng; "Đếm ngược ngày về chung một
 * nhà" đếm ngược dạng 93 : 17 : 7 : 28; phong bì có hai ảnh polaroid nghiêng, nhành hoa và dấu sáp; ảnh
 * "SAVE the DATE"; hai họ; nút Nhà gái / Nhà trai đổi lễ; thân mời, tên đôi "and"; Lễ vu quy / Tiệc cưới có nút chỉ
 * đường nhịp đập; dress code ba chấm màu; mép giấy xé; The story of love với ảnh polaroid chú rể / cô dâu; dải phim
 * chạy ngang; The Album Of Love; lưới ảnh hai cột; lịch "2027" chồng chữ tháng viết tay, tim ngày cưới nhịp đập;
 * Timeline trên ảnh, trượt ngang; Sổ lưu bút; Trân trọng đón tiếp! (hồi âm); Hộp mừng cưới hộp quà nhịp đập;
 * chân trang nâu đậm "Thank you".
 * Cùng hàm dựng bản "Duyên dáng Pastel" (hồng tím #9c4565, phong bì và hoa hồng phấn).
 * Font: Lora, Inter giữ đúng bản gốc; High Spirited → Ms Madi, Ergisa → Cormorant Garamond.
 * Phong bì, hoa, dấu sáp, hộp quà và biểu tượng lịch trình tự vẽ bằng SVG.
 */
export const DUYEN_DANG_04_ID = 'duyen-dang-04';
export const DUYEN_DANG_PASTEL_ID = 'duyen-dang-pastel';

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',');

const FONTS = 'family=Lora:ital,wght@0,400;0,500;0,700;1,400;1,500&family=Inter:wght@400;500;600&family=Ms+Madi&family=Cormorant+Garamond:wght@400;500';
const FF = "--lo:'Lora',serif;--in:'Inter',sans-serif;--hs:'Ms Madi',cursive;--er:'Cormorant Garamond',serif";
/** Pastel: chữ ký Pinyon Script, tiêu đề Playfair Display, thân EB Garamond, nhãn Montserrat (đều có dấu tiếng Việt). */
const FONTS_PASTEL = 'family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Montserrat:wght@400;500;600&family=Pinyon+Script&family=Playfair+Display:ital,wght@0,400;0,500;1,400';
const FF_PASTEL = "--lo:'EB Garamond',serif;--in:'Montserrat',sans-serif;--hs:'Pinyon Script',cursive;--er:'Playfair Display',serif";


interface Theme {
  id: string; g: string; gd: string; page: string; body: string; soft: string; text2: string; film: string; footer: string; ftTitle: string;
  flower: [string, string, string, string]; env: [string, string, string, string, string]; seal: [string, string, string];
  gift: [string, string, string]; fall: string; gate: string; dress: [string, string, string];
  fonts: string; ff: string;
  /** Bìa có ảnh vòm và dấu sáp, cắt đôi theo hai cánh cửa. */
  cover?: boolean;
}

const GOLD: Theme = {
  id: 'duyen-dang-04', g: '#928362', gd: '#665a40', page: '#f3f0eb', body: '#e9e4dc', soft: '#71695d', text2: '#655d50', film: 'rgba(116,76,44,.16)', footer: '#302b20', ftTitle: '#f4e1b8',
  flower: ['#f2e4c4', '#c8a96a', '#d9c08a', '#a98d55'], env: ['#ece4d6', '#e3d8c6', '#f1eadf', '#f6f0e7', '#d8ccb7'], seal: ['#c9a85c', '#8d6f2e', '#f0dc9c'],
  gift: ['#f6efe4', '#ece2d2', '#8a6a46'], fall: '#e58a9a', gate: '#f4f0e8', dress: ['#ffffff', '#d9c7b8', '#8f1d2c'],
  fonts: FONTS, ff: FF,
};

/** Bản hồng phấn "Duyên dáng Pastel": cùng bố cục, đổi sang hồng tím #9c4565, phong bì và hoa hồng phấn. */
const PASTEL: Theme = {
  id: 'duyen-dang-pastel', g: '#9c4565', gd: '#713149', page: '#fcf4f3', body: '#f1e2e4', soft: '#7b626a', text2: '#7b626a', film: 'rgba(156,88,88,.14)', footer: '#321b27', ftTitle: '#fbcad9',
  flower: ['#f7c6d4', '#d77f9c', '#eaa9bd', '#b25a78'], env: ['#f3cbd5', '#eebac8', '#f6d4dd', '#f9e0e7', '#e3a9b8'], seal: ['#eeb0b4', '#c27a80', '#fbdcdc'],
  gift: ['#fdf2f5', '#f8e2e9', '#c9677f'], fall: '#ee9cb2', gate: '#fbf1f1', dress: ['#ffffff', '#f3d6dc', '#9c4565'],
  fonts: FONTS_PASTEL, ff: FF_PASTEL, cover: true,
};

const css = (T: Theme) => `
:root{--gr:${rgb(T.g)};--g:${T.g};--gd:${T.gd};${T.ff}}
body{background:${T.body};font-family:var(--lo);color:var(--g)}
.page{position:relative;background:${T.page} ${PAPER};overflow:hidden}
.c{text-align:center}
${GATE_CSS}${FALL_CSS}
@keyframes gZoom{from{opacity:0;transform:scale(.88)}to{opacity:1;transform:none}}
@keyframes gRise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
@keyframes gPulse{0%,100%{box-shadow:0 4px 8px rgba(55,46,30,.17)}50%{box-shadow:0 4px 8px rgba(55,46,30,.17),0 0 0 5px rgba(var(--gr),.13)}}
@keyframes gBeat{0%,28%,70%,100%{transform:scale(1)}14%,42%{transform:scale(1.08)}}
@keyframes gGift{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}
@keyframes gFilm{to{transform:translateX(-50%)}}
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
.mono{position:relative;display:flex;justify-content:center;align-items:center;width:96px;height:96px;margin:92px auto 0;border:1px solid rgba(var(--gr),.55);border-radius:50%;font-family:var(--hs);font-weight:600;font-size:56px;line-height:1;white-space:nowrap;color:var(--g)}
.mono i{font-style:normal;display:inline-block}
.mono i+i{margin-left:-12px;rotate:-5deg}
.wb{font-family:var(--in);font-size:21px;line-height:31.5px;letter-spacing:1px;text-transform:uppercase;margin-top:28px;padding:0 16px}
.cd{display:flex;justify-content:center;margin-top:18px;font-family:var(--er);font-size:33px;line-height:50px}
.cd-cell{display:block;width:45px}
.cd-cell span{display:none}
.cd-cell b{font-weight:400}
.cd-cell+.cd-cell::before{content:":";display:inline-block;width:30px;margin-left:-30px;position:absolute}
.cd-cell+.cd-cell{margin-left:30px;position:relative}
.env{position:relative;height:479px;margin:46px 16px 0}
.env .bk{position:absolute;left:0;right:0;bottom:0;height:250px}
.env .bk svg,.env .fl svg{width:100%;height:100%;display:block}
.env .pol{position:absolute;z-index:1;background:#fff;border:4px solid #fff;box-shadow:0 3px 8px rgba(0,0,0,.16)}
.env .pol img{width:100%;height:100%;object-fit:cover;display:block}
.env .fr{position:absolute;left:0;right:0;bottom:0;height:150px;z-index:2}
.env .fr svg{width:100%;height:100%;display:block}
.env .fl{position:absolute;left:4px;top:10px;width:170px;height:150px;z-index:1}
.env .sl{position:absolute;left:calc(50% - 28px);bottom:62px;width:56px;height:56px;z-index:3;filter:drop-shadow(0 3px 4px rgba(0,0,0,.25))}
.env .sl svg{width:100%;height:100%}
.std{position:relative;height:330px;margin-top:80px;color:#fff}
.std>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.std::after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,0) 45%,rgba(0,0,0,.35))}
.std h2{position:absolute;left:12px;bottom:18px;z-index:1;font-family:var(--er);font-weight:400;font-size:46px;line-height:46px;letter-spacing:1px;text-transform:uppercase}
.std h2 i{display:block;font-family:var(--hs);font-style:normal;font-size:56px;line-height:52px;text-transform:none;padding-left:12px}
.fam{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:0 32px;margin:100px 12px 0}
.fam::after{content:"";position:absolute;left:50%;top:4px;width:1px;height:96px;background:var(--g)}
.fam h3{font-family:var(--er);font-weight:400;font-size:23px;line-height:28px;letter-spacing:3px;text-transform:uppercase}
.fam p{font-size:12.2px;line-height:24px;margin-top:10px}
.fam p+p{margin-top:0}
.sw{display:flex;width:209px;margin:36px auto 0;padding:1px;border:1px solid rgba(var(--gr),.5);background:rgba(255,255,255,.5)}
.sw button{flex:1;height:39px;border:0;background:none;font-family:var(--lo);font-size:14px;letter-spacing:.84px;text-transform:uppercase;color:${T.soft};cursor:pointer}
.sw button[aria-selected=true]{background:var(--g);color:#fff}
.inv{font-size:14px;line-height:22px;margin-top:24px}
.qv{font-family:var(--er);font-size:28px;line-height:36px;color:var(--gd);margin-top:8px}
.nm{font-family:var(--er);font-size:36px;line-height:47px;letter-spacing:1px;text-transform:uppercase}
.and{font-family:var(--hs);font-size:42px;line-height:38px}
.ev{margin:46px 12px 0;text-align:center}
.ev[hidden]{display:none}
.ev h4{display:flex;align-items:center;gap:14px;justify-content:center;font-family:var(--er);font-weight:400;font-size:23px;line-height:31px;letter-spacing:2.2px;text-transform:uppercase}
.ev h4::before,.ev h4::after{content:"";width:62px;height:1px;background:var(--g)}
.ev .tm{display:inline-block;margin-top:20px;padding:0 6px;border-top:1px solid var(--g);font-size:24px;line-height:31px;text-transform:uppercase}
.ev .dt{font-size:28px;line-height:36px;letter-spacing:1px;padding-bottom:4px;border-bottom:1px solid var(--g);display:inline-block}
.ev .lu{font-size:14px;line-height:24px;margin-top:18px}
.ev .lb{font-size:14px;line-height:21px;margin-top:18px}
.ev .pl{font-size:18px;line-height:27px;letter-spacing:.36px;text-transform:uppercase;margin-top:8px}
.ev .ad{font-style:italic;font-size:14px;line-height:24px;margin-top:4px}
.go{display:inline-flex;align-items:center;gap:6px;margin-top:16px;padding:0 10px;line-height:21px;border-radius:2px;background:#fff;color:var(--g);font-weight:500;font-size:14px;text-transform:uppercase;text-decoration:none;animation:gPulse 2s ease-in-out infinite}
.go::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--g)}
.sep{height:1px;margin:46px 24px 0;background:rgba(var(--gr),.35)}
.dc{display:flex;justify-content:center;gap:8px;margin-top:12px}
.dc span{width:36px;height:36px;border-radius:50%;box-shadow:0 1px 4px rgba(15,23,42,.12)}
.torn{display:block;height:20px;margin-top:70px;background:#fff;-webkit-mask:${'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 375 20%27 preserveAspectRatio=%27none%27%3E%3Cpath d=%27M0 8L12 4L22 9L35 3L48 8L60 5L74 10L88 4L101 8L115 3L128 9L141 5L155 10L168 4L182 8L195 3L208 9L222 4L236 9L249 3L262 8L276 4L290 10L303 5L317 9L330 3L344 8L358 4L375 8V20H0Z%27/%3E%3C/svg%3E") 0 0/100% 100%'};mask:${'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 375 20%27 preserveAspectRatio=%27none%27%3E%3Cpath d=%27M0 8L12 4L22 9L35 3L48 8L60 5L74 10L88 4L101 8L115 3L128 9L141 5L155 10L168 4L182 8L195 3L208 9L222 4L236 9L249 3L262 8L276 4L290 10L303 5L317 9L330 3L344 8L358 4L375 8V20H0Z%27/%3E%3C/svg%3E") 0 0/100% 100%'};filter:drop-shadow(0 -1px 1px rgba(0,0,0,.1))}
.sec{background:#fff ${PAPER};padding-top:50px}
.sh{font-family:var(--in);font-weight:500;font-size:27px;line-height:32px;text-transform:uppercase;text-align:center}
.sto{position:relative;height:500px;margin-top:40px}
.pp{position:absolute;padding:12px 12px 12px;background:#fff;border-radius:2px;box-shadow:1px 3px 1px #b6b6b6}
.pp img{width:100%;height:100%;object-fit:cover;display:block}
.sto .lb{position:absolute;width:170px;text-align:center}
.sto .lb em{display:block;font-family:var(--hs);font-style:normal;font-size:43px;line-height:43px}
.sto .lb b{display:block;font-weight:400;font-size:18px;line-height:24px;text-transform:uppercase}
.film{position:relative;height:100px;margin-top:40px;background:#2b2520;overflow:hidden}
.film::before,.film::after{content:"";position:absolute;left:0;right:0;height:10px;z-index:1;background:radial-gradient(circle at 50% 50%,#f3f0eb 2.6px,transparent 3px) 0 0/14px 10px}
.film::before{top:4px}.film::after{bottom:4px}
.film .tr{position:absolute;top:15px;left:0;display:flex;gap:2px;height:70px;animation:gFilm 19s linear infinite}
.film .tr span{flex:0 0 101px;height:70px;background:${T.film}}
.film .tr img{width:100%;height:100%;object-fit:cover;display:block;opacity:.92}
.alb{position:relative;height:580px;margin-top:20px}
.alb .t1{position:absolute;left:10px;top:47px;width:108px;text-align:center}
.alb .t1 em{display:block;font-family:var(--hs);font-style:normal;font-weight:500;font-size:62px;line-height:70px}
.alb .t1 b,.alb .t2{font-weight:400;font-size:24px;line-height:36px;text-transform:uppercase}
.alb .t2{position:absolute;left:204px;top:314px;width:151px;text-align:center}
.alb .fo{position:absolute;left:0;right:0;top:284px;height:300px;opacity:.5;pointer-events:none}
.alb .fo svg{width:100%;height:100%}
.grid{display:grid;grid-template-columns:185px 185px;justify-content:space-between;row-gap:5px}
.grid span{height:231px}
.grid img{width:100%;height:100%;object-fit:cover;display:block}
.calw{position:relative;margin:56px 16px 0}
.calw .y{font-size:74px;line-height:74px;text-align:center}
.calw .m{position:absolute;left:0;right:0;top:29px;font-family:var(--hs);font-size:58px;line-height:63px;text-align:center;rotate:-4deg}
.mt{width:100%;margin-top:30px;border-collapse:collapse;text-align:center}
.mt th{font-weight:400;font-size:14px;line-height:38px;text-transform:uppercase}
.mt td{position:relative;height:35px;font-size:16px}
.mt .hb{position:absolute;left:50%;top:50%;width:41px;height:41px;margin:-20px 0 0 -20px;color:var(--g);animation:gBeat 1.35s ease-in-out infinite}
.mt .hb svg{width:100%;height:100%;display:block}
.mt .is-day b{position:relative;color:#fff;font-weight:700}
.tline{position:relative;height:320px;margin-top:60px;color:#fff;overflow:hidden}
.tline>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.tline::after{content:"";position:absolute;inset:0;background:rgba(0,0,0,.32)}
.tline h2{position:relative;z-index:1;font-weight:400;font-size:40px;line-height:44px;text-transform:uppercase;text-align:center;padding-top:63px}
.tline .trk{position:relative;z-index:1;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin-top:24px;padding:0 6px}
.tline .trk::-webkit-scrollbar{display:none}
.tline .trk::before{content:"";position:absolute;left:0;top:60px;height:1px;width:var(--w,100%);background:rgba(255,255,255,.7)}
.tline .it{position:relative;flex:0 0 33.33%;scroll-snap-align:start;text-align:center;padding:0 4px}
.tline .it svg{display:block;width:36px;height:36px;margin:0 auto}
.tline .it i{display:block;width:9px;height:9px;margin:10px auto 8px;border-radius:50%;background:#fff}
.tline .it b{display:block;font-weight:400;font-size:17px;line-height:19px}
.tline .it p{font-size:14px;line-height:19.6px;text-transform:uppercase;margin-top:4px}
.big{font-family:var(--hs);font-weight:500;font-size:56px;line-height:72px;text-align:center}
.gbk{margin:24px 20px 0;padding:16px 14px;background:rgba(255,255,255,.76);border:1px solid rgba(var(--gr),.34);box-shadow:0 14px 34px rgba(82,68,43,.1)}
.gbk .hd{display:flex;justify-content:space-between;font-size:14px;line-height:21px;letter-spacing:1.68px;text-transform:uppercase}
.gbk .hd small{font-size:12px;letter-spacing:.96px;color:#8b8376}
.gbk .pad{display:grid;place-items:center;height:460px;margin-top:12px;background:#f8f2e9;border:1px solid rgba(var(--gr),.28);box-shadow:inset 0 0 26px rgba(91,72,43,.08);font-style:italic;font-size:14px;color:rgba(112,104,93,.68)}
.btn{display:block;width:100%;margin-top:12px;height:45px;border:1px solid var(--g);background:var(--g);color:#fff;font-family:var(--lo);font-size:16px;letter-spacing:1.76px;text-transform:uppercase;cursor:pointer}
.lab{font-size:13px;line-height:19.5px;letter-spacing:2.21px;text-transform:uppercase;color:${T.soft};text-align:center;margin-top:110px}
.rsvp-box{margin:28px 20px 0;padding:20px 17px;background:rgba(255,255,255,.76);border:1px solid rgba(var(--gr),.42);box-shadow:0 10px 24px rgba(75,61,38,.1)}
.rsvp{gap:10px;color:${T.text2}}
.rsvp h3{display:none}
.rsvp label,.rsvp fieldset,.rsvp legend{font-size:14px}
.rsvp fieldset{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.rsvp fieldset legend{grid-column:1/-1;margin-bottom:6px}
.rsvp label.opt{display:flex;align-items:center;justify-content:center;gap:6px;height:48px;border:1px solid rgba(var(--gr),.38);background:#fff;color:${T.soft};cursor:pointer}
.rsvp label.opt:has(input:checked){background:var(--g);border-color:var(--g);color:#fff}
.rsvp label.opt input{position:absolute;opacity:0;pointer-events:none}
.rsvp input[type=text],.rsvp select,.rsvp textarea{padding:9px 10px;font-size:14px;border:1px solid rgba(var(--gr),.38);border-radius:0;background:#fff}
.rsvp button[type=submit]{height:43px;background:var(--g);color:#fff;border-radius:1px;font-size:16px;font-weight:400;letter-spacing:1.92px;text-transform:uppercase}
.gp{font-size:16px;line-height:24px;padding:0 20px;text-align:center}
.gbx{display:block;width:214px;height:214px;margin:34px auto 0;padding:18px;border:1px solid rgba(var(--gr),.6);border-radius:6px;background:rgba(255,255,255,.4);cursor:pointer;animation:gGift 1.7s ease-in-out infinite}
.gbx svg{width:100%;height:100%}
.gift-list{padding:0 20px}
.gift-card{background:#fff;padding:14px;margin-top:12px;text-align:center;color:${T.text2};border:1px solid rgba(var(--gr),.3)}
.gift-qr{width:150px;height:150px;margin:8px auto}
.ft{position:relative;margin-top:62px;height:500px;background:${T.footer};color:#fff8ed;overflow:hidden}
.ft>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.7;-webkit-mask-image:linear-gradient(#000 40%,transparent 92%);mask-image:linear-gradient(#000 40%,transparent 92%)}
.ft .tx{position:absolute;left:32px;right:32px;bottom:40px;text-align:center}
.ft h2{font-family:var(--hs);font-weight:400;font-size:54px;line-height:54px;color:${T.ftTitle}}
.ft p{font-style:italic;font-size:16px;line-height:24.8px;margin-top:8px}
.ft small{display:block;font-weight:500;font-size:11px;line-height:16.5px;letter-spacing:1.1px;text-transform:uppercase;color:#fff;margin-top:16px}
/* Chuyển động thêm: chữ viết tay hiện dần, ảnh polaroid rơi xuống, ảnh trượt ra khỏi phong bì, gợi ý thao tác */
@keyframes g4Write{from{opacity:0;clip-path:inset(-20% 100% -20% 0)}20%{opacity:1}to{opacity:1;clip-path:inset(-20% -4% -20% 0)}}
@keyframes g4Ken{from{transform:scale(1.14)}to{transform:none}}
@keyframes g4Seal{0%,100%{scale:1}50%{scale:1.06}}
@keyframes g4Ring{from{opacity:.75;transform:scale(.9)}to{opacity:0;transform:scale(1.55)}}
@keyframes g4Hint{0%,100%{opacity:1;transform:none}50%{opacity:.72;transform:translateY(-4px)}}
@keyframes g4Cue{0%,100%{transform:translateY(0)}50%{transform:translateY(6px)}}
@keyframes g4Out{from{opacity:0;transform:translateY(150px)}to{opacity:1;transform:none}}
@keyframes g4Stamp{from{opacity:0;transform:scale(1.7)}60%{opacity:1;transform:scale(.94)}to{opacity:1;transform:none}}
@keyframes g4Sway{0%,100%{transform:rotate(0)}50%{transform:rotate(-3deg)}}
@keyframes g4DropL{from{opacity:0;transform:translate(-60px,-40px) rotate(-14deg) scale(1.08)}to{opacity:1;transform:none}}
@keyframes g4DropR{from{opacity:0;transform:translate(60px,-40px) rotate(14deg) scale(1.08)}to{opacity:1;transform:none}}
@keyframes g4Pop{from{opacity:0;transform:scale(.3)}70%{transform:scale(1.12)}to{opacity:1;transform:none}}
@keyframes g4Line{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes g4Dot{0%,100%{box-shadow:0 0 0 0 rgba(255,255,255,.55)}50%{box-shadow:0 0 0 6px rgba(255,255,255,0)}}
@keyframes g4Tick{from{opacity:.2;transform:translateY(-8px)}to{opacity:1;transform:none}}
@keyframes g4Nudge{0%,100%{transform:none}50%{transform:translateX(6px)}}
[data-anim="g4Write"].in{animation-name:g4Write;animation-duration:2s;animation-timing-function:cubic-bezier(.6,.1,.3,1)}
[data-anim="g4DropL"].in{animation-name:g4DropL;animation-duration:1.3s;animation-timing-function:cubic-bezier(.2,.8,.25,1)}
[data-anim="g4DropR"].in{animation-name:g4DropR;animation-duration:1.3s;animation-timing-function:cubic-bezier(.2,.8,.25,1)}
.g4-hint{position:absolute;left:0;right:0;bottom:max(44px,calc(env(safe-area-inset-bottom) + 28px));z-index:3;margin:0;text-align:center;font-family:var(--er);font-weight:500;font-size:14px;line-height:20px;letter-spacing:.28em;text-transform:uppercase;color:var(--gd);pointer-events:none;animation:g4Hint 2.4s ease-in-out infinite;transition:opacity .4s ease}
.is-open .g4-hint{opacity:0;animation:none}
html:not(.is-open) .md-gate .md-seal{animation:g4Seal 2.4s ease-in-out infinite}
.md-gate .md-seal::before{content:"";position:absolute;inset:6px;border-radius:50%;border:1.5px solid ${T.seal[0]};animation:g4Ring 2.4s ease-out infinite;pointer-events:none}
.is-open .md-gate .md-seal::before{animation:none;opacity:0}
.hero{overflow:hidden}
.is-open .hero>img{animation:g4Ken 14s cubic-bezier(.2,.6,.3,1) both}
.is-open .hero h1{animation:g4Write 2.2s cubic-bezier(.6,.1,.3,1) .5s both}
.is-open .hero .tx{animation:none}
.hero .tx>*{opacity:0}
.is-open .hero .tx>*{animation:gRise 1.2s ease both}
.is-open .hero .tx em{animation-delay:1.4s}.is-open .hero .tx b{animation-delay:1.7s}.is-open .hero .tx span{animation-delay:2s}
.g4-cue{position:absolute;left:0;right:0;bottom:10px;z-index:1;display:flex;flex-direction:column;align-items:center;gap:2px;font-family:var(--in);font-size:12px;line-height:16px;letter-spacing:.2em;text-transform:uppercase;color:#fff;opacity:0;transition:opacity .8s ease 2.8s}
.g4-cue svg{width:18px;height:18px;animation:g4Cue 1.8s ease-in-out infinite}
.is-open .g4-cue{opacity:.92}
.mono.in i{animation:gRise 1s ease .35s both}
.mono.in i+i{animation-delay:.6s}
.cd b{display:inline-block}
.cd b.tick{animation:g4Tick .45s ease-out}
.env .pol{opacity:0}
.env.in .pol{animation:g4Out 1.5s cubic-bezier(.2,.8,.25,1) .45s both}
.env.in .pol+.pol{animation-delay:.8s}
.env .sl{opacity:0}
.env.in .sl{animation:g4Stamp .8s ease-out 1.7s both}
.env .fl svg{transform-origin:25% 100%;animation:g4Sway 7s ease-in-out infinite}
.std{overflow:hidden}
.std.in>img{animation:g4Ken 9s cubic-bezier(.2,.6,.3,1) both}
.std h2{opacity:0}
.std.in h2{animation:gRise 1.3s ease .5s both}
.dc span{opacity:0}
.dc.in span{animation:g4Pop .7s ease-out both}
.dc.in span:nth-child(2){animation-delay:.15s}.dc.in span:nth-child(3){animation-delay:.3s}
.grid span{overflow:hidden}
.grid span.in img{animation:g4Ken 2.2s cubic-bezier(.2,.6,.3,1) both}
.grid span:nth-child(even).in{animation-delay:.15s}
.calw .m{opacity:0}
.calw.in .m{animation:g4Write 1.8s cubic-bezier(.6,.1,.3,1) .5s both}
.tline .trk::before{transform-origin:left;transform:scaleX(0)}
.tline.in .trk::before{animation:g4Line 1.8s ease .4s both}
.tline .it i{animation:g4Dot 2.4s ease-in-out infinite;animation-delay:var(--d,0s)}
.g4-swipe{position:relative;z-index:1;display:flex;justify-content:center;align-items:center;gap:6px;margin-top:14px;font-family:var(--in);font-size:12px;line-height:16px;letter-spacing:.14em;text-transform:uppercase;color:#fff}
.g4-swipe svg{width:16px;height:16px;animation:g4Nudge 1.6s ease-in-out infinite}
.g4-tap{margin-top:12px;font-family:var(--er);font-weight:500;font-size:14px;line-height:20px;letter-spacing:.24em;text-transform:uppercase;text-align:center;color:var(--gd);animation:g4Hint 2.4s ease-in-out infinite}
.gbx[aria-expanded=true]{animation:none}
.gbx[aria-expanded=true]+.g4-tap{display:none}
.gbx:focus-visible,.trk:focus-visible{outline:2px solid var(--gd);outline-offset:3px}
.ft .tx p,.ft .tx small{opacity:0}
.ft.in .tx p{animation:gRise 1.2s ease 1s both}.ft.in .tx small{animation:gRise 1.2s ease 1.4s both}
${T.cover ? COVER_CSS : ''}`;

/** Bìa ảnh của bản Pastel: cùng một cảnh đặt vào cả hai cánh, mỗi cánh cắt một nửa nên khi mở ảnh và dấu sáp tách đôi. */
const COVER_CSS = `
.md-gate .md-l{width:50%;overflow:hidden;box-shadow:none}
.md-gate .md-r{overflow:hidden;box-shadow:none}
.md-gate .md-l::after{content:"";position:absolute;top:0;bottom:0;right:0;width:1px;background:rgba(var(--gr),.18);z-index:2}
.md-gate .md-std,.md-gate .md-std2,.md-gate .md-line,.md-gate .md-seal{display:none}
.g4c{position:absolute;top:0;bottom:0;left:0;width:100vw;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:40px 24px 92px;text-align:center;color:var(--gd)}
.md-r .g4c{left:-50vw}
.g4c .k{font-family:var(--in);font-weight:500;font-size:12px;line-height:16px;letter-spacing:.34em;text-transform:uppercase}
.g4c .n{font-family:var(--hs);font-weight:400;font-size:clamp(34px,11vw,44px);line-height:1.2;color:var(--g);margin-top:8px;max-width:100%;text-wrap:balance}
.g4c .n span{white-space:nowrap}
.g4c .pw{position:relative;margin-top:16px}
.g4c .ph{display:block;width:min(62vw,250px,33vh);aspect-ratio:3/4;border-radius:999px 999px 8px 8px;overflow:hidden;background:rgba(var(--gr),.12);box-shadow:0 0 0 6px #fff,0 0 0 7px rgba(var(--gr),.42),0 20px 38px rgba(113,49,73,.2)}
.g4c .ph img{width:100%;height:100%;object-fit:cover;display:block}
.g4c .sl{position:absolute;left:calc(50% - 36px);bottom:-34px;width:72px;height:72px;filter:drop-shadow(0 4px 6px rgba(0,0,0,.22))}
.g4c .sl svg{width:100%;height:100%}
html:not(.is-open) .g4c .sl{animation:g4Seal 2.4s ease-in-out infinite}
.g4c .d{font-family:var(--er);font-size:19px;line-height:26px;letter-spacing:.24em;margin-top:52px}
html:not(.is-open) .g4c .ph img{animation:g4Ken 12s cubic-bezier(.2,.6,.3,1) both}
/* Cỡ chữ theo bộ font Pastel: Pinyon Script rộng hơn Ms Madi, EB Garamond nhỏ mắt hơn Lora */
.hero h1{font-size:36px;line-height:52px}
.calw .y{color:rgba(var(--gr),.22);font-family:var(--er);font-size:96px;line-height:96px}
.calw .m{top:22px;font-size:54px;rotate:-3deg}
.fam p{font-size:15px;line-height:24px}
.inv{font-size:16px;line-height:24px}
.ev .lu,.ev .lb,.ev .ad,.rsvp label,.rsvp fieldset,.rsvp legend{font-size:16px}
.gp,.ft p{font-size:17px;line-height:26px}
`;

const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;

/** Phong bì giấy kem: thân sau và túi trước có nếp gấp. */
const envBack = (e: Theme['env']) => `<svg viewBox="0 0 343 250" preserveAspectRatio="none" aria-hidden="true"><path d="M2 2H341V248H2Z" fill="${e[0]}"/><path d="M2 2L171.5 120L341 2" fill="${e[1]}"/></svg>`;
const envFront = (e: Theme['env']) => `<svg viewBox="0 0 343 150" preserveAspectRatio="none" aria-hidden="true"><path d="M2 0L171.5 86L341 0V148H2Z" fill="${e[2]}"/><path d="M2 148L169 66Q171.5 64.6 174 66L341 148Z" fill="${e[3]}"/><path d="M2 1L170 85M341 1L173 85M3 147L169 67M340 147L174 67" fill="none" stroke="${e[4]}" stroke-width="1"/></svg>`;

/** Nhành mộc lan vàng nhạt cài sau ảnh, vẽ tay. */
const magnolia = ([pe, st, lf, dt]: Theme['flower']) => `<svg viewBox="0 0 170 150" aria-hidden="true"><g fill="none" stroke="${st}" stroke-width="1.1" stroke-linecap="round"><path d="M30 148C46 112 66 84 92 58"/><path d="M60 98C80 92 98 78 112 60M74 82C70 62 76 44 90 30"/></g><g fill="${pe}" stroke="${st}" stroke-width=".9"><path d="M92 58C84 40 86 20 98 8C108 22 106 42 92 58Z"/><path d="M92 58C104 44 122 40 138 46C128 60 110 64 92 58Z"/><path d="M92 58C76 50 60 52 50 62C64 70 80 68 92 58Z"/><path d="M90 30C86 18 90 8 98 2C104 12 100 22 90 30Z" opacity=".8"/></g><g fill="${lf}" stroke="none"><path d="M112 60C122 52 136 50 146 54C138 62 124 64 112 60Z"/><path d="M60 98C50 90 36 90 28 96C38 104 50 104 60 98Z"/><path d="M74 82C82 74 94 72 102 76C94 84 82 86 74 82Z"/><path d="M44 122C36 114 24 114 16 120C26 128 36 128 44 122Z"/></g><g fill="${dt}"><circle cx="93" cy="55" r="2"/><circle cx="96" cy="52" r="1.4"/><circle cx="90" cy="52" r="1.4"/></g></svg>`;

/** Hoa văn nhạt phủ dưới phần album. */
const floral = (c: string) => `<svg viewBox="0 0 375 300" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="${c}" stroke-width="1" stroke-linecap="round" opacity=".55"><path d="M-10 260C60 220 120 230 180 180S300 120 390 140"/><path d="M40 238c-4-14 2-26 14-32M80 226c0-14 8-24 20-28M130 206c2-14 10-22 22-24M220 162c6-12 16-18 28-18M290 140c8-10 20-14 32-12"/><path d="M60 232c12 4 24 2 32-6M110 214c12 2 22-2 30-10M250 154c12 0 22-6 28-14"/></g></svg>`;

/** Biểu tượng lịch trình nét mảnh trắng. */
const T_ICONS = [
  '<svg viewBox="0 0 36 36" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 23v-5l3-6h16l4 6v5z"/><path d="M9 18h20"/><circle cx="11" cy="24" r="2.4"/><circle cx="25" cy="24" r="2.4"/><path d="M15 12v6M21 12v6"/></svg>',
  '<svg viewBox="0 0 36 36" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 17L18 7l12 10"/><path d="M9 15v13h18V15"/><path d="M15 28v-7h6v7"/></svg>',
  '<svg viewBox="0 0 36 36" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="10" width="20" height="16" rx="3"/><path d="M8 18h20M12 26v3M24 26v3"/><circle cx="12.5" cy="22" r="1.4"/><circle cx="23.5" cy="22" r="1.4"/><path d="M11 10l2-4h10l2 4"/></svg>',
  '<svg viewBox="0 0 36 36" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="14" cy="21" r="7"/><circle cx="22" cy="21" r="7"/><path d="M15 8l3-3 3 3-3 3z"/></svg>',
  '<svg viewBox="0 0 36 36" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="11" width="24" height="16" rx="2.4"/><circle cx="18" cy="19" r="5"/><path d="M12 11l2-4h8l2 4"/></svg>',
  '<svg viewBox="0 0 36 36" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5h5l-1 9a2 2 0 0 1-3 0zM13.5 15v14M10 29h7M20 5h5l-1 9a2 2 0 0 1-3 0zM22.5 15v14M19 29h7"/></svg>',
];

const JS = `<script>(function(){
document.querySelectorAll('[data-side]').forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-side');document.querySelectorAll('[data-side]').forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false')});document.querySelectorAll('[data-for]').forEach(function(p){p.hidden=p.getAttribute('data-for')!==k&&p.getAttribute('data-for')!=='all'})})});
var s=document.querySelector('[data-sign]');if(s)s.addEventListener('click',function(){var f=document.querySelector('.rsvp textarea');if(f){f.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(function(){f.focus()},500)}});
var t=document.querySelector('.trk');if(t)t.style.setProperty('--w',t.scrollWidth+'px');
if(window.MutationObserver&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))document.querySelectorAll('.cd [data-cd]').forEach(function(b){var last=b.textContent;new MutationObserver(function(){if(b.textContent===last)return;last=b.textContent;b.classList.remove('tick');void b.offsetWidth;b.classList.add('tick')}).observe(b,{childList:true,characterData:true,subtree:true})});
})();</script>`;

/** Bìa gấp đôi; bản có ảnh đặt cùng một cảnh vào hai cánh, cánh phải ẩn với trình đọc màn hình. */
function coverGate(v: ReturnType<typeof buildView>, T: Theme, photo: string, alt: string): string {
  let html = gateHtml(v, { paper: T.gate, ink: T.g, seal: T.seal, script: 'var(--hs)', serif: 'var(--er)' })
    .replace('<button type="button" class="md-open"', '<p class="g4-hint" aria-hidden="true">Chạm để mở thiệp</p><button type="button" class="md-open"');
  if (!T.cover) return html;
  const scene = (hidden: boolean, id: string) => `<div class="g4c"${hidden ? ' aria-hidden="true"' : ''}><p class="k">Save the date</p><p class="n"><span>${v.groom.name}</span> <span>&amp; ${v.bride.name}</span></p><div class="pw"><span class="ph">${photo ? img(photo, hidden ? '' : alt, '', true) : ''}</span><span class="sl">${waxSeal(T.seal[0], T.seal[1], T.seal[2], SEAL_RINGS, id)}</span></div>${v.hasDate ? `<p class="d">${v.day} · ${v.month} · ${v.yearStr}</p>` : ''}</div>`;
  html = html.replace(/(<div class="md-l"[^>]*>)/, `$1${scene(false, 'g4c-l')}`).replace(/(<div class="md-r"[^>]*>)/, `$1${scene(true, 'g4c-r')}`);
  return html;
}

function renderGraceful(config: WeddingConfig, guestName: string, T: Theme): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const hero = v.photos.hero || q.next();
  const coverP = T.cover ? q.next() || hero : '';
  const env = q.take(2);
  const std = q.next();
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const film = q.take(5);
  const albP = q.take(2);
  const grid = q.take(8);
  const tl = q.next() || std || hero;
  const endP = q.next() || hero;
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const [i1, i2] = initials(v);
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const lun = v.lunar ? `(Nhằm ${v.lunar.replace(/^\(tức |\)$/g, '')})` : '';
  const par = (x: typeof g) => `${x.father ? `<p>Ông: ${x.father}</p>` : ''}${x.mother ? `<p>Bà: ${x.mother}</p>` : ''}`;
  const ev = (title: string, t: string, place: string, side: string) =>
    v.hasDate
      ? `<div class="ev" data-for="${side}" data-anim="fadeInUp"${side === 'trai' ? ' hidden' : ''}><h4>${title}</h4><p class="tm">${t}&nbsp; - ${v.weekday}</p><br/><p class="dt">${v.day}.${v.month}.${v.yearStr}</p>${lun ? `<p class="lu">${lun}</p>` : ''}${place || v.address ? `<p class="lb">Địa điểm :</p>${place ? `<p class="pl">${place}</p>` : ''}${v.address ? `<p class="ad">${v.address}</p>` : ''}` : ''}${v.mapUrl ? `<a class="go" href="${v.mapUrl}" target="_blank" rel="noopener">Chỉ đường</a>` : ''}</div>`
      : '';
  const filmItems = film.length ? [...film, ...film].map((x) => `<span>${img(x, alt)}</span>`).join('') : '';

  const body = `
${coverGate(v, T, coverP, alt)}
${heartFallHtml(T.fall)}
<div class="page">
  <section class="hero" data-after-open>
    ${hero ? img(hero, alt, '', true) : ''}
    <h1>We're getting married</h1>
    <div class="tx"><em>Một tình yêu được khắc trên tim</em><b>${g.name} &amp; ${b.name}</b>${v.hasDate ? `<span>${v.day}.${v.month}.${v.yearStr}</span>` : ''}</div>
    <span class="g4-cue" aria-hidden="true">Cuộn xuống<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></span>
  </section>
  <span class="mono" role="img" aria-label="Logo tên viết tắt ${i1}${i2}" data-anim="zoomIn"><i>${i1}</i><i>${i2}</i></span>
  <h3 class="wb c" style="font-weight:400" data-anim="fadeInUp">Đếm ngược<br/>ngày về chung một nhà</h3>
  ${countdownHtml(v)}
  <div class="env" data-anim="fadeInUp">
    <span class="fl">${magnolia(T.flower)}</span>
    ${env[0] ? `<span class="pol" style="left:126px;top:103px;width:217px;height:217px;rotate:10.3deg">${img(env[0], alt)}</span>` : ''}
    ${env[1] ? `<span class="pol" style="left:24px;top:200px;width:163px;height:163px;rotate:-1.8deg">${img(env[1], alt)}</span>` : ''}
    <span class="bk" style="z-index:0">${envBack(T.env)}</span>
    <span class="fr">${envFront(T.env)}</span>
    <span class="sl">${waxSeal(T.seal[0], T.seal[1], T.seal[2], SEAL_RINGS, 'g4-env')}</span>
  </div>
  ${std ? `<section class="std" data-anim="fadeIn">${img(std, alt)}<h2>Save<i>the</i>Date</h2></section>` : ''}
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
  <div class="dc" data-anim="fadeIn" aria-label="Gợi ý màu trang phục"><span style="background:${T.dress[0]};border:1px solid rgba(24,24,27,.28)"></span><span style="background:${T.dress[1]}"></span><span style="background:${T.dress[2]}"></span></div>
  <span class="torn" aria-hidden="true"></span>
  <div class="sec">
    <h2 class="sh" data-anim="fadeInUp">The story of love</h2>
    <section class="sto">
      ${groomP ? `<span class="pp" style="left:2px;top:37px;width:209px;height:246px;rotate:-15deg" data-anim="g4DropL">${img(groomP, `Chú rể ${g.name}`)}</span>` : ''}
      <p class="lb" style="left:179px;top:54px" data-anim="fadeInRight"><em>Chú rể</em><b>${g.name}</b></p>
      ${brideP ? `<span class="pp" style="left:171px;top:216px;width:194px;height:237px;rotate:10deg" data-anim="g4DropR">${img(brideP, `Cô dâu ${b.name}`)}</span>` : ''}
      <p class="lb" style="left:10px;top:312px" data-anim="fadeInLeft"><em>Cô dâu</em><b>${b.name}</b></p>
    </section>
  </div>
  ${filmItems ? `<div class="film" aria-hidden="true"><div class="tr">${filmItems}</div></div>` : ''}
  ${grid.length ? `<section class="alb">
    ${albP[0] ? `<span class="pp" style="left:99px;top:12px;width:251px;height:303px;rotate:-5deg" data-anim="g4DropR">${img(albP[0], alt)}</span>` : ''}
    <p class="t1" data-anim="fadeInLeft"><em>The</em><b>Album</b></p>
    ${albP[1] ? `<span class="pp" style="left:5px;top:214px;width:215px;height:254px;rotate:-8deg;z-index:1" data-anim="g4DropL">${img(albP[1], alt)}</span>` : ''}
    <span class="fo">${floral(T.flower[1])}</span>
    <p class="t2" data-anim="fadeInRight">Of Love</p>
  </section>
  <div class="grid">${grid.map((x, i) => `<span data-anim="${i % 2 ? 'fadeInRight' : 'fadeInLeft'}">${img(x, alt)}</span>`).join('')}</div>` : ''}
  ${v.hasDate ? `<div class="calw" data-anim="fadeInUp"><p class="y" aria-hidden="true">${v.yearStr}</p><p class="m" aria-hidden="true">${MONTHS_EN[v.monthIndex]}</p>${monthTable(v, HEART)}</div>` : ''}
  ${v.schedule.length ? `<section class="tline" data-anim="fadeIn">${tl ? img(tl, alt) : ''}<h2>Timeline</h2><div class="trk" tabindex="0" aria-label="Lịch trình ngày cưới, vuốt ngang để xem thêm">${v.schedule.map((s, i) => `<div class="it" data-anim="fadeInUp" style="animation-delay:${(i % 3) * 0.18}s;--d:${(i * 0.4).toFixed(1)}s">${T_ICONS[i % T_ICONS.length]}<i></i><b>${s.time}</b><p>${s.title}</p></div>`).join('')}</div>${v.schedule.length > 3 ? `<p class="g4-swipe" aria-hidden="true">Vuốt ngang để xem thêm<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></p>` : ''}</section>` : ''}
  <h2 class="big" style="margin-top:34px" data-anim="g4Write">Sổ lưu bút</h2>
  <p class="gp" style="margin-top:4px" data-anim="fadeInUp">Ký tên và gửi những lời chúc tốt đẹp nhất<br/>đến cô dâu chú rể trong ngày</p>
  <div class="gbk" data-anim="fadeInUp"><p class="hd"><span>Những dấu yêu ở lại</span><small>${v.real ? '' : '0 chữ ký'}</small></p><div class="pad">Chữ ký đầu tiên đang chờ bạn</div><button type="button" class="btn" data-sign>Ký tên &amp; gửi lời chúc</button></div>
  <p class="lab">Xác nhận tham dự</p>
  <h2 class="big" style="margin-top:12px" data-anim="g4Write">Trân trọng đón tiếp!</h2>
  <div class="rsvp-box" data-anim="fadeInUp">${rsvpHtml(v)}</div>
  ${v.gifts.length ? `<h2 class="big" style="margin-top:96px" data-anim="g4Write">Hộp mừng cưới</h2><p class="gp" data-anim="fadeInUp">Sự hiện diện của bạn là món quà quý giá nhất đối với chúng tôi</p><button type="button" class="gbx" data-gift-toggle aria-expanded="false" aria-controls="gift-list" aria-label="Mở hộp mừng cưới">${giftBoxSvg(T.gift[0], T.gift[1], T.gift[2])}</button><p class="g4-tap" aria-hidden="true">Chạm để mở hộp quà</p><div class="gift-list" id="gift-list">${giftsHtml(v, undefined, false)}</div>` : ''}
  <footer class="ft" data-anim="fadeIn">${endP ? img(endP, alt) : ''}<div class="tx"><h2 data-anim="g4Write">Thank you</h2><p>Cảm ơn bạn đã dành tình cảm cho chúng mình! Sự hiện diện của bạn là món quà quý giá nhất, khiến ngày trọng đại của chúng mình thêm trọn vẹn và đáng nhớ.</p><small>${g.name} &amp; ${b.name}${v.hasDate ? ` · ${v.day}.${v.month}.${v.yearStr}` : ''}</small></div></footer>
</div>
${JS}`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: T.fonts, css: css(T), body, theme: T.id });
}

export const renderDuyenDang04Html = (config: WeddingConfig, guestName = 'Quý Khách') => renderGraceful(config, guestName, GOLD);
export const renderDuyenDangPastelHtml = (config: WeddingConfig, guestName = 'Quý Khách') => renderGraceful(config, guestName, PASTEL);
