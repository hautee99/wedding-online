import type { WeddingConfig } from '../types';
import { buildView, documentHtml, img, photoQueue, rsvpHtml } from './shared';
import type { InviteView } from './shared';
import { FALL_CSS, heartFallHtml, PAPER, SAMPLE_WISHES } from './motdoiKit';

/**
 * Mẫu Song Hỷ, dựng lại 1:1 theo mẫu "Song hỷ" của motdoi.com.vn (đo ở khổ 375px, cao 7984px; trang gốc cuộn
 * trong một khung bên trong nên đã chụp lại theo từng màn hình). Giấy ngà chấm son, đỏ đô #7e1518, vàng kim #c9a24b.
 * Bìa: nền đỏ đô, thẻ giấy viền son có chùm nút thắt may mắn (hai nút kết, một mề đay chữ Thọ), "Thiệp mời", tên đôi,
 * "Thân mời" khách, con dấu 囍 tròn nhịp toả; chạm để mở thì thẻ mờ đi, hai dây pháo buông xuống hai góc rồi cả nền
 * đỏ kéo lên. Trang: chùm đèn lồng đung đưa, dấu 囍, "Thiệp hồng báo hỷ", tên đôi, ngày, ảnh lớn khung ngà và dải
 * "Một tình yêu được khắc trên tim", đếm ngược; "Chuyện tình trăm năm" hai ảnh chú rể / cô dâu trên nền đỏ;
 * "Hai gia đình" thẻ hai họ; "Thiệp mời" nút Nhà gái / Nhà trai đổi thẻ lễ, ngày giờ ba cột, âm lịch, nơi tổ chức,
 * Dress code; lịch tháng trên ảnh mờ; đếm ngược; lịch trình dọc có biểu tượng; "Album hỷ sự" ảnh vòm và lưới hai cột;
 * "Gửi ngàn lời thương" sổ lời chúc; "Hẹn gặp quý khách tại hôn lễ" xác nhận tham dự; "Gửi trao yêu thương" bao lì xì
 * mở ra thông tin mừng cưới; chân trang ảnh cuối có tên đôi và ngày.
 * Font: Cormorant Garamond, Be Vietnam Pro, Great Vibes, Inter giữ đúng bản gốc (Google Fonts).
 * Đèn lồng, nút thắt, dây pháo và bao lì xì tự vẽ bằng SVG. Không có nút nhạc (khác bản gốc có chủ ý).
 */
export const SONG_HY_ID = 'song-hy';

const FONTS =
  'family=Be+Vietnam+Pro:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=Great+Vibes&family=Inter:wght@400;500;600';

const HY_FONT = "'Noto Serif SC','Songti SC','STSong','SimSun',serif";

const CSS = `
:root{--r:#7e1518;--r2:#a31e23;--rd:#4a0a0d;--g:#c9a24b;--g2:#e6c87e;--cr:#f6edda;--tx:#3e2b22;--mu:#6b5744;--mu2:#8a7050;--gv:'Great Vibes',cursive;--co:'Cormorant Garamond',serif;--bv:'Be Vietnam Pro',sans-serif;--in:'Inter',sans-serif}
body{background:#efe7da;font-family:var(--bv);color:var(--tx)}
.page{max-width:430px;background:#fcf9f2;box-shadow:0 0 40px rgba(74,10,13,.18)}
.sh-ppr{position:relative;background:radial-gradient(rgba(163,30,35,.05) 1px,transparent 1.4px) 0 0/22px 22px,#fcf9f2 ${PAPER}}
.sh-red{position:relative;color:var(--cr);background:radial-gradient(rgba(230,200,126,.08) 1px,transparent 1.5px) 0 0/28px 28px,linear-gradient(#6c1114,#7e1518 55%,#6c1114)}
.sh-c{text-align:center}
${FALL_CSS}
.md-fall{z-index:45}
@keyframes shLantern{0%,100%{transform:translateY(0)}50%{transform:translateY(9px)}}
@keyframes shFire{0%,100%{transform:rotate(-1.6deg)}50%{transform:rotate(1.8deg)}}
@keyframes shCue{0%,100%{transform:translateY(0);opacity:.9}50%{transform:translateY(7px);opacity:.45}}
@keyframes shEnv{0%,100%{transform:translateY(0) rotate(-1.5deg)}50%{transform:translateY(-8px) rotate(1.5deg)}}
@keyframes shGlow{0%,100%{opacity:.35;transform:scale(.88)}50%{opacity:.8;transform:scale(1.08)}}
@keyframes shSeal{0%,100%{box-shadow:0 0 0 0 rgba(230,200,126,.45),0 10px 30px rgba(0,0,0,.35)}55%{box-shadow:0 0 0 16px rgba(230,200,126,0),0 10px 30px rgba(0,0,0,.35)}}
@keyframes shKnot{0%,100%{transform:rotate(-2.4deg)}50%{transform:rotate(2.4deg)}}
@keyframes shPing{75%,100%{opacity:0;transform:scale(2)}}
@keyframes shWiggle{0%,82%,100%{transform:rotate(0)}84%{transform:rotate(-3deg)}87%{transform:rotate(3deg)}90%{transform:rotate(-2deg)}93%{transform:rotate(1.5deg)}96%{transform:rotate(-.5deg)}}
@keyframes shDrop{from{transform:translateY(-110%)}to{transform:none}}
@keyframes shSpark{0%,100%{opacity:.3;transform:scale(.7)}50%{opacity:1;transform:scale(1.2)}}
.sh-art{position:absolute;pointer-events:none}
.sh-art svg{display:block;width:100%;height:100%;overflow:visible}
.sh-lan{animation:shLantern 6.5s ease-in-out infinite;filter:drop-shadow(0 8px 14px rgba(126,21,24,.25))}
.sh-fire{animation:shFire 5.5s ease-in-out infinite;transform-origin:50% 0}
.sh-hy{display:grid;place-items:center;border-radius:50%;background:radial-gradient(circle at 35% 30%,#a82227,#7e1518 70%);box-shadow:inset 0 0 0 2px rgba(230,200,126,.55),0 8px 18px rgba(126,21,24,.35);color:var(--g2);font-family:${HY_FONT};font-weight:700;line-height:1}
/* Bìa */
.sh-cv{position:fixed;inset:0;z-index:70;overflow:hidden;background:radial-gradient(900px 600px at 50% 20%,rgba(126,21,24,.96),rgba(52,6,7,.99));transition:transform 1.4s cubic-bezier(.7,0,.3,1) 1.1s,visibility 0s linear 2.6s}
.is-open .sh-cv{transform:translateY(-100%);visibility:hidden;pointer-events:none}
.sh-cv .in{position:relative;width:375px;max-width:100%;height:100%;max-height:812px;margin:0 auto}
.sh-cv .lt{left:-36px;top:-57px;width:120px;height:120px;opacity:.35;animation-delay:.8s;animation-duration:7.5s}
.sh-cv .rt{left:223px;top:4px;width:168px;height:168px;opacity:.3}
.sh-cv .card{position:absolute;left:20px;right:20px;top:122px;height:568px;border-radius:20px;background:#fcf9f2 ${PAPER};box-shadow:0 40px 90px rgba(0,0,0,.55),0 0 0 1px rgba(230,200,126,.4);transition:opacity .6s ease,transform .6s ease}
.is-open .sh-cv .card{opacity:0;transform:scale(.94)}
.sh-cv .bd{position:absolute;inset:11px;border:1px solid rgba(163,30,35,.7);border-radius:12px;box-shadow:inset 0 0 0 4px #fcf9f2,0 0 0 5px rgba(201,162,75,.55);background:radial-gradient(rgba(163,30,35,.043) 1px,transparent 1.4px) 0 0/22px 22px}
.sh-cv .knot{left:calc(50% - 61.5px);top:26px;width:123px;height:123px;transform-origin:50% 0;animation:shKnot 4.5s ease-in-out infinite}
.sh-cv .t{position:absolute;left:30px;right:30px;text-align:center}
.sh-cv .k{top:154px;font:400 10px/15px var(--in);letter-spacing:3.6px;color:var(--r2);text-transform:uppercase}
.sh-cv .n{font-family:var(--gv);font-size:41px;line-height:49px;color:var(--r)}
.sh-cv .n1{top:181px}
.sh-cv .a{top:230px;font:italic 400 20px/28px var(--co);color:var(--g)}
.sh-cv .n2{top:258px}
.sh-cv .dv{top:316px;display:flex;align-items:center;justify-content:center;gap:8px;height:10px}
.sh-cv .dv i{width:36px;height:1px;background:linear-gradient(to right,transparent,var(--g))}
.sh-cv .dv i:last-child{background:linear-gradient(to left,transparent,var(--g))}
.sh-cv .dv b{width:6px;height:6px;background:var(--g);transform:rotate(45deg)}
.sh-cv .tm{top:337px;font:400 12px/16px var(--in);color:var(--mu)}
.sh-cv .gu{top:357px;font:600 21px/31.5px var(--co);color:var(--tx)}
.sh-cv button{position:absolute;left:calc(50% - 44px);top:409px;width:88px;height:88px;border:0;border-radius:50%;padding:6px;background:radial-gradient(circle at 35% 30%,#a82227,#7e1518 72%);animation:shSeal 2.4s ease-out infinite;cursor:pointer}
.sh-cv button .sh-hy{width:76px;height:76px;font-size:36.5px}
.sh-cv .tap{top:509px;font:400 10px/15px var(--in);letter-spacing:2.2px;color:var(--r2);text-transform:uppercase}
.sh-cv .fw{top:-6px;width:70px;height:120px;transform:translateY(-120%)}
.sh-cv .fw.l{left:22px}
.sh-cv .fw.r{right:22px}
.is-open .sh-cv .fw{animation:shDrop .6s cubic-bezier(.3,1.4,.5,1) .35s forwards}
.sh-cv .fw .sp{position:absolute;width:9px;height:9px;border-radius:50%;background:radial-gradient(#fff6c8,#f5c242 45%,rgba(245,194,66,0) 70%);animation:shSpark .5s ease-in-out infinite}
/* Đầu trang */
.sh-hero{height:1048px;padding-top:106px;text-align:center}
.sh-hero .lt{left:-36px;top:-57px;width:120px;height:120px;opacity:.85;animation-duration:7.5s;animation-delay:.8s}
.sh-hero .rt{left:223px;top:0;width:168px;height:168px}
.sh-hero>.sh-hy{width:58px;height:58px;margin:0 auto;font-size:28px}
.sh-k{font:500 10px/15px var(--bv);letter-spacing:4px;color:var(--r2);text-transform:uppercase;text-align:center}
.sh-hero .sh-k{margin-top:20px}
.sh-hero .n{font-family:var(--gv);font-size:52px;line-height:58px;color:var(--r);padding:0 10px}
.sh-hero .n1{margin-top:12px}
.sh-hero .a{font:italic 400 22px/33px var(--co);color:var(--g)}
.sh-hero .dt{margin-top:16px;font:400 18px/28px var(--co);letter-spacing:3.24px;color:var(--mu)}
.sh-hero .fr{position:relative;width:296px;height:378px;margin:28px auto 0;padding:10px;border-radius:12px;background:#fffdf8;box-shadow:0 22px 44px rgba(93,15,17,.22),0 0 0 1px rgba(201,162,75,.45)}
.sh-hero .fr.np{height:auto;padding:0;background:none;box-shadow:none}
.sh-hero .fr img{width:100%;height:100%;object-fit:cover;border-radius:12px}
.sh-rib{position:absolute;left:50%;bottom:-21px;transform:translateX(-50%);white-space:nowrap;padding:8px 22px;border-radius:24px;background:var(--r);font:400 21px/29.4px var(--gv);color:#f3e3b8;box-shadow:0 10px 22px rgba(93,15,17,.4),0 0 0 1px rgba(230,200,126,.5)}
.sh-hero .fr.np .sh-rib{position:static;display:inline-block;transform:none}
.sh-cd{display:flex;justify-content:center;gap:8px}
.sh-cd div{width:74px;height:65px;padding-top:10px;border-radius:12px;border:1px solid rgba(201,162,75,.5);background:#fffdf8;text-align:center}
.sh-cd b{display:block;font:600 27px/27px var(--co);color:var(--r)}
.sh-cd span{display:block;margin-top:4px;font:400 8px/12px var(--bv);letter-spacing:1.44px;color:var(--mu2);text-transform:uppercase}
.sh-hero .sh-cd{margin-top:52px}
.sh-cue{display:inline-block;margin-top:32px;font:400 9px/13.5px var(--bv);letter-spacing:2.25px;color:var(--r2);animation:shCue 2.2s ease-in-out infinite}
.sh-cue span{display:block}
/* Chuyện tình */
.sh-st{padding:56px 20px 48px;background:linear-gradient(155deg,#7e1518,#6c1114 58%,#590c10)}
.sh-h2{font:400 40px/40px var(--gv);text-align:center}
.sh-st .sub{margin-top:12px;font:italic 400 15px/22.5px var(--co);letter-spacing:.6px;color:rgba(246,237,218,.7);text-align:center}
.sh-st .two{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:31px}
.sh-st .ph{position:relative;height:202px;border-radius:10px;border:1px solid rgba(230,200,126,.5);background:rgba(52,6,7,.34);box-shadow:0 16px 34px rgba(34,3,5,.28);overflow:hidden}
.sh-st .ph img{width:100%;height:100%;object-fit:cover}
.sh-st .ph::after{content:"";position:absolute;left:0;right:0;bottom:0;height:50px;background:linear-gradient(to top,rgba(52,6,7,.3),transparent)}
.sh-st .lb{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:16px;font:500 9px/13.5px var(--bv);letter-spacing:2.16px;color:var(--g2)}
.sh-st .lb::before,.sh-st .lb::after{content:"";width:16px;height:1px;background:rgba(230,200,126,.7)}
.sh-st .nm{margin-top:6px;font:400 30.6px/34.3px var(--gv);text-align:center}
/* Hai gia đình */
.sh-fam{padding:58px 22px 0;height:440px;text-align:center}
.sh-fam .sh-h2,.sh-alb .sh-h2,.sh-rs .sh-h2,.sh-gf .sh-h2{color:var(--r)}
.sh-fam .sh-h2{margin-top:8px}
.sh-fam .sub{margin-top:12px;font:italic 400 16px/28px var(--co);color:var(--mu)}
.sh-fam .box{display:grid;grid-template-columns:1fr 1fr;margin-top:28px;padding:27px 0 22px;border-radius:18px;border:1px solid rgba(201,162,75,.55);background:#fffdf8;box-shadow:0 14px 30px rgba(126,21,24,.1)}
.sh-fam .box>div+div{border-left:1px dashed rgba(201,162,75,.7)}
.sh-fam .pill{display:inline-block;padding:0 14px;border-radius:999px;background:var(--r);font:400 9px/26px var(--bv);letter-spacing:1.98px;color:#f3e3b8}
.sh-fam .box p{padding:0 6px;font:600 12.7px/19px var(--co);color:var(--tx)}
.sh-fam .box .pill+p{margin-top:15px}
.sh-fam .cho{margin-top:23px;font:400 22px/33px var(--gv);color:var(--r)}
/* Thiệp mời */
.sh-iv{padding:60px 20px 59px}
.sh-iv .sw{display:flex;width:221px;margin:17px auto 0;padding:4px;border-radius:999px;border:1px solid rgba(230,200,126,.5);background:rgba(52,6,7,.45)}
.sh-iv .sw button{flex:1;height:33px;border:0;border-radius:999px;background:none;font:500 11px/16.5px var(--bv);letter-spacing:1.32px;color:#f3e3b8;cursor:pointer}
.sh-iv .sw button[aria-selected=true]{background:var(--g2);color:var(--rd)}
.sh-iv .wrap{position:relative;margin-top:18px;padding-top:25px}
.sh-iv .wrap>.sh-hy{position:absolute;left:50%;top:0;z-index:2;width:50px;height:50px;margin-left:-25px;font-size:24px}
.sh-iv .card{position:relative;padding:12px;border-radius:22px;background:#fcf9f2 ${PAPER};box-shadow:0 26px 60px rgba(0,0,0,.35);color:var(--tx)}
.sh-iv .card>div{padding:41px 21px 33px;border:1px solid rgba(163,30,35,.75);border-radius:14px;background:radial-gradient(rgba(163,30,35,.04) 1px,transparent 1.4px) 0 0/22px 22px;text-align:center}
.sh-iv .tm{font:400 12px/16px var(--bv);letter-spacing:.96px;color:var(--mu)}
.sh-iv .gu{margin-top:4px;font:400 34px/51px var(--gv);color:var(--r)}
.sh-iv .tx{margin-top:8px;font:400 12px/21.6px var(--bv);color:var(--mu)}
.sh-ev{padding:20px 0}
.sh-ev+.sh-ev,.sh-ev+.sh-dc{border-top:1px dashed rgba(201,162,75,.7)}
.sh-ev[hidden]{display:none}
.sh-ev h3,.sh-dc h3{font:500 12px/18px var(--bv);letter-spacing:3px;color:var(--r2);text-transform:uppercase}
.sh-ev .row{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;margin-top:20px}
.sh-ev .row>div{padding:0 10px}
.sh-ev .row>div:first-child{text-align:right}
.sh-ev .row>div:last-child{text-align:left}
.sh-ev .row small{display:block;font:400 10px/15px var(--bv);letter-spacing:1.2px;color:var(--mu2);text-transform:uppercase}
.sh-ev .row span{display:block;margin-top:4px;font:400 16px/24px var(--co);color:var(--tx)}
.sh-ev .row b{padding:0 12px;border-left:1px solid var(--g);border-right:1px solid var(--g);font:700 52.5px/52.5px var(--co);color:var(--r)}
.sh-ev .lu{margin-top:8px;font:italic 400 15px/22.5px var(--co);color:var(--mu2)}
.sh-ev .at{margin:16px 0 0;padding-top:20px;border-top:1px dashed rgba(201,162,75,.7)}
.sh-ev .at small{display:block;font:400 10px/15px var(--bv);letter-spacing:1.8px;color:var(--r2);text-transform:uppercase}
.sh-ev .at p{margin-top:8px;font:600 18px/24.75px var(--co);color:var(--tx)}
.sh-ev .at a{display:inline-flex;align-items:center;gap:6px;margin-top:12px;padding:0 18px;height:33px;border:1px solid var(--r2);border-radius:999px;font:500 10px/15px var(--bv);letter-spacing:1px;color:var(--r2);text-decoration:none}
.sh-ev .at a svg{width:13px;height:13px}
.sh-dc{padding-top:20px}
.sh-dc p{margin-top:6px;font:italic 400 15px/22.5px var(--co);color:var(--mu)}
.sh-dc div{display:flex;justify-content:center;gap:10px;margin-top:16px}
.sh-dc i{width:36px;height:36px;border-radius:50%;border:1px solid var(--g2);box-shadow:0 3px 8px rgba(74,10,13,.16)}
.sh-iv .qt{margin-top:24px;font:400 24px/32px var(--gv);color:var(--g2);text-align:center}
/* Lịch, đếm ngược, lịch trình */
.sh-cal{padding:87px 0 0}
.sh-mc{position:relative;width:300px;margin:0 auto;padding:19px 19px 15px;border-radius:18px;border:1px solid rgba(201,162,75,.55);box-shadow:0 14px 30px rgba(126,21,24,.1);overflow:hidden;background:#fffaf0}
.sh-mc>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.sh-mc::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(rgba(255,252,243,.74),rgba(255,250,240,.68))}
.sh-mc h3,.sh-mc table{position:relative;z-index:2}
.sh-mc h3{font:600 20px/28px var(--co);color:var(--r)}
.sh-mc table{width:270px;margin:12px 0 0 -4px;border-collapse:separate;border-spacing:4px 4px}
.sh-mc th{font:600 10px/15px var(--bv);color:var(--mu2)}
.sh-mc td{width:34px;height:34px;border-radius:50%;text-align:center;font:400 13px/19.5px var(--co);color:var(--tx)}
.sh-mc td.is-day{background:var(--r);color:var(--g2);box-shadow:0 3px 10px rgba(126,21,24,.3)}
.sh-cal .sh-cd{margin-top:24px}
.sh-tl{position:relative;margin:36px 24px 0;list-style:none}
.sh-tl li{position:relative;display:grid;grid-template-columns:43px 1fr;column-gap:15px;min-height:85.5px}
.sh-tl li:not(:last-child)::before{content:"";position:absolute;left:21px;top:43px;bottom:0;width:1px;background:rgba(201,162,75,.8)}
.sh-tl i{display:grid;place-items:center;width:43px;height:43px;border-radius:50%;border:1px solid var(--g);background:#fffdf8;box-shadow:0 5px 13px rgba(126,21,24,.12);color:var(--r2)}
.sh-tl i svg{width:18px;height:18px}
.sh-tl time{display:block;font:700 17px/25.5px var(--co);color:var(--r)}
.sh-tl span{display:block;margin-top:4px;font:600 18px/28px var(--co);color:var(--tx)}
/* Album */
.sh-alb{padding:116px 20px 58px}
.sh-alb .sh-h2{margin-top:7px}
.sh-ag{display:grid;grid-template-columns:1fr 1fr;gap:10px 9px;margin-top:28px}
.sh-ag span{display:block;height:164px;padding:7px;border-radius:14px;background:#fffdf8;box-shadow:0 10px 24px rgba(126,21,24,.12),0 0 0 1px rgba(201,162,75,.4)}
.sh-ag span img{width:100%;height:100%;object-fit:cover;border-radius:10px}
.sh-ag .t{height:219px}
.sh-ag .w{grid-column:1/-1;height:194px}
.sh-ag .ar{grid-column:1/-1;height:256px;padding:4px;border-radius:130px 130px 14px 14px}
.sh-ag .ar img{border-radius:126px 126px 11px 11px}
/* Sổ lời chúc */
.sh-gb{padding:60px 22px;background:radial-gradient(rgba(230,200,126,.08) 1px,transparent 1.5px) 0 0/28px 28px,linear-gradient(#6c1114,#7e1518)}
.sh-gb .sh-k{color:var(--g2);letter-spacing:3.6px}
.sh-gb .sh-h2{margin-top:8px}
.sh-gb .card{margin-top:28px;padding-bottom:40px;border-radius:18px;border:1px solid rgba(201,162,75,.5);background:#fcf9f2;overflow:hidden;color:var(--tx);text-align:center}
.sh-gb .im{position:relative;height:494px;background:#e8d9c8}
.sh-gb .im img{width:100%;height:100%;object-fit:cover}
.sh-gb .im::after{content:"";position:absolute;inset:0;background:rgba(0,0,0,.2)}
.sh-gb .im p{position:absolute;left:50%;top:229px;z-index:1;transform:translateX(-50%);white-space:nowrap;padding:8px 14px;border-radius:999px;background:rgba(0,0,0,.3);font:500 14px/20px var(--bv);color:rgba(255,255,255,.75)}
.sh-gb .bw{position:relative;display:inline-block;margin-top:30px}
.sh-gb .bw::before{content:"";position:absolute;inset:0;border-radius:999px;background:rgba(164,30,34,.2);animation:shPing 1s cubic-bezier(0,0,.2,1) infinite}
.sh-gb .bw button{position:relative;display:flex;align-items:center;gap:8px;height:40px;padding:0 30px;border:0;border-radius:999px;background:#a41e22;font:500 14px/20px var(--in);color:#edddb5;box-shadow:0 10px 20px rgba(164,30,34,.3);animation:shWiggle 3s linear infinite;cursor:pointer}
.sh-gb .bw svg{width:16px;height:16px}
.sh-gb .steps{display:flex;justify-content:center;gap:12px;margin-top:12px;padding-bottom:24px;border-bottom:1px solid rgba(201,162,75,.3);font:400 12px/16px var(--bv);color:rgba(147,113,108,.7)}
.sh-gb .steps b{display:inline-grid;place-items:center;width:16px;height:16px;margin-right:4px;border-radius:50%;background:rgba(164,30,34,.12);font-size:10px;font-weight:600;color:#a41e22}
.sh-gb .em{padding:40px 24px 0}
.sh-gb .em svg{width:32px;height:32px;color:#c9868a}
.sh-gb .em p{margin-top:10px;font:400 14px/20px var(--bv);color:rgba(59,45,43,.65)}
.sh-gb .wi{margin:22px 22px 0;padding-bottom:14px;border-bottom:1px solid rgba(201,162,75,.3);text-align:left}
.sh-gb .wi:first-of-type{margin-top:26px}
.sh-gb .wi strong{display:flex;justify-content:space-between;font:600 16px/22px var(--co);color:var(--r)}
.sh-gb .wi strong time{font:400 11px/22px var(--bv);color:var(--mu2)}
.sh-gb .wi p{margin-top:4px;font:400 13px/20px var(--bv);color:var(--mu)}
/* Xác nhận tham dự */
.sh-rs{padding:24px 32px 40px;text-align:center}
.sh-rs .sh-h2{margin-top:8px;line-height:44px;padding:0 30px}
.sh-rs h3.ti{margin-top:32px;font:600 16.8px/25.2px var(--in);letter-spacing:3px;color:#8e0101;text-transform:uppercase}
.sh-rs .rsvp{margin-top:28px;gap:14px}
.sh-rs .rsvp h3{display:none}
.sh-rs .rsvp fieldset:nth-of-type(2){order:-1;display:grid;grid-template-columns:1fr 1fr;gap:12px}
.sh-rs .rsvp fieldset:nth-of-type(2) legend{display:none}
.sh-rs .rsvp fieldset:nth-of-type(2) .opt{position:relative;display:flex;flex-direction:column;justify-content:center;gap:8px;height:98px;padding:0 10px;border-radius:4px;border:1px solid rgba(0,0,0,.12);background:#fffafa;font:500 12.5px/17.2px var(--in);letter-spacing:.31px;color:rgba(0,0,0,.62);text-align:center;cursor:pointer}
.sh-rs .rsvp fieldset:nth-of-type(2) .opt b{display:block;font-weight:600;letter-spacing:0;color:rgba(0,0,0,.85)}
.sh-rs .rsvp fieldset:nth-of-type(2) .opt:has(input:checked){border-color:rgba(142,1,1,.3);box-shadow:0 0 0 1px rgba(142,1,1,.15)}
.sh-rs .rsvp fieldset:nth-of-type(2) input{appearance:none;-webkit-appearance:none;width:12px;height:12px;border-radius:50%;border:1px solid rgba(0,0,0,.35);background:#fff}
.sh-rs .rsvp fieldset:nth-of-type(2) input:checked{border:4px solid #8e0101}
.sh-rs .rsvp label,.sh-rs .rsvp legend{font:500 12px/16px var(--bv);color:var(--mu);text-align:left}
.sh-rs .rsvp fieldset:first-of-type{display:flex;flex-wrap:wrap;gap:8px}
.sh-rs .rsvp fieldset:first-of-type legend{width:100%}
.sh-rs .rsvp fieldset:first-of-type .opt{position:relative;flex:1;justify-content:center;height:36px;border:1px solid rgba(163,30,35,.3);border-radius:999px;background:#fffdf8;font-size:13px;cursor:pointer}
.sh-rs .rsvp fieldset:first-of-type .opt:has(input:checked){background:var(--r);border-color:var(--r);color:#f3e3b8}
.sh-rs .rsvp fieldset:first-of-type input{position:absolute;opacity:0;pointer-events:none}
.sh-rs .rsvp input[type=text],.sh-rs .rsvp select,.sh-rs .rsvp textarea{border:1px solid rgba(201,162,75,.6);border-radius:10px;background:#fffdf8;font:400 15px var(--bv);color:var(--tx)}
.sh-rs .rsvp [data-guests][hidden]{display:none}
.sh-rs .rsvp button[type=submit]{height:44px;border-radius:999px;background:var(--r);color:#f3e3b8;font:500 14px var(--bv);letter-spacing:1.4px;text-transform:uppercase;box-shadow:0 10px 20px rgba(126,21,24,.25)}
.sh-rs .rsvp-status{color:var(--r)}
/* Mừng cưới */
.sh-gf{padding:76px 22px 68px;text-align:center}
.sh-gf .fc{right:-24px;top:-30px;width:99px;height:99px;opacity:.85;animation-duration:6s}
.sh-gf .sh-h2{margin-top:8px}
.sh-gf .tx{margin:12px 6px 0;font:400 12px/21px var(--bv);color:var(--mu)}
.sh-gf .lx{position:relative;display:block;width:128px;height:161px;margin:30px auto 0;padding:0;border:0;background:none;cursor:pointer}
.sh-gf .lx .gl{position:absolute;left:-2px;top:29px;width:133px;height:133px;border-radius:50%;background:radial-gradient(circle,rgba(230,200,126,.38),transparent 68%);animation:shGlow 3.2s ease-in-out infinite}
.sh-gf .lx .bx{position:relative;display:block;width:100%;height:100%;animation:shEnv 4s ease-in-out infinite;filter:drop-shadow(0 18px 22px rgba(30,0,0,.38))}
.sh-gf .lx svg{display:block;width:100%;height:100%}
.sh-gf .cap{margin-top:7px;font:600 10px/15px var(--bv);letter-spacing:2.4px;color:var(--r2)}
.sh-gf .gift-list{margin-top:22px}
.sh-gf .gbx{margin-top:14px;padding:18px;border-radius:16px;border:1px solid rgba(201,162,75,.55);background:#fffdf8;box-shadow:0 14px 30px rgba(126,21,24,.1)}
.sh-gf .gbx .qr{display:grid;place-items:center;width:150px;height:150px;margin:0 auto;border-radius:10px;border:1px solid rgba(201,162,75,.5);background:#fff;overflow:hidden}
.sh-gf .gbx .qr img{width:140px;height:140px;object-fit:contain}
.sh-gf .gbx .qr b{padding:8px;font:600 15px var(--co);word-break:break-all;color:var(--r)}
.sh-gf .gbx h3{margin-top:12px;font:500 10px/15px var(--bv);letter-spacing:2.4px;color:var(--r2);text-transform:uppercase}
.sh-gf .gbx p{margin-top:4px;font:600 17px/24px var(--co);color:var(--tx)}
.sh-gf .gbx small{display:block;font:400 12px/18px var(--bv);color:var(--mu)}
.sh-gf .gbx button{margin-top:10px;height:32px;padding:0 18px;border:1px solid var(--r2);border-radius:999px;background:none;font:500 10px var(--bv);letter-spacing:1px;color:var(--r2);text-transform:uppercase;cursor:pointer}
/* Chân trang */
.sh-ft{position:relative;height:300px;overflow:hidden;background:var(--rd);color:var(--cr);text-align:center}
.sh-ft>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.sh-ft::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(rgba(74,10,13,.55),rgba(74,10,13,0) 35%,rgba(74,10,13,0) 60%,rgba(74,10,13,.7))}
.sh-ft p{position:absolute;left:24px;right:24px;z-index:2}
.sh-ft .n{top:28px;font:400 30.7px/46px var(--gv)}
.sh-ft .d{bottom:15px;font:600 15px/22.5px var(--co);letter-spacing:3.3px;color:var(--g)}
@media (prefers-reduced-motion:reduce){.sh-cv{transition:opacity .3s}.is-open .sh-cv{transform:none;opacity:0}}
`;

/* ---------------- Hình vẽ SVG ---------------- */

/** Một chiếc đèn lồng đỏ: nắp, thân có gân, đế và tua. */
function lantern(x: number, y: number, w: number): string {
  const h = w * 0.78;
  const rib = (k: number) => `<ellipse cx="${x}" cy="${y}" rx="${(w / 2) * k}" ry="${h / 2}" fill="none" stroke="#9e0f19" stroke-width=".7" opacity=".55"/>`;
  return `<rect x="${x - w * 0.28}" y="${y - h / 2 - w * 0.1}" width="${w * 0.56}" height="${w * 0.14}" rx="1" fill="#9e0f19"/><ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="${h / 2}" fill="url(#shL)"/>${rib(0.55)}${rib(0.18)}<rect x="${x - w * 0.24}" y="${y + h / 2 - w * 0.04}" width="${w * 0.48}" height="${w * 0.12}" rx="1" fill="#9e0f19"/><path d="M${x} ${y + h / 2 + w * 0.08}V${y + h / 2 + w * 0.5}" stroke="#c4161c" stroke-width="${Math.max(1, w * 0.08)}" stroke-linecap="round"/>`;
}
/** Chùm đèn lồng treo trên dây: [x dây, y tâm đèn, bề rộng]. */
function lanternCluster(vb: number, items: [number, number, number][]): string {
  const defs = `<defs><radialGradient id="shL" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#ee3b3f"/><stop offset=".6" stop-color="#d0202a"/><stop offset="1" stop-color="#a5121b"/></radialGradient></defs>`;
  const body = items.map(([x, y, w]) => `<path d="M${x} 0V${y - w * 0.45}" stroke="#b5121b" stroke-width="1"/>${lantern(x, y, w)}`).join('');
  return `<svg viewBox="0 0 ${vb} ${vb}" aria-hidden="true">${defs}${body}</svg>`;
}
const LANT_R = lanternCluster(168, [
  [43, 143, 16],
  [52, 40, 17],
  [66, 111, 17],
  [86, 33, 17],
  [118, 100, 29],
]);
const LANT_L = lanternCluster(120, [
  [36, 104, 12],
  [47, 82, 13],
  [85, 74, 20],
]);

/** Nút kết may mắn (bàn trường): lưới chéo có bốn tai. */
function endlessKnot(cx: number, cy: number, s: number): string {
  const h = s / 2;
  const t = s / 3;
  const grid = [1, 2].map((k) => `<path d="M${-h + k * t} ${-h}V${h}M${-h} ${-h + k * t}H${h}"/>`).join('');
  const ears = [
    [-h, 0],
    [h, 0],
    [0, -h],
    [0, h],
  ]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${t * 0.75}"/>`)
    .join('');
  return `<g transform="translate(${cx} ${cy}) rotate(45)" fill="none" stroke="#c41f28" stroke-width="2"><rect x="${-h}" y="${-h}" width="${s}" height="${s}" rx="2"/>${grid}${ears}</g>`;
}
/** Chùm nút thắt treo trên thẻ bìa: hai nút kết hai bên, mề đay chữ Thọ ở giữa. */
const KNOT = `<svg viewBox="0 0 123 123" aria-hidden="true"><g stroke="#c4626a" stroke-width=".8"><path d="M30 0V36M61.5 0V42M93 0V36"/></g><g fill="#c41f28"><circle cx="30" cy="40" r="3.4"/><circle cx="61.5" cy="46" r="3.8"/><circle cx="93" cy="40" r="3.4"/></g>${endlessKnot(30, 61, 15)}${endlessKnot(93, 61, 15)}<g transform="translate(61.5 75)"><circle r="18" fill="#c41f28"/><circle r="15" fill="none" stroke="#fff" stroke-width="1.2"/><g fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="square"><path d="M-15 0H15M0 -15V15"/><path d="M-4 -4H-10V-9M4 -4H10V-9M-4 4H-10V9M4 4H10V9"/><path d="M-4 -10V-4M4 -10V-4M-4 10V4M4 10V4"/></g></g><g fill="#c41f28"><path d="M30 76l-2.2 8h4.4z"/><path d="M93 76l-2.2 8h4.4z"/><path d="M61.5 93l-3 13h6z"/></g></svg>`;

/** Dây pháo đỏ: các quả pháo nhỏ xếp so le dọc một đường cong, ngòi uốn ở cuối. */
function firecracker(flip = false): string {
  const n = 15;
  const pts = Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    return [18 + 14 * t * t + Math.sin(t * 3) * 3, 6 + t * 82] as const;
  });
  const cr = pts
    .map(([x, y], i) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${i % 2 ? 38 : -38})"><rect x="-2.6" y="-1" width="5.2" height="13" rx="1.2" fill="${i % 3 ? '#d51f26' : '#e83a35'}"/><rect x="-2.6" y="-1" width="5.2" height="2.4" fill="#f2c04a"/></g>`)
    .join('');
  const [ex, ey] = pts[n - 1];
  const tail = `<path d="M${ex} ${ey + 8}C${ex + 8} ${ey + 16} ${ex + 20} ${ey + 8} ${ex + 34} ${ey + 14}" fill="none" stroke="#c4161c" stroke-width="3" stroke-linecap="round"/><circle cx="${ex + 1}" cy="${ey + 8}" r="2.4" fill="#3f8a3a"/>`;
  return `<svg viewBox="0 0 70 120" aria-hidden="true"><g${flip ? ' transform="translate(70 0) scale(-1 1)"' : ''}><path d="M18 0V8" stroke="#b5121b" stroke-width="1.2"/>${cr}${tail}</g></svg>`;
}
const FIRE = firecracker();
const FIRE_R = firecracker(true);

/** Bao lì xì đỏ viền vàng, nắp tam giác và dấu 囍 tròn. */
const LIXI = `<svg viewBox="0 0 128 161" aria-hidden="true"><defs><linearGradient id="shE" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b8232b"/><stop offset="1" stop-color="#8e1419"/></linearGradient><pattern id="shEd" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r=".8" fill="#e6c87e" opacity=".35"/></pattern></defs><rect x="1.5" y="1.5" width="125" height="158" rx="9" fill="url(#shE)" stroke="#e6c87e" stroke-width="2.4"/><rect x="1.5" y="1.5" width="125" height="158" rx="9" fill="url(#shEd)"/><rect x="8" y="8" width="112" height="145" rx="6" fill="none" stroke="#e6c87e" stroke-width=".8" opacity=".8"/><path d="M8 66L64 26L120 66L120 70L64 102L8 70Z" fill="#a51c22"/><path d="M8 66L64 26L120 66" fill="none" stroke="#e6c87e" stroke-width="1.1"/><path d="M8 70L64 102L120 70" fill="none" stroke="#7a1015" stroke-width="1" opacity=".6"/><circle cx="64" cy="94" r="22" fill="#8e1419" stroke="#e6c87e" stroke-width="2.6"/><circle cx="64" cy="94" r="17.5" fill="none" stroke="#e6c87e" stroke-width=".7"/><text x="64" y="104" text-anchor="middle" font-size="27" font-weight="700" fill="#e6c87e" font-family="Noto Serif SC,Songti SC,STSong,SimSun,serif">囍</text><path d="M22 22v10M17 27h10M106 128v10M101 133h10" stroke="#e6c87e" stroke-width="1.2" stroke-linecap="round"/></svg>`;

const ico = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
/** Biểu tượng lịch trình: xe hoa, nhẫn kim cương, ly rượu, lặp lần lượt. */
const TL_ICONS = [
  ico('<path d="M3 15v-3l2-5h11l4 5h1v3z"/><circle cx="7.5" cy="16" r="1.8"/><circle cx="16.5" cy="16" r="1.8"/><path d="M6 12h13"/>'),
  ico('<path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 4l3 16M15 4l-3 16"/>'),
  ico('<path d="M7 3h10l-1 11a4 4 0 0 1-8 0z"/><path d="M12 18v3M9 21h6M7.5 8h9"/>'),
];
const PIN = ico('<path d="M12 21s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>');
const PEN = ico('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>');
const HEART_O = ico('<path d="M12 20.5 3.6 12.3A4.9 4.9 0 0 1 12 6.1a4.9 4.9 0 0 1 8.4 6.2z"/>');

const JS = `<script>(function(){
document.querySelectorAll('[data-side]').forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-side');document.querySelectorAll('[data-side]').forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false')});document.querySelectorAll('[data-for]').forEach(function(p){p.hidden=p.getAttribute('data-for')!==k})})});
var s=document.querySelector('[data-sign]');if(s)s.addEventListener('click',function(){var f=document.querySelector('.rsvp textarea');if(f){f.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(function(){f.focus()},500)}});
})();</script>`;

const cdHtml = (v: InviteView) =>
  v.iso
    ? `<div class="sh-cd" data-countdown="${v.iso}" role="timer" aria-label="Thời gian đến ngày cưới">${[
        ['d', 'Ngày'],
        ['h', 'Giờ'],
        ['m', 'Phút'],
        ['s', 'Giây'],
      ]
        .map(([k, l]) => `<div><b data-cd="${k}">00</b><span>${l}</span></div>`)
        .join('')}</div>`
    : '';

function calTable(v: InviteView): string {
  const lead = (new Date(v.year, v.monthIndex, 1).getDay() + 6) % 7;
  const n = new Date(v.year, v.monthIndex + 1, 0).getDate();
  const cells: string[] = [];
  for (let i = 0; i < lead; i++) cells.push('<td></td>');
  for (let d = 1; d <= n; d++) cells.push(d === v.dayNum ? `<td class="is-day" aria-label="Ngày cưới ${d}">${d}</td>` : `<td>${d}</td>`);
  while (cells.length % 7) cells.push('<td></td>');
  const rows = Array.from({ length: cells.length / 7 }, (_, i) => `<tr>${cells.slice(i * 7, i * 7 + 7).join('')}</tr>`).join('');
  return `<table aria-label="Lịch tháng ${Number(v.month)} năm ${v.yearStr}"><thead><tr>${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
}

/** Album: ảnh vòm đầu tiên, sau đó lặp cặp vuông, cặp đứng, một ảnh ngang. */
function albumGrid(ph: string[], alt: string): string {
  if (!ph.length) return '';
  const out = [`<span class="ar" data-anim="fadeInUp">${img(ph[0], `${alt} 1`)}</span>`];
  const kinds = ['s', 't', 'w'];
  let i = 1;
  let k = 0;
  while (i < ph.length) {
    const kind = kinds[k++ % 3];
    if (kind === 'w' || i === ph.length - 1) {
      out.push(`<span class="w" data-anim="fadeInUp">${img(ph[i], `${alt} ${i + 1}`)}</span>`);
      i += 1;
    } else {
      out.push(`<span class="${kind}" data-anim="fadeInLeft">${img(ph[i], `${alt} ${i + 1}`)}</span><span class="${kind}" data-anim="fadeInRight">${img(ph[i + 1], `${alt} ${i + 2}`)}</span>`);
      i += 2;
    }
  }
  return `<div class="sh-ag">${out.join('')}</div>`;
}

export function renderSongHyHtml(config: WeddingConfig, guestName = 'Quý Khách'): string {
  const v = buildView(config, guestName);
  const q = photoQueue(v, [v.photos.hero, v.photos.groom, v.photos.bride]);
  const hero = v.photos.hero || q.next();
  const groomP = v.photos.groom || q.next();
  const brideP = v.photos.bride || q.next();
  const calP = q.next() || hero;
  const alb = q.take(10);
  const gbP = q.next() || hero;
  const endP = q.next() || hero;
  const g = v.groom;
  const b = v.bride;
  const alt = `Ảnh cưới ${g.name} và ${b.name}`;
  const guest = v.guest === 'Quý Khách' || v.guest === 'bạn' ? 'Quý vị &amp; Gia đình' : v.guest;
  const dot = v.hasDate ? `${v.day} · ${v.month} · ${v.yearStr}` : '';
  const ceremony = v.schedule.length > 1 ? v.schedule[0] : null;
  const lun = v.lunar ? `( ${v.lunar.replace(/^\(tức /, 'nhằm ').replace(/\)$/, '')} )` : '';
  const gio = (t: string) => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(t);
    return m ? `${m[1].padStart(2, '0')} giờ ${m[2]}` : t;
  };
  const par = (x: typeof g) => `${x.father ? `<p>Ông: ${x.father}</p>` : ''}${x.mother ? `<p>Bà: ${x.mother}</p>` : ''}`;
  const hasParents = !!(g.father || g.mother || b.father || b.mother);
  const hasCal = v.hasDate || v.schedule.length > 0;

  /** Một thẻ lễ: tên lễ, ngày giờ ba cột, âm lịch, nơi tổ chức; side rỗng là tiệc cưới (luôn hiện). */
  const ev = (title: string, t: string, side: string, place: string, addr: string) =>
    `<div class="sh-ev"${side ? ` data-for="${side}"` : ''}${side === 'trai' ? ' hidden' : ''}><h3>${title}</h3>${
      v.hasDate
        ? `<div class="row"><div><small>${v.weekday}</small>${t ? `<span>${gio(t)}</span>` : ''}</div><b>${v.day}</b><div><small>Tháng ${v.month}</small><span>${v.yearStr}</span></div></div>${lun ? `<p class="lu">${lun}</p>` : ''}`
        : ''
    }${
      place || addr
        ? `<div class="at"><small>Tổ chức tại</small><p>${[place, addr].filter(Boolean).join('<br/>')}</p>${!side && v.mapUrl ? `<a href="${v.mapUrl}" target="_blank" rel="noopener">${PIN}Xem bản đồ</a>` : ''}</div>`
        : ''
    }</div>`;

  const rsvp = rsvpHtml(v)
    .replace('placeholder="Nhập tên của bạn"', 'placeholder="Tên của bạn"')
    .replace('/> Có, tôi sẽ tham dự', '/><span>Có, tôi sẽ<b>tham dự</b></span>')
    .replace('/> Tôi bận, rất tiếc không thể tham dự', '/><span>Rất tiếc,<b>chưa sắp xếp được</b></span>')
    .replace('placeholder="Gửi lời chúc tới hai bạn"', 'placeholder="Lời chúc gửi cô dâu chú rể"');

  const giftCards = v.gifts
    .map(
      (x) =>
        `<div class="gbx"><span class="qr">${x.qr ? `<img src="${x.qr}" alt="Mã QR chuyển khoản ${x.bank}" loading="lazy" />` : `<b>${x.number}</b>`}</span><h3>${x.label}</h3>${x.owner ? `<p>${x.owner}</p>` : ''}<small>${x.bank}${x.bank ? ' · ' : ''}${x.number}</small><button type="button" data-copy="${x.number}">Sao chép số tài khoản</button></div>`
    )
    .join('');

  const body = `
<div class="intro sh-cv" data-cover aria-label="Bìa thiệp">
  <div class="in">
    <span class="sh-art sh-lan lt">${LANT_L}</span>
    <span class="sh-art sh-lan rt">${LANT_R}</span>
    <span class="sh-art fw l">${FIRE}<i class="sp" style="left:2px;top:96px"></i><i class="sp" style="left:30px;top:76px;animation-delay:.2s"></i></span>
    <span class="sh-art fw r">${FIRE_R}<i class="sp" style="right:4px;top:98px;animation-delay:.1s"></i><i class="sp" style="right:30px;top:80px;animation-delay:.3s"></i></span>
    <div class="card">
      <span class="bd"></span>
      <span class="sh-art knot">${KNOT}</span>
      <p class="t k">Thiệp mời</p>
      <p class="t n n1">${g.name}</p>
      <p class="t a">&amp;</p>
      <p class="t n n2">${b.name}</p>
      <p class="t dv" aria-hidden="true"><i></i><b></b><i></i></p>
      <p class="t tm">Thân mời</p>
      <p class="t gu">${guest}</p>
      <button type="button" data-open aria-label="Mở thiệp của ${g.name} và ${b.name}"><span class="sh-hy" aria-hidden="true">囍</span></button>
      <p class="t tap">Chạm để mở thiệp</p>
    </div>
  </div>
</div>
${heartFallHtml('#e07a88', 12)}
<div class="page">
  <section class="sh-hero sh-ppr">
    <span class="sh-art sh-lan lt">${LANT_L}</span>
    <span class="sh-art sh-lan rt">${LANT_R}</span>
    <div class="sh-hy" data-anim="zoomIn" aria-hidden="true">囍</div>
    <p class="sh-k" data-anim="fadeInUp">Thiệp hồng báo hỷ</p>
    <p class="n n1" data-anim="fadeInLeft">${g.name}</p>
    <p class="a" aria-hidden="true">&amp;</p>
    <p class="n" data-anim="fadeInRight">${b.name}</p>
    ${dot ? `<p class="dt" data-anim="fadeInUp">${dot}</p>` : ''}
    <div class="fr${hero ? '' : ' np'}" data-anim="fadeInUp">${hero ? img(hero, alt, '', true) : ''}<span class="sh-rib">Một tình yêu được khắc trên tim</span></div>
    ${cdHtml(v)}
    <p class="sh-cue" aria-hidden="true"><span>CUỘN XUỐNG</span><span>⌄</span></p>
  </section>
  ${
    groomP || brideP
      ? `<section class="sh-st sh-red"><h2 class="sh-h2" data-anim="fadeInUp">Chuyện tình trăm năm</h2><p class="sub" data-anim="fadeInUp">Hai người · Một hành trình</p>
    <div class="two"><div data-anim="fadeInLeft">${groomP ? `<div class="ph">${img(groomP, `Chú rể ${g.name}`)}</div>` : ''}<p class="lb">CHÚ RỂ</p><p class="nm">${g.name}</p></div><div data-anim="fadeInRight">${brideP ? `<div class="ph">${img(brideP, `Cô dâu ${b.name}`)}</div>` : ''}<p class="lb">CÔ DÂU</p><p class="nm">${b.name}</p></div></div></section>`
      : ''
  }
  <section class="sh-fam sh-ppr"${hasParents ? '' : ' style="height:auto;padding-bottom:60px"'}>
    <p class="sh-k" data-anim="fadeInUp">Trân trọng báo tin vui</p>
    <h2 class="sh-h2" data-anim="fadeInUp">Hai gia đình</h2>
    <p class="sub" data-anim="fadeInUp">Hôn lễ sẽ được cử hành trong niềm hân hoan của hai họ</p>
    ${hasParents ? `<div class="box" data-anim="fadeInUp"><div><span class="pill">NHÀ TRAI</span>${par(g)}</div><div><span class="pill">NHÀ GÁI</span>${par(b)}</div></div>` : ''}
    <p class="cho" data-anim="fadeIn">Cho hai con: ${g.name} &amp; ${b.name}</p>
  </section>
  <section class="sh-iv sh-red">
    <span class="sh-art sh-fire" style="left:-29px;top:-9px;width:111px;height:111px;opacity:.9">${FIRE}</span>
    <h2 class="sh-h2" data-anim="fadeInUp">Thiệp mời</h2>
    ${ceremony ? `<div class="sw" role="tablist" aria-label="Xem lễ của nhà gái hoặc nhà trai"><button type="button" role="tab" data-side="gai" aria-selected="true">NHÀ GÁI</button><button type="button" role="tab" data-side="trai" aria-selected="false">NHÀ TRAI</button></div>` : ''}
    <div class="wrap" data-anim="fadeInUp">
      <span class="sh-hy" aria-hidden="true">囍</span>
      <div class="card"><div>
        <p class="tm">Thân mời</p>
        <p class="gu">${guest}</p>
        <p class="tx">tham dự tiệc chung vui<br/>cùng gia đình chúng tôi</p>
        ${ceremony ? `${ev('Lễ Vu Quy', ceremony.time, 'gai', 'Tư gia nhà gái', '')}${ev('Lễ Thành Hôn', ceremony.time, 'trai', 'Tư gia nhà trai', '')}` : ''}
        ${ev('Tiệc Cưới', v.time, '', v.venue, v.address)}
        <div class="sh-dc"><h3>Dress code</h3><p>Màu sắc trang phục gợi ý</p><div aria-label="Gợi ý màu trang phục: trắng, be, đỏ đô"><i style="background:#fff;border-color:#c9a24b"></i><i style="background:#d9c7b8"></i><i style="background:#8f1d2c"></i></div></div>
      </div></div>
    </div>
    <p class="qt" data-anim="fadeIn">Sự hiện diện của quý khách là niềm vinh hạnh<br/>của gia đình chúng tôi</p>
  </section>
  ${
    hasCal
      ? `<section class="sh-cal sh-ppr"${v.hasDate ? '' : ' style="padding-top:60px"'}>
    ${v.hasDate ? `<div class="sh-mc" data-anim="fadeInUp">${calP ? img(calP, alt) : ''}<h3>THÁNG ${v.month} · ${v.yearStr}</h3>${calTable(v)}</div>${cdHtml(v)}` : ''}
    ${v.schedule.length ? `<ol class="sh-tl">${v.schedule.map((s, i) => `<li data-anim="fadeInUp"><i>${TL_ICONS[i % TL_ICONS.length]}</i><div><time>${s.time}</time><span>${s.title}</span></div></li>`).join('')}</ol>` : ''}
  </section>`
      : ''
  }
  ${alb.length ? `<section class="sh-alb sh-ppr"${hasCal ? '' : ' style="padding-top:60px"'}><p class="sh-k" data-anim="fadeInUp">Khoảnh khắc</p><h2 class="sh-h2" data-anim="fadeInUp">Album hỷ sự</h2>${albumGrid(alb, alt)}</section>` : ''}
  <section class="sh-gb sh-red">
    <p class="sh-k" data-anim="fadeInUp">Sổ lời chúc</p>
    <h2 class="sh-h2" data-anim="fadeInUp">Gửi ngàn lời thương</h2>
    <div class="card" data-anim="fadeInUp">
      <div class="im">${gbP ? img(gbP, alt) : ''}<p>${v.real ? 'Gửi lời chúc tới hai bạn!' : 'Hãy là người đầu tiên ký tên!'}</p></div>
      <span class="bw"><button type="button" data-sign>${PEN}Thử ký tên</button></span>
      <p class="steps"><span><b>1</b>Ký tên</span><span><b>2</b>Viết lời chúc</span><span><b>3</b>Gửi</span></p>
      ${
        v.real
          ? `<div class="em">${HEART_O}<p>Lời chúc của bạn sẽ được gửi tới cô dâu chú rể.</p></div>`
          : SAMPLE_WISHES.map(([n, d, m]) => `<article class="wi"><strong>${n}<time>${d}</time></strong><p>${m}</p></article>`).join('')
      }
    </div>
  </section>
  <section class="sh-rs sh-ppr">
    <p class="sh-k" data-anim="fadeInUp">Phúc đáp</p>
    <h2 class="sh-h2" data-anim="fadeInUp">Hẹn gặp quý khách tại hôn lễ</h2>
    <h3 class="ti">Xác nhận tham dự</h3>
    ${rsvp}
  </section>
  ${
    v.gifts.length
      ? `<section class="sh-gf sh-ppr"><span class="sh-art sh-fire fc">${FIRE_R}</span><p class="sh-k" data-anim="fadeInUp">Hộp mừng cưới</p><h2 class="sh-h2" data-anim="fadeInUp">Gửi trao yêu thương</h2><p class="tx">Sự hiện diện của bạn là món quà quý giá nhất<br/>đối với chúng tôi</p>
    <button type="button" class="lx" data-gift-toggle aria-expanded="false" aria-controls="sh-gifts" aria-label="Mở bao lì xì xem thông tin mừng cưới"><span class="gl" aria-hidden="true"></span><span class="bx">${LIXI}</span></button><p class="cap">CHẠM ĐỂ MỞ LÌ XÌ</p>
    <div class="gift-list" id="sh-gifts">${giftCards}</div></section>`
      : ''
  }
  <footer class="sh-ft">${endP ? img(endP, alt) : ''}<p class="n">${g.name} &amp; ${b.name}</p>${dot ? `<p class="d">${dot}</p>` : ''}</footer>
</div>
${JS}`;

  return documentHtml({ title: `${g.name} &amp; ${b.name} - Thiệp cưới`, fonts: FONTS, css: CSS, body, theme: SONG_HY_ID });
}
