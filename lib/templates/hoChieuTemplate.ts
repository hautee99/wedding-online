import type { WeddingConfig } from '../types';
import { buildView, documentHtml, HEART_PATH, img, photoQueue, rsvpHtml } from './shared';
import { FALL_CSS, heartFallHtml, PAPER } from './motdoiKit';
import { toneOf } from './ids';

/**
 * Mẫu Hộ Chiếu, dựng lại 1:1 theo mẫu "Passport" của motdoi.com.vn (đo ở khổ 375px, cao 7587px):
 * giấy kem #f5eee0, mực theo tông (mặc định đỏ hồng #a8324a trên nền trắng ngà), vàng đồng #caa45d, đỏ tem #b23f38. Bìa: thẻ hộ chiếu xanh hải quân
 * viền vàng nổi trên nền trang mờ, la bàn tròn, tên đôi, "Thân mời Quý vị & Gia đình", nút "Mở thiệp mời";
 * bấm thì bìa lật quanh gáy trái và lớp phủ mờ dần. Trang chia "Trang 01, 02…" như sổ hộ chiếu: phong bì
 * thư máy bay có ảnh polaroid, cuốn hộ chiếu có dấu "Visa Approved", thẻ thông tin chuyến bay và dải chữ MRZ;
 * Hành khách (chú rể / cô dâu); Gia đình hai họ trên nền hải quân; Thiệp mời "Save the date" và thẻ lên máy bay
 * (Nhà gái / Nhà trai đổi lễ); Lịch trình bay với đếm ngược, vé ngày cưới có dấu "Marked" và các mốc giờ;
 * Album polaroid; Bưu thiếp lời chúc; Check-in / RSVP; Hộp mừng cưới là chiếc vali bấm vào mở mã QR;
 * ảnh cuối, chiếc máy bay ghép từ tem và dải MRZ cuối trang.
 * Font: Cormorant Garamond, Inter, JetBrains Mono, Great Vibes giữ đúng bản gốc.
 * La bàn, phong bì, hộ chiếu, tem, vali và máy bay tem tự vẽ bằng SVG/CSS.
 */
export const HO_CHIEU_ID = 'ho-chieu';

const FONTS =
  'family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=Inter:wght@300;400;500&family=JetBrains+Mono:wght@400;600;700&family=Great+Vibes';

/** Viền thư máy bay đỏ - kem - xanh. */
const STRIPE = (w: number) =>
  `repeating-linear-gradient(45deg,#b23f38 0 ${w}px,#f7f0e2 ${w}px ${w * 2}px,var(--nv) ${w * 2}px ${w * 3}px,#f7f0e2 ${w * 3}px ${w * 4}px)`;
/** Mã vạch. */
const BARS =
  'repeating-linear-gradient(90deg,var(--nv) 0 2px,transparent 2px 4px,var(--nv) 4px 5px,transparent 5px 7px,var(--nv) 7px 10px,transparent 10px 12px,var(--nv) 12px 13px,transparent 13px 16px)';

const CSS = `
:root{--nv:#1d3252;--gd:#caa45d;--gl:#c8a961;--br:#b28a44;--rd:#b23f38;--mu:#8a8270;--ink:#4c4536;--tx:#6f6753;--cg:'Cormorant Garamond',serif;--in:'Inter',sans-serif;--jb:'JetBrains Mono',monospace;--gv:'Great Vibes',cursive}
body{background:#fcfcfc;font-family:var(--in);color:var(--nv)}
.page{max-width:430px;background:#f5eee0 ${PAPER};box-shadow:0 0 44px rgba(62,46,20,.28)}
${FALL_CSS}
@keyframes hcFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes hcPhoto{0%,100%{transform:translateY(0) rotate(-1.6deg)}50%{transform:translateY(-8px) rotate(-.5deg)}}
@keyframes hcPass{0%,100%{transform:rotate(-8deg) translateY(0)}50%{transform:rotate(-5.5deg) translateY(-6px)}}
@keyframes hcHeart{0%{transform:translateY(0) scale(.7);opacity:0}22%{opacity:.6}100%{transform:translateY(-48px) scale(1.05);opacity:0}}
@keyframes hcCase{0%,100%{transform:translateY(0) rotate(-1.2deg)}50%{transform:translateY(-7px) rotate(.5deg)}}
@keyframes hcTag{0%,100%{transform:rotate(10deg)}50%{transform:rotate(-7deg)}}
.hc-jb{font-family:var(--jb);text-transform:uppercase}
.hc-svg{display:block;width:100%;height:100%;overflow:visible}

/* Bìa */
.hc-cv{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:0 20px;background:rgba(16,23,37,.78);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px);perspective:1500px;transition:opacity .7s ease .35s,visibility 0s linear 1.1s}
.is-open .hc-cv{opacity:0;visibility:hidden;pointer-events:none}
.hc-cv .bk{width:min(330px,85vw);padding:16px;border-radius:16px;background:linear-gradient(160deg,#24395d 0%,#182a46 55%,#111f36 100%);box-shadow:0 34px 70px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.08);transform-origin:6% 50%;transition:transform .85s cubic-bezier(.65,0,.35,1)}
.is-open .hc-cv .bk{transform:rotateY(-105deg)}
.hc-cv .fr{display:flex;flex-direction:column;align-items:center;padding:28px 20px 24px;border:1.5px solid rgba(202,164,93,.9);border-radius:10px;box-shadow:inset 0 0 0 5px rgba(202,164,93,.12);text-align:center}
.hc-cv .lb{font-size:9px;letter-spacing:3.06px;line-height:13.5px;color:var(--gl)}
.hc-cv .cp{display:grid;place-items:center;width:92px;height:92px;margin:20px 0;border-radius:50%;background:#f5eee0;border:2px solid var(--gd);box-shadow:0 0 0 6px rgba(202,164,93,.14)}
.hc-cv .cp span{width:66px;height:66px}
.hc-cv .hc-cn{font:600 22px/25.4px var(--cg);color:#eddfc0}
.hc-cv .hc-cn i{font:400 21px/24px var(--gv);color:var(--gd);margin:0 2px}
.hc-cv .es{margin-top:10px;font-size:9px;letter-spacing:2.52px;line-height:13.5px;color:rgba(237,223,192,.55)}
.hc-cv .dv{width:44px;height:1px;margin:24px 0 20px;background:rgba(202,164,93,.7)}
.hc-cv .tm{font:400 11px/16.5px var(--in);letter-spacing:.66px;color:rgba(237,223,192,.75)}
.hc-cv .gs{font:400 30px/39px var(--gv);color:#f0e3c6;margin-top:3px}
.hc-cv button{display:inline-flex;align-items:center;gap:8px;min-height:44px;margin-top:20px;padding:12px 24px;border:0;border-radius:999px;background:var(--gd);color:#16263f;font:600 11px/16.5px var(--jb);letter-spacing:2.2px;text-transform:uppercase;cursor:pointer;animation:hcFloat 2.4s ease-in-out infinite}
.hc-cv button svg{width:16px;height:16px}

/* Tiêu đề trang */
.hc-pg{display:flex;align-items:center;justify-content:center;gap:14px;margin:0 22px;font:400 10px/16.25px var(--jb);letter-spacing:2.4px;text-transform:uppercase;color:var(--rd);text-align:center}
.hc-pg::before,.hc-pg::after{content:"";flex:1;height:1px;background:rgba(178,138,68,.45)}
.hc-h2{margin:12px 22px 0;font:600 28px/35px var(--cg);color:var(--nv);text-align:center}
.hc-it{margin:16px 28px 0;font:italic 400 16.5px/26.4px var(--cg);color:var(--ink);text-align:center}
.hc-tag{font:400 24px/36px var(--gv);color:var(--br);text-align:center}
.hc-sec{padding-top:80px}

/* Trang 01 */
.hc-hero{position:relative;height:683px;overflow:hidden;background:radial-gradient(circle at 85% 8%,rgba(178,63,56,.05),transparent 45%),repeating-linear-gradient(0deg,transparent 0 26px,rgba(62,46,20,.03) 26px 27px),repeating-linear-gradient(90deg,transparent 0 26px,rgba(62,46,20,.02) 26px 27px)}
.hc-hero .hw{position:relative;width:375px;height:100%;margin:0 auto}
.hc-hero .ab{position:absolute}
.hc-hero .wm{left:208px;top:46px;width:221px;height:205px;opacity:.1;rotate:12deg}
.hc-hero .t1{left:22px;top:26px;font-size:9px;letter-spacing:1.98px;line-height:13.5px;color:var(--mu)}
.hc-hero .t2{right:22px;top:26px;font-size:9px;letter-spacing:1.98px;line-height:13.5px;color:var(--rd)}
.hc-hero .p1{left:22px;right:22px;top:68px;font-size:10px;letter-spacing:2.8px;line-height:15px;color:var(--rd);text-align:center}
.hc-hero .sh{left:76px;top:403px;width:223px;height:18px;border-radius:50%;background:radial-gradient(closest-side,rgba(62,46,20,.32),transparent 72%);filter:blur(7px)}
.hc-hero .fl{left:54px;top:176px;width:267px;height:87px;clip-path:polygon(0 100%,50% 0,100% 100%);background:linear-gradient(rgba(255,253,246,.55),transparent 58%),linear-gradient(200deg,#f0e4c9 12%,#ddceaa 80%)}
.hc-hero .bkb{left:50px;top:257px;width:276px;height:150px;border-radius:4px;border:1px solid #d3c5a4;background:linear-gradient(#baa87f 0,#a8956c 14px,#e5d9bd 15px,#e5d9bd 100%);box-shadow:0 26px 44px rgba(62,46,20,.3)}
.hc-hero .pol{left:79px;top:119px;width:216px;height:268px;padding:9px;background:#fffdf6;border:1px solid #e6dcc4;box-shadow:0 16px 28px rgba(62,46,20,.2);animation:hcPhoto 6.4s ease-in-out infinite}
.hc-hero .pol span{display:block;width:100%;height:100%;border:1px solid #e6dcc4;box-shadow:0 10px 24px rgba(62,46,20,.16);background:#e9e0cb}
.hc-hero .pol img{width:100%;height:100%;object-fit:cover}
.hc-hero .ht{width:10px;height:10px;color:var(--br);animation:hcHeart 4.6s ease-in infinite}
.hc-hero .ht svg{display:block;width:100%;height:100%}
.hc-hero .pk{left:42px;top:257px;width:292px;height:159px;border-radius:0 0 4px 4px;clip-path:polygon(0 0,50% 34%,100% 0,100% 100%,0 100%);background:linear-gradient(#faf3e2 0%,#f1e7cf 52%,#e7dabb 100%)}
.hc-hero .pk svg{position:absolute;inset:0;width:100%;height:100%}
.hc-hero .pk i{position:absolute;left:0;right:0;bottom:0;height:10px;opacity:.8;background:${STRIPE(9)}}
.hc-hero .st{left:53px;top:303px;width:49px;height:57px;padding:4px;background:#fff;box-shadow:0 2px 5px rgba(62,46,20,.16);rotate:-5deg}
.hc-hero .st div{height:100%;border:1px dashed rgba(178,63,56,.55);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;color:var(--nv)}
.hc-hero .st svg{width:18px;height:18px}
.hc-hero .st b{font:400 6px/9px var(--jb);letter-spacing:1.08px;color:var(--rd)}
.hc-hero .pm{left:84px;top:306px;width:46px;height:46px;border:1px dashed color-mix(in srgb,var(--nv) 45%,transparent);border-radius:50%;display:grid;place-items:center;font-size:6px;letter-spacing:.84px;line-height:9px;color:color-mix(in srgb,var(--nv) 52%,transparent)}
.hc-hero .pa{left:56px;top:387px;font-size:7.5px;letter-spacing:2.25px;line-height:11.25px;color:var(--mu)}
.hc-hero .pp{left:233px;top:284px;width:121px;height:151px;animation:hcPass 7s ease-in-out infinite}
.hc-hero .pp>i{position:absolute;inset:0;border-radius:7px}
.hc-hero .pp .g2{transform:translate(4px,4px);background:#f6efdb;border:1px solid #d3c5a4}
.hc-hero .pp .g1{transform:translate(2px,2px);background:#fffdf6;border:1px solid #e6dcc4}
.hc-hero .cov{position:absolute;inset:0;border-radius:7px;border:1px solid rgba(200,169,97,.55);background:linear-gradient(150deg,#263c60 0%,#16263f 70%,#101c30 100%);box-shadow:0 14px 24px color-mix(in srgb,var(--nv) 23%,transparent);text-align:center;color:var(--gd)}
.hc-hero .cov::before{content:"";position:absolute;inset:6px;border:1px solid rgba(200,169,97,.3);border-radius:4px}
.hc-hero .cov p{position:absolute;left:0;right:0}
.hc-hero .cov .a{top:15px;font-size:6.5px;letter-spacing:1.95px;color:var(--gl)}
.hc-hero .cov .em{position:absolute;left:38px;top:44px;width:44px;height:44px;border:1px solid rgba(202,164,93,.75);border-radius:50%;display:grid;place-items:center}
.hc-hero .cov .em svg{width:22px;height:22px}
.hc-hero .cov .b{top:102px;font-size:8.5px;letter-spacing:2.55px}
.hc-hero .cov .c{top:120px;font-size:6px;letter-spacing:1.32px;color:rgba(200,169,97,.75)}
.hc-hero .vs{left:218px;top:303px;width:81px;height:65px;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:3px;border:2px solid rgba(178,63,56,.82);background:rgba(247,240,226,.92);box-shadow:inset 0 0 0 2px rgba(178,63,56,.22),0 3px 7px rgba(62,46,20,.2);rotate:-13deg;color:var(--rd);z-index:2}
.hc-hero .vs span{font-size:6px;letter-spacing:1.8px;line-height:9px}
.hc-hero .vs b{font:700 8px/12px var(--jb);letter-spacing:1.28px}
.hc-hero .vs small{font-size:6px;letter-spacing:.72px;line-height:9px}
.hc-hero .nm{left:12px;right:12px;top:435px;font:600 29.9px/34.3px var(--cg);color:var(--nv);text-align:center}
.hc-hero .nm i{font:400 28.2px/32px var(--gv);color:var(--br);margin:0 4px}
.hc-hero .tg{left:22px;right:22px;top:481px;font:400 23px/34.5px var(--gv);color:var(--br);text-align:center}
.hc-hero .fi{left:28px;right:28px;top:539px;display:grid;grid-template-columns:168px 1fr;row-gap:16px}
.hc-hero .fi span{display:block;font-size:8.5px;letter-spacing:1.53px;line-height:12.75px;color:var(--mu)}
.hc-hero .fi b{display:block;margin-top:4px;font:600 13px/19.5px var(--jb);text-transform:uppercase;color:var(--nv)}
.hc-hero .sc{left:22px;right:22px;top:652px;font-size:9px;letter-spacing:2.52px;line-height:13.5px;color:#a99f88;text-align:center}
.hc-mrz{position:relative;height:51px;background:#ece1c8;overflow:hidden}
.hc-mrz .hw{position:relative;width:347px;margin:0 auto;padding-top:10px;font:400 9.5px/15.4px var(--jb);letter-spacing:1.33px;text-transform:uppercase;color:#6b6350;white-space:nowrap}
.hc-mrz p{overflow:hidden;max-width:282px}
.hc-mrz p:first-child{max-width:none}
.hc-mrz svg{display:inline-block;width:12px;height:12px;vertical-align:-2px;margin-left:6px;color:var(--nv)}
.hc-mrz .bc{position:absolute;right:0;top:22px;width:64px;height:16px;opacity:.2;background:${BARS}}

/* Trang 02 */
.hc-ps{padding:40px 0 39px}
.hc-pr{display:flex;gap:16px;align-items:flex-start;margin:27px 22px 0 19px}
.hc-pr.r{flex-direction:row-reverse;margin:21px 19px 0 22px;text-align:right}
.hc-po{flex:none;width:133px;padding:8px 8px 10px;background:#fffdf6;border:1px solid #e6dcc4;box-shadow:0 8px 20px rgba(62,46,20,.16);rotate:-2deg}
.hc-pr.r .hc-po{rotate:2deg}
.hc-po span{display:block;height:144px;border:1px solid #e6dcc4;box-shadow:0 10px 24px rgba(62,46,20,.16);background:#e9e0cb}
.hc-po img{width:100%;height:100%;object-fit:cover}
.hc-pr .tx{flex:1;padding-top:11px}
.hc-pr .lb{font-size:9px;letter-spacing:2.07px;line-height:13.5px;color:var(--rd)}
.hc-pr h3{font:600 25px/37.5px var(--cg);color:var(--nv)}
.hc-pr .tx p:last-child{margin-top:7px;font:300 12.5px/20.6px var(--in);color:var(--tx)}
.hc-ps .hc-tag{margin-top:23px}

/* Trang 03 */
.hc-fam{position:relative;overflow:hidden;padding:40px 0 62px;background:linear-gradient(165deg,#22385c,#16263f);color:#f0e3c6}
.hc-fam .wm{position:absolute;left:-46px;bottom:-60px;width:200px;height:178px;opacity:.1;filter:invert(1)}
.hc-fam .hc-pg{color:var(--gl)}
.hc-fam .hc-pg::before,.hc-fam .hc-pg::after{background:rgba(200,169,97,.4)}
.hc-fam .ld{position:relative;margin:18px 27px 0;font:italic 400 17px/27px var(--cg);color:rgba(237,223,192,.85);text-align:center}
.hc-fam .cols{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:37px;margin:24px 22px 0;text-align:center}
.hc-fam .cols::after{content:"";position:absolute;left:50%;top:0;bottom:-6px;width:1px;background:rgba(200,169,97,.35)}
.hc-fam h3{font:400 9px/13.5px var(--jb);letter-spacing:2.07px;text-transform:uppercase;color:var(--gl);margin-bottom:12px}
.hc-fam .cols p{font:600 13.5px/23px var(--cg)}

/* Trang 04 */
.hc-iv{padding-top:39px;text-align:center}
.hc-std{position:relative;margin:24px 22px 0;height:136px;border-radius:10px;border:1px solid #e6dcc4;background:#fdfaf2;box-shadow:0 12px 26px rgba(62,46,20,.15);overflow:hidden;text-align:left}
.hc-std::before,.hc-std::after{content:"";position:absolute;left:0;right:0;height:7px;background:${STRIPE(8)}}
.hc-std::before{top:0}.hc-std::after{bottom:0}
.hc-std .ln{position:absolute;inset:7px 0;background:radial-gradient(circle at 90% 12%,rgba(178,63,56,.05),transparent 46%),repeating-linear-gradient(0deg,transparent 0 22px,rgba(62,46,20,.05) 22px 23px)}
.hc-std .s{position:absolute;left:18px;top:25px;font:400 27.75px/27.75px var(--gv);color:var(--br)}
.hc-std .d{position:absolute;left:18px;top:63px;font:600 12px/18px var(--jb);letter-spacing:2.64px;color:var(--nv)}
.hc-std .rt{position:absolute;left:18px;right:116px;top:99px;height:12px;display:flex;align-items:center;gap:4px;color:var(--rd)}
.hc-std .rt i{width:7px;height:7px;border:1px solid var(--br);border-radius:50%}
.hc-std .rt b{flex:1;border-top:1px dashed rgba(178,138,68,.7)}
.hc-std .rt svg{width:14px;height:14px}
.hc-std .pm{position:absolute;left:220px;top:48px;width:48px;height:48px;border:1px dashed rgba(178,63,56,.55);border-radius:50%;display:grid;place-items:center;font:400 6px/9px var(--jb);letter-spacing:.72px;text-transform:uppercase;color:rgba(178,63,56,.68);text-align:center;rotate:-12deg}
.hc-std .sp{position:absolute;left:243px;top:29px;width:65px;height:76px;padding:4px;background:#fff;box-shadow:0 3px 8px rgba(62,46,20,.18);rotate:4deg}
.hc-std .sp div{height:100%;border:1px dashed rgba(138,130,112,.6);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}
.hc-std .sp svg{width:13px;height:13px;color:var(--rd)}
.hc-std .sp b{font:600 9px/13.5px var(--jb);letter-spacing:1.08px;color:var(--nv)}
.hc-std .sp small{font:400 5.5px/8px var(--jb);letter-spacing:1.1px;text-transform:uppercase;color:var(--mu)}
.hc-iv .k{margin-top:28px;font:italic 400 17px/28px var(--cg);color:var(--ink)}
.hc-iv .g{margin-top:2px;font:400 30px/39px var(--gv);color:var(--br);padding:0 22px}
.hc-iv .t{margin-top:2px;font:italic 400 17px/28px var(--cg);color:var(--ink)}
.hc-sw{display:flex;justify-content:center;gap:10px;margin-top:24px}
.hc-sw button{height:44px;padding:0 24px;border:1px solid var(--nv);border-radius:999px;background:none;font:400 10.5px/15.7px var(--jb);letter-spacing:1.68px;text-transform:uppercase;color:var(--nv);cursor:pointer}
.hc-sw button[aria-selected=true]{background:var(--nv);color:#f5eee0}
.hc-bp{margin:22px 22px 0;border-radius:14px;border:1px solid #e9dfc8;background:#fdfaf2;box-shadow:0 14px 30px rgba(62,46,20,.16);overflow:hidden;text-align:left}
.hc-bp .hd{display:flex;justify-content:space-between;align-items:center;height:39px;padding:0 18px;background:var(--nv)}
.hc-bp .hd b{font:600 10px/15px var(--jb);letter-spacing:2px;text-transform:uppercase;color:#f0e3c6}
.hc-bp .hd span{font-size:9px;letter-spacing:1.44px;color:rgba(240,227,198,.65)}
.hc-bp .bd{padding:20px 18px 0}
.hc-bp .rt{display:flex;align-items:flex-start;gap:8px}
.hc-bp .rt>div b{display:block;font:600 27px/27px var(--jb);color:var(--nv)}
.hc-bp .rt>div small{display:block;margin-top:4px;font:400 8.5px/12.75px var(--jb);letter-spacing:.85px;text-transform:uppercase;color:var(--mu);max-width:100px}
.hc-bp .rt>div:last-child{text-align:right}
.hc-bp .ln{flex:1;display:flex;align-items:center;gap:6px;height:27px;color:var(--rd)}
.hc-bp .ln i{flex:none;width:8px;height:8px;border-radius:50%;border:1px solid var(--br)}
.hc-bp .ln i:last-child{background:var(--br)}
.hc-bp .ln span{flex:1;border-top:1.5px dashed rgba(178,138,68,.6)}
.hc-bp .ln svg{width:16px;height:16px}
.hc-bp .fl{display:grid;grid-template-columns:101px 101px 1fr;margin-top:18px;padding-bottom:18px;border-bottom:1px solid #e6dcc4}
.hc-bp .fl span,.hc-bp .px span,.hc-bp .dc span{display:block;font:400 8px/12px var(--jb);letter-spacing:1.12px;text-transform:uppercase;color:var(--mu)}
.hc-bp .fl b,.hc-bp .px b{display:block;margin-top:4px;font:600 12px/18px var(--jb);text-transform:uppercase;color:var(--nv)}
.hc-ev{padding:18px 0 30px;border-bottom:1px dashed rgba(178,138,68,.45)}
.hc-ev[hidden]{display:none}
.hc-ev .lb{font:400 9px/13.5px var(--jb);letter-spacing:2.16px;text-transform:uppercase;color:var(--rd)}
.hc-ev h3{margin-top:8px;font:600 22px/27.5px var(--cg);color:var(--nv)}
.hc-ev .pl{margin-top:11px;font:500 14px/22.75px var(--in);color:#3d3728}
.hc-ev .ad{margin-top:4px;font:300 12.5px/20.3px var(--in);color:var(--tx)}
.hc-ev a{display:inline-flex;align-items:center;gap:8px;height:40px;margin-top:12px;padding:0 18px;border:1px solid var(--nv);border-radius:999px;font:400 10px/15px var(--jb);letter-spacing:1.6px;text-transform:uppercase;color:var(--nv);text-decoration:none}
.hc-ev a svg{width:14px;height:14px}
.hc-bp .dc{padding:22px 0 26px}
.hc-bp .dc .r{display:flex;justify-content:space-between}
.hc-bp .dc .r b{font:600 9px/13.5px var(--jb);letter-spacing:1.62px;color:var(--nv)}
.hc-bp .dc p{margin-top:8px;font:400 13px/19.5px var(--in);color:var(--tx)}
.hc-bp .dc .sw{display:flex;gap:8px;margin-top:11px}
.hc-bp .dc .sw i{width:32px;height:32px;border-radius:8px;border:1px solid var(--gl);box-shadow:0 2px 6px color-mix(in srgb,var(--nv) 14%,transparent)}
.hc-bp .pf{position:relative;height:22px;margin:0 -1px}
.hc-bp .pf::before,.hc-bp .pf::after{content:"";position:absolute;top:0;width:22px;height:22px;border-radius:50%;background:#f5eee0}
.hc-bp .pf::before{left:-11px;box-shadow:inset -3px 0 5px rgba(62,46,20,.08)}
.hc-bp .pf::after{right:-11px;box-shadow:inset 3px 0 5px rgba(62,46,20,.08)}
.hc-bp .pf i{position:absolute;left:18px;right:18px;top:10px;border-top:1px dashed rgba(178,138,68,.5)}
.hc-bp .px{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:6px 18px 20px}
.hc-bp .px .bc{flex:none;width:110px;height:40px;background:${BARS}}

/* Lịch trình bay */
.hc-sub{margin:22px 22px 0;font:400 9.5px/14.25px var(--jb);letter-spacing:2.09px;text-transform:uppercase;color:var(--mu);text-align:center}
.hc-cd{display:flex;justify-content:center;gap:9px;margin-top:15px}
.hc-cd>div{width:76px;height:84px;padding-top:15px;border-radius:10px;border:1px dashed #c9b585;background:#fbf6ea;text-align:center}
.hc-cd b{display:block;font:600 25px/37.5px var(--jb);color:var(--nv)}
.hc-cd span{display:block;margin-top:3px;font:400 8px/12px var(--jb);letter-spacing:1.6px;text-transform:uppercase;color:var(--rd)}
.hc-tk{position:relative;margin:27px 22px 0;height:128px;border-radius:12px;border:1px solid #d0c19c;background:#f5eee0;overflow:hidden}
.hc-tk>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.hc-tk::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(rgba(245,238,224,.74),rgba(245,238,224,.78))}
.hc-tk .t{position:absolute;left:16px;top:18px;z-index:2}
.hc-tk .t span{display:block;font:400 9px/13.5px var(--jb);letter-spacing:2.16px;text-transform:uppercase;color:var(--rd)}
.hc-tk .t b{display:block;margin-top:3px;font:600 34px/34px var(--cg);color:var(--nv)}
.hc-tk .t small{display:block;margin-top:8px;font:400 10px/15px var(--jb);letter-spacing:1.8px;text-transform:uppercase;color:var(--mu)}
.hc-tk .mk{position:absolute;right:10px;top:11px;z-index:2;width:86px;height:86px;border-radius:50%;border:2px solid var(--rd);background:rgba(245,238,224,.72);display:flex;flex-direction:column;align-items:center;justify-content:center;rotate:-8deg;color:var(--rd)}
.hc-tk .mk span{font:400 7px/10.5px var(--jb);letter-spacing:1.12px;text-transform:uppercase}
.hc-tk .mk b{font:700 24px/24px var(--cg)}
.hc-sch{position:relative;list-style:none;margin:32px 22px 0;padding:0}
.hc-sch::before{content:"";position:absolute;left:79px;top:12px;bottom:36px;border-left:1.5px dashed rgba(178,138,68,.7)}
.hc-sch li{position:relative;display:flex;align-items:flex-start;min-height:50px}
.hc-sch time{width:58px;padding-top:4px;font:600 12px/18px var(--jb);color:var(--rd);text-align:right}
.hc-sch li>i{position:relative;flex:none;width:16px;height:16px;margin:4px 0 0 13px;border-radius:50%;background:var(--nv);color:#f5eee0;display:grid;place-items:center}
.hc-sch li:first-child>i{background:var(--rd)}
.hc-sch li>i svg{width:10px;height:10px}
.hc-sch span{flex:1;padding-left:13px;font:600 19px/26.1px var(--cg);color:var(--nv)}

/* Album */
.hc-alb{margin-top:22px;padding:0 20px}
.hc-alb .rw{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:13px}
.hc-alb .ph{padding:8px;background:#fffdf6;border:1px solid #e6dcc4;box-shadow:0 8px 18px rgba(62,46,20,.14)}
.hc-alb .ph img{width:100%;height:100%;object-fit:cover}
.hc-alb .ta{width:164px;height:189px;rotate:-1.4deg}
.hc-alb .sa{width:163px;height:148px;rotate:1.2deg}
.hc-alb .sb{width:162px;height:148px;rotate:1deg}
.hc-alb .tb{width:163px;height:188px;rotate:-1.1deg}
.hc-alb .wd{width:333px;max-width:100%;height:193px;margin:0 auto;rotate:.6deg}
.hc-alb .cap{margin:-4px 0 13px;font:400 18px/22.5px var(--gv);color:var(--br);text-align:center}

/* Bưu thiếp */
.hc-pc{position:relative;margin:23px 22px 0;padding:19px 19px 20px;border-radius:10px;border:1px solid #e6dcc4;background:#fffdf6;box-shadow:0 12px 26px rgba(62,46,20,.15);text-align:center}
.hc-pc .lb{position:absolute;left:19px;top:19px;font:400 8.5px/13px var(--jb);letter-spacing:1.87px;text-transform:uppercase;color:var(--mu);text-align:left}
.hc-pc .tm{position:absolute;right:19px;top:16px;width:50px;height:60px;border:1.5px dashed rgba(178,138,68,.6);border-radius:3px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}
.hc-pc .tm span{width:29px;height:26px;opacity:.75}
.hc-pc .tm b{font:400 7px/10.5px var(--jb);letter-spacing:1.4px;color:var(--br)}
.hc-pc .ph{position:relative;margin-top:79px;height:437px;border-radius:10px;overflow:hidden;background:#e9e0cb}
.hc-pc .ph img{width:100%;height:100%;object-fit:cover}
.hc-pc .ph::after{content:"";position:absolute;inset:0;background:color-mix(in srgb,var(--nv) 12%,transparent)}
.hc-pc .ph.no{height:0;margin-top:62px}
.hc-btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;height:44px;margin-top:16px;padding:0 28px;border:0;border-radius:999px;background:var(--nv);color:#f5eee0;font:600 10.5px/15.7px var(--jb);letter-spacing:1.68px;text-transform:uppercase;cursor:pointer}
.hc-btn svg{width:16px;height:16px}
.hc-emp{margin:23px 22px 0;font:italic 400 14px/21px var(--cg);color:var(--mu);text-align:center}

/* RSVP */
.hc-rv{margin:25px 22px 0;padding:25px 20px 24px;border-radius:14px;border:1px solid #e9dfc8;background:#fdfaf2;box-shadow:0 14px 30px rgba(62,46,20,.15);text-align:center}
.hc-rv h2{font:600 24px/32.4px var(--cg);color:var(--nv)}
.hc-rv .sb{margin-top:6px;font:400 9px/13.5px var(--jb);letter-spacing:1.62px;text-transform:uppercase;color:var(--mu)}
.hc-rv .rsvp{margin-top:20px;gap:12px}
.hc-rv .rsvp h3{display:none}
.hc-rv .rsvp label,.hc-rv .rsvp legend{font:400 8px/12px var(--jb);letter-spacing:1.44px;text-transform:uppercase;color:var(--mu)}
.hc-rv .rsvp input[type=text],.hc-rv .rsvp textarea{height:44px;padding:0 14px;border:1px solid #d3c5a4;border-radius:10px;background:#fffdf6;font:400 14px var(--in);color:var(--nv);text-transform:none;letter-spacing:0}
.hc-rv .rsvp textarea{height:80px;padding:10px 14px;resize:none}
.hc-rv .rsvp fieldset{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.hc-rv .rsvp fieldset legend{grid-column:1/-1;text-align:left;margin-bottom:6px}
.hc-rv .rsvp label.opt{position:relative;display:flex;align-items:center;justify-content:center;gap:8px;min-height:40px;padding:6px 8px;border:1px solid #b9a68f;border-radius:10px;background:#fdfaf2;font:600 10px/15px var(--jb);letter-spacing:1.2px;color:#6b5c4a;cursor:pointer}
.hc-rv .rsvp label.opt input{position:absolute;opacity:0;pointer-events:none}
.hc-rv .rsvp label.opt:has(input:checked){border-color:var(--nv);color:var(--nv);box-shadow:inset 0 0 0 1px var(--nv)}
.hc-rv .rsvp fieldset.at{grid-template-columns:1fr}
.hc-rv .rsvp fieldset.at label.opt{min-height:48px;font-size:11px;letter-spacing:1.32px}
.hc-rv .rsvp fieldset.at label.opt:has(input:checked){background:var(--nv);color:#f5eee0}
.hc-rv .rsvp label.opt svg{flex:none;width:15px;height:15px}
.hc-rv .rsvp [data-guests]{display:flex;align-items:center;justify-content:space-between;gap:8px;height:44px;padding:0 8px 0 14px;border:1px solid #d3c5a4;border-radius:10px;background:#fffdf6;font:400 8px/12px var(--jb);letter-spacing:1.2px;text-transform:uppercase;color:var(--mu);text-align:left}
.hc-rv .rsvp [data-guests][hidden]{display:none}
.hc-stp{display:flex;align-items:center;gap:8px}
.hc-stp button{width:26px;height:26px;border:0;border-radius:50%;background:var(--nv);color:#f5eee0;font-size:16px;line-height:1;cursor:pointer}
.hc-stp output{min-width:20px;text-align:center;font:600 14px var(--jb);color:var(--nv)}
.hc-rv .rsvp button[type=submit]{display:flex;align-items:center;justify-content:center;gap:10px;height:48px;border-radius:999px;background:var(--nv);color:#f5eee0;font:600 11px/16.5px var(--jb);letter-spacing:1.68px;text-transform:uppercase}
.hc-rv .rsvp button[type=submit] svg{width:16px;height:16px}
.hc-rv .rsvp-status{font:italic 400 15px var(--cg);color:var(--nv)}

/* Hộp mừng cưới */
.hc-gf{text-align:center}
.hc-case{position:relative;display:block;width:256px;height:217px;margin:25px auto 0;padding:0;border:0;background:none;cursor:pointer;animation:hcCase 6.5s ease-in-out infinite;color:inherit;text-align:center}
.hc-case>*{position:absolute}
.hc-case .hd{left:79px;top:0;width:98px;height:34px;border:6px solid #1b2c4a;border-bottom:0;border-radius:14px 14px 0 0}
.hc-case .lt{top:22px;width:22px;height:12px;border-radius:3px;background:linear-gradient(#d4b06a,#8f6f35);box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 1px 2px rgba(0,0,0,.35)}
.hc-case .bd{left:0;top:24px;width:256px;height:193px;border-radius:16px;border:1px solid rgba(200,169,97,.55);background:linear-gradient(150deg,#2a416a 0%,#16263f 62%,#101c30 100%);box-shadow:0 22px 38px color-mix(in srgb,var(--nv) 24%,transparent),inset 0 1px 0 rgba(255,255,255,.08);overflow:hidden}
.hc-case .bd::before{content:"";position:absolute;inset:7px;border:1px dashed rgba(200,169,97,.35);border-radius:11px}
.hc-case .sp{position:absolute;top:3px;width:19px;height:186px;background:linear-gradient(90deg,rgba(0,0,0,.32),rgba(0,0,0,.1));border-left:1px dashed rgba(200,169,97,.3);border-right:1px dashed rgba(200,169,97,.3)}
.hc-case .cn{position:absolute;width:27px;height:27px;background:linear-gradient(135deg,#caa45d 0%,#9a7739 70%,#7d5f2b 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 1px 3px rgba(0,0,0,.3)}
.hc-case .q{left:0;right:0;top:64px;font:400 7px/16px var(--jb);letter-spacing:2.1px;text-transform:uppercase;color:rgba(200,169,97,.75)}
.hc-case .ic{left:106px;top:90px;width:44px;height:44px;border-radius:50%;border:1px solid rgba(202,164,93,.75);display:grid;place-items:center;color:var(--gd)}
.hc-case .ic svg{width:20px;height:20px}
.hc-case .mc{left:0;right:0;top:136px;font:400 24px/30px var(--gv);color:var(--gd)}
.hc-case .vf{left:0;right:0;top:166px;font:400 6.5px/15px var(--jb);letter-spacing:1.56px;text-transform:uppercase;color:rgba(200,169,97,.6)}
.hc-case .rs{left:6px;top:40px;width:72px;height:72px;border-radius:50%;border:2px solid rgba(178,63,56,.85);background:rgba(247,240,226,.14);box-shadow:inset 0 0 0 3px rgba(178,63,56,.25),0 3px 7px rgba(0,0,0,.28);rotate:-13deg;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#d96a62;font:400 6px/9px var(--jb);letter-spacing:1.44px;text-transform:uppercase}
.hc-case .rs i{font-style:normal;font-size:10px;line-height:12px}
.hc-case .av{left:163px;top:164px;width:85px;height:39px;padding:5px 6px;background:#fffdf6;box-shadow:0 3px 7px rgba(0,0,0,.3);rotate:6deg;text-align:left}
.hc-case .av span{display:flex;align-items:center;gap:5px;font:400 6.5px/9.75px var(--jb);letter-spacing:1.3px;text-transform:uppercase;color:var(--rd)}
.hc-case .av svg{width:10px;height:10px;color:var(--nv)}
.hc-case .av i{display:block;height:7px;margin-top:5px;opacity:.85;background:${STRIPE(6)}}
.hc-case .tg{left:132px;top:22px;width:78px;height:74px;transform-origin:50% 0;animation:hcTag 3.4s ease-in-out infinite}
.hc-case .tg::before{content:"";position:absolute;left:38px;top:0;height:24px;border-left:1px solid #d3c5a4}
.hc-case .tg span{position:absolute;left:0;top:23px;width:78px;height:51px;padding:16px 6px 0;border-radius:7px;border:1px solid #d3c5a4;background:#fffdf6;box-shadow:0 5px 10px rgba(62,46,20,.3);font:600 7px/10.5px var(--jb);letter-spacing:.98px;text-transform:uppercase;color:var(--rd)}
.hc-case .tg span::before{content:"";position:absolute;left:35px;top:5px;width:7px;height:7px;border-radius:50%;border:1px solid var(--br)}
.hc-gf .shd{display:block;width:209px;height:16px;margin:-2px auto 0;border-radius:50%;background:radial-gradient(closest-side,rgba(62,46,20,.32),transparent 72%);filter:blur(7px)}
.hc-gf .hn{display:inline-block;margin-top:6px;padding:7px 16px;border:1px dashed var(--br);border-radius:999px;font:400 8.5px/12.75px var(--jb);letter-spacing:1.7px;text-transform:uppercase;color:var(--br);animation:hcFloat 2.4s ease-in-out infinite}
.hc-gm{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;padding:20px 12px;background:rgba(16,23,37,.6);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
.hc-gm[hidden]{display:none}
.hc-gm .bx{position:relative;width:min(360px,100%);max-height:100%;overflow:auto;padding:26px 18px 22px;border-radius:14px;background:#f5eee0 ${PAPER};box-shadow:0 24px 60px rgba(0,0,0,.4);text-align:center}
.hc-gm .x{position:absolute;right:12px;top:12px;width:32px;height:32px;border:0;background:none;font-size:22px;line-height:1;color:var(--nv);cursor:pointer}
.hc-gm .h{display:flex;align-items:center;justify-content:center;gap:10px}
.hc-gm .h i{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;border:1px solid var(--br);color:var(--br)}
.hc-gm .h i svg{width:18px;height:18px}
.hc-gm h3{font:600 24px/30px var(--cg);color:var(--nv)}
.hc-gm .s{margin-top:8px;font:400 8.5px/13px var(--jb);letter-spacing:1.6px;text-transform:uppercase;color:var(--br)}
.hc-gm .gr{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px;margin-top:18px}
.hc-gm .cd2{padding:16px 10px 14px;border-radius:12px;border:1px solid #e6dcc4;background:#fffdf6;box-shadow:0 8px 18px rgba(62,46,20,.1)}
.hc-gm .cd2>b{display:block;font:600 9px/13.5px var(--jb);letter-spacing:2px;text-transform:uppercase;color:var(--nv)}
.hc-gm .cd2:nth-child(2)>b{color:var(--rd)}
.hc-gm .qr{display:grid;place-items:center;aspect-ratio:1;margin-top:12px;border-radius:8px;border:1px solid #e6dcc4;background:#fff;overflow:hidden}
.hc-gm .qr img{width:100%;height:100%;object-fit:contain}
.hc-gm .qr p{padding:8px;font:600 12px/18px var(--jb);color:var(--nv);word-break:break-all}
.hc-gm .qr small{display:block;font:400 8px/12px var(--jb);letter-spacing:1px;text-transform:uppercase;color:var(--mu)}
.hc-gm .cd2 a,.hc-gm .cd2 button{display:inline-flex;align-items:center;gap:6px;height:36px;margin-top:12px;padding:0 14px;border:1px solid #d3c5a4;border-radius:999px;background:#fff;font:400 12px var(--in);color:var(--nv);text-decoration:none;cursor:pointer}
.hc-gm .cd2 a svg{width:14px;height:14px}
.hc-gm .cd2>p{margin-top:10px;font:400 9px/13.5px var(--jb);letter-spacing:1.4px;text-transform:uppercase;color:var(--tx)}
.hc-gm .f{margin-top:18px;font:400 22px/32px var(--gv);color:var(--br)}

/* Cuối thiệp */
.hc-end{position:relative;margin-top:44px;height:240px;overflow:hidden}
.hc-end img{width:100%;height:100%;object-fit:cover}
.hc-end::after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(245,238,224,0),rgba(245,238,224,.88))}
.hc-ty{padding:44px 22px 53px;text-align:center}
.hc-ty .pl{width:165px;height:206px;margin:0 auto}
.hc-ty h2{margin-top:18px;font:400 30px/40.5px var(--gv);color:var(--br)}
.hc-ty p{margin:8px 16px 0;font:italic 400 14px/22.75px var(--cg);color:var(--tx)}
.hc-ty .n{margin-top:18px;font:600 22px/33px var(--cg);font-style:normal;color:var(--nv)}
.hc-ty .d{margin-top:8px;font:400 10px/15px var(--jb);letter-spacing:2.6px;color:var(--rd)}
.hc-ft{height:64px;padding-top:16px;background:#14243d;font:400 8.5px/16px var(--jb);letter-spacing:1.3px;text-transform:uppercase;color:rgba(200,169,97,.75);text-align:center;overflow:hidden;white-space:nowrap}
`;

/** Bộ màu từng tông (id trong TEMPLATE_TONES['ho-chieu']): mực --nv, nền sáng --s1..--s3, chữ nhấn vàng đậm --ac. */
const TONES: Record<string, string> = {
  trang: '--nv:#a8324a;--s1:#ffffff;--s2:#fffaf3;--s3:#f6eedf;--ac:#7d5a20',
  'xanh-troi': '--nv:#2a5f98;--s1:#f6faff;--s2:#e9f2fc;--s3:#d6e7f8;--ac:#6f5320',
  'hong-dao': '--nv:#a8355c;--s1:#fff8f9;--s2:#fdecf1;--s3:#f8d9e3;--ac:#7d5a20',
};
const LIGHT_CSS = `
/* Tông sáng: các mảng bìa, hộ chiếu, gia đình, vali dùng nền --s1..--s3 và mực --nv */
.hc-cv{background:color-mix(in srgb,var(--s3) 72%,transparent)}
.hc-cv .bk{background:linear-gradient(160deg,var(--s1) 0%,var(--s2) 55%,var(--s3) 100%);box-shadow:0 30px 60px color-mix(in srgb,var(--nv) 22%,transparent),inset 0 1px 0 #fff}
.hc-cv .fr{border-color:color-mix(in srgb,var(--ac) 70%,transparent);box-shadow:inset 0 0 0 5px color-mix(in srgb,var(--gd) 14%,transparent)}
.hc-cv .lb,.hc-cv .hc-cn i{color:var(--ac)}
.hc-cv .cp{background:#fff}
.hc-cv .ph{position:relative;width:148px;height:184px;margin:18px 0 22px;padding:6px;border-radius:10px;background:#fff;border:1.5px solid var(--gd);box-shadow:0 0 0 5px color-mix(in srgb,var(--gd) 14%,transparent),0 10px 22px color-mix(in srgb,var(--nv) 18%,transparent);rotate:-2deg}
.hc-cv .ph .im{display:block;width:100%;height:100%;overflow:hidden;border-radius:6px}
.hc-cv .ph img{width:100%;height:100%;object-fit:cover}
.hc-cv .ph .cb{position:absolute;right:-20px;bottom:-16px;width:50px;height:50px;padding:4px;border-radius:50%;background:#fff;border:1.5px solid var(--gd);color:var(--nv);rotate:2deg}
@media (max-height:640px){.hc-cv .ph{width:116px;height:144px;margin:12px 0 16px}}
.hc-cv .cp span{color:var(--nv)}
.hc-cv .hc-cn,.hc-cv .gs{color:var(--nv)}
.hc-cv .es{color:var(--ac)}
.hc-cv .tm{color:var(--ink)}
.hc-cv button{background:var(--nv);color:#fffaf2}
.hc-cv button:focus-visible,.hc-case:focus-visible{outline:2px solid var(--nv);outline-offset:3px}
.hc-hero .cov{background:linear-gradient(150deg,var(--s1) 0%,var(--s2) 60%,var(--s3) 100%);color:var(--ac)}
.hc-hero .cov .a,.hc-hero .cov .c{color:var(--ac)}
.hc-hero .cov .em{color:var(--nv)}
.hc-fam{background:linear-gradient(165deg,var(--s1),var(--s3));color:var(--nv)}
.hc-fam .wm{filter:none;opacity:.07}
.hc-fam .hc-pg,.hc-fam h3{color:var(--ac)}
.hc-fam .ld{color:var(--ink)}
.hc-bp .hd b{color:#fffaf2}
.hc-bp .hd span{color:rgba(255,250,242,.85)}
.hc-case .hd{border-color:var(--nv)}
.hc-case .bd{background:linear-gradient(150deg,var(--s1) 0%,var(--s2) 60%,var(--s3) 100%);box-shadow:0 22px 38px color-mix(in srgb,var(--nv) 22%,transparent),inset 0 1px 0 #fff}
.hc-case .sp{background:linear-gradient(90deg,color-mix(in srgb,var(--nv) 12%,transparent),color-mix(in srgb,var(--nv) 3%,transparent))}
.hc-case .q,.hc-case .vf,.hc-case .ic,.hc-case .mc{color:var(--ac)}
.hc-case .rs{color:var(--rd);background:rgba(255,255,255,.6)}
.hc-gm{background:color-mix(in srgb,var(--nv) 30%,rgba(255,255,255,.35))}
`;

const ico = (d: string, w = 2) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const PLANE = ico('<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>');
const PIN = ico('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>');
const EXT = ico('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>');
const GIFT = ico('<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>', 1.6);
const PEN = ico('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>');
const XC = ico('<circle cx="12" cy="12" r="9"/><path d="M15 9l-6 6M9 9l6 6"/>');
const DL = ico('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>');
const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;
/** Biểu tượng nhỏ cho các mốc lịch trình: xe, tim, nhà, nhẫn, máy ảnh, ly rượu. */
const SCH_ICONS = [
  '<path d="M5 16v-4l2-5h10l2 5v4zM7.5 16v2.5M16.5 16v2.5M8 12h8"/>',
  '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  '<path d="M4 11l8-6 8 6M6 10v9h12v-9M10 19v-5h4v5"/>',
  '<circle cx="9" cy="14" r="5"/><circle cx="15" cy="14" r="5"/><path d="M10 5l2-2 2 2-2 2z"/>',
  '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7l2-3h4l2 3"/><circle cx="12" cy="13.5" r="3.5"/>',
  '<path d="M8 3h8l-1 7a3 3 0 0 1-6 0zM12 13v7M9 20h6"/>',
].map((d) => ico(d, 2.4));

/** La bàn tám cánh có chữ N, E, S, W. */
const COMPASS = (ink = 'currentColor', soft = '#8a8270') => {
  const pt = (a: number, r: number, w: number) =>
    `<g transform="rotate(${a})"><path d="M0 ${-r}L${w} 0H0Z" fill="${ink}"/><path d="M0 ${-r}L${-w} 0H0Z" fill="#fff" stroke="${ink}" stroke-width=".8"/></g>`;
  const ticks = Array.from({ length: 36 }, (_, i) => `<path transform="rotate(${i * 10})" d="M0 -38V${i % 9 ? -35.5 : -33}" stroke="${soft}" stroke-width=".7"/>`).join('');
  return `<svg class="hc-svg" viewBox="-50 -50 100 100" aria-hidden="true"><circle r="38" fill="none" stroke="${soft}" stroke-width="1"/><circle r="30" fill="none" stroke="${soft}" stroke-width=".6" stroke-dasharray="1.5 2"/>${ticks}${[45, 135, 225, 315].map((a) => pt(a, 21, 4)).join('')}${[0, 90, 180, 270].map((a) => pt(a, 34, 6)).join('')}<circle r="3" fill="#fff" stroke="${ink}" stroke-width="1"/><g font-family="serif" font-size="9" fill="${ink}" text-anchor="middle"><text y="-40">N</text><text x="44" y="3">E</text><text y="47">S</text><text x="-44" y="3">W</text></g></svg>`;
};

/** Máy bay nhìn từ trên xuống, ghép bằng các con tem và dấu bưu điện nhiều màu. */
function planeStamps(): string {
  const body = 'M82 6C88 6 92 16 92 30V82L160 118V132L92 116V166L114 182V194L82 188L50 194V182L72 166V116L4 132V118L72 82V30C72 16 76 6 82 6Z';
  const colors = ['#b23f38', '#5b8fd0', '#7a8c5a', '#b28a44', '#8d6a9f', '#4f7f8f', '#c07a5a'];
  let s = 11;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const marks: string[] = [];
  for (let y = 8; y < 196; y += 11) {
    for (let x = 4; x < 162; x += 12) {
      const c = colors[Math.floor(rnd() * colors.length)];
      const ox = (x + rnd() * 6).toFixed(1);
      const oy = (y + rnd() * 5).toFixed(1);
      const r = (rnd() * 360).toFixed(0);
      marks.push(
        rnd() > 0.5
          ? `<g transform="translate(${ox} ${oy}) rotate(${r})"><circle r="6.5" fill="#f7f0e2" stroke="${c}" stroke-width="1.1"/><circle r="4" fill="none" stroke="${c}" stroke-width=".6" stroke-dasharray="1 1"/></g>`
          : `<g transform="translate(${ox} ${oy}) rotate(${r})"><rect x="-6" y="-7" width="12" height="14" fill="${c}" fill-opacity=".28" stroke="${c}" stroke-width=".8" stroke-dasharray="1.4 .8"/><path d="M-3 2l3-5 3 5" fill="none" stroke="${c}" stroke-width=".7"/></g>`
      );
    }
  }
  return `<svg class="hc-svg" viewBox="0 0 165 200" aria-hidden="true"><defs><clipPath id="hc-pl"><path d="${body}"/></clipPath></defs><g clip-path="url(#hc-pl)"><path d="${body}" fill="#efe4cc"/>${marks.join('')}</g><path d="${body}" fill="none" stroke="#8a8270" stroke-opacity=".45" stroke-width="1"/></svg>`;
}

const JS = `<script>(function(){
document.querySelectorAll('[data-side]').forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-side');document.querySelectorAll('[data-side]').forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false')});document.querySelectorAll('[data-for]').forEach(function(p){p.hidden=p.getAttribute('data-for')!==k});document.querySelectorAll('[data-zone]').forEach(function(z){z.textContent=z.getAttribute('data-'+k)})})});
document.querySelectorAll('.hc-stp').forEach(function(s){var o=s.querySelector('output'),h=s.querySelector('input');function set(n){n=Math.max(1,Math.min(10,n));o.textContent=n;h.value=n}s.querySelector('[data-dec]').addEventListener('click',function(){set(+h.value-1)});s.querySelector('[data-inc]').addEventListener('click',function(){set(+h.value+1)});var f=s.closest('form');if(f)f.addEventListener('reset',function(){setTimeout(function(){set(1)})})});
var s=document.querySelector('[data-sign]');if(s)s.addEventListener('click',function(){var f=document.querySelector('.rsvp textarea');if(f){f.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(function(){f.focus({preventScroll:true})},600)}});
var m=document.getElementById('hc-gm'),c=document.querySelector('[data-case]');
if(m&&c){var shut=function(){m.hidden=true;c.focus()};
c.addEventListener('click',function(){m.hidden=false;m.querySelector('.x').focus()});
m.addEventListener('click',function(e){if(e.target===m||e.target.closest('.x'))shut()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!m.hidden)shut()})}
})();</script>`;

export function renderHoChieuHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const g = v.groom;
  const b = v.bride;
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const hero = v.photos.hero || q.next();
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const tkP = q.next() || hero;
  const alb = q.take(10);
  const postP = q.next() || hero;
  const endP = q.next() || hero;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  // Chữ viết tắt kiểu mã sân bay: chữ cái đầu của hai từ cuối trong tên (Tràng Đức → TĐ).
  const abbr = (s: string) => s.replace(/&[^;]+;/g, '').trim().split(/\s+/).slice(-2).map((w) => w.charAt(0).toUpperCase()).join('');
  const [i1, i2] = [abbr(g.name), abbr(b.name)];
  const guest = v.guest === 'Quý Khách' || v.guest === 'bạn' ? 'Quý vị &amp; Gia đình' : v.guest;
  const dDot = `${v.day}.${v.month}.${v.yearStr}`;
  const dSp = `${v.day} · ${v.month} · ${v.yearStr}`;
  const mrz = (n: string) => n.trim().replace(/\s+/g, '&lt;');
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  let n = 0;
  const pg = (t: string) => `<h2 class="hc-pg">Trang ${String(++n).padStart(2, '0')} · ${t}</h2>`;
  const par = (x: typeof g) => `${x.father ? `<p>Ông ${x.father}</p>` : ''}${x.mother ? `<p>Bà ${x.mother}</p>` : ''}`;
  const hasPar = !!(g.father || g.mother || b.father || b.mother);
  const when = (t: string) => (v.hasDate ? `<h3>${t ? `${t} — ` : ''}${v.weekday}, ${dDot}</h3>` : t ? `<h3>${t}</h3>` : '');
  const mapA = v.mapUrl ? `<a href="${v.mapUrl}" target="_blank" rel="noopener">${PIN}Mở bản đồ${EXT}</a>` : '';
  const ev = (label: string, t: string, side: string, place: string, addr: string, map: string) =>
    `<div class="hc-ev"${side ? ` data-for="${side}"${side === 'trai' ? ' hidden' : ''}` : ''}><p class="lb">${label}</p>${when(t)}${place ? `<p class="pl">${place}</p>` : ''}${addr ? `<p class="ad">${addr}</p>` : ''}${map}</div>`;
  const rsvp = rsvpHtml(v)
    .replace('placeholder="Nhập tên của bạn"', 'placeholder="Tên của quý khách"')
    .replace('<legend>Bạn là khách của</legend>', '<legend>Quý khách là khách mời của</legend>')
    .replace('<fieldset><legend>Bạn sẽ tham dự chứ?</legend>', '<fieldset class="at"><legend>Quý khách sẽ tham dự chứ?</legend>')
    .replace('/> Có, tôi sẽ tham dự', `/>${PLANE}<span>Có, tôi sẽ tham dự</span>`)
    .replace('/> Tôi bận, rất tiếc không thể tham dự', `/>${XC}<span>Tiếc quá, tôi lỡ chuyến rồi</span>`)
    .replace('<label data-guests>', '<div data-guests>')
    .replace(
      /Số lượng người tham dự<select name="guestsCount">[\s\S]*?<\/select><\/label>/,
      '<span>Số khách cùng chuyến (gồm cả bạn)</span><span class="hc-stp"><button type="button" data-dec aria-label="Bớt một người">−</button><output aria-live="polite">1</output><input type="hidden" name="guestsCount" value="1" /><button type="button" data-inc aria-label="Thêm một người">+</button></span></div>'
    )
    .replace('placeholder="Gửi lời chúc tới hai bạn"', 'placeholder="Viết vài dòng bưu thiếp gửi cô dâu chú rể"')
    .replace('<button type="submit">Gửi xác nhận</button>', `<button type="submit">${PLANE}Check-in ngay</button>`);
  const gifts = v.gifts
    .map(
      (x) => `<div class="cd2"><b>${x.label}</b><div class="qr">${x.qr ? `<img src="${x.qr}" alt="Mã QR chuyển khoản ${x.bank}" loading="lazy" />` : `<p><small>${x.bank}</small>${x.number}</p>`}</div>${
        x.qr ? `<a href="${x.qr}" download target="_blank" rel="noopener">${DL}Tải mã QR</a>` : `<button type="button" data-copy="${x.number}">Sao chép</button>`
      }<p>${x.owner || x.label}</p>${x.qr && x.bank ? `<p>${x.bank} · ${x.number}</p>` : ''}</div>`
    )
    .join('');

  // Album: mỗi nhóm năm ảnh gồm hàng (dọc, ngang), hàng (ngang, dọc), một ảnh rộng và dòng chữ.
  const groups: string[] = [];
  const ph = (src: string | undefined, cls: string, an: string) => (src ? `<span class="ph ${cls}" data-anim="${an}">${img(src, alt)}</span>` : '');
  for (let k = 0; k < alb.length; k += 5) {
    const c = alb.slice(k, k + 5);
    groups.push(
      `<div class="rw">${ph(c[0], 'ta', 'fadeInLeft')}${ph(c[1], 'sa', 'fadeInRight')}</div>${c[2] ? `<div class="rw">${ph(c[2], 'sb', 'fadeInLeft')}${ph(c[3], 'tb', 'fadeInRight')}</div>` : ''}${
        c[4] ? `<div class="rw">${ph(c[4], 'wd', 'fadeInUp')}</div><p class="cap">điểm đến tiếp theo: mãi mãi</p>` : ''
      }`
    );
  }
  const cdCell = (k: string, l: string) => `<div><b data-cd="${k}">00</b><span>${l}</span></div>`;

  const cover = `<div class="intro hc-cv" data-cover role="dialog" aria-label="Mở thiệp cưới">
  <div class="bk"><div class="fr">
    <p class="lb hc-jb">Hộ chiếu · Passport</p>
    ${hero ? `<div class="ph"><span class="im">${img(hero, alt, '', true)}</span><span class="cb" aria-hidden="true">${COMPASS()}</span></div>` : `<div class="cp"><span>${COMPASS()}</span></div>`}
    <h2 class="hc-cn">${g.name}<i>&amp;</i>${b.name}</h2>
    <p class="es hc-jb">Hành trình một đời${v.hasDate ? ` · Est. ${v.yearStr}` : ''}</p>
    <i class="dv" aria-hidden="true"></i>
    <p class="tm">Thân mời</p>
    <p class="gs">${guest}</p>
    <button type="button" data-open>${PLANE}Mở thiệp mời</button>
  </div></div>
</div>`;

  const body = `
${cover}
${heartFallHtml('#d9827c', 12)}
<div class="page">
  <section class="hc-hero">
    <div class="hw">
      <span class="ab wm">${COMPASS('#3e2e14', '#3e2e14')}</span>
      <p class="ab t1 hc-jb">Hộ chiếu / Passport</p>
      <p class="ab t2 hc-jb">VNM ♥ ${v.yearStr}</p>
      <p class="ab p1 hc-jb">Trang ${String(++n).padStart(2, '0')} · Cặp đôi khởi hành</p>
      <i class="ab sh" aria-hidden="true"></i>
      <i class="ab bkb" aria-hidden="true"></i>
      <i class="ab fl" aria-hidden="true"></i>
      ${hero ? `<span class="ab pol"><span>${img(hero, alt, '', true)}</span></span>` : ''}
      <i class="ab ht" style="left:63px;top:188px" aria-hidden="true">${HEART}</i>
      <i class="ab ht" style="left:303px;top:185px;width:8px;height:8px;color:#b23f38;animation-delay:1.6s" aria-hidden="true">${HEART}</i>
      <div class="ab pk" aria-hidden="true"><svg viewBox="0 0 292 159" preserveAspectRatio="none"><path d="M0 0L146 54L292 0" fill="none" stroke="color-mix(in srgb,var(--nv) 15%,transparent)" stroke-width="1.2"/><path d="M0 159L120 70M292 159L172 70" fill="none" stroke="rgba(62,46,20,.08)" stroke-width="1"/></svg><i></i></div>
      <div class="ab st" aria-hidden="true"><div>${PLANE}<b>VNM ♥</b></div></div>
      <span class="ab pm hc-jb" aria-hidden="true">Một đời</span>
      <p class="ab pa hc-jb" aria-hidden="true">Par Avion ✈ Airmail</p>
      <div class="ab pp" aria-hidden="true"><i class="g2"></i><i class="g1"></i><div class="cov hc-jb"><p class="a">Hộ chiếu</p><span class="em">${PLANE}</span><p class="b">Passport</p><p class="c">VNM ♥ Forever</p></div></div>
      <div class="ab vs hc-jb" aria-hidden="true"><span>Visa</span><b>Approved</b>${v.hasDate ? `<small>${dDot}</small>` : ''}</div>
      <h1 class="ab nm" data-anim="fadeInUp">${g.name}<i>&amp;</i>${b.name}</h1>
      <p class="ab tg" data-anim="fadeIn">Một tình yêu được khắc trên tim</p>
      <div class="ab fi hc-jb" data-anim="fadeInUp">
        <div><span>Khởi hành / From</span><b>Độc thân</b></div><div><span>Điểm đến / To</span><b>Hôn nhân</b></div>
        ${v.hasDate ? `<div><span>Ngày bay / Date</span><b>${dDot}</b></div><div><span>Giờ / Time</span><b>${v.time}</b></div>` : ''}
      </div>
      <p class="ab sc hc-jb">▾ Cuộn để khám phá</p>
    </div>
  </section>
  <div class="hc-mrz" aria-hidden="true"><div class="hw"><p>P&lt;VNM&lt;&lt;${mrz(g.name)}&lt;&lt;&lt;${mrz(b.name)}&lt;&lt;&lt;&lt;&lt;</p><p>MD&lt;&lt;${v.hasDate ? dSp : 'MOT&lt;DOI'}&lt;MOTDOI&lt;FOREVER${PLANE}</p><i class="bc"></i></div></div>

  <section class="hc-ps">
    ${pg('Hành khách')}
    <h2 class="hc-h2" data-anim="fadeInUp">Đôi mình cùng bước</h2>
    <div class="hc-pr">
      ${groomP ? `<span class="hc-po" data-anim="fadeInLeft"><span>${img(groomP, `Chú rể ${g.name}`)}</span></span>` : ''}
      <div class="tx" data-anim="fadeInRight"><p class="lb hc-jb">Chú rể / Groom</p><h3>${g.name}</h3><p>Người đồng hành đầu tiên của chuyến bay mang tên hôn nhân, giữ một chỗ thật ấm trong hành lý dành cho yêu thương.</p></div>
    </div>
    <p class="hc-tag" data-anim="fadeIn">Một tình yêu được khắc trên tim</p>
    <div class="hc-pr r">
      ${brideP ? `<span class="hc-po" data-anim="fadeInRight"><span>${img(brideP, `Cô dâu ${b.name}`)}</span></span>` : ''}
      <div class="tx" data-anim="fadeInLeft"><p class="lb hc-jb">Cô dâu / Bride</p><h3>${b.name}</h3><p>Người vẽ bản đồ dịu dàng cho mọi điểm đến, để mỗi cung đường đều trở thành một chương đáng nhớ.</p></div>
    </div>
  </section>

  <section class="hc-fam">
    <span class="wm">${COMPASS('#3e2e14', '#3e2e14')}</span>
    ${pg('Gia đình hai họ')}
    <p class="ld" data-anim="fadeInUp">Trân trọng báo tin lễ thành hôn của ${g.name} và ${b.name} trong niềm hân hoan của hai gia đình</p>
    ${hasPar ? `<div class="cols" data-anim="fadeInUp"><div><h3>Nhà trai</h3>${par(g)}</div><div><h3>Nhà gái</h3>${par(b)}</div></div>` : ''}
  </section>

  <section class="hc-iv">
    ${pg('Thiệp mời')}
    <div class="hc-std" data-anim="fadeInUp"><i class="ln"></i><p class="s">Save the date</p>${v.hasDate ? `<p class="d">${dSp}</p>` : ''}<div class="rt" aria-hidden="true"><i></i><b></b>${PLANE}</div><span class="pm" aria-hidden="true">Một đời<br/>Par avion</span><div class="sp" aria-hidden="true"><div>${HEART}<b>${v.yearStr}</b><small>Vietnam</small></div></div></div>
    <p class="k" data-anim="fadeInUp">Thân mời</p>
    <p class="g" data-anim="zoomIn">${guest}</p>
    <p class="t" data-anim="fadeInUp">tham dự tiệc chung vui<br/>cùng gia đình chúng tôi</p>
    ${ceremony ? `<div class="hc-sw" role="tablist" aria-label="Xem lễ của nhà gái hoặc nhà trai"><button type="button" role="tab" data-side="gai" aria-selected="true">Nhà gái</button><button type="button" role="tab" data-side="trai" aria-selected="false">Nhà trai</button></div>` : ''}
    <div class="hc-bp" data-anim="fadeInUp">
      <div class="hd"><b>Một Đời Air</b><span class="hc-jb">Boarding pass</span></div>
      <div class="bd">
        <div class="rt"><div><b>${i1}</b><small>${g.name}</small></div><div class="ln" aria-hidden="true"><i></i><span></span>${PLANE}<span></span><i></i></div><div><b>${i2}</b><small>${b.name}</small></div></div>
        <div class="fl"><div><span>Chuyến bay</span><b${ceremony ? ' data-zone data-gai="MD-BRIDE" data-trai="MD-GROOM"' : ''}>MD-${ceremony ? 'BRIDE' : 'LOVE'}</b></div><div><span>Cổng</span><b>Hạnh phúc</b></div><div><span>Khu vực</span><b${ceremony ? ' data-zone data-gai="Nhà gái" data-trai="Nhà trai"' : ''}>${ceremony ? 'Nhà gái' : 'Hai họ'}</b></div></div>
        ${ceremony ? `${ev('Lễ Vu Quy', ceremony.time, 'gai', 'Tư gia nhà gái', '', '')}${ev('Lễ Thành Hôn', ceremony.time, 'trai', 'Tư gia nhà trai', '', '')}` : ''}
        ${ev('Tiệc Cưới', v.time, '', v.venue, v.address, mapA)}
        <div class="dc"><div class="r"><span>Attire palette</span><b>DRESS CODE</b></div><p>Màu sắc trang phục gợi ý</p><div class="sw" aria-label="Gợi ý màu trang phục: trắng, be, đỏ rượu"><i style="background:#fff;border-color:#b28a44"></i><i style="background:#d9c7b8"></i><i style="background:#8f1d2c"></i></div></div>
      </div>
      <div class="pf" aria-hidden="true"><i></i></div>
      <div class="px"><div><span>Hành khách / Passenger</span><b>${guest}</b></div><i class="bc" aria-hidden="true"></i></div>
    </div>
  </section>

  ${v.iso || v.schedule.length ? `<section class="hc-sec">
    ${pg('Lịch trình bay')}
    ${v.iso ? `<p class="hc-sub">Đếm ngược đến giờ khởi hành</p><div class="hc-cd" data-countdown="${v.iso}" role="timer" aria-label="Thời gian đến ngày cưới" data-anim="fadeInUp">${cdCell('d', 'Ngày')}${cdCell('h', 'Giờ')}${cdCell('m', 'Phút')}${cdCell('s', 'Giây')}</div>
    <div class="hc-tk" data-anim="fadeInUp">${tkP ? img(tkP, alt) : ''}<div class="t"><span>${ceremony ? 'Lễ Vu Quy' : 'Tiệc Cưới'}</span><b>${dDot}</b><small>Boarding time · ${ceremony ? ceremony.time : v.time}</small></div><div class="mk"><span>Marked</span><b>${v.dayNum}</b><span>Love</span></div></div>` : ''}
    ${v.schedule.length ? `<ol class="hc-sch">${v.schedule.map((s, i) => `<li data-anim="fadeInUp"><time>${s.time}</time><i>${SCH_ICONS[i % SCH_ICONS.length]}</i><span>${s.title}</span></li>`).join('')}</ol>` : ''}
  </section>` : ''}

  ${alb.length ? `<section class="hc-sec">${pg('Album ảnh')}<h2 class="hc-h2" data-anim="fadeInUp">Những khung hình đã ghé qua</h2><div class="hc-alb">${groups.join('')}</div></section>` : ''}

  <section class="hc-sec" style="padding-top:62px">
    ${pg('Bưu thiếp lời chúc')}
    <p class="hc-it">Gửi một tấm bưu thiếp cho hành trình của chúng tôi</p>
    <div class="hc-pc" data-anim="fadeInUp">
      <p class="lb">Bưu thiếp<br/>Postcard</p>
      <div class="tm" aria-hidden="true"><span>${COMPASS('#b28a44', '#b28a44')}</span><b>TEM</b></div>
      <div class="ph${postP ? '' : ' no'}">${postP ? img(postP, alt) : ''}</div>
      <button type="button" class="hc-btn" data-sign>${PEN}Gửi lời chúc</button>
    </div>
    ${v.real ? '' : '<p class="hc-emp">Chưa có lời chúc nào. Hãy là người đầu tiên gửi bưu thiếp.</p>'}
  </section>

  <section class="hc-sec">
    ${pg('Check-in / RSVP')}
    <div class="hc-rv" data-anim="fadeInUp"><h2>Quý khách sẽ cùng cất cánh với chúng tôi chứ?</h2><p class="sb">Vui lòng xác nhận tham dự</p>${rsvp}</div>
  </section>

  ${v.gifts.length ? `<section class="hc-sec hc-gf">
    ${pg('Hộp mừng cưới')}
    <p class="hc-it">Sự hiện diện của bạn là món quà quý giá nhất đối với chúng tôi</p>
    <button type="button" class="hc-case" data-case aria-haspopup="dialog" aria-controls="hc-gm" aria-label="Mở hộp mừng cưới — xem mã QR chuyển khoản">
      <i class="hd"></i><i class="lt" style="left:65px"></i><i class="lt" style="left:169px"></i>
      <span class="bd"><i class="sp" style="left:31px"></i><i class="sp" style="left:206px"></i><i class="cn" style="left:1px;top:1px;border-radius:15px 0 14px"></i><i class="cn" style="right:1px;top:1px;border-radius:0 15px 0 14px"></i><i class="cn" style="left:1px;bottom:1px;border-radius:0 14px 0 15px"></i><i class="cn" style="right:1px;bottom:1px;border-radius:14px 0 15px"></i></span>
      <span class="q">Quỹ trăng mật</span><span class="ic">${GIFT}</span><span class="mc">Mừng cưới</span><span class="vf">VNM ♥ Forever</span>
      <span class="rs">Trao gửi<i>♥</i>Yêu thương</span>
      <span class="av"><span>${PLANE}Par Avion</span><i></i></span>
      <span class="tg"><span>Chạm để mở quà</span></span>
    </button>
    <i class="shd" aria-hidden="true"></i>
    <p class="hn">✦ Chạm vào vali để mở quà ✦</p>
  </section>
  <div class="hc-gm" id="hc-gm" hidden role="dialog" aria-modal="true" aria-labelledby="hc-gm-t"><div class="bx">
    <button type="button" class="x" aria-label="Đóng">×</button>
    <div class="h"><i aria-hidden="true">${GIFT}</i><h3 id="hc-gm-t">Hộp mừng cưới</h3></div>
    <p class="s">Quỹ trăng mật · Quét mã QR để gửi quà</p>
    <div class="gr">${gifts}</div>
    <p class="f">cảm ơn quý khách đã tiếp thêm gió cho đôi cánh này</p>
  </div></div>` : ''}

  ${endP ? `<div class="hc-end">${img(endP, alt)}</div>` : ''}
  <footer class="hc-ty"${endP ? '' : ' style="padding-top:80px"'}>
    <div class="pl" data-anim="zoomIn">${planeStamps()}</div>
    <h2 data-anim="fadeInUp">Hẹn gặp quý khách tại nơi hạnh phúc cất cánh!</h2>
    <p data-anim="fadeInUp">Cảm ơn bạn đã dành tình cảm cho chúng mình! Sự hiện diện của bạn là món quà quý giá nhất, khiến ngày trọng đại của chúng mình thêm trọn vẹn và đáng nhớ.</p>
    <p class="n">${g.name} &amp; ${b.name}</p>
    ${v.hasDate ? `<p class="d">${dSp}</p>` : ''}
  </footer>
  <div class="hc-ft" aria-hidden="true">P&lt;VNM&lt;&lt;HANH&lt;TRINH&lt;MOT&lt;DOI&lt;&lt;FOREVER&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;<br/>MOTDOI&lt;WEDDING&lt;PASSPORT&lt;&lt;${v.hasDate ? dSp : ''}&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;02</div>
</div>
${JS}`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS + LIGHT_CSS + `:root{${TONES[toneOf(HO_CHIEU_ID, config.tone)]}}`, body, theme: HO_CHIEU_ID });
}
